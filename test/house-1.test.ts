// Plum House: its three jobs, and proof that the main challenge of each is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from './load-game.ts';
import { checkHouse, quietJob, runUntil } from './check-house.ts';

checkHouse(0);

test('Front Parlour: an empty place is noticed, a match is not', () => {
  for (const [left, noticed] of [[null, true], ['spare-vase', false]] as const) {
    const { NM, game, object } = quietJob('front-parlour');
    const { x, y } = object('vase');
    object('vase').carried = true;
    if (left) Object.assign(object(left), { x, y });
    assert.equal(runUntil(NM, game, 40, () => game.notices > 0), noticed);
  }
});

test('Clock Room: without a matching clock the exit stays shut', () => {
  const { NM, game, object } = quietJob('clock-room');
  object('clock').carried = true;
  runUntil(NM, game, 60, () => false);
  assert.ok(NM.detection.isExitShut(game));
  Object.assign(object('spare-clock'), { x: 560, y: 330 });
  runUntil(NM, game, 20, () => false);
  assert.equal(NM.detection.isExitShut(game), false, 'a spare clock opens it again');
});

test('Long Hall: running for the gramophone without the crate rings the alarm', () => {
  const { NM, game } = quietJob('long-hall');
  Object.assign(game.player, { x: 176, y: 345, hiddenIn: null });
  for (let t = 0; t < 4 && !game.alarms; t += STEP) {
    NM.jobs.updateGame(game, { x: game.player.x < 490 ? 1 : 0, y: 0, creep: false }, STEP);
  }
  assert.equal(game.seenBy, 'Osk');
});
