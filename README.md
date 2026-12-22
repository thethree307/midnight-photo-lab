# Midnight Photo Lab · 凌晨洗印店

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/thethree307/midnight-photo-lab/rank.svg)
![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/thethree307/midnight-photo-lab/reward.svg)


A single-room browser escape game. You are locked in a photo darkroom at 3am,
under red safelight. Read the drying photographs, open the storage cabinet's
dial lock, mix the right chemistry, develop the last roll of film, and work
out the door code from what the developed photo, the stopped clock, and the
shopkeeper's answering machine each tell you. The receipt number is a decoy.

## Play
Serve the `game/` folder with any static server and open `index.html`.
Offline, no network requests, mouse/touch.

## Structure
- `game/index.html` — room layout and dialogs
- `game/src/style.css` — darkroom styling
- `game/src/game.js` — state, locks, inventory, hints
- `game/room.jpg` — room artwork
- `main.ts` + `vendor/makefun-game.ts` — make.fun entry packaging
- `screenshots/` — gameplay screenshots
