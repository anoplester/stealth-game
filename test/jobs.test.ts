// The three jobs: everything can be reached, the numbers are true, and each main challenge is real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadGame, playRoute, STEP, STILL } from './load-game.ts';

const GAME = join(import.meta.dirname, '..', 'game');
const { NM } = loadGame();

// Every place the player's body can get to, ignoring porters. closed lists doorways to brick up.
function reachable(job: any, closed: any[] = []): (x: number, y: number, reach: number) => boolean {
  const game = NM.jobs.startJob(job);
  const solid = game.walls.filter((w: any) => !w.door)
    .concat(game.covers.map(NM.cover.coverRect), NM.building.decorRects(game), game.objects.map(NM.cover.objectRect), closed)
    .map((r: any) => ({ x: r.x - 20, y: r.y - 20, w: r.w + 40, h: r.h + 40 }));
  const seen = new Set<string>();
  const queue = [[Math.round(job.start.x / 10), Math.round(job.start.y / 10)]];
  while (queue.length) {
    const [cx, cy] = queue.pop()!;
    const point = { x: cx * 10, y: cy * 10 };
    if (seen.has(`${cx},${cy}`) || point.x < 28 || point.x > 1110 || point.y < 28 || point.y > 792) continue;
    if (solid.some((r: any) => NM.building.contains(r, point))) continue;
    seen.add(`${cx},${cy}`);
    queue.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  const places = [...seen].map((s) => s.split(',').map((n) => Number(n) * 10));
  return (x, y, reach) => places.some(([px, py]) => Math.hypot(px - x, py - y) < reach);
}

for (const job of NM.jobList) {
  const exit = { x: 1092, y: (job.exit.from + job.exit.to) / 2 };

  test(`${job.name}: every object and the exit can be reached`, () => {
    const canReach = reachable(job);
    for (const object of job.objects) assert.ok(canReach(object.x, object.y, NM.player.REACH), object.id);
    assert.ok(canReach(exit.x, exit.y, 20), 'exit');
  });

  test(`${job.name}: at least three rooms, three porters, and two routes to the exit`, () => {
    assert.ok(job.rooms.length >= 3 && job.porters.length >= 3);
    const { doorways, vaultDoors } = NM.jobs.startJob(job);
    const ordinary = doorways.filter((d: any) => !vaultDoors.some((v: any) => v.x === d.x && v.y === d.y));
    for (const doorway of ordinary) {
      assert.ok(reachable(job, [doorway])(exit.x, exit.y, 20), `only one way: ${JSON.stringify(doorway)}`);
    }
  });

  test(`${job.name}: the test player finishes it with key presses alone`, () => {
    const context = loadGame();
    const game = context.NM.jobs.startJob(context.NM.jobList.find((j: any) => j.id === job.id));
    playRoute(context, game, context.ROUTES[job.id](context.NM, () => game));
    assert.ok(game.won);
    assert.equal(game.timesCaught, 0);
    assert.equal(context.NM.jobs.gradeOf(game).letter, 'A', 'a perfect grade must be possible');
  });
}

test('counts on screen come from the job data', () => {
  for (const job of NM.jobList) {
    const game = NM.jobs.startJob(job);
    const wanted = job.objects.filter((o: any) => o.wanted);
    assert.deepEqual({ ...NM.jobs.wantedCounts(game) }, { total: wanted.length, carried: 0 });
    game.objects.find((o: any) => o.wanted).carried = true;
    assert.equal(NM.jobs.wantedCounts(game).carried, 1);
    assert.equal(game.porters.length, job.porters.length);
  }
  const all = (list: string) => NM.jobList.flatMap((job: any) => job[list]).length;
  assert.deepEqual({ ...NM.jobs.houseTotals() }, { jobs: NM.jobList.length, rooms: all('rooms'), porters: all('porters') });
});

test('Clock Room: without a matching clock the exit stays shut', () => {
  const game = NM.jobs.startJob(NM.jobList[0]);
  game.player.hiddenIn = game.covers[0];
  game.objects.find((o: any) => o.id === 'clock').carried = true;
  for (let t = 0; t < 60; t += STEP) NM.jobs.updateGame(game, STILL, STEP);
  assert.ok(NM.detection.isExitShut(game));
  Object.assign(game.objects.find((o: any) => o.id === 'spare-clock'), { x: 560, y: 330 });
  for (let t = 0; t < 15; t += STEP) NM.jobs.updateGame(game, STILL, STEP);
  assert.equal(NM.detection.isExitShut(game), false, 'a spare clock opens it again');
});

test('Counting House: nowhere in the vault is safe from Quill without the dust sheet', () => {
  for (let x = 650; x <= 1070; x += 60) {
    for (let y = 60; y <= 380; y += 64) {
      const game = NM.jobs.startJob(NM.jobList[1]);
      game.objects.find((o: any) => o.id === 'chest').carried = true;
      if (game.objects.some((o: any) => !o.carried && Math.hypot(o.x - x, o.y - y) < 36)) continue;
      Object.assign(game.player, { x, y });
      let worst = 0;
      for (let t = 0; t < 18 && !game.caughtBy; t += STEP) {
        NM.jobs.updateGame(game, STILL, STEP);
        worst = Math.max(worst, game.porters[0].suspicion);
      }
      assert.ok(worst >= 0.4, `unseen at ${x},${y}`);
    }
  }
});

test('Long Hall: running for the gramophone without the crate rings the alarm', () => {
  const game = NM.jobs.startJob(NM.jobList[2]);
  Object.assign(game.player, { x: 176, y: 345 });
  for (let t = 0; t < 4 && !game.alarms; t += STEP) NM.jobs.updateGame(game, { x: game.player.x < 490 ? 1 : 0, y: 0, creep: false }, STEP);
  assert.equal(game.seenBy, 'Osk');
});

test('the page loads every script once, uses no modules and asks the network for nothing', () => {
  const page = readFileSync(join(GAME, 'index.html'), 'utf8');
  const loaded = [...page.matchAll(/<script src="js\/(.+?)"><\/script>/g)].map((m) => m[1]);
  assert.deepEqual([...loaded].sort(), readdirSync(join(GAME, 'js')).sort());
  for (const name of loaded) {
    const code = readFileSync(join(GAME, 'js', name), 'utf8');
    assert.doesNotMatch(code, /https?:\/\/|fetch\(|XMLHttpRequest|WebSocket|^import |^export /m, name);
    assert.ok(code.split('\n').length <= 301, `${name} is too long`);
  }
});
