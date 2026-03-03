# Movie Recommendation System

A robust, client-side movie recommendation engine built with HTML, CSS, and Vanilla JavaScript.

## Overview

This project provides a sleek, modern dashboard for discovering movies based on an optimized 20,000+ user watch-log dataset. The interface is designed with a strict, professional, solid-color aesthetic inspired by enterprise design tools. 

## Features

*   **Intelligent Recommendation Engine**: Built completely client-side in Vanilla JavaScript. The algorithm utilizes the Jaccard index to calculate genre similarity and applies dynamic mathematical weighting based on IMDB scores and algorithmic popularity (log-scaled user likes) to surface the highest quality recommendations.
*   **Data Aggregation**: Includes a Python processing pipeline (`process_data.py`) to parse, aggregate, and compress a raw 20k-row CSV dataset into an optimized JSON format (`data/movies.json`), identifying 2,000 unique movies with exact rating and popularity metrics.
*   **Professional UI Architecture**: Developed with a clean, flat design language featuring a responsive dashboard layout, crisp typography, and precise elevation shadows. 
*   **Performant Rendering**: Utilizes `DocumentFragment` and optimized DOM manipulation techniques to ensure smooth rendering and list virtualization without the overhead of external frameworks.

## Installation and Usage

To run the application locally, you must serve the files via a local web server (to bypass browser CORS restrictions for local JSON fetching).

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Dvij-Joshi/Movie-recommendation-system.git
    cd Movie-recommendation-system
    ```

2.  **Ensure Data is Processed:**
    The repository includes the processed `data/movies.json`. If you wish to re-process the raw dataset:
    ```bash
    python process_data.py
    ```

3.  **Start a Local Server:**
    Using Python's built-in HTTP server:
    ```bash
    python -m http.server 8000
    ```

4.  **View the Application:**
    Open your web browser and navigate to `http://localhost:8000`.

## Architecture Highlights

*   **HTML/CSS**: Employs CSS Variables (Custom Properties) for a rigorous design token system governing colors, borders, and typography. The layout heavily relies on CSS Flexbox and Grid.
*   **JavaScript**: The entrypoint (`app.js`) handles asynchronous data fetching, input debouncing simulation, and DOM lifecycle events. It uses a custom-built similarity heuristic for the underlying engine.

## Screenshots

*(The UI employs a rigid, high-contrast, flat design aesthetic)*

**Dashboard View & Search**
![Dashboard View](.system_generated/click_feedback_1772553198420.png)

## License

This project is licensed under the MIT License.
