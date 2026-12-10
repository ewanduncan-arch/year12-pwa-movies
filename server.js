const Database = require("better-sqlite3");
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

const jsonFile = path.join(__dirname, "movie.json");

const database = JSON.parse(fs.readFileSync(jsonFile, "utf8"));

app.use("/static", express.static(path.join(__dirname, "static")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "templates", "index.html"));
});

app.get("/api/movie", (req, res) => {
  res.json(data_source.movies);
});

app.listen(PORT, () => {
  console.log("Server running at https://localhost:${PORT}");
});
