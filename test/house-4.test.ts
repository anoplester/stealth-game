// Marigold House: its three jobs, and proof that the main challenge of each is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, playRoute, STEP } from './load-game.ts';
import { checkHouse, quietJob, runUntil } from './check-house.ts';

checkHouse(3);

test('The Twins: nobody can walk behind them, because Tam looks back; a wedge keeps them out', () => {
  const { NM, game, porter } = quietJob('twins');
  const behind = () => {
    const [bib, tam] = [porter('bib'), porter('tam')];
    const away = Math.hypot(tam.x - bib.x, tam.y - bib.y) || 1;
    return { x: tam.x + ((tam.x - bib.x) / away) * 110, y: tam.y + ((tam.y - bib.y) / away) * 110 };
  };
  const followed = runUntil(NM, game, 15, () => {
    Object.assign(game.player, behind(), { hiddenIn: null });
    return porter('tam').seesPlayer;
  });
  assert.ok(followed, 'Tam never looked back');

  const other = quietJob('twins');
  Object.assign(other.game.player, { x: 300, y: 170, hiddenIn: null });
  other.NM.tools.useTool(other.game, null);
  assert.equal(other.game.wedged.length, 1);
  other.game.player.hiddenIn = { x: 0, y: 0 };
  assert.equal(runUntil(other.NM, other.game, 11, () => other.porter('bib').x < 360), false, 'came through a wedged door');
});

test('The Spring Clean: Mina never stops watching the globe, until Dab carries it out of her sight', () => {
  const { NM, game, object, porter } = quietJob('spring-clean');
  const watched = () => NM.sight.canSeePoint(porter('mina'), object('globe'), game.walls);
  const still = quietJob('spring-clean');
  still.game.porters = still.game.porters.filter((p: any) => p.id !== 'dab');
  const left = runUntil(still.NM, still.game, 40, () => !still.NM.sight.canSeePoint(still.porter('mina'), still.object('globe'), still.game.walls));
  assert.equal(left, false, 'Mina looked away');
  assert.ok(runUntil(NM, game, 40, () => object('globe').x === 1000), 'Dab did not move it');
  assert.equal(watched(), false);
  assert.equal(game.notices, 0, 'the porters minded what Dab did');
});

test('The Last Sale: the chest and the teapot have no spare, and there is one forgery for each', () => {
  const { NM, game } = quietJob('last-sale');
  const wanted = game.objects.filter((o: any) => o.wanted).map((o: any) => o.kind);
  const spares = game.objects.filter((o: any) => !o.wanted).map((o: any) => o.kind);
  assert.equal(NM.jobs.wantedCounts(game).total, 4);
  assert.equal(wanted.filter((kind: string) => !spares.includes(kind)).join(), 'chest,teapot');
  assert.equal(game.tools.find((t: any) => t.kind === 'forgery').left, 2);
});

// Takes something from a place beside it, perhaps leaves a forgery, and hides far away.
function takeAndHide(id: string, from: any, forge: boolean) {
  const { NM, game, object } = quietJob('last-sale');
  Object.assign(game.player, from, { hiddenIn: null });
  NM.player.useHands(game);
  assert.equal(object(id).carried, true);
  if (forge) {
    game.toolIndex = 2;
    NM.tools.useTool(game, null);
  }
  game.player.hiddenIn = { x: 0, y: 0 };
  return { NM, game, object };
}

test('The Last Sale: the twins miss a gap but not a forged chest', () => {
  for (const forge of [false, true]) {
    const { NM, game } = takeAndHide('chest', { x: 1030, y: 165 }, forge);
    assert.equal(runUntil(NM, game, 30, () => game.notices > 0), !forge);
  }
});

test('The Last Sale: without a forged teapot Tarrow shuts the exit; putting one there opens it again', () => {
  const forged = takeAndHide('teapot', { x: 555, y: 745 }, true);
  assert.equal(runUntil(forged.NM, forged.game, 30, () => forged.NM.detection.isExitShut(forged.game)), false);
  const { NM, game } = takeAndHide('teapot', { x: 555, y: 745 }, false);
  assert.ok(runUntil(NM, game, 30, () => NM.detection.isExitShut(game)));
  Object.assign(game.player, { x: 490, y: 752, hiddenIn: null }); // the mistake can be mended, from the curtain
  game.toolIndex = 2;
  NM.tools.useTool(game, null);
  assert.ok(runUntil(NM, game, 30, () => !NM.detection.isExitShut(game)));
});

// How long Tarrow leaves the teapot unwatched, each time.
function unwatched() {
  const { NM, game, object, porter } = quietJob('last-sale');
  const gaps: number[] = [];
  let since = -1;
  runUntil(NM, game, 60, () => {
    const seen = NM.sight.canSeePoint(porter('tarrow'), object('teapot'), game.walls);
    if (seen && since >= 0) gaps.push(game.time - since);
    since = seen ? -1 : since < 0 ? game.time : since;
    return false;
  });
  return gaps.slice(1);
}

test('The Last Sale: time to step out of the curtain, forge the teapot and step back with a second to spare', () => {
  const shortest = Math.min(...unwatched());
  const SPEED = 165; // pixels a second
  const there = 60 / SPEED; // from the curtain until the teapot is in reach
  const handsAndReaction = 1; // seeing him turn, E, 3 and Space
  assert.ok(shortest >= there * 2 + handsAndReaction + 1, `only ${shortest} s`);

});

test('The Last Sale: nobody gets out by snatching the teapot and running, whichever way and whenever they start', () => {
  const past = [{ x: 720, y: 665 }, { x: 960, y: 680 }, { x: 1110, y: 703 }]; // right past Tarrow's chair
  const around = [{ x: 622, y: 640 }, { x: 625, y: 528 }, { x: 750, y: 516 }, { x: 860, y: 516 }, { x: 945, y: 590 }, { x: 1110, y: 703 }];
  let arrived = 0;
  for (const way of [past, around]) {
    for (let delay = 0; delay < 1.5; delay += 0.1) {
      const { NM, game, object, porter } = quietJob('last-sale');
      const watching = () => NM.sight.canSeePoint(porter('tarrow'), { x: 610, y: 750 }, game.walls);
      runUntil(NM, game, 20, watching);
      runUntil(NM, game, 20, () => !watching());
      runUntil(NM, game, delay, () => false);
      Object.assign(game.player, { x: 640, y: 705, hiddenIn: null });
      NM.player.useHands(game);
      assert.equal(object('teapot').carried, true);
      game.objects.filter((o: any) => o.wanted).forEach((o: any) => { o.carried = true; });
      game.player.carrying = game.objects.filter((o: any) => o.wanted);
      for (const p of game.porters) p.memory = p.memory.filter((m: any) => m.kind === 'teapot');
      for (const to of way) {
        for (let i = 0; i < 240 && !game.won && Math.hypot(to.x - game.player.x, to.y - game.player.y) > 10; i++) {
          NM.jobs.updateGame(game, { x: to.x - game.player.x, y: to.y - game.player.y, creep: false }, STEP);
        }
        if (game.player.x > 1070) arrived += 1;
      }
      assert.equal(game.won, false, `got out, starting ${delay.toFixed(1)} s after he looked away`);
    }
  }
  assert.ok(arrived > 10, `only ${arrived} runs reached the exit, so this proves too little`);
});

test('The Last Sale: spotted at the teapot, the player can step back into the curtain, wait, and finish', () => {
  const context = loadGame();
  const { NM, PLANNER, ROUTES } = context;
  const game = NM.jobs.startJob(NM.jobList[11]);
  const current = () => game;
  function* mistake() {
    yield* PLANNER.goTo(NM, current, { x: 490, y: 752 }, 24);
    for (let i = 0; i < 100 && !game.alarms; i++) yield { hold: game.player.x < 555 ? ['d'] : [] };
    yield* PLANNER.stroll(current, [{ x: 490, y: 752 }]);
    yield* PLANNER.waitUntil(current, () => game.shutFor === 0 && game.porters.every((p: any) => p.state === 'Calm'), 'calm', 400);
    yield* ROUTES['last-sale'](NM, current);
  }
  playRoute(context, game, mistake());
  assert.equal(game.alarms, 1);
  assert.ok(game.won);
  assert.equal(game.timesCaught, 0);
});

test('an exit keeper who half-sees the player shuts the exit, and opens it again a little after calming down', () => {
  const { NM, game, porter } = quietJob('last-sale');
  const tarrow = porter('tarrow');
  Object.assign(game.player, { x: 560, y: 660, hiddenIn: null });
  assert.ok(runUntil(NM, game, 20, () => tarrow.state === 'Curious'));
  assert.equal(game.alarms, 0);
  runUntil(NM, game, 0.05, () => false);
  game.player.hiddenIn = { x: 0, y: 0 };
  assert.ok(NM.detection.isExitShut(game));
  assert.equal(NM.detection.waryKeeper(game).name, 'Tarrow');
  assert.ok(runUntil(NM, game, 20, () => tarrow.state === 'Calm'));
  assert.ok(NM.detection.isExitShut(game), 'opened before he had looked round');
  assert.ok(runUntil(NM, game, 6, () => !NM.detection.isExitShut(game)));
});
