const BASE_URL = "http://www.omdbapi.com/?apiKey=59ade5c4";

const fetchMovies = async (query) => {
  try {
    const response = await fetch(`${BASE_URL}&s=${query}`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching movies:", error);
  }
};

const fetchMovieDetails = async (id) => {
  try {
    const response = await fetch(`${BASE_URL}&i=${id}&plot=full`);
    return await response.json();
  } catch (error) {
    console.error("Error fetching movie details:", error);
  }
};

const input = document.getElementById("titleInput");
const form = document.getElementById("searchForm");
const moviesContainer = document.getElementById("movie-cards");
const modal = document.getElementById("movieModal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");

let allMovies = [];


function renderMovies(movies) {
  if (!movies || movies.length === 0) {
    moviesContainer.innerHTML =
      "<p>Sorry! No movies found. Try another search.</p>";
    return;
  }

  const placeholder = "https://via.placeholder.com/250x350.png?text=No+Poster";

  const movieCards = movies
    .map(
      (movie) => `
    <div data-id="${movie.imdbID}" class="movie-card">
      <img src="${movie.Poster !== "N/A" ? movie.Poster : placeholder}" alt="${
        movie.Title
      } Poster"/>
      <h3>${movie.Title}</h3>
      <p>${movie.Year}</p>
    </div>
  `
    )
    .join("");

  moviesContainer.innerHTML = movieCards;
  attachCardListeners();
}

function attachCardListeners() {
  document.querySelectorAll(".movie-card").forEach((card) => {
    card.addEventListener("click", async () => {
      const movieId = card.getAttribute("data-id");
      const movieDetails = await fetchMovieDetails(movieId);

      modalBody.innerHTML = `
        <h2>${movieDetails.Title} (${movieDetails.Year})</h2>
        <img src="${
          movieDetails.Poster !== "N/A"
            ? movieDetails.Poster
            : "https://via.placeholder.com/200x300.png?text=No+Poster"
        }" alt="${movieDetails.Title} Poster"/>
        <p><strong>Genre:</strong> ${movieDetails.Genre}</p>
        <p><strong>Director:</strong> ${movieDetails.Director}</p>
        <p><strong>Actors:</strong> ${movieDetails.Actors}</p>
        <p><strong>Plot:</strong> ${movieDetails.Plot}</p>
      `;

      modal.style.display = "flex";
    });
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!input.value.trim()) return;

  moviesContainer.innerHTML = "<p>Please wait...</p>";
  const response = await fetchMovies(input.value);

  if (!response || !response.Search) {
    moviesContainer.innerHTML = "<p>No movies found. Try another search.</p>";
    return;
  }

  allMovies = response.Search;
  renderMovies(allMovies);

  localStorage.setItem("lastSearch", JSON.stringify(allMovies));
});

window.addEventListener("DOMContentLoaded", () => {
  const savedMovies = JSON.parse(localStorage.getItem("lastSearch"));
  if (savedMovies) {
    allMovies = savedMovies;
    renderMovies(allMovies);
  }
});

closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});
