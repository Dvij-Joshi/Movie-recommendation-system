let movies = [];
let filteredMovies = [];
let selectedMovieId = null;

// DOM Elements
const elements = {
  searchInput: document.getElementById('searchInput'),
  movieList: document.getElementById('movieList'),
  selectedMovieHero: document.getElementById('selectedMovie'),
  recommendationsList: document.getElementById('recommendations')
};

async function initApp() {
  try {
    const res = await fetch('data/movies.json');
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

    movies = await res.json();
    filteredMovies = movies; // Load all movies into the filter state

    // Default sorting logic (Rating + Popularity hybrid)
    movies.sort((a, b) => {
      const aScore = (a.imdb_score * 1000) + a.likes;
      const bScore = (b.imdb_score * 1000) + b.likes;
      return bScore - aScore;
    });

    renderMovieList();

    if (movies.length > 0) {
      handleMovieSelection(movies[0].movieId);
    }
  } catch (err) {
    console.error('Error loading movies.json', err);
    elements.movieList.innerHTML = `
      <li class="loading-state" style="color: var(--danger); text-align: center; padding: 20px;">
        Failed to load data. Use a local server.
      </li>
    `;
  }
}

function renderMovieList(limit = 2000) {
  elements.movieList.innerHTML = '';

  if (filteredMovies.length === 0) {
    elements.movieList.innerHTML = `<li class="loading-state" style="justify-content: center; color: var(--text-secondary)">No results found</li>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  const toDisplay = filteredMovies.slice(0, limit);

  toDisplay.forEach(movie => {
    const li = document.createElement('li');
    li.dataset.id = movie.movieId;

    if (movie.movieId === selectedMovieId) {
      li.classList.add('selected');
    }

    // Clean SVG icon for list items instead of FontAwesome
    const starIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;

    li.innerHTML = `
      <span class="title">${movie.title}</span>
      <span class="year" style="display: flex; align-items: center; gap: 4px;">${movie.imdb_score} ${starIcon}</span>
    `;

    li.addEventListener('click', () => handleMovieSelection(movie.movieId));
    fragment.appendChild(li);
  });

  elements.movieList.appendChild(fragment);
}

function handleSearchInput(e) {
  const query = e.target.value.trim().toLowerCase();

  if (!query) {
    filteredMovies = movies;
  } else {
    filteredMovies = movies.filter(m => m.title.toLowerCase().includes(query));
  }

  renderMovieList();
}

/**
 * Advanced Similarity Scoring
 */
function computeComplexSimilarity(baseMovie, targetMovie) {
  const setA = new Set(baseMovie.genres);
  const setB = new Set(targetMovie.genres);

  let intersection = 0;
  for (const g of setA) {
    if (setB.has(g)) intersection++;
  }

  if (intersection === 0) return 0;

  const union = setA.size + setB.size - intersection;
  const genreScore = (intersection / union) * 100;
  const ratingBoost = targetMovie.imdb_score;
  const popBoost = Math.min(Math.log10(targetMovie.likes + 1) * 2, 10);

  return Math.round(genreScore + ratingBoost + popBoost);
}

function getRecommendations(movieId, limit = 12) {
  const base = movies.find(m => m.movieId === movieId);
  if (!base) return [];

  return movies
    .filter(m => m.movieId !== movieId)
    .map(m => ({
      ...m,
      score: computeComplexSimilarity(base, m)
    }))
    .filter(m => m.score > 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function handleMovieSelection(movieId) {
  selectedMovieId = movieId;

  Array.from(elements.movieList.children).forEach(li => {
    li.classList.toggle('selected', li.dataset.id === movieId);
  });

  renderSelectedMovieHero(movieId);
  renderRecommendationsGrid(movieId);
}

function renderSelectedMovieHero(movieId) {
  const movie = movies.find(m => m.movieId === movieId);
  if (!movie) return;

  const genresObj = movie.genres.map(g => `<span class="tag">${g}</span>`).join('');
  const starSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="var(--warning)" stroke="var(--warning)" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
  const heartSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;

  elements.selectedMovieHero.className = 'overview-panel fade-in';
  elements.selectedMovieHero.innerHTML = `
    <div class="hero-header">
      <h2 class="hero-title">${movie.title}</h2>
    </div>
    
    <div class="hero-props">
      <div class="prop-item">
        <span class="prop-label">IMDB Score</span>
        <span class="prop-value">${starSvg} ${movie.imdb_score} / 10</span>
      </div>
      <div class="prop-item">
        <span class="prop-label">Likes</span>
        <span class="prop-value" style="color: var(--text-secondary)">${heartSvg} ${movie.likes.toLocaleString()}</span>
      </div>
    </div>
    
    <div>
      <span class="prop-label" style="display: block; margin-bottom: 8px;">Genres</span>
      <div class="tag-list">
        ${genresObj}
      </div>
    </div>
  `;
}

function renderRecommendationsGrid(movieId) {
  const recs = getRecommendations(movieId);

  if (!recs.length) {
    elements.recommendationsList.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: var(--text-tertiary); border: 1px dashed var(--border-color); border-radius: 8px;">
        <p>No similar movies found.</p>
      </div>
    `;
    return;
  }

  elements.recommendationsList.innerHTML = '';
  const fragment = document.createDocumentFragment();

  const starSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;
  const heartSvg = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;

  recs.forEach(movie => {
    const card = document.createElement('div');
    card.className = 'item-card fade-in';

    const matchPercentage = Math.min(Math.round((movie.score / 120) * 100), 99);
    const genresStr = movie.genres.join(', ');

    card.innerHTML = `
      <div class="item-card-header">
        <h4>${movie.title}</h4>
        <p class="genres">${genresStr}</p>
      </div>
      
      <div class="item-card-divider"></div>
      
      <div class="item-card-footer">
        <div class="metric-group">
          <span class="metric">${starSvg} ${movie.imdb_score}</span>
          <span class="metric">${heartSvg} ${movie.likes > 1000 ? (movie.likes / 1000).toFixed(1) + 'k' : movie.likes}</span>
        </div>
        <span class="match-badge">${matchPercentage}% Match</span>
      </div>
    `;

    card.addEventListener('click', () => {
      elements.searchInput.value = '';
      filteredMovies = movies;
      renderMovieList();
      handleMovieSelection(movie.movieId);

      // Auto scroll side list to selection
      const activeLi = elements.movieList.querySelector(`li[data-id="${movie.movieId}"]`);
      if (activeLi) {
        activeLi.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      // scroll to top smoothly
      document.querySelector('.content-scroll').scrollTo({ top: 0, behavior: 'smooth' });
    });

    fragment.appendChild(card);
  });

  elements.recommendationsList.appendChild(fragment);
}

document.addEventListener('DOMContentLoaded', () => {
  elements.searchInput.addEventListener('input', handleSearchInput);
  initApp();
});
