# makefun-lantern-clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/zyxjody/makefun-lantern-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/zyxjody/makefun-lantern-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Lantern Clash — Koi vs Crane: a complete two-player fighting game that runs offline in a desktop browser. Two lantern spirits duel on a floating festival bridge at night: health bars, a round timer, best-of-three rounds, distinct moves with different reach and recovery, blocking, jumps, a super meter and a projectile special, hit-stop, hit sparks, synthesized sound, and a winner screen. Player 1 fights with WASD + F/G/H, Player 2 with the arrow keys + ./'. Press Enter to start, R for rematch, M to mute. A CPU opponent takes over Player 2 when nobody presses its keys.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network request: everything the game loads lives under `game/`. `main.ts` (Node 22, standard library only) hands the game in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4kchvzgy&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
