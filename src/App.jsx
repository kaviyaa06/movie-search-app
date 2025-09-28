import React, { useState, useEffect } from "react";
import "./index.css";

const API_KEY = "baac7a5b"; // replace with your OMDb key

function App() {
  const [query, setQuery] = useState("");
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [modalMovie, setModalMovie] = useState(null);
  const [darkMode, setDarkMode] = useState(true);

  const searchMovies = async (pageNumber = 1) => {
    if (!query.trim()) {
      setError("Please enter a movie name");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&s=${query}&page=${pageNumber}`
      );
      const data = await response.json();
      if (data.Response === "True") {
        setMovies(data.Search);
        setTotalResults(parseInt(data.totalResults));
        setPage(pageNumber);
      } else {
        setMovies([]);
        setTotalResults(0);
        setError(data.Error || "No results found");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const searchByGenre = async (genre) => {
    setQuery(genre);
    searchMovies(1);
  };

  const openModal = async (imdbID) => {
    try {
      const response = await fetch(
        `https://www.omdbapi.com/?apikey=${API_KEY}&i=${imdbID}&plot=full`
      );
      const data = await response.json();
      if (data.Response === "True") {
        setModalMovie(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const closeModal = () => setModalMovie(null);

  const totalPages = Math.ceil(totalResults / 10);

  return (
    <div className={darkMode ? "container" : "container light-mode"}>
      <h1 className="title">🎬 Movie Search App</h1>

      <button
        style={{ marginBottom: "20px" }}
        onClick={() => setDarkMode(!darkMode)}
      >
        {darkMode ? "Switch to Light Mode ☀️" : "Switch to Dark Mode 🌙"}
      </button>

      <div className="searchBox">
        <input
          type="text"
          placeholder="Search for movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button onClick={() => searchMovies(1)}>Search</button>
      </div>

      <div className="genreFilter">
        {["All", "Action", "Comedy", "Horror", "Adventure", "Thriller"].map(
          (genre) => (
            <button
              key={genre}
              className={query.toLowerCase() === genre.toLowerCase() ? "active" : ""}
              onClick={() => searchByGenre(genre)}
            >
              {genre}
            </button>
          )
        )}
      </div>

      {loading && <p className="loading">Loading...</p>}
      {error && <p className="error">{error}</p>}

      <div className="grid">
        {movies.map((movie) => (
          <div key={movie.imdbID} className="card" onClick={() => openModal(movie.imdbID)}>
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://via.placeholder.com/200x300?text=No+Image"
              }
              alt={movie.Title}
            />
            <h3>{movie.Title}</h3>
            <p>{movie.Year}</p>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => searchMovies(page - 1)} disabled={page === 1}>
            Prev
          </button>
          <span>
            Page {page} / {totalPages}
          </span>
          <button onClick={() => searchMovies(page + 1)} disabled={page === totalPages}>
            Next
          </button>
        </div>
      )}

      {modalMovie && (
        <div className="modalOverlay" onClick={closeModal}>
          <div className="modalContent" onClick={(e) => e.stopPropagation()}>
            <span className="modalClose" onClick={closeModal}>
              &times;
            </span>
            <h2>{modalMovie.Title}</h2>
            <p><strong>Year:</strong> {modalMovie.Year}</p>
            <p><strong>Genre:</strong> {modalMovie.Genre}</p>
            <p><strong>Actors:</strong> {modalMovie.Actors}</p>
            <p><strong>Plot:</strong> {modalMovie.Plot}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
