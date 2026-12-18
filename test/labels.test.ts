// Name labels: in every job they cover no cone, no character, no object and no other label.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { loadGame, STEP, STILL } from './load-game.ts';

const context = loadGame();
const { NM } = context;
let labels: any[] = [];
const tagSize = (_: any, words: string, size: number) => ({ w: words.length * size * 0.6 + size * 0.9, h: size * 1.45 });
NM.paper = { COLOUR: {}, tagSize, tag: (_: any, words: string, x: number, y: number, size: number) => labels.push({ words, x, y, ...tagSize(_, words, size) }) };
const script = readFileSync(join(import.meta.dirname, '..', 'game/js/draw-labels.js'), 'utf8');
vm.runInContext(script, context);

const touches = (a: any, b: any) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 0.01 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 0.01;
const around = (thing: any, size: number) => ({ x: thing.x, y: thing.y, w: size, h: size });

for (const job of NM.jobList) {
  test(`${job.name}: labels keep clear of cones, characters, objects, cover and each other`, () => {
    const game = NM.jobs.startJob(job);
    const names = game.porters.map((p: any) => [p, p.name, 28, '']);
    let shown = 0;
    let wanted = 0;
    for (let i = 0; i < 40 / STEP; i++) {
      NM.jobs.updateGame(game, STILL, STEP);
      if (i % 30) continue;
      // The player stands right beside one porter after another: the tightest spot there is.
      const beside = game.porters[(i / 30) % game.porters.length];
      const player = { ...game.player, hiddenIn: null, x: Math.min(1060, beside.x + 50), y: Math.max(60, beside.y - 100) };
      const view = { ...game, player };
      labels = [];
      NM.drawLabels.drawLabels({}, NM.drawLabels.startPlacing(view), [[player, 'YOU, HIDDEN', 31, ''], ...names]);
      shown += labels.length;
      wanted += names.length + 1;
      const blockers = NM.cover.sightBlockers(view);
      const inTheWay = [
        ...[player, ...game.porters].map((one: any) => around(one, 60)), ...game.objects.filter((o: any) => !o.carried).map((o: any) => around(o, 60)),
        ...game.covers.map((c: any) => ({ x: c.x, y: c.y, w: c.w, h: c.h })),
      ];
      labels.forEach((label, n) => {
        for (const thing of inTheWay) assert.ok(!touches(label, thing), `${label.words} covers something at ${game.time.toFixed(1)} s`);
        for (const other of labels.slice(0, n)) assert.ok(!touches(label, other), `${label.words} covers ${other.words}`);
        for (const porter of game.porters.filter((p: any) => !NM.noise.isAsleep(p))) {
          let lit = 0; // of 13 x 5 points spread over the label
          for (let p = 0; p < 65; p++) {
            const point = { x: label.x + label.w * ((p % 13) / 12 - 0.5), y: label.y + label.h * (Math.floor(p / 13) / 4 - 0.5) };
            if (NM.sight.canSeePoint(porter, point, blockers)) lit += 1;
          }
          assert.ok(lit <= 2, `${label.words} covers the cone of ${porter.name} at ${game.time.toFixed(1)} s: ${lit} of 65 points`);
        }
      });
    }
    assert.ok(shown > wanted * 0.6, `only ${shown} of ${wanted} labels found a place`);
  });
}
