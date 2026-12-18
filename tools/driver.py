"""Drives the real game in Chrome with real key presses. Nothing here writes to the game's state.

The page's clock is stepped by hand, so a run is the same every time and faster than real time.
The test player (route_planner.js, routes.js) reads the game and says which keys to hold.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.dont_write_bytecode = True
ROOT = pathlib.Path(__file__).resolve().parent.parent
TICK = 200  # milliseconds for each command

SUMMARY = """() => { const g = NM.current(), s = NM.screens.state; return g && {
  screen: s.name, job: g.job.name, time: +g.time.toFixed(1), won: g.won, caught: g.timesCaught, alarms: g.alarms,
  noticed: g.notices, nearMisses: g.nearMisses, shutFor: +g.shutFor.toFixed(1),
  carrying: g.player.carrying.map(o => o.id), x: Math.round(g.player.x), y: Math.round(g.player.y),
  grade: NM.jobs.gradeOf(g).letter,
  porters: g.porters.map(p => ({ name: p.name, state: p.state, x: Math.round(p.x), y: Math.round(p.y),
    noticed: p.noticed && p.noticed.id, suspicion: +p.suspicion.toFixed(2), seesPlayer: p.seesPlayer })) }; }"""


class Game:
    def __enter__(self):
        self.problems = []
        self.playwright = sync_playwright().start()
        self.browser = self.playwright.chromium.launch(channel="chrome")
        context = self.browser.new_context(viewport={"width": 1280, "height": 800}, offline=True)
        self.page = context.new_page()
        self.page.on("console", lambda m: self.problems.append(m.text) if m.type in ("error", "warning") else None)
        self.page.on("pageerror", lambda e: self.problems.append(str(e)))
        self.page.clock.install(time=0)
        self.page.goto((ROOT / "game" / "index.html").as_uri())
        self.page.clock.pause_at(60_000 / 1000)  # from here on, time passes only inside wait()
        for name in ("route_planner.js", "routes.js"):
            self.page.add_script_tag(path=str(ROOT / "tools" / name))
        self.held = set()
        self.wait(200)
        return self

    def __exit__(self, *_):
        self.browser.close()
        self.playwright.stop()

    def wait(self, milliseconds=TICK):
        """Moves the page's clock on. Each jump is one drawn frame, in which the game runs every rule step
        it owes (main.js catches up on at most 0.25 s a frame)."""
        while milliseconds > 0:
            self.page.clock.fast_forward(min(TICK, milliseconds))
            milliseconds -= TICK

    def press(self, key):
        self.page.keyboard.press(key)
        self.wait(34)

    def hold(self, *keys):
        for key in self.held - set(keys):
            self.page.keyboard.up(key)
        for key in set(keys) - self.held:
            self.page.keyboard.down(key)
        self.held = set(keys)

    def choose_job(self, job_id):
        """From the job board: moves the choice there with the arrow keys and starts the job."""
        place = lambda: self.page.evaluate("() => { const j = NM.jobList[NM.screens.state.selected]; return [j.house, j.place]; }")
        house, row = self.page.evaluate("id => { const j = NM.jobList.find(j => j.id === id); return [j.house, j.place]; }", job_id)
        while place()[0] != house:
            self.press("ArrowRight")
        while place()[1] != row:
            self.press("ArrowDown")
        self.press("Enter")
        assert self.page.evaluate("NM.current().job.id") == job_id

    def back_to_jobs(self):
        self.press("p")
        self.press("j")

    def look(self):
        return self.page.evaluate(SUMMARY)

    def start_route(self, script):
        """script is a JavaScript expression that makes a route from (NM, current)."""
        self.page.evaluate(f"() => {{ window.route = ({script})(NM, () => NM.current()); }}")

    def step_route(self):
        """Follows one command. Returns False when the route is finished."""
        command = self.page.evaluate("() => { const n = window.route.next(); return n.done ? null : n.value; }")
        if command is None:
            self.hold()
            return False
        self.hold(*("Shift" if key == "shift" else key for key in command["hold"]))
        if command.get("press"):
            self.press("Space" if command["press"] == " " else command["press"])
        self.wait()
        return True

    def follow(self, script, until=None):
        """Follows a route to its end, or until a test on the game's state says stop."""
        self.start_route(script)
        while self.step_route():
            if until and until(self.look()):
                self.hold()
                return True
        return False

    def capture(self, path, **options):
        path.parent.mkdir(exist_ok=True)
        self.page.screenshot(path=str(path), **options)
