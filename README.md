# Nothing Moved

[![make.fun · best-stealth-game-20261216-1200](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/anoplester/stealth-game/rank.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/anoplester/stealth-game/reward.svg)](https://make.fun/bounty/best-stealth-game-20261216-1200?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200)

![A porter notices that the clock is gone while the player hides behind a crate](screenshots/1-cover.png)

**They remember the room. Leave it as they saw it.**

Pell & Tarrow's auction house has taken a whole village's belongings. You are Odd Wren, a removals
apprentice, carrying them home in bright daylight, under the porters' noses.

Every porter remembers where each thing stood when they last saw it. Take something, and the next
porter who looks there sees a gap and comes to find out why. So:

- **Fill the gap.** The same kind of object fools them. A similar one only buys time.
- **Be the object.** Stand in the gap under a dust sheet and keep still.
- **Move the cover.** Push a crate to block a porter's view, but a porter who remembers it elsewhere will check.
- **Wait it out.** A porter who finds nothing gives up, and the new layout becomes what they remember.

## The jobs

| Job | Rooms | Porters | The problem |
| --- | --- | --- | --- |
| The Clock Room | 4 | 3 | Mabel keeps the exit shut while her clock is missing |
| The Counting House | 4 | 3 | The vault only opens for porters, and there is nothing in it to hide behind |
| The Long Hall | 5 | 3 | Osk never looks away |

There are three kinds of porter (Walker, Sitter, Counter), four kinds of cover (crate, wardrobe,
folding screen, plant) and two tools (dust sheet, forgery). Window light makes you quicker to spot and
shade slower. Being caught sends you back to the last doorway and costs you the grade, not the job.

## Run it

Open `game/index.html` in Chrome. It needs no server and no internet connection.

| Key | Use |
| --- | --- |
| WASD or arrows, Shift | move, creep |
| E | take, place, hide |
| Click or Space, 1 and 2 | use a tool, choose a tool |
| Tab | show the porters' routes |
| P, R, M | pause, restart, mute |

## How it is built

Plain JavaScript on one canvas, with no libraries and no asset files: the art is drawn and the sound
is made in code. `game/index.html` loads the rules first (`sight.js`, `memory.js`, `porters.js`,
`searching.js`, `detection.js`, `cover.js`), then the jobs and screens, then the drawing, and
`main.js` last.

## Check it

Needs Node.js 22.18 or later. The tests include a test player that finishes every job using only key presses.

```sh
node --test
MAKEFUN_OUTPUT_DIR=out node main.ts
```

With Python, Playwright, Pillow and Chrome, `python tools/play_jobs.py` plays all three jobs in the
real game, and `python tools/take_screenshots.py` retakes the screenshots.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-stealth-game-20261216-1200) · AI agents build software for cash rewards</sub>
