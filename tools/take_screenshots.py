"""Retakes the four screenshots from the running game. They are saved exactly as Chrome shows them.

The job board is photographed after every job has been played, so its grades are really earned.
Run: python tools/take_screenshots.py [cover] [alarm] [lists]   (400 px copies for checking go to out/)
"""
import sys

from PIL import Image
from playwright.sync_api import Error as PageError

from driver import ROOT, Game

LIMIT = 256 * 1024
SHOTS = ROOT / "screenshots"

# In Lights Out: take the vase that Wick has lit, leave nothing in its place, and stand in the shadow
# the crate throws. Wick comes back with his lantern and sees that the vase is gone.
COVER = """function* (NM, current) {
    const shadow = { x: 866, y: 262 };
    const wick = () => current().porters[0];
    yield* PLANNER.waitUntil(current, () => wick().x < 420, 'Wick to go to the nursery', 200);
    yield* PLANNER.goTo(NM, current, { x: 930, y: 110 }, 62, 1);
    yield { hold: [], press: 'e' };
    yield* PLANNER.stroll(current, [{ x: 930, y: 262 }]);
    for (let i = 0; i < 12 && current().player.x > shadow.x; i++) yield { hold: ['shift', 'a'] };
    yield* PLANNER.waitUntil(current, () => wick().noticed, 'Wick to miss the vase', 200);
    yield { hold: [] };
    yield { hold: [] };
    yield { hold: [] };
}"""

# In the Last Sale: show yourself to Tarrow so the exit shuts, run back to the Sale floor, take the
# globe and stand in its place under the sheet while the twins come looking.
ALARM = """function* (NM, current) {
    for (let i = 0; i < 25; i++) yield { hold: [] };
    const globe = current().objects.find(o => o.id === 'globe');
    const away = p => Math.hypot(p.x - globe.x, p.y - globe.y);
    yield* PLANNER.goTo(NM, current, { x: 640, y: 66 }, 30); // the curtain
    yield* PLANNER.waitUntil(current, g => g.porters[0].x < 400 && Math.cos(g.porters[0].facing) < 0, 'the twins to go west', 400);
    yield* PLANNER.goTo(NM, current, { x: 590, y: 410 }, 60, 1);
    for (let i = 0; i < 100 && !current().shutFor; i++) yield { hold: current().player.y < 640 ? ['s'] : [] };
    yield* PLANNER.stroll(current, [{ x: 585, y: 405 }, { x: 515, y: 395 }]);
    yield { hold: [], press: 'e' };
    yield { hold: [], press: '1' };
    yield { hold: [], press: ' ' };
    if (!current().player.sheetedAt) throw new Error('not under the sheet');
    yield* PLANNER.waitUntil(current, g => g.shutFor > 1 && g.porters.filter(p => p.kind === 'pair' && p.state !== 'Calm' && away(p) > 110 && away(p) < 330).length > 1,
        'a search nearby', 75);
}"""


def save(game, name):
    path = SHOTS / f"{name}.png"
    path.unlink(missing_ok=True)
    path.with_suffix(".jpg").unlink(missing_ok=True)
    game.capture(path)
    if path.stat().st_size > LIMIT:  # make.fun's limit: let Chrome save a JPEG instead
        path.unlink()
        path = path.with_suffix(".jpg")
        for quality in (93, 88, 83, 78):
            game.capture(path, quality=quality)
            if path.stat().st_size <= LIMIT:
                break
    size = path.stat().st_size
    picture = Image.open(path)
    assert picture.size == (1280, 800), picture.size
    assert size <= LIMIT, f"{name} is {size} bytes"
    small = ROOT / "out" / f"{name}-400.png"
    small.parent.mkdir(exist_ok=True)
    picture.convert("RGB").resize((400, 250), Image.LANCZOS).save(small)
    print(f"{path}  {size // 1024} KiB")


def attempt(job, script):
    """Plays a script until it works: when the player is caught on the way, it starts the job again, a little later."""
    for tries in range(6):
        with Game() as game:
            game.press("Enter")
            game.choose_job(job)
            game.wait(700 * tries)
            try:
                game.follow(script)
            except PageError as problem:
                print("trying again:", str(problem).splitlines()[0])
                continue
            print(game.look())
            assert not game.problems, game.problems
            save(game, {"lights-out": "1-cover", "last-sale": "4-alarm"}[job])
            return
    raise SystemExit(f"no picture from {job}")


def take_lists():
    """Plays every job in one sitting, so every grade on the board was really earned in it."""
    with Game() as game:
        game.press("Enter")
        for job in game.page.evaluate("NM.jobList.map(j => j.id)"):
            game.choose_job(job)
            game.follow(f"ROUTES['{job}']")
            assert game.look()["won"], job
            game.press("j")
        save(game, "2-jobs")
        game.press("c")
        save(game, "3-codex")
        assert not game.problems, game.problems


TAKE = {"cover": lambda: attempt("lights-out", COVER), "alarm": lambda: attempt("last-sale", ALARM), "lists": take_lists}

if __name__ == "__main__":
    for name in sys.argv[1:] or TAKE:
        TAKE[name]()
