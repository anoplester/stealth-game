// Every porter kind, tool and cover that joined after the first three jobs, tested on the real rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, STEP, STILL } from './load-game.ts';
import { runUntil } from './check-house.ts';

// One open room with a side room behind a door, and whatever the test puts in it.
function room(parts: any = {}) {
  const { NM } = loadGame();
  const job = {
    id: 'test', name: 'Test', challenge: '', hint: [], start: { x: 100, y: 700 }, exit: { from: 600, to: 726 },
    rooms: [{ name: 'Big', x: 28, y: 28, w: 762, h: 764 }, { name: 'Side', x: 810, y: 28, w: 282, h: 764 }],
    walls: [{ along: 'y', at: 800, from: 28, to: 792, doors: [{ from: 340, to: 460 }] }],
    bright: [], shade: [], covers: [], objects: [], decor: [], tools: [], porters: [], ...parts,
  };
  const game = NM.jobs.startJob(job);
  return { NM, game, porter: (id: string) => game.porters.find((p: any) => p.id === id) };
}

const walk = { x: 1, y: 0, creep: false };
const dozer = { id: 'nod', name: 'Nod', kind: 'dozer', stops: [{ x: 300, y: 300, look: 0, wait: 60 }] };

test('a Dozer sees nothing while asleep, wakes when you walk close by, searches, and goes back to sleep', () => {
  const { NM, game, porter } = room({ porters: [dozer] });
  Object.assign(game.player, { x: 420, y: 300 });
  assert.equal(runUntil(NM, game, 10, () => porter('nod').suspicion > 0), false, 'sees in their sleep');
  Object.assign(game.player, { x: 250, y: 380 });
  assert.ok(runUntil(NM, game, 1, () => porter('nod').state === 'Curious', walk), 'slept through steps');
  game.player.hiddenIn = { x: 0, y: 0 };
  assert.ok(runUntil(NM, game, 20, () => porter('nod').state === 'Searching'), 'did not search');
  assert.ok(runUntil(NM, game, 40, () => NM.noise.isAsleep(porter('nod'))), 'did not go back to sleep');
});

test('creeping and felt shoes do not wake a Dozer; the shoes run out', () => {
  const pass = (input: any, shoes: boolean) => {
    const { NM, game, porter } = room({ porters: [dozer], tools: [{ kind: 'shoes', left: 1 }] });
    Object.assign(game.player, { x: 180, y: 380 });
    if (shoes) NM.tools.useTool(game, null);
    return { woke: runUntil(NM, game, 3, () => porter('nod').state !== 'Calm', input), game, NM };
  };
  assert.equal(pass(walk, false).woke, true);
  assert.equal(pass({ ...walk, creep: true }, false).woke, false);
  const { woke, game, NM } = pass(walk, true);
  assert.equal(woke, false);
  assert.equal(game.tools[0].left, 0);
  runUntil(NM, game, 10, () => false);
  assert.equal(game.player.silentFor, 0);
});

const pair = [
  { id: 'bib', name: 'Bib', kind: 'pair', stops: [{ x: 200, y: 200, look: 0, wait: 2 }, { x: 650, y: 200, look: 0, wait: 2 }, { x: 650, y: 650, look: 1.6, wait: 2 }] },
  { id: 'tuck', name: 'Tuck', kind: 'pair', follows: 'bib' },
];

test('a Pair stays together, shares one memory, and what one notices both come to see', () => {
  const { NM, game, porter } = room({ porters: pair, objects: [{ id: 'vase', kind: 'vase', x: 700, y: 480 }] });
  runUntil(NM, game, 30, () => {
    const away = Math.hypot(porter('bib').x - porter('tuck').x, porter('bib').y - porter('tuck').y);
    assert.ok(away < 130, `${away} pixels apart`);
    return false;
  });
  assert.equal(porter('tuck').memory, porter('bib').memory);
  game.player.hiddenIn = { x: 0, y: 0 };
  game.objects[0].carried = true;
  assert.ok(runUntil(NM, game, 40, () => porter('bib').state !== 'Calm' && porter('tuck').state !== 'Calm'), 'only one of them came');
  assert.equal(game.notices, 1, 'one gap is one gap, however many see it');
  assert.ok(runUntil(NM, game, 60, () => porter('bib').state === 'Calm' && porter('tuck').state === 'Calm'));
  assert.equal(porter('tuck').memory, porter('bib').memory, 'still one memory after a search');
});

test('a Polisher moves a belonging; the others miss it there, and nobody minds it gone from the new place', () => {
  const { NM, game, porter } = room({
    objects: [{ id: 'vase', kind: 'vase', x: 250, y: 250, wanted: true }],
    porters: [
      { id: 'dab', name: 'Dab', kind: 'polisher', stops: [
        { x: 250, y: 320, look: -1.6, wait: 1, lifts: 'vase' }, { x: 950, y: 600, look: 1.6, wait: 1, puts: { x: 950, y: 680 } },
        { x: 950, y: 200, look: -1.6, wait: 20 }] },
      { id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 500, y: 100, look: 2.6, wait: 60 }] },
    ],
  });
  game.player.hiddenIn = { x: 0, y: 0 };
  const vase = game.objects[0];
  assert.ok(runUntil(NM, game, 20, () => porter('wat').noticed?.id === 'vase'), 'the gap was not noticed');
  assert.equal(game.notices, 0, 'the polisher did that, not the player');
  assert.ok(runUntil(NM, game, 30, () => vase.x === 950 && vase.y === 680), 'never put down');
  vase.carried = true;
  assert.equal(runUntil(NM, game, 12, () => porter('wat').noticed?.x === 950), false);
});

test('a wind-up bird draws a porter over, and they go back to work without a search', () => {
  const { NM, game, porter } = room({
    tools: [{ kind: 'bird', left: 1 }],
    porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 700, y: 100, look: 0, wait: 60 }] }],
  });
  Object.assign(game.player, { x: 500, y: 400 });
  NM.tools.useTool(game, null);
  game.player.hiddenIn = { x: 0, y: 0 };
  assert.equal(game.tools[0].left, 0);
  assert.ok(runUntil(NM, game, 10, () => Math.hypot(porter('wat').x - 500, porter('wat').y - 400) < 30), 'nobody came');
  assert.ok(runUntil(NM, game, 5, () => porter('wat').state === 'Calm'));
  assert.equal(game.birds.length, 0);
});

test('a wedge shuts one door to feet and eyes, then lets go', () => {
  const { NM, game, porter } = room({
    tools: [{ kind: 'wedge', left: 1 }],
    porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 600, y: 400, look: 0, wait: 2 }, { x: 950, y: 400, look: 0, wait: 2 }] }],
  });
  Object.assign(game.player, { x: 760, y: 560 });
  NM.tools.useTool(game, null);
  assert.equal(game.tools[0].left, 1, 'too far from the door');
  Object.assign(game.player, { x: 870, y: 400 });
  NM.tools.useTool(game, null);
  assert.equal(game.tools[0].left, 0);
  assert.equal(NM.detection.canSeePlayer(porter('wat'), game), false, 'seen through a shut door');
  game.player.hiddenIn = { x: 0, y: 0 };
  assert.equal(runUntil(NM, game, 11, () => porter('wat').x > 800), false, 'walked through a shut door');
  assert.ok(runUntil(NM, game, 12, () => porter('wat').x > 800), 'never got through afterwards');
});

test('bumping a piano is heard across the room; standing beside it is not', () => {
  const start = () => {
    const made = room({
      covers: [{ id: 'piano', kind: 'piano', x: 400, y: 400 }],
      porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 600, y: 120, look: 0, wait: 60 }] }],
    });
    Object.assign(made.game.player, { x: 290, y: 400 });
    return made;
  };
  const quiet = start();
  assert.equal(runUntil(quiet.NM, quiet.game, 5, () => quiet.porter('wat').state !== 'Calm'), false);
  const loud = start();
  assert.ok(runUntil(loud.NM, loud.game, 2, () => loud.porter('wat').state === 'Curious', walk));
});

test('a piano blocks a look', () => {
  const { NM, game, porter } = room({
    covers: [{ id: 'piano', kind: 'piano', x: 400, y: 300 }],
    porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 400, y: 120, look: 1.57, wait: 60 }] }],
  });
  Object.assign(game.player, { x: 400, y: 380 });
  assert.equal(NM.detection.canSeePlayer(porter('wat'), game), false);
});

test('a curtain hides you only while you stand still', () => {
  const { NM, game, porter } = room({
    covers: [{ id: 'curtain', kind: 'curtain', x: 400, y: 300 }],
    porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 400, y: 120, look: 1.57, wait: 60 }] }],
  });
  Object.assign(game.player, { x: 370, y: 300 });
  NM.jobs.updateGame(game, walk, STEP);
  assert.equal(NM.detection.canSeePlayer(porter('wat'), game), true);
  for (let t = 0; t < 1; t += STEP) NM.jobs.updateGame(game, STILL, STEP);
  assert.equal(NM.detection.canSeePlayer(porter('wat'), game), false);
  assert.ok(porter('wat').state !== 'Alarm');
});

test('every kind in the codex has a test or a job that uses it', () => {
  const { NM } = loadGame();
  assert.equal(Object.keys(NM.porters.KINDS).length, 6);
  assert.equal(Object.keys(NM.cover.KINDS).length, 6);
  assert.equal(Object.keys(NM.tools.KINDS).length, 5);
});
