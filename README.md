# Mabel and the Lighthouse Lamp

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Indanidine/mabel-lighthouse-lamp/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Indanidine/mabel-lighthouse-lamp/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A tiny original point-and-click puzzle game. Mabel, a lighthouse keeper's
apprentice, has one lamplit room and one dark night: light the great lamp
before the ships lose their way home.

## How to play

- **Mouse:** click a glowing hotspot and Mabel walks over to use it.
  Click empty floor to walk there. Click an inventory slot to inspect it.
- **Keyboard:** Tab / ← / → cycle the hotspots, Enter uses the focused one,
  1–3 select an inventory item, Space starts, R restarts.
- **The puzzle:** the sea chest is locked (Brass Key) and hides a Flint
  Striker; the wall lantern needs the flint before it will burn; the great
  lamp needs lamp oil — and enough light to see its gauge. Three hotspots,
  three small victories, one lit lighthouse.

## The game

- Static files under `game/` — no build step, no network requests, no
  libraries. Open `game/index.html` from any static server.
- Title screen, live play with a dialogue box and inventory strip, and a
  win screen with time, clicks and puzzles solved. Press R to play again.
- Screenshots are staged from the real game (`?shot=start|play|puzzle|end`
  drives the real rules forward) and live in `screenshots/`.

## Files

- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` (Node 22, standard library only).
- `serve.ts` — tiny local static server for `game/` on port 8080.
- `game/src/` — `config.js` (tuning, palette, dialogue), `state.js` (rules),
  `render.js` (all canvas painting), `input.js`, `shots.js`, `main.js`.
- `vendor/makefun-game.ts` — the make.fun dossier library.
- `LICENSE` — MIT.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
