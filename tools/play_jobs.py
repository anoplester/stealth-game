"""Plays every job from start to exit with real keys, one unbroken session for each house, and checks
being caught, restarting, near misses and the alarm calming down.

Run: python tools/play_jobs.py            every part, a few at a time, each in its own Chrome
     python tools/play_jobs.py house-1    only the named parts
"""
import concurrent.futures
import subprocess
import sys

from driver import Game

TIME_LIMIT = 240  # seconds for one part; a part that hangs is stopped and counts as failed
AT_ONCE = 5


def play_house(game, house):
    """One unbroken session: start the house's first job from the board, then press Enter after every win."""
    game.press("Enter")
    ids = game.page.evaluate("house => NM.jobList.filter(j => j.house === house).map(j => j.id)", house)
    game.choose_job(ids[0])
    for job in ids:
        started = game.look()
        assert started["time"] < 0.3 and started["carrying"] == [], started
        game.follow(f"ROUTES['{job}']")
        result = game.look()
        assert result["won"] and result["screen"] == "won", result
        print(f"PASS  {result['job']}: grade {result['grade']}, {result['time']} s, carried {len(result['carrying'])}, "
              f"gaps noticed {result['noticed']}, alarms {result['alarms']}, caught {result['caught']}", flush=True)
        game.press("Enter")  # next job, or the job board after the last
    grades = game.page.evaluate("() => NM.screens.state.best")
    assert set(ids) <= set(grades), grades
    print("PASS  job board shows grades:", "".join(grades[job] for job in ids))


def check_caught_and_restart(game):
    """Walks up to Grubb in plain sight until caught, then uses both ways back."""
    game.press("Enter")
    game.choose_job("clock-room")
    chase = """function* (NM, current) {
        yield* PLANNER.stroll(current, [{ x: 250, y: 655 }, { x: 120, y: 655 }, { x: 120, y: 385 }]);
        for (let i = 0; i < 400; i++) {
            const p = current().player, to = current().porters[0], keys = [];
            if (Math.abs(to.x - p.x) > 12) keys.push(to.x > p.x ? 'd' : 'a');
            if (Math.abs(to.y - p.y) > 12) keys.push(to.y > p.y ? 's' : 'w');
            yield { hold: keys };
        } }"""
    assert game.follow(chase, until=lambda s: s["screen"] == "caught"), game.look()
    caught = game.look()
    print(f"PASS  caught after {caught['time']} s, alarms {caught['alarms']}")
    game.press("e")
    game.wait(100)
    back = game.look()
    assert back["screen"] == "play" and back["caught"] == 1 and all(p["state"] == "Calm" for p in back["porters"]), back
    print(f"PASS  back at the last doorway ({back['x']}, {back['y']}), porters calm")
    game.press("r")
    fresh = game.look()
    assert fresh["time"] < 0.2 and fresh["caught"] == 0 and fresh["carrying"] == [], fresh
    print("PASS  restart gives a fresh job")


def check_near_miss(game):
    """Lets Osk half-see the player, then steps back behind the wall before Osk is sure."""
    game.press("Enter")
    game.choose_job("long-hall")
    peep = """function* (NM, current) { yield* PLANNER.goTo(NM, current, { x: 176, y: 345 }, 24);
        for (let i = 0; i < 60 && current().porters[0].suspicion < 0.2; i++) yield { hold: ['d'] };
        for (let i = 0; i < 60; i++) yield { hold: ['a'] }; }"""
    assert game.follow(peep, until=lambda s: s["nearMisses"] > 0), game.look()
    seen = game.look()
    assert seen["alarms"] == 0 and seen["caught"] == 0, seen
    heading = game.page.evaluate("NM.drawPanel.currentNews(NM.current()).heading")
    assert heading == "NEAR MISS", heading
    print(f"PASS  near miss after {seen['time']} s; the panel says {heading}")


def check_alarm_recovery(game):
    """Steps into Osk's view until the alarm rings, hides, waits for calm, then finishes the job."""
    game.press("Enter")
    game.choose_job("long-hall")
    show = """function* (NM, current) { yield* PLANNER.goTo(NM, current, { x: 176, y: 345 }, 24);
        for (let i = 0; i < 60; i++) yield { hold: ['d'] }; }"""
    assert game.follow(show, until=lambda s: s["shutFor"] > 0), game.look()
    print("PASS  alarm rang and shut the exit:", game.look()["shutFor"], "s left")
    witness = game.page.evaluate("NM.current().seenBy")
    moods = []  # what the panel shows for the porter who saw the player, all through the alarm

    def watch(state):
        if state["shutFor"] > 0:
            moods.append(next(p["state"] for p in state["porters"] if p["name"] == witness))
        return False

    hide = """function* (NM, current) { yield* PLANNER.goTo(NM, current, { x: 470, y: 620 }, 34);
        yield { hold: [], press: 'e' };
        yield* PLANNER.waitUntil(current, g => g.shutFor === 0 && g.porters.every(p => p.state === 'Calm'), 'calm', 400);
        window.calmAt = current().time; // then stay in the wardrobe until both walkers are far off
        yield* PLANNER.waitUntil(current, g => g.porters[1].stopIndex === 0 && g.porters[1].x > 330 && g.porters[2].x > 620, 'Pim and Ada to leave', 1500);
        yield { hold: [], press: 'e' }; }"""
    game.follow(hide, until=watch)
    assert moods and 'Calm' not in moods, moods
    print(f"PASS  {witness} was never calm during the alarm: {sorted(set(moods))}")
    calm = game.look()
    assert calm["caught"] == 0 and calm["shutFor"] == 0, calm
    print(f"PASS  hid until calm at {game.page.evaluate("window.calmAt").__round__(1)} s without being caught; the exit is open again")
    game.follow("ROUTES['long-hall']")
    result = game.look()
    assert result["won"], result
    print(f"PASS  finished the job after the alarm: grade {result['grade']}, {result['time']} s")


CHECKS = {"caught": check_caught_and_restart, "near-miss": check_near_miss, "alarm": check_alarm_recovery}


def run_part(name):
    with Game() as game:
        if name.startswith("house-"):
            play_house(game, int(name[6:]) - 1)
        else:
            CHECKS[name](game)
        assert not game.problems, game.problems
        print("PASS  no console problems")


def run_in_own_chrome(name):
    """Returns (name, worked, what it printed)."""
    try:
        done = subprocess.run([sys.executable, __file__, "--one", name], capture_output=True, text=True, timeout=TIME_LIMIT)
        return name, done.returncode == 0, done.stdout + done.stderr[-1500:]
    except subprocess.TimeoutExpired as late:
        return name, False, f"{(late.stdout or b'').decode()}STOPPED after {TIME_LIMIT} s"


def all_parts():
    with Game() as game:
        houses = game.page.evaluate("new Set(NM.jobList.map(j => j.house)).size")
    return [f"house-{n + 1}" for n in range(houses)] + list(CHECKS)


if __name__ == "__main__":
    if sys.argv[1:2] == ["--one"]:
        run_part(sys.argv[2])
    else:
        with concurrent.futures.ThreadPoolExecutor(AT_ONCE) as pool:
            results = list(pool.map(run_in_own_chrome, sys.argv[1:] or all_parts()))
        for name, worked, text in results:
            print(f"{'PASS' if worked else 'FAIL'}  == {name}\n{text.strip()}")
        sys.exit(not all(worked for _, worked, _ in results))
