"""Retakes the four screenshots from the running game. They are saved exactly as Chrome shows them.

It plays all three jobs first, so the grades on the job list are ones it really earned.
Run: python tools/take_screenshots.py   (small 400 px copies for checking go to out/)
"""
import sys

from PIL import Image
from playwright.sync_api import Error as PageError

from driver import ROOT, Game

LIMIT = 256 * 1024
SHOTS = ROOT / "screenshots"

# Hide behind the crate until a rehearsal on a copy of the game says that Grubb will be the one
# to notice. Then take the clock for real, put nothing in its place, and get back behind the crate.
COVER = """function* (NM, current) {
    const crate = { x: 758, y: 466 }, near = { x: 712, y: 506 };
    const dash = function* (now) {
        yield* PLANNER.stroll(now, [{ x: 606, y: 500 }, { x: 600, y: 370 }]);
        yield { hold: [], press: 'e' };
        yield* PLANNER.stroll(now, [{ x: 606, y: 500 }, crate]);
        for (let i = 0; i < 30 && !now().porters.some(p => p.noticed); i++) yield { hold: [] };
        yield { hold: [] };
        yield { hold: [] };
    };
    yield* PLANNER.goTo(NM, current, near, 40);
    yield* PLANNER.stroll(current, [near]);
    const why = {};
    for (let i = 0; ; i++) {
        if (i > 1500) throw new Error('no good moment ' + JSON.stringify(why));
        const { game } = PLANNER.rehearse(NM, current(), dash);
        const [grubb, mabel, tilda] = game.porters;
        if (grubb.noticed && mabel.state === 'Calm' && tilda.state === 'Calm' && !game.porters.some(p => p.seesPlayer)) break;
        const key = `grubb ${!!grubb.noticed} mabel ${mabel.state} tilda ${tilda.state} seen by ${game.porters.map(p => p.seesPlayer)}`;
        why[key] = (why[key] || 0) + 1;
        yield { hold: [] };
    }
    yield* dash(current);
}"""

# Take a lamp, let Osk see you so the exit shuts, then stand in the lamp's place under the sheet.
ALARM = """function* (NM, current) {
    const lamp = { x: 250, y: 700 };
    const away = p => Math.hypot(p.x - lamp.x, p.y - lamp.y);
    yield* PLANNER.goTo(NM, current, lamp, 60);
    yield { hold: [], press: 'e' };
    yield* PLANNER.goTo(NM, current, { x: 176, y: 345 }, 24);
    for (let i = 0; i < 60 && !current().shutFor; i++) yield { hold: ['d'] };
    yield* PLANNER.goTo(NM, current, lamp, 60, 2);
    yield { hold: [], press: ' ' };
    yield* PLANNER.waitUntil(current, g => g.shutFor > 1 && g.porters.some(p => p.state === 'Searching' && away(p) > 130 && away(p) < 420),
        'a search nearby', 60);
}"""


def save(game, name):
    path = SHOTS / f"{name}.png"
    path.with_suffix(".jpg").unlink(missing_ok=True)
    game.capture(path)
    if path.stat().st_size > LIMIT:  # make.fun's limit: let Chrome save a JPEG instead
        path.unlink()
        path = path.with_suffix(".jpg")
        game.capture(path, quality=93)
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
    for attempt in range(5):
        try:
            game.follow(COVER)
            break
        except PageError as problem:  # caught on the way: start the job again, a little later
            print("trying again:", str(problem).splitlines()[0])
            game.hold()
            game.press("r")
            game.wait(700 * (attempt + 1))
    else:
        raise SystemExit("no cover picture")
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
