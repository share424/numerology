# Numerology

One static web app in HTML, CSS and vanilla JavaScript. No build step, no install.

```sh
python3 -m http.server 8000      # then http://localhost:8000/
node --test tests/*.test.js      # calculation and explanation tests (Node 18+)
```

Serve it over HTTP: the Numerology texts are loaded with `fetch` from `databases/*.json`.
Opened directly as a file, the TARAMANI screens still work, and the Numerology screen shows its
numbers but not its texts.

## Screens

The home page has one form (name and birth date) shared by the single-person screens.

| Menu group | Screens | Needs |
| --- | --- | --- |
| Numerology (English) | Destiny, Soul & Personality (`#numerology`) | Name |
| TARAMANI (Indonesian) | `#angka-nama`, `#angka-lahir`, `#catur-argaksan`, `#mayor-minor`, `#harani`, `#angka-peristiwa`, `#rangkuman` | Name and birth date |
| Dua Orang (Indonesian) | `#cinta`, `#usaha` | Their own two-person form |

The two systems calculate differently (for example, letter groups and reduction), so their numbers
for the same name are not expected to match.

Old links keep working: `taramani.html#...` redirects to `index.html#...`. A link to a screen that
needs data opens the home form with a message. Nothing is saved; reloading clears the form.

## Files

- `index.html`: the app
- `taramani/app.js`: navigation for all screens, and the TARAMANI screens
- `taramani/calc.js`: TARAMANI rules
- `taramani/explain.js`: symbolic explanations shared by the TARAMANI screens. Texts with a page number
  paraphrase Ravindra Kumar or Cheiro; the rest were written for the web version (see `docs/taramani.md`)
- `script.js`: the Numerology screen; rules in `digit.js`, `letter.js`, `destiny.js`, `soul.js`, `personality.js`
- `taramani/style.css`: styling for the whole app

Details, evidence and open questions for the Android port: [docs/taramani.md](docs/taramani.md).
