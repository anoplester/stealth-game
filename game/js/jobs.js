// Jobs: starts a job, moves it forward, keeps the last doorway, and grades the finished work.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const GRADES = [
    { letter: 'A', words: 'Nothing moved', fits: (g) => g.notices === 0 && g.alarms === 0 && g.timesCaught === 0 },
    { letter: 'B', words: 'A few raised eyebrows', fits: (g) => g.alarms === 0 && g.timesCaught === 0 },
    { letter: 'C', words: 'A noisy exit', fits: (g) => g.timesCaught <= 1 },
    { letter: 'D', words: 'They know your face', fits: () => true },
  ];

  function startJob(job) {
    const game = {
      job, width: NM.building.WIDTH, height: NM.building.HEIGHT, time: 0,
      ...NM.building.buildWalls(job),
      covers: job.covers.map(NM.cover.createCover),
      objects: job.objects.map((o) => ({ ...o, carried: false })),
      spots: job.objects.filter((o) => !o.spare).map(({ x, y, kind }) => ({ x, y, kind })),
      porters: NM.porters.createPorters(job),
      player: NM.player.createPlayer(job.start),
      tools: job.tools.map((t) => ({ ...t })), toolIndex: 0, message: null,
      houseAlarm: 0, shutFor: 0, seenBy: null, nearMisses: 0, nearMissShownFor: 0,
      notices: 0, alarms: 0, timesCaught: 0, caughtBy: null, won: false,
      footsteps: [], noises: [], birds: [], wedged: [], tidied: [], bumpedAt: -9, sounds: [], pushedAt: -1, lastDoorway: null, checkpoint: null,
    };
    for (const porter of game.porters) NM.memory.learnRound(porter, game);
    for (const porter of game.porters.filter((p) => p.follows)) NM.pair.shareMemory(porter, game);
    saveCheckpoint(game, job.start);
    return game;
  }

  function saveCheckpoint(game, place) {
    game.checkpoint = {
      x: place.x, y: place.y,
      objects: game.objects.map((o) => ({ ...o })),
      covers: game.covers.map((c) => ({ ...c })),
      carrying: game.player.carrying.map((o) => o.id),
      tools: game.tools.map((t) => ({ ...t })),
    };
  }

  // Every doorway the player walks through becomes the place to restart from.
  function watchDoorways(game) {
    const doorway = game.doorways.find((d) => NM.building.contains(d, game.player));
    if (!doorway || doorway === game.lastDoorway) return;
    if (game.porters.some((p) => p.state === NM.porters.STATE.ALARM)) return;
    game.lastDoorway = doorway;
    saveCheckpoint(game, NM.building.centreOf(doorway));
  }

  // Being caught costs the grade, not the job: back to the last doorway, porters back on their rounds.
  function returnToDoorway(game) {
    const saved = game.checkpoint;
    game.objects = saved.objects.map((o) => ({ ...o }));
    game.covers = saved.covers.map((c) => ({ ...c }));
    game.tools = saved.tools.map((t) => ({ ...t }));
    game.player = NM.player.createPlayer(saved);
    game.player.carrying = saved.carrying.map((id) => game.objects.find((o) => o.id === id));
    game.player.unseenFor = 2.5;
    NM.polisher.setDownEverything(game);
    Object.assign(game, { birds: [], wedged: [], noises: [] });
    const before = game.porters;
    game.porters = NM.porters.createPorters(game.job);
    game.porters.forEach((porter, i) => {
      porter.memory = before[i].memory;
      NM.memory.forgiveGaps(porter, game);
      NM.pair.shareMemory(porter, game);
    });
    Object.assign(game, { caughtBy: null, shutFor: 0, houseAlarm: 0, seenBy: null, footsteps: [], message: null });
  }

  function wantedCounts(game) {
    const wanted = game.objects.filter((o) => o.wanted);
    return { total: wanted.length, carried: wanted.filter((o) => o.carried).length };
  }

  // Everything there is to play, added up over the whole job list.
  function houseTotals() {
    const sum = (list) => NM.jobList.reduce((total, job) => total + job[list].length, 0);
    return { jobs: NM.jobList.length, houses: NM.houses.length, rooms: sum('rooms'), porters: sum('porters') };
  }

  function gradeOf(game) {
    return GRADES.find((grade) => grade.fits(game));
  }

  function tryExit(game) {
    if (game.player.x < NM.building.WIDTH - NM.building.WALL - 4) return;
    const { total, carried } = wantedCounts(game);
    if (NM.detection.isExitShut(game)) game.message = { words: 'The exit is shut', time: 1 };
    else if (carried < total) game.message = { words: `${total - carried} still to find`, time: 1 };
    else game.won = true;
  }

  function updateGame(game, input, dt) {
    game.time += dt;
    NM.player.movePlayer(game, input, dt);
    for (const porter of game.porters) NM.porters.updatePorter(porter, game, dt);
    NM.noise.updateNoise(game, dt);
    NM.building.updateDoors(game, dt);
    NM.detection.updateDetection(game, dt);
    NM.pair.updatePairs(game);
    for (const step of game.footsteps) step.age += dt;
    game.footsteps = game.footsteps.filter((s) => s.age < 1);
    if (game.message && (game.message.time -= dt) <= 0) game.message = null;
    if (game.caughtBy) {
      game.timesCaught += 1;
      return;
    }
    watchDoorways(game);
    tryExit(game);
  }

  NM.jobs = { GRADES, startJob, updateGame, returnToDoorway, wantedCounts, houseTotals, gradeOf };
})(globalThis.NM);
