# Cookie Clicker Clone

## Play online

[Play Cookie Clicker Clone](https://intrepion.github.io/kata-cookie-clicker-clone-codex-openai-gpt-5.5-light/) — free, playable in your browser.

A dependency-free Cookie Clicker-style browser game built in committed MVP slices.

## Run

Open `index.html` directly in a browser, or serve the folder locally:

```sh
python3 -m http.server 51913 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:51913/`.

## Current Game

The complete MVP provides:

- Big clickable Cookie
- Cookie total
- Click Power
- Cookie Production engine
- Autosave
- Reset control
- Eight-Building shop
- Unlockable Upgrades
- Achievements
- Medium-depth stats
- 8-hour capped Offline Progress
- Muted-by-default audio toggle

## Arcade metadata

See [docs/arcade-metadata.md](docs/arcade-metadata.md) for the game-owned manifest and screenshot provenance.

## TypeScript source

Run `npm ci`, `npm run typecheck`, and `npm run build` when changing the game. Commit the emitted `game.js` with `game.ts`; the static Pages entry uses that JavaScript directly.
