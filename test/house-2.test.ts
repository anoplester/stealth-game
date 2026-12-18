// Fern House: its three jobs, and proof that the main challenge of each is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from './load-game.ts';
import { checkHouse, quietJob, runUntil } from './check-house.ts';

checkHouse(1);

test('Palm Court: Fern never looks away for long enough to reach the lamp and get back behind the screen', () => {
  const { NM, game, porter } = quietJob('palm-court');
  const lamp = { x: 1030, y: 470 };
  let longest = 0;
  let unseen = 0;
  runUntil(NM, game, 40, () => {
    unseen = NM.sight.canSeePoint(porter('fern'), lamp, game.walls) ? 0 : unseen + STEP;
    longest = Math.max(longest, unseen);
    return false;
  });
  const thereAndBack = 2 * Math.hypot(lamp.x - 700, lamp.y - 390) / 165;
  assert.ok(longest > 2 && longest < thereAndBack, `${longest} s unseen, ${thereAndBack} s needed`);
});

test('Counting House: the vault never opens for the player, only for Quill', () => {
  const { NM, game } = quietJob('counting-house');
  const [door] = game.vaultDoors;
  game.porters = game.porters.filter((p: any) => p.id !== 'quill');
  Object.assign(game.player, { x: 570, y: 208 });
  assert.equal(runUntil(NM, game, 30, () => door.openFor > 0), false);
  const other = quietJob('counting-house');
  assert.ok(runUntil(other.NM, other.game, 30, () => other.game.vaultDoors[0].openFor > 0));
});

test('Ballroom: whoever waits in the open is seen, whoever stands still in a curtain is not', () => {
  for (const [x, y, seen] of [[560, 150, true], [430, 66, false]] as const) {
    const { NM, game } = quietJob('ballroom');
    Object.assign(game.player, { x, y, hiddenIn: null });
    assert.equal(runUntil(NM, game, 40, () => game.alarms > 0), seen);
  }
});
