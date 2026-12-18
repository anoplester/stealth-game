// The page itself, and the numbers it shows.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadGame } from './load-game.ts';

const GAME = join(import.meta.dirname, '..', 'game');
const { NM } = loadGame();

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
  assert.deepEqual({ ...NM.jobs.houseTotals() }, {
    jobs: NM.jobList.length, houses: NM.houses.length, rooms: all('rooms'), porters: all('porters'),
  });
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
