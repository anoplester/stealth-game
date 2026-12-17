// The memory rule, tested on the real game files without a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const RULES = ['sight', 'memory', 'porters', 'detection', 'cover', 'paths', 'player', 'jobs'];
const STILL = { x: 0, y: 0, creep: false };

function loadRules(): any {
  const context = vm.createContext({});
  for (const name of RULES) {
    vm.runInContext(readFileSync(join(import.meta.dirname, '..', 'game', 'js', `${name}.js`), 'utf8'), context);
  }
  return (context as any).NM;
}

function newRoom() {
  const NM = loadRules();
  const game = NM.jobs.startJob(NM.jobs.JOBS[0]);
  return { NM, game, grubb: game.porters[0], clock: game.objects.find((o: any) => o.id === 'clock') };
}

function runUntil(NM: any, game: any, seconds: number, test: () => boolean): boolean {
  for (let t = 0; t < seconds; t += 1 / 60) {
    NM.jobs.updateGame(game, STILL, 1 / 60);
    if (test()) return true;
  }
  return false;
}

test('an untouched room is never noticed', () => {
  const { NM, game } = newRoom();
  assert.equal(runUntil(NM, game, 60, () => game.porters.some((p: any) => p.state !== 'Calm')), false);
});

test('a porter notices a missing object they remember, searches, gives up and accepts the new room', () => {
  const { NM, game, grubb, clock } = newRoom();
  clock.carried = true;
  game.player.hiddenIn = game.covers.find((c: any) => c.hideInside);
  assert.ok(runUntil(NM, game, 30, () => grubb.noticed?.id === 'clock'), 'never noticed');
  assert.equal(grubb.state, 'Curious');
  assert.ok(runUntil(NM, game, 30, () => grubb.state === 'Searching'), 'never searched');
  assert.ok(runUntil(NM, game, 60, () => grubb.state === 'Calm'), 'never gave up');
  assert.ok(!grubb.memory.some((m: any) => m.id === 'clock'));
  assert.equal(runUntil(NM, game, 40, () => grubb.state !== 'Calm'), false, 'noticed the same gap twice');
});

test('the same kind of object in the gap fools a porter; a wrong one does not', () => {
  for (const [kind, fooled] of [['clock', true], ['chair', false]] as const) {
    const { NM, game, clock } = newRoom();
    clock.carried = true;
    game.objects.push({ id: 'stand-in', kind, x: clock.x, y: clock.y, carried: false });
    assert.equal(runUntil(NM, game, 30, () => game.porters.some((p: any) => p.noticed)), !fooled, kind);
  }
});

test('a poor match buys time compared with an empty gap', () => {
  const secondsUntilNoticed = (kind: string | null) => {
    const { NM, game, clock } = newRoom();
    clock.carried = true;
    if (kind) game.objects.push({ id: 'stand-in', kind, x: clock.x, y: clock.y, carried: false });
    return runUntil(NM, game, 60, () => game.porters.some((p: any) => p.noticed)) ? game.time : Infinity;
  };
  assert.ok(secondsUntilNoticed('gramophone') > secondsUntilNoticed(null) + 1);
});

test('a pushed crate is noticed', () => {
  const { NM, game } = newRoom();
  game.covers.find((c: any) => c.id === 'crate-a').y += 90;
  assert.ok(runUntil(NM, game, 30, () => game.porters.some((p: any) => p.noticed?.id === 'crate-a')));
});

test('cover stops a porter seeing the player', () => {
  const { NM, game, grubb } = newRoom();
  Object.assign(grubb, { x: 400, y: 414, facing: 0 });
  Object.assign(game.player, { x: 690, y: 414 });
  assert.equal(NM.detection.canSeePlayer(grubb, game), false);
  game.covers = game.covers.filter((c: any) => c.id !== 'crate-a');
  assert.equal(NM.detection.canSeePlayer(grubb, game), true);
});

test('the job is won at the exit with every wanted object, but not while the exit is shut', () => {
  const { NM, game } = newRoom();
  Object.assign(game.player, { x: 932, y: 585 });
  NM.jobs.updateGame(game, STILL, 1 / 60);
  assert.equal(game.won, false, 'won with nothing carried');
  for (const object of game.objects) object.carried = Boolean(object.wanted);
  NM.detection.raiseHouseAlarm(game, NM.detection.HOUSE_STEPS);
  NM.jobs.updateGame(game, STILL, 1 / 60);
  assert.equal(game.won, false, 'won through a shut exit');
  game.shutFor = 0;
  NM.jobs.updateGame(game, STILL, 1 / 60);
  assert.equal(game.won, true);
});

test('a porter who sees the player close up raises the alarm, catches them and the job restarts', () => {
  const { NM, game, grubb } = newRoom();
  Object.assign(game.player, { x: grubb.x, y: grubb.y + 150 });
  let now = game;
  for (let t = 0; t < 10 && now === game; t += 1 / 60) now = NM.jobs.updateGame(game, STILL, 1 / 60);
  assert.ok(game.shutFor > 0, 'the exit did not shut');
  assert.notEqual(now, game, 'never caught');
  assert.equal(now.player.x, now.job.start.x);
});
