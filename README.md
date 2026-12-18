# Nothing Moved

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/anoplester/stealth-game/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/anoplester/stealth-game/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

![At night a porter's lantern shows that the vase is gone, while the player hides in the shadow of a crate](screenshots/1-cover.jpg)

**They remember the room. Leave it as they saw it.**

Pell & Tarrow's auction house has taken a whole village's belongings. You are Odd Wren, a removals
apprentice, carrying them home under the porters' noses: four houses in bright daylight, and the last one at night.

Every porter remembers where each thing stood when they last saw it. Take something, and the next
porter who looks there sees a gap and comes to find out why. So:

- **Fill the gap.** The same kind of object fools them. A similar one only buys time.
- **Be the object.** Stand in the gap under a dust sheet and keep still.
- **Move the cover.** Push a crate to block a porter's view, but a porter who remembers it elsewhere will check.
- **Wait it out.** A porter who finds nothing gives up, and the new layout becomes what they remember.

## The night rule

In Midnight House the porters carry lanterns, and the beam is what they see. **They remember only what
their own lantern has lit.** Something still in the dark can be taken and nobody will miss it. Something
that was lit gets a dashed "was here" outline, and they notice if it is gone. So be there before the
light, shut a door on it, or let the sleeper sleep.

## The jobs

15 jobs in 5 houses, with 63 rooms and 46 porters. Each job adds one new problem.

| | House | Job | Rooms | Porters | The problem |
| --- | --- | --- | --- | --- | --- |
| 1 | Plum House | The Front Parlour | 3 | 2 | Fill each gap with a match |
| 2 | Plum House | The Clock Room | 4 | 3 | Mabel keeps the exit shut while her clock is missing |
| 3 | Plum House | The Long Hall | 5 | 3 | Osk never looks away; walk behind a pushed crate |
| 4 | Fern House | The Palm Court | 4 | 2 | No cover near the lamp, so become the lamp under a dust sheet |
| 5 | Fern House | The Counting House | 4 | 3 | The vault only opens for porters, and Quill counts what is inside |
| 6 | Fern House | The Ballroom | 4 | 3 | Bright windows and only curtains to stand in |
| 7 | Harbour House | The Night Shift | 4 | 4 | Two sleepers wake at footsteps; creep past them |
| 8 | Harbour House | The Signal Room | 4 | 3 | Bosun never leaves, unless a wind-up bird sings |
| 9 | Harbour House | The Music Room | 4 | 4 | Squeeze between two sleepers and loud pianos in felt shoes |
| 10 | Marigold House | The Twins | 4 | 3 | Two porters, one memory, and the second looks behind |
| 11 | Marigold House | The Spring Clean | 5 | 3 | The globe is always watched, until Dab moves it |
| 12 | Marigold House | The Last Sale | 5 | 4 | Four things to carry home; the chest and the teapot beside the exit keeper have no spare, so forge both |
| 13 | Midnight House | Lights Out | 4 | 2 | Take things before a lantern lights them |
| 14 | Midnight House | The Moon Gallery | 4 | 3 | Wedge the door so the light never reaches the chest |
| 15 | Midnight House | The Midnight Count | 5 | 4 | A sleeper has no light: creep to the chest, and forge the exit keeper's clock |

- **Porters (6 kinds):** Walker, Sitter, Counter, Dozer, Pair, Polisher.
- **Cover (6 kinds):** crate, wardrobe, folding screen, plant, piano, curtain.
- **Tools (5):** dust sheet, forgery, wind-up bird, felt shoes, door wedge.

Window light and moonlight make you quicker to spot, and shade slower. Being seen shuts the exit for a while; hide
and they give up. A porter who keeps the exit also shuts it while they are wary. Being caught sends you back to the last doorway and costs you the grade, not the job.

![The job board: every job, with the grade earned in it](screenshots/2-jobs.jpg)

## Run it

Open `game/index.html` in Chrome. It needs no server and no internet connection.

| Key | Use |
| --- | --- |
| WASD or arrows, Shift | move, creep |
| E | take, place, hide |
| Click or Space, 1 to 3 | use a tool, choose a tool |
| Tab | show the porters' routes and names, and what the marks mean |
| C | codex, from the job board or while paused |
| P, R, M | pause, restart, mute |

## How it is built

Plain JavaScript on one canvas, with no libraries and no asset files: the art is drawn and the sound
is made in code. `game/index.html` loads, in this order:

1. the rules, one file each: `porter-memory.js`, `night-memory.js`, `vision-cones.js`, `patrols.js`, `searching.js`,
   `detection.js`, `noise.js`, `pair.js`, `polisher.js`, `cover.js`, `light.js`, `tools.js`
2. the five houses (`house-1-plum.js` to `house-5-midnight.js`), put together by `houses.js`
3. the player, the keys, the screens and the sound
4. the drawing (`draw-*.js`), and `main.js` last

## Check it

Needs Node.js 22.18 or later. The tests include a test player that finishes every job using only key presses.

```sh
node --test
MAKEFUN_OUTPUT_DIR=out node main.ts
```

With Python, Playwright, Pillow and Chrome, `python tools/play_jobs.py` plays all fifteen jobs in the
real game, and `python tools/take_screenshots.py` retakes the screenshots.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
