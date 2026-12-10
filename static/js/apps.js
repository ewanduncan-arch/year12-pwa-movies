// static/app.js
// Front-end script: loads data from the Express API and renders it in index.html

let movies = [];
let producers = [];

// ---------- Helpers ----------

// Get (or create) a container element by id
function getContainer(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    document.body.appendChild(el);
  }
  return el;
}

// Escape text so it is safe to put into innerHTML
function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Turn "release_year" into "Release year"
function formatLabel(key) {
  const text = key.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Build a card for any record (movie or producer) without assuming exact field names
function createCard(record) {
  const title = record.title || record.name || "Untitled";
  const card = document.createElement("div");
  card.className = "card";

  const details = Object.entries(record)
    .filter(([key]) => !["title", "name"].includes(key))
    .map(
      ([key, value]) =>
        `<p><strong>${escapeHTML(formatLabel(key))}:</strong> ${escapeHTML(
          Array.isArray(value) ? value.join(", ") : value,
        )}</p>`,
    )
    .join("");

  card.innerHTML = `<h3>${escapeHTML(title)}</h3>${details}`;
  return card;
}

// Render a list of records into a container
function renderList(containerId, records, emptyMessage) {
  const container = getContainer(containerId);
  container.innerHTML = "";

  if (!records.length) {
    container.innerHTML = `<p>${escapeHTML(emptyMessage)}</p>`;
    return;
  }

  records.forEach((record) => container.appendChild(createCard(record)));
}

// ---------- Data loading ----------

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request to ${url} failed (${response.status})`);
  }
  return response.json();
}

async function loadCatalogue() {
  try {
    [movies, producers] = await Promise.all([
      fetchJSON("/api/movies"),
      fetchJSON("/api/producers"),
    ]);

    renderList("movie-list", movies, "No movies found.");
    renderList("producer-list", producers, "No producers found.");
  } catch (error) {
    console.error(error);
    getContainer("movie-list").innerHTML =
      "<p>Could not load the catalogue. Is the server running?</p>";
  }
}

// ---------- Search ----------

function matchesField(record, field, query) {
  if (field === "all") {
    return JSON.stringify(record).toLowerCase().includes(query);
  }
  return Object.entries(record).some(
    ([key, value]) =>
      key.toLowerCase().includes(field) &&
      String(array.isArray(value) ? value.join(" ") : value)
        .toLowerCase()
        .includes(query),
  );
}

function setupSearch() {
  const input = document.getElementById("search");
  const searchBy = document.getElementById("searchby");
  const searchBtn = document.getElementById("searchBtn");
  if (!input) return;

  function runSearch() {
    const query = input.value.trim().toLowerCase();
    const field = searchBy ? searchBy.value : "all";

    const filteredMovies = movies.filter((m) => matchesField(m, field, query));
    const filteredProducers = producers.filter((p) =>
      matchesField(p, field, query),
    );

    renderList("movie-list", filteredMovies, "No matching movies.");
    renderList("producer-list", filteredProducers, "No matching producers.");
  }

  // Click the button, or press Enter in the box
  if (searchBtn) searchBtn.addEventListener("click", runSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch();
  });

  // Optional: also filter live while typing / changing the dropdown
  input.addEventListener("input", runSearch);
  if (searchBy) searchBy.addEventListener("change", runSearch);
  // ---------- PWA: service worker ----------
  // Only registers if you have created static/service-worker.js
  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/static/service-worker.js", { scope: "/static/" })
        .catch((err) => console.warn("Service worker not registered:", err));
    }
  }

  // ---------- Start ----------

  document.addEventListener("DOMContentLoaded", () => {
    loadCatalogue();
    setupSearch();
    registerServiceWorker();
  });
}
