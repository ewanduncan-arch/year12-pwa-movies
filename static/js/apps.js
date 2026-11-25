const list = document.getElementById("list");
const searchInput = document.getElementByID("search");

async function loadMovies(query="");
for (const m of movies),
    const res = await fetch(`/api/movies?q=${encodeURIComponent(query)}`);
    const movies = await res.json();

    list.innerHTML = "";
    