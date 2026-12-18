// The checks every job in every house must pass. Used by the house-*.test.ts files.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame, playRoute, STEP, STILL } from './load-game.ts';

// Every place the player's body can get to, ignoring porters. closed lists doorways to brick up.
function reachable(job: any, closed: any[] = []): (x: number, y: number, reach: number) => boolean {
  const { NM } = loadGame();
  const game = NM.jobs.startJob(job);
  const solid = game.walls.filter((w: any) => !w.door)
    .concat(NM.cover.solidCovers(game).map(NM.cover.coverRect), NM.building.decorRects(game), game.objects.map(NM.cover.objectRect), closed)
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

/** Lets time pass with the player hidden, until test() is true or the seconds run out. */
export function runUntil(NM: any, game: any, seconds: number, test: () => boolean, input: any = STILL): boolean {
  for (let t = 0; t < seconds; t += STEP) {
    NM.jobs.updateGame(game, input, STEP);
    if (test()) return true;
  }
  return false;
}

/** Starts a job of a house with the player safely out of the way. */
export function quietJob(id: string) {
  const { NM } = loadGame();
  const game = NM.jobs.startJob(NM.jobList.find((j: any) => j.id === id));
  game.player.hiddenIn = { x: 0, y: 0 };
  const object = (name: string) => game.objects.find((o: any) => o.id === name);
  const porter = (name: string) => game.porters.find((p: any) => p.id === name);
  return { NM, game, object, porter };
}

export function checkHouse(index: number): void {
  const { NM } = loadGame();
  for (const job of NM.houses[index].jobs) {
    const exit = { x: 1092, y: (job.exit.from + job.exit.to) / 2 };

    test(`${job.name}: every object and the exit can be reached`, () => {
      const canReach = reachable(job);
      for (const object of job.objects) assert.ok(canReach(object.x, object.y, NM.player.REACH), object.id);
      assert.ok(canReach(exit.x, exit.y, 20), 'exit');
    });

    test(`${job.name}: at least three rooms, and two routes to the exit`, () => {
      assert.ok(job.rooms.length >= 3 && job.porters.length >= 2);
      const { doorways, vaultDoors } = NM.jobs.startJob(job);
      const ordinary = doorways.filter((d: any) => !vaultDoors.some((v: any) => v.x === d.x && v.y === d.y));
      for (const doorway of ordinary) {
        assert.ok(reachable(job, [doorway])(exit.x, exit.y, 20), `only one way: ${JSON.stringify(doorway)}`);
      }
    });

    test(`${job.name}: there is somewhere to hide, and nobody sees the starting place`, () => {
      assert.ok(job.covers.some((c: any) => c.kind === 'wardrobe' || c.kind === 'curtain') || job.number === 1);
      const game = NM.jobs.startJob(job);
      assert.equal(runUntil(NM, game, 20, () => game.porters.some((p: any) => p.suspicion > 0)), false);
    });

    test(`${job.name}: the test player finishes it with key presses alone, a second to spare at every step`, () => {
      const context = loadGame();
      const game = context.NM.jobs.startJob(context.NM.jobList.find((j: any) => j.id === job.id));
      playRoute(context, game, context.ROUTES[job.id](context.NM, () => game));
      assert.ok(game.won);
      assert.equal(game.nearMisses, 0);
      assert.equal(context.NM.jobs.gradeOf(game).letter, 'A', 'a perfect grade must be possible');
    });
  }
}
