"""Plays the real game with real key presses and captures the moment a porter notices a gap.

Nothing in the game is changed or staged: the script only presses keys and watches the state.
Run: python tools/capture_readability.py
"""
import pathlib

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
FULL = ROOT / "out" / "readability-full.png"
SMALL = ROOT / "out" / "readability-400.png"
FRAME = 50  # milliseconds of game time between looks

STATE = """() => { const g = NM.current(), p = g.player, w = g.porters[0];
  return { t: +g.time.toFixed(1), x: Math.round(p.x), y: Math.round(p.y), carried: p.carrying.map(o => o.id),
    suspicion: g.porters.map(q => +q.suspicion.toFixed(2)), stop: w.stopIndex, py: Math.round(w.y),
    states: g.porters.map(q => q.state), noticed: g.porters.map(q => q.noticed && q.noticed.id),
    facing: g.porters.map(q => +q.facing.toFixed(2)), memory: g.porters.map(q => q.memory.length),
    offGap: w.noticed ? Math.abs(NM.sight.angleDifference(w.facing, NM.sight.angleBetween(w, w.noticed))) : 9 }; }"""

ROUTE = [
    ("wait", lambda s: s["stop"] == 2 and s["py"] > 460, "Grubb reaches the end of the round"),
    ("wait", lambda s: s["stop"] == 0 and s["py"] < 440, "Grubb walks back up"),
    ("walk", 440, 600),
    ("walk", 500, 505),
    ("walk", 500, 345),
    ("press", "e"),
    ("walk", 505, 505),
    ("walk", 674, 505),
    ("walk", 674, 450),
    ("wait", lambda s: s["noticed"][0] == "clock", "Grubb notices the clock is gone"),
    ("wait", lambda s: s["states"][0] == "Curious" and s["offGap"] < 0.05, "Grubb faces the gap"),
]


def play(page):
    held = set()

    def hold(*keys):
        for key in held - set(keys):
            page.keyboard.up(key)
        for key in set(keys) - held:
            page.keyboard.down(key)
        held.clear()
        held.update(keys)

    def step():
        page.clock.run_for(FRAME)
        return page.evaluate(STATE)

    def walk_to(x, y):
        state = page.evaluate(STATE)
        for _ in range(200):
            keys = []
            if abs(state["x"] - x) > 8:
                keys.append("d" if state["x"] < x else "a")
            if abs(state["y"] - y) > 8:
                keys.append("s" if state["y"] < y else "w")
            hold(*keys)
            if not keys:
                return state
            state = step()
        raise SystemExit(f"could not reach {x},{y}: {state}")

    def wait_until(test, what):
        for _ in range(1200):
            state = step()
            if test(state):
                return state
        raise SystemExit(f"never happened: {what}: {state}")

    for action, *details in ROUTE:
        if action == "walk":
            state = walk_to(*details)
        elif action == "press":
            page.keyboard.press(details[0])
            state = step()
        else:
            state = wait_until(*details)
        print(action, details[-1] if action == "wait" else details, state)


def main():
    FULL.parent.mkdir(exist_ok=True)
    problems = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.on("console", lambda m: problems.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: problems.append(str(e)))
        page.clock.install()
        page.goto((ROOT / "game" / "index.html").as_uri())
        try:
            play(page)
        finally:
            page.screenshot(path=str(FULL))
            print("console errors:", problems)
            browser.close()
    picture = Image.open(FULL)
    assert picture.size == (1280, 800), picture.size
    picture.resize((400, 250), Image.LANCZOS).save(SMALL)


if __name__ == "__main__":
    main()
