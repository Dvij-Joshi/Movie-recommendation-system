import csv
import json
import os
import re

def process_data(input_file, output_file):
    movies = {}

    with open(input_file, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            title_match = re.search(r"^(.*?)(?:\s*\(\d+\))?$", row['movie_title'])
            title = title_match.group(1).strip() if title_match else row['movie_title'].strip()
            # Remove any leading/trailing quotes from title if they exist
            if title.startswith('"') and title.endswith('"'):
                title = title[1:-1]
            if title.startswith("'") and title.endswith("'"):
                title = title[1:-1]
            
            # Use original movie_title to uniquely identify movies with same name
            movie_key = row['movie_title'].strip()
            # Clean movie_key too
            if movie_key.startswith('"') and movie_key.endswith('"'):
                movie_key = movie_key[1:-1]

            # Genres might have quotes "Comedy, Fantasy"
            genres_raw = row['genres']
            if genres_raw.startswith('"') and genres_raw.endswith('"'):
                genres_raw = genres_raw[1:-1]
            genres = [g.strip() for g in genres_raw.split(',') if g.strip()]

            imdb_score = float(row['imdb_score']) if row['imdb_score'] else 0.0
            likes = int(row['movie_likes']) if row['movie_likes'] else 0

            if movie_key not in movies:
                # generate a simple id
                movies[movie_key] = {
                    'movieId': str(len(movies) + 1),
                    'title': title, # clean title for display
                    'genres': genres,
                    'total_score': imdb_score,
                    'total_likes': likes,
                    'count': 1
                }
            else:
                movies[movie_key]['total_score'] += imdb_score
                movies[movie_key]['total_likes'] += likes
                movies[movie_key]['count'] += 1

    # Format the final list
    final_movies = []
    for key, data in movies.items():
        avg_score = round(data['total_score'] / data['count'], 1)
        final_movies.append({
            'movieId': data['movieId'],
            'title': data['title'],
            'genres': data['genres'],
            'imdb_score': avg_score,
            'likes': data['total_likes']
        })
    
    # Sort by likes descending to have better default sorting
    final_movies.sort(key=lambda x: x['likes'], reverse=True)

    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(final_movies, f, indent=2)

    print(f"Processed {len(final_movies)} unique movies. Saved to {output_file}")

if __name__ == "__main__":
    input_csv = "dataset/movies_dataset_realistic.csv"
    output_json = "data/movies.json"
    process_data(input_csv, output_json)
