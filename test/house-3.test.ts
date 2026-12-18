// Harbour House: its three jobs, and proof that the main challenge of each is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHouse, quietJob, runUntil } from './check-house.ts';

checkHouse(2);

// Walks, creeps or runs in felt shoes straight down or up, and says whether a sleeper woke.
function approach(id: string, from: any, toY: number, how: { creep?: boolean; shoes?: boolean }) {
  const { NM, game } = quietJob(id);
  game.objects = game.objects.filter((o: any) => o.kind !== 'gramophone'); // in the Music Room it is taken first
  Object.assign(game.player, from, { hiddenIn: null });
  if (how.shoes) NM.tools.useTool(game, null);
  const woken = () => game.porters.some((p: any) => p.kind === 'dozer' && p.state !== 'Calm');
  const input = { x: 0, y: Math.sign(toY - from.y), creep: Boolean(how.creep) };
  runUntil(NM, game, 8, () => woken() || Math.abs(game.player.y - toY) < 5, input);
  return { woken: woken(), seconds: game.time };
}

test('Night Shift: walking up to the clock wakes Nod, creeping does not', () => {
  const from = { x: 400, y: 330 };
  assert.equal(approach('night-shift', from, 420, {}).woken, true);
  assert.equal(approach('night-shift', from, 420, { creep: true }).woken, false);
});

test('Signal Room: Bosun watches the gramophone all day, until a bird sings', () => {
  const { NM, game, object, porter } = quietJob('signal-room');
  const watched = () => NM.sight.canSeePoint(porter('bosun'), object('gramophone'), game.walls);
  assert.equal(runUntil(NM, game, 60, () => !watched()), false, 'he looked away by himself');
  NM.noise.windUpBird(game, 460, 330);
  let away = 0;
  runUntil(NM, game, 20, () => {
    if (!watched()) away += 1 / 60;
    return false;
  });
  assert.ok(away > 6, `only ${away} s`);
});

test('Music Room: walking up to the chest wakes a sleeper; felt shoes are silent and faster than creeping', () => {
  const from = { x: 560, y: 350 };
  assert.equal(approach('music-room', from, 150, {}).woken, true);
  const shoes = approach('music-room', from, 150, { shoes: true });
  const creep = approach('music-room', from, 150, { creep: true });
  assert.ok(!shoes.woken && !creep.woken && shoes.seconds < creep.seconds * 0.6);
});
