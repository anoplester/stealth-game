// Loads the real rule files (and the test player) into a clean sandbox, without a browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const ROOT = join(import.meta.dirname, '..');
// The rules are every script the page loads before the keyboard and the drawing, in the same order.
const PAGE = readFileSync(join(ROOT, 'game/index.html'), 'utf8');
const SCRIPTS = [...PAGE.matchAll(/<script src="(.+?)">/g)].map((m) => m[1]);
const RULES = SCRIPTS.slice(0, SCRIPTS.indexOf('js/controls.js'));
export const STEP = 1 / 60;
export const STILL = { x: 0, y: 0, creep: false };

export function loadGame(): any {
  const context: any = vm.createContext({ structuredClone, console, REPLAN_EVERY: 24 }); // no key drift here
  const run = (path: string) => vm.runInContext(readFileSync(join(ROOT, path), 'utf8'), context, { filename: path });
  for (const path of RULES) run(`game/${path}`);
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
