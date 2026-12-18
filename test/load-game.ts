// Loads the real rule files (and the test player) into a clean sandbox, without a browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(import.meta.dirname, '..');
const RULES = [
  'sight', 'memory', 'porters', 'searching', 'detection', 'noise', 'pair', 'polisher', 'cover', 'building', 'paths', 'light', 'player', 'tools',
  'house-1-plum', 'job-list', 'jobs',
];
export const STEP = 1 / 60;
export const STILL = { x: 0, y: 0, creep: false };

export function loadGame(): any {
  const context: any = vm.createContext({ structuredClone, console, REPLAN_EVERY: 24 }); // no key drift here
  const run = (path: string) => vm.runInContext(readFileSync(join(ROOT, path), 'utf8'), context, { filename: path });
  for (const name of RULES) run(`game/js/${name}.js`);
  run('tools/route_planner.js');
  run('tools/routes.js');
  return context;
}

// Feeds a route's key presses to the rules, 12 steps of 1/60 s for every command.
export function playRoute(context: any, game: any, route: Iterable<any>): void {
  const { NM } = context;
  for (const command of route) {
    if (command.press === 'e') NM.player.useHands(game);
    if (/^[1-5]$/.test(command.press ?? '')) game.toolIndex = Number(command.press) - 1;
    if (command.press === ' ') NM.tools.useTool(game, null);
    const held = (key: string) => (command.hold.includes(key) ? 1 : 0);
    const input = { x: held('d') - held('a'), y: held('s') - held('w'), creep: held('shift') === 1 };
    for (let i = 0; i < 12 && !game.won; i++) NM.jobs.updateGame(game, input, STEP);
    game.sounds = [];
  }
}
