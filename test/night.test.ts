// The night rule: a porter remembers only what their own lantern has shown them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadGame } from './load-game.ts';
import { runUntil } from './check-house.ts';

// One dark room. Wat looks right at first, then turns round to the left and back again.
function darkRoom(parts: any = {}) {
  const { NM } = loadGame();
  const look = (angle: number, wait: number) => ({ x: 500, y: 300, look: angle, wait });
  const game = NM.jobs.startJob({
    id: 'dark', name: 'Dark', challenge: '', hint: [], night: true, start: { x: 100, y: 700 }, exit: { from: 600, to: 726 },
    rooms: [{ name: 'Big', x: 28, y: 28, w: 1064, h: 764 }], walls: [], bright: [], shade: [], covers: [], decor: [], tools: [],
    objects: [{ id: 'vase', kind: 'vase', x: 700, y: 300 }, { id: 'clock', kind: 'clock', x: 300, y: 300 }],
    porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [look(0, 3), look(Math.PI, 3)] }], ...parts,
  });
  game.player.hiddenIn = { x: 0, y: 0 };
  const object = (id: string) => game.objects.find((o: any) => o.id === id);
  const knows = (id: string, who = 0) => game.porters[who].memory.some((m: any) => m.id === id && !m.missing);
  const pass = (seconds: number) => runUntil(NM, game, seconds, () => false);
  return { NM, game, object, knows, pass, wat: game.porters[0] };
}

test('at night a porter starts knowing nothing, and learns each thing when the lantern lights it', () => {
  const { game, knows, pass, wat } = darkRoom();
  assert.equal(wat.memory.length, 0);
  pass(0.1);
  assert.ok(knows('vase'));
  assert.equal(knows('clock'), false);
  pass(6);
  assert.ok(knows('clock') && knows('vase'), 'what was lit stays remembered in the dark');
  assert.equal(game.notices, 0);
});

test('something no lantern has lit can be taken without being missed', () => {
  const { game, object, pass } = darkRoom();
  pass(1);
  object('clock').carried = true;
  pass(30);
  assert.equal(game.notices, 0);
});

test('something a lantern has lit is missed the next time the light falls on its place', () => {
  const { NM, game, object, pass, wat } = darkRoom();
  pass(5.5); // has seen the vase, now looks at the clock
  object('vase').carried = true;
  assert.ok(runUntil(NM, game, 15, () => wat.noticed?.id === 'vase'));
  assert.equal(game.notices, 1);
});

test('a match in the gap fools them at night too', () => {
  const { game, object, pass } = darkRoom({
    objects: [{ id: 'vase', kind: 'vase', x: 700, y: 300 }, { id: 'spare-vase', kind: 'vase', x: 70, y: 70, spare: true }],
  });
  pass(5.5);
  object('vase').carried = true;
  Object.assign(object('spare-vase'), { x: 700, y: 300 });
  pass(20);
  assert.equal(game.notices, 0);
});

test('walls and cover stop the light: what stands in their shadow is not remembered', () => {
  const { knows, pass } = darkRoom({ covers: [{ id: 'crate', kind: 'crate', x: 610, y: 300 }] });
  pass(20);
  assert.equal(knows('vase'), false);
  assert.ok(knows('crate'), 'the crate itself was lit');
  assert.ok(knows('clock'));
});

test('each porter remembers only their own light, and the player is shown every remembered place once', () => {
  const stay = (id: string, look: number) => ({ id, name: id, kind: 'walker', stops: [{ x: 500, y: 300, look, wait: 60 }] });
  const { NM, game, knows, pass, object } = darkRoom({ porters: [stay('east', 0), stay('west', Math.PI), stay('also-east', 0)] });
  pass(1);
  assert.deepEqual([knows('vase', 0), knows('clock', 0)], [true, false]);
  assert.deepEqual([knows('vase', 1), knows('clock', 1)], [false, true]);
  assert.equal(NM.nightMemory.rememberedPlaces(game).map((p: any) => p.id).sort().join(), 'clock,vase');
  assert.ok(NM.nightMemory.isRemembered(object('vase'), game));
});

test('after a search the gap is forgotten, and things still in the dark stay unknown', () => {
  const { NM, game, object, knows, pass, wat } = darkRoom({
    objects: [{ id: 'vase', kind: 'vase', x: 700, y: 300 }, { id: 'lamp', kind: 'lamp', x: 120, y: 120 }],
    porters: [{ id: 'wat', name: 'Wat', kind: 'walker', stops: [{ x: 500, y: 300, look: 0, wait: 60 }] }],
  });
  pass(1);
  object('vase').carried = true;
  assert.ok(runUntil(NM, game, 5, () => wat.state === 'Curious'));
  assert.ok(runUntil(NM, game, 60, () => wat.state === 'Calm'));
  assert.equal(wat.memory.some((m: any) => m.id === 'vase'), false);
  const lit = knows('lamp');
  pass(10);
  assert.equal(game.notices, 1);
  assert.equal(lit, false, 'giving up taught him a room he never lit');
});

test('a sleeper has no light until something wakes them', () => {
  const { NM, game, knows, pass, wat } = darkRoom({
    porters: [{ id: 'wat', name: 'Wat', kind: 'dozer', stops: [{ x: 500, y: 300, look: 0, wait: 60 }] }],
  });
  pass(5);
  assert.equal(knows('vase'), false);
  NM.noise.makeNoise(game, 'bump', 620, 300);
  assert.equal(wat.state, 'Curious');
  pass(1);
  assert.ok(knows('vase'));
});

test('by day nothing changes: porters know their round from the start', () => {
  const { knows, pass, game } = darkRoom({ night: false });
  assert.ok(knows('vase') && knows('clock'));
  pass(10);
  assert.equal(game.notices, 0);
});
