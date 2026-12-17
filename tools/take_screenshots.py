"""Retakes the four screenshots from the running game. They are saved exactly as Chrome shows them.

It plays all three jobs first, so the grades on the job list are ones it really earned.
Run: python tools/take_screenshots.py   (small 400 px copies for checking go to out/)
"""
import sys

from PIL import Image

from driver import ROOT, Game

LIMIT = 256 * 1024
SHOTS = ROOT / "screenshots"

# Take the clock, put nothing in its place, and hide behind the crate until Grubb comes round.
COVER = """function* (NM, current) {
    const grubb = () => current().porters[0], mabel = () => current().porters[1];
    const behindCrate = { x: 762, y: 500 };
    yield* PLANNER.goTo(NM, current, behindCrate, 24);
    yield* PLANNER.waitUntil(current, () => %s, 'a good moment', 900);
    yield* PLANNER.goTo(NM, current, { x: 560, y: 330 }, 62, 2);
    yield { hold: [], press: 'e' };
    yield* PLANNER.goTo(NM, current, behindCrate, 24);
    yield* PLANNER.waitUntil(current, g => g.porters.some(p => p.noticed), 'someone to notice', 200);
    for (let i = 0; i < 3; i++) yield { hold: [] };
}"""

# Take a lamp, let Osk see you so the exit shuts, then stand in the lamp's place under the sheet.
ALARM = """function* (NM, current) {
    const lamp = { x: 300, y: 742 };
    yield* PLANNER.goTo(NM, current, lamp, 60);
    yield { hold: [], press: 'e' };
    yield* PLANNER.goTo(NM, current, { x: 176, y: 345 }, 24);
    for (let i = 0; i < 60 && !current().shutFor; i++) yield { hold: ['d'] };
    yield* PLANNER.goTo(NM, current, lamp, 60, 2);
    yield { hold: [], press: ' ' };
    yield* PLANNER.waitUntil(current, g => g.porters.some(p => p.state === 'Searching'), 'a search', 200);
    for (let i = 0; i < 2; i++) yield { hold: [] };
}"""


def save(game, name):
    path = SHOTS / f"{name}.png"
    game.capture(path)
    size = path.stat().st_size
    picture = Image.open(path)
    assert picture.size == (1280, 800), picture.size
    assert size <= LIMIT, f"{name} is {size} bytes"
    small = ROOT / "out" / f"{name}-400.png"
    small.parent.mkdir(exist_ok=True)
    picture.convert("RGB").resize((400, 250), Image.LANCZOS).save(small)
    print(f"{path}  {size // 1024} KiB")


def to_job_list(game):
    game.press("p")
    game.press("j")


def take_cover(game):
    game.press("1")
    game.follow(COVER % "mabel().stopIndex === 1 && mabel().wait > 0 && grubb().stopIndex === 2 && grubb().x > 235 && grubb().x < 400")
    state = game.look()
    print(state)
    save(game, "1-cover")
    to_job_list(game)


def take_alarm(game):
    game.press("3")
    game.follow(ALARM)
    print(game.look())
    save(game, "4-alarm")
    to_job_list(game)


def take_lists(game):
    game.press("1")
    for job in ("clock-room", "counting-house", "long-hall"):
        game.follow(f"ROUTES['{job}']")
        assert game.look()["won"]
        game.press("Enter")
    save(game, "2-jobs")
    game.press("c")
    save(game, "3-codex")
    game.press("c")


if __name__ == "__main__":
    wanted = sys.argv[1:] or ["lists", "cover", "alarm"]
    with Game() as game:
        game.press("Enter")
        for name in wanted:
            {"lists": take_lists, "cover": take_cover, "alarm": take_alarm}[name](game)
        assert not game.problems, game.problems
