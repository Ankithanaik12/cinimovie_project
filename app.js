const OMDB_API_KEY = "ef5b4564";

// DOM Elements
const loginView = document.getElementById("login-view");
const movieView = document.getElementById("movie-view");
const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginError = document.getElementById("login-error");

const userGreeting = document.getElementById("user-greeting");
const logoutBtn = document.getElementById("logout-btn");

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const movieResults = document.getElementById("movie-results");
const searchError = document.getElementById("search-error");
const loading = document.getElementById("loading");

let currentUser = null;

// Initialize app checking if user is already logged in securely
function init() {
  const savedUser = sessionStorage.getItem("currentUser");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
    showMovieView();
  }
}

// Login Logic
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("hidden");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  try {
    const response = await fetch("users.json");
    if (!response.ok) throw new Error("Could not fetch user database.");
    const users = await response.json();

    // Check credentials explicitly based on JSON file
    const validUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (validUser) {
      currentUser = validUser;
      sessionStorage.setItem("currentUser", JSON.stringify(validUser));
      loginForm.reset();
      showMovieView();
    } else {
      loginError.textContent = "Invalid email or password";
      loginError.classList.remove("hidden");
    }
  } catch (err) {
    console.error(err);
    loginError.textContent = "An error occurred while logging in.";
    loginError.classList.remove("hidden");
  }
});

// Logout Logic
logoutBtn.addEventListener("click", () => {
  currentUser = null;
  sessionStorage.removeItem("currentUser");
  movieResults.innerHTML = "";
  searchInput.value = "";
  showLoginView();
});

// View Toggles
function showMovieView() {
  loginView.classList.remove("active");
  setTimeout(() => {
    loginView.classList.add("hidden");
    movieView.classList.remove("hidden");
    // force layout reflow
    void movieView.offsetWidth;
    movieView.classList.add("active");
    userGreeting.textContent = `Hello, ${currentUser.name}!`;
  }, 500); // match transition duration
}

function showLoginView() {
  movieView.classList.remove("active");
  setTimeout(() => {
    movieView.classList.add("hidden");
    loginView.classList.remove("hidden");
    void loginView.offsetWidth;
    loginView.classList.add("active");
  }, 500);
}

// Search Logic
searchForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const query = searchInput.value.trim();
  if (!query) return;

  searchError.classList.add("hidden");
  movieResults.innerHTML = "";
  loading.classList.remove("hidden");

  try {
    const response = await fetch(`https://www.omdbapi.com/?t=${encodeURIComponent(query)}&apikey=${OMDB_API_KEY}`);
    const data = await response.json();

    loading.classList.add("hidden");

    if (data.Response === "True") {
      // Pass the single movie object inside an array to renderMovies
      renderMovies([data]);
    } else {
      searchError.textContent = data.Error === "Movie not found!" ? "Movie not found" : data.Error;
      searchError.classList.remove("hidden");
    }
  } catch (err) {
    console.error(err);
    loading.classList.add("hidden");
    searchError.textContent = "Failed to fetch movies. Please check your connection.";
    searchError.classList.remove("hidden");
  }
});

function renderMovies(movies) {
  movieResults.innerHTML = "";
  movies.forEach(movie => {
    const card = document.createElement("div");
    card.className = "card";

    // Fallback image if poster is N/A
    const posterSrc = movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/300x450/eeeeee/333333?text=No+Poster";

    card.innerHTML = `
      <img src="${posterSrc}" alt="${movie.Title} Poster" loading="lazy">
      <div class="card-title">${movie.Title}</div>
      <div class="card-year">${movie.Year}</div>
    `;
    movieResults.appendChild(card);
  });
}

// Check initial state
init();
