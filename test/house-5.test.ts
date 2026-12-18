// Midnight House: its three jobs, and proof that the main challenge of each is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHouse, quietJob, runUntil } from './check-house.ts';

checkHouse(4);

const never = () => false;

test('Midnight House is the only house at night, and every porter in it starts knowing nothing', () => {
  const { NM } = quietJob('lights-out');
  assert.equal(NM.jobList.filter((j: any) => j.night).map((j: any) => j.id).join(), 'lights-out,moon-gallery,midnight-count');
  for (const job of NM.houses[4].jobs) {
    const game = NM.jobs.startJob(job);
    assert.ok(game.porters.every((p: any) => p.memory.length === 0 && p.lantern), job.name);
  }
});

test('Lights Out: the gramophone can be taken before a lantern finds it; taken afterwards, it is missed', () => {
  for (const early of [true, false]) {
    const { NM, game, object } = quietJob('lights-out');
    const lit = () => NM.nightMemory.isRemembered(object('gramophone'), game);
    if (early) runUntil(NM, game, 6, never);
    else assert.ok(runUntil(NM, game, 60, lit), 'nobody ever lights it');
    assert.equal(lit(), !early);
    object('gramophone').carried = true;
    assert.equal(runUntil(NM, game, 90, () => game.notices > 0), !early);
  }
});

// When the chest is first lit, with or without a wedge in the passage door after 7 seconds.
function chestLitAt(wedge: boolean): number {
  const { NM, game, object } = quietJob('moon-gallery');
  runUntil(NM, game, 7, never);
  if (wedge) {
    Object.assign(game.player, { x: 550, y: 350, hiddenIn: null });
    NM.tools.useTool(game, null);
    assert.equal(game.wedged.length, 1);
    game.player.hiddenIn = { x: 0, y: 0 };
  }
  assert.ok(runUntil(NM, game, 120, () => NM.nightMemory.isRemembered(object('chest'), game)));
  return game.time;
}

test('The Moon Gallery: a wedge in the door keeps the light off the chest for much longer', () => {
  const [open, shut] = [chestLitAt(false), chestLitAt(true)];
  assert.ok(shut > open + 6, `lit after ${open.toFixed(1)} s, and with a wedge after ${shut.toFixed(1)} s`);
});

test('The Midnight Count: nobody learns of the chest while Snuff sleeps; wake him and his lantern shows it', () => {
  const { NM, game, object, porter } = quietJob('midnight-count');
  const known = () => NM.nightMemory.isRemembered(object('chest'), game);
  assert.equal(runUntil(NM, game, 90, known), false);
  assert.ok(NM.noise.isAsleep(porter('snuff')));
  NM.noise.makeNoise(game, 'bump', 400, 130);
  assert.ok(runUntil(NM, game, 10, known));
});

test('The Midnight Count: Vesper has lit the clock, so a bare gap shuts the exit and a forgery keeps it open', () => {
  for (const forge of [false, true]) {
    const { NM, game, object } = quietJob('midnight-count');
    runUntil(NM, game, 2, never);
    assert.ok(NM.nightMemory.isRemembered(object('clock'), game));
    Object.assign(game.player, { x: 700, y: 640, hiddenIn: null });
    NM.player.useHands(game);
    assert.ok(object('clock').carried);
    if (forge) NM.tools.useTool(game, null);
    game.player.hiddenIn = { x: 0, y: 0 };
    assert.equal(runUntil(NM, game, 30, () => Boolean(NM.detection.keeperWithGap(game))), !forge);
  }
});
