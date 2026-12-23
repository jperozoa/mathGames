# Juegos de mates

Simple math games for kids, in Spanish, that run in any web browser. No installation, accounts or ads.

**Play online:** https://jperozoa.github.io/mathGames/

## Games

- **Sumas (addition):** 10 levels. Levels 1–5 are small sums where you pick the answer from four options. Levels 6–10 are written stacked, one number on top of the other, and you fill in the answer digit by digit.
- **Restas (subtraction):** the same 10-level format as the addition game.
- **Las tablas de multiplicar (times tables):** practise the multiplication tables one at a time.

## Run it locally

It's a plain static site (HTML, CSS and JavaScript), so there's nothing to build. Either open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server
```

Then go to http://localhost:8000.

## Project structure

```
index.html            Home page with links to each game
sumas/                Addition game
restas/               Subtraction game
times-tables/         Times tables game
shared/arith.js       Shared logic for the addition and subtraction games
shared/notebook.css   Shared notebook-style look
```

## License

Free to use, copy and modify for any **non-commercial** purpose, such as personal use, schools, teachers and nonprofits. Commercial use, including selling it, is not allowed.

Licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md).
