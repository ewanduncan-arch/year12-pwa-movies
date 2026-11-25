import sqlite3
import json

conn = sqlite3.connect("/workspaces/year12-pwa-movies/database/data_source.db")
conn.row_factory = sqlite3.Row

cursor = conn.cursor()

cursor.execute("""
    SELECT
        Movies.Movie_id,
        Movies.Name,
        Movies.Release_date,
        Movies.Budget,
        Movies.Box_office_gross,
        Movies.Marketing_cost,
        Movies.Director_id AS Directors_id
    FROM Movies
    LEFT JOIN Directors
    ON Movies.Director_id = Directors.Directors_id
""")

movies = [dict(row) for row in cursor.fetchall()]

with open("movie.json", "w", encoding="utf-8") as file:
    json.dump(movies, file, indent=4, ensure_ascii=False)

conn.close()

print("Movies and producers exported successfully!")
