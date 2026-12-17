// Screens: which screen is showing, what each key or button does there, and the saved best grades.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const SAVE_KEY = 'nothing-moved-grades';
  const state = { name: 'title', game: null, showRoutes: false, backTo: 'title', best: readBest() };

  function readBest() {
    try {
      return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
    } catch {
      return {}; // saving is a nicety: the game works without it
    }
  }

  function keepBest(game) {
    const { letter } = NM.jobs.gradeOf(game);
    const before = state.best[game.job.id];
    if (before && before <= letter) return;
    state.best[game.job.id] = letter;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state.best));
    } catch { /* private window: the grade lasts until the page is closed */ }
  }

  function playJob(index) {
    const job = NM.jobList[index];
    if (!job) return;
    state.game = NM.jobs.startJob(job);
    state.name = 'play';
  }

  function openCodex() {
    state.backTo = state.name;
    state.name = 'codex';
  }

  const toJobs = () => { state.name = 'jobs'; };
  const restart = () => playJob(NM.jobList.indexOf(state.game.job));

  // For each screen: a key code and what it does. Buttons use the same table.
  const KEYS = {
    title: { Enter: toJobs, KeyC: openCodex },
    jobs: {
      Digit1: () => playJob(0), Digit2: () => playJob(1), Digit3: () => playJob(2),
      KeyC: openCodex, Escape: () => { state.name = 'title'; },
    },
    codex: { KeyC: () => { state.name = state.backTo; }, Escape: () => { state.name = state.backTo; } },
    play: {
      KeyE: () => NM.player.useHands(state.game),
      Space: () => NM.tools.useTool(state.game, null),
      Digit1: () => chooseTool(0), Digit2: () => chooseTool(1),
      KeyP: () => { state.name = 'paused'; }, Escape: () => { state.name = 'paused'; }, KeyR: restart,
    },
    paused: { KeyP: resume, Escape: resume, KeyR: restart, KeyJ: toJobs, KeyC: openCodex },
    caught: { KeyE: backToDoorway, Enter: backToDoorway, KeyR: restart, KeyJ: toJobs },
    won: {
      Enter: () => (nextJob() < 0 ? toJobs() : playJob(nextJob())), KeyR: restart, KeyJ: toJobs,
    },
  };

  function resume() {
    state.name = 'play';
  }

  function backToDoorway() {
    NM.jobs.returnToDoorway(state.game);
    state.name = 'play';
  }

  function chooseTool(index) {
    if (state.game.tools[index]) state.game.toolIndex = index;
  }

  // The job after this one, or -1 after the last.
  function nextJob() {
    const next = NM.jobList.indexOf(state.game.job) + 1;
    return next < NM.jobList.length ? next : -1;
  }

  function pressKey(code) {
    if (code === 'KeyM') return NM.sound.toggleMute();
    const action = KEYS[state.name][code];
    if (action) action();
  }

  // aim is where the mouse points inside the building.
  function click(aim, buttonKey) {
    if (buttonKey) pressKey(buttonKey);
    else if (state.name === 'play') NM.tools.useTool(state.game, aim);
  }

  function update(dt) {
    if (state.name !== 'play') return;
    state.showRoutes = NM.controls.isDown('Tab');
    NM.jobs.updateGame(state.game, NM.controls.readMovement(), dt);
    if (state.game.caughtBy) {
      state.name = 'caught';
      state.game.sounds.push({ name: 'caught' });
    } else if (state.game.won) {
      state.name = 'won';
      state.game.sounds.push({ name: 'won' });
      keepBest(state.game);
    }
  }

  NM.screens = { state, pressKey, click, update, nextJob };
})(globalThis.NM);
