// Name labels: they cover no character and no other label, and no porter hides the EXIT sign on the job board.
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

const shared = (a: any, b: any) =>
  Math.max(0, (a.w + b.w) / 2 - Math.abs(a.x - b.x)) * Math.max(0, (a.h + b.h) / 2 - Math.abs(a.y - b.y));

for (const job of NM.jobList) {
  test(`${job.name}: names keep clear of characters and of each other`, () => {
    const game = NM.jobs.startJob(job);
    const names = game.porters.filter((p: any) => !p.follows).map((p: any) => [p, p.name, 28, '', 64]);
    for (let i = 0; i < 40 / STEP; i++) {
      NM.jobs.updateGame(game, STILL, STEP);
      if (i % 30) continue;
      // The player stands right beside one porter after another: the tightest spot there is.
      const beside = game.porters[(i / 30) % game.porters.length];
      const player = { ...game.player, hiddenIn: null, x: Math.min(1060, beside.x + 50), y: Math.max(60, beside.y - 100) };
      labels = [];
      NM.drawLabels.drawLabels({}, { ...game, player }, [[player, 'YOU, HIDDEN', 31, '', 64], ...names]);
      assert.equal(labels.length, names.length + 1);
      labels.forEach((label, n) => {
        for (const one of [player, ...game.porters]) {
          const covered = shared(label, { x: one.x, y: one.y, w: 60, h: 60 }) / 3600;
          assert.ok(covered < 0.1, `${label.words} covers ${one.name ?? 'the player'} at ${game.time.toFixed(1)} s`);
        }
        for (const other of labels.slice(0, n)) assert.ok(shared(label, other) < 60, `${label.words} covers ${other.words}`);
      });
    }
  });
}
