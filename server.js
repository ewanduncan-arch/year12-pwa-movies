const Database = require("better-sqlite3");
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const port = 3000;

const jsonFile = path.join(__dirname, "movie.json");
