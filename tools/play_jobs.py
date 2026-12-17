"""Plays every job from start to exit in one unbroken session with real keys, then checks being
caught, the alarm calming down, and restarting. Run: python tools/play_jobs.py
"""
from driver import Game


def play_all_jobs(game):
    game.press("Enter")
    for number, job in enumerate(("clock-room", "counting-house", "long-hall"), 1):
        if number == 1:
            game.press("1")
        game.follow(f"ROUTES['{job}']")
        result = game.look()
        assert result["won"] and result["screen"] == "won", result
        print(f"PASS  {result['job']}: grade {result['grade']}, {result['time']} s, carried {len(result['carrying'])}, "
              f"gaps noticed {result['noticed']}, alarms {result['alarms']}, caught {result['caught']}")
        game.press("Enter")  # next job, or the job list after the last
    grades = game.page.evaluate("() => NM.screens.state.best")
    assert len(grades) == 3, grades
    print("PASS  job list shows grades:", grades)


def check_caught_and_restart(game):
    """Walks up to Grubb in plain sight until caught, then uses both ways back."""
    game.press("1")
    chase = """function* (NM, current) { for (let i = 0; i < 400; i++) {
        const p = current().player, g = current().porters[0];
        const keys = []; const to = p.x < 130 && p.y > 440 ? { x: 120, y: 400 } : g;
        if (Math.abs(to.x - p.x) > 12) keys.push(to.x > p.x ? 'd' : 'a');
        if (Math.abs(to.y - p.y) > 12) keys.push(to.y > p.y ? 's' : 'w');
        yield { hold: keys }; } }"""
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
    game.press("p")
    game.press("j")
    game.press("3")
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
    game.press("p")
    game.press("j")
    game.press("3")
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
    game.follow("(NM, current) => ROUTES['long-hall'](NM, current, ['globe', 'vase'])")
    result = game.look()
    assert result["won"], result
    print(f"PASS  finished the job after the alarm: grade {result['grade']}, {result['time']} s")


if __name__ == "__main__":
    with Game() as game:
        play_all_jobs(game)
        check_caught_and_restart(game)
        check_near_miss(game)
        check_alarm_recovery(game)
        print("console problems:", game.problems)
        assert not game.problems
