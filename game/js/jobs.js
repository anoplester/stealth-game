// Jobs: the rooms as data, and turning one into a running game.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const WIDTH = 960;
  const HEIGHT = 704;
  const WALL = 32;

  const JOBS = [
    {
      id: 'clock-room', name: 'The Clock Room',
      start: { x: 76, y: 632 },
      exit: { side: 'right', from: 520, to: 650 },
      rugs: [{ x: 330, y: 176, w: 300, h: 330 }],
      covers: [
        { id: 'wardrobe', kind: 'wardrobe', x: 118, y: 70 },
        { id: 'screen', kind: 'screen', x: 560, y: 122 },
        { id: 'crate-a', kind: 'crate', x: 592, y: 414 },
        { id: 'crate-b', kind: 'crate', x: 130, y: 545 },
        { id: 'plant', kind: 'plant', x: 880, y: 390 },
      ],
      objects: [
        { id: 'clock', kind: 'clock', x: 450, y: 345, wanted: true },
        { id: 'gramophone', kind: 'gramophone', x: 470, y: 222 },
        { id: 'globe', kind: 'globe', x: 396, y: 450, wanted: true },
        { id: 'vase', kind: 'vase', x: 672, y: 108, wanted: true },
        { id: 'lamp', kind: 'lamp', x: 660, y: 232 },
        { id: 'chair', kind: 'chair', x: 530, y: 612 },
      ],
      porters: [
        {
          id: 'grubb', name: 'Grubb', kind: 'walker', x: 236, y: 140, facing: 1.57,
          stops: [
            { x: 236, y: 140, wait: 1.6, look: 0.2 },
            { x: 236, y: 290, wait: 2.6, look: 0.24 },
            { x: 236, y: 470, wait: 1.8, look: 0.3 },
          ],
        },
        {
          id: 'mabel', name: 'Mabel', kind: 'sitter', x: 838, y: 136, facing: 3, range: 345,
          stops: [
            { x: 838, y: 136, wait: 9, look: 3.0 },
            { x: 838, y: 136, wait: 3, look: 1.6 },
          ],
        },
      ],
    },
  ];

  // The outside walls, with a doorway left open for the exit.
  function buildWalls(exit) {
    return [
      { x: 0, y: 0, w: WIDTH, h: WALL },
      { x: 0, y: HEIGHT - WALL, w: WIDTH, h: WALL },
      { x: 0, y: 0, w: WALL, h: HEIGHT },
      { x: WIDTH - WALL, y: 0, w: WALL, h: exit.from },
      { x: WIDTH - WALL, y: exit.to, w: WALL, h: HEIGHT - exit.to },
      { x: WIDTH - 6, y: exit.from, w: 6, h: exit.to - exit.from, door: true },
    ];
  }

  function startJob(job) {
    const game = {
      job, width: WIDTH, height: HEIGHT, wall: WALL, time: 0,
      walls: buildWalls(job.exit),
      covers: job.covers.map(NM.cover.createCover),
      objects: job.objects.map((o) => ({ ...o, carried: false })),
      spots: job.objects.map((o) => ({ x: o.x, y: o.y })),
      porters: job.porters.map(NM.porters.createPorter),
      player: NM.player.createPlayer(job.start),
      houseAlarm: 0, shutFor: 0, nearMisses: 0, nearMissShownFor: 0, caught: false, won: false,
    };
    for (const porter of game.porters) NM.memory.learnRound(porter, game);
    return game;
  }

  function wantedCounts(game) {
    const wanted = game.objects.filter((o) => o.wanted);
    return { total: wanted.length, carried: wanted.filter((o) => o.carried).length };
  }

  function updateGame(game, input, dt) {
    game.time += dt;
    NM.player.movePlayer(game, input, dt);
    for (const porter of game.porters) NM.porters.updatePorter(porter, game, dt);
    NM.detection.updateDetection(game, dt);
    if (game.caught) return startJob(game.job);
    const { total, carried } = wantedCounts(game);
    const atExit = game.player.x > WIDTH - WALL - 4 && game.shutFor === 0;
    if (atExit && carried === total) game.won = true;
    return game;
  }

  NM.jobs = { JOBS, WALL, startJob, updateGame, wantedCounts };
})(globalThis.NM);
