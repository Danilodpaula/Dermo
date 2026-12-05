# Dermo

A Portuguese word-guessing game in the Wordle family, with an original hand-drawn look and its own game rules.

![Dermo home screen](docs/screenshot.png)

## Features

- Guess a 5-letter Portuguese word in 6 tries, with accent-aware letters (À, Á, Â, Ã, Ç, É, Ê, Í, Ó, Ô, Õ, Ú).
- **Easy and hard modes**, with lives and a countdown timer.
- **Hand-drawn UI**: every letter, number, icon and tile is an original SVG with animated variants (see `figma/` for the source screens).
- **Curated dictionary**: 8,591 accepted guesses and 1,000 everyday answers generated from the [`fserb/pt-br`](https://github.com/fserb/pt-br) corpus (MIT), filtering out negative words, places, names, brands and loanwords. Generation and validation scripts are in `scripts/`.
- Optional ambient music with an on/off toggle.

## Stack

React 19 · TypeScript · Vite · Styled Components · ESLint

## Run locally

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-check and build for production |
| `npm test` | Validate the dictionary lists |
| `npm run dictionary:generate` | Regenerate the word lists from the corpus |
| `npm run lint` | Lint the code |

### Music

Audio tracks are not included in the repository. To enable ambient music, drop an `.mp3`, `.ogg` or `.wav` you have the rights to into `src/music/` (the folder is gitignored for audio). Without a track the game runs silently.
