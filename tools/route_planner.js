// Route planner for the test player. It only reads the game: it copies the state, lets the copy
// run ahead to learn where porters will look, and picks key presses that stay out of sight.
// Used by test/jobs.test.ts (without a browser) and tools/play_jobs.py (real keys in Chrome).
globalThis.PLANNER = (function () {
  const TICK = 0.2; // seconds; also one grid step at walking speed
  const STRIDE = 33;
  const LOOK_AHEAD = 190; // ticks
  const SEEN_COST = 500; // far more than waiting: the test player is patient
  const LINGER = 9; // usual number of ticks the player should stay unseen after arriving
  const MOVES = [[0, 0, []], [1, 0, ['d']], [-1, 0, ['a']], [0, 1, ['s']], [0, -1, ['w']]];

  function forecast(NM, game) {
    const copy = structuredClone(game);
    copy.player.hiddenIn = { x: 0, y: 0 };
    copy.sounds = [];
    const frames = [];
    for (let tick = 0; tick <= LOOK_AHEAD; tick++) {
      frames.push({
        eyes: copy.porters.map((p) => ({ x: p.x, y: p.y, facing: p.facing, fov: p.fov + 0.16, range: p.range + 12 })),
        blockers: NM.cover.sightBlockers(copy),
        doors: NM.building.shutDoors(copy).map((d) => ({ x: d.x, y: d.y, w: d.w, h: d.h })),
      });
      for (let i = 0; i < 12; i++) NM.jobs.updateGame(copy, { x: 0, y: 0, creep: false }, 1 / 60);
      copy.sounds = [];
    }
    return frames;
  }

  function isSeen(NM, frame, point) {
    return frame.eyes.some((eye) =>
      Math.hypot(eye.x - point.x, eye.y - point.y) < 50 ||
      [[0, 0], [-15, 0], [15, 0], [0, -15], [0, 15]].some(([x, y]) =>
        NM.sight.canSeePoint(eye, { x: point.x + x, y: point.y + y }, frame.blockers)));
  }

  // Returns a list of key lists, one per tick, that reaches the goal; null when there is no way.
  function plan(NM, game, goal, reach, linger = LINGER) {
    const frames = forecast(NM, game);
    const start = game.player;
    const grow = (r, by) => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 });
    const solid = game.walls.filter((w) => !w.door)
      .concat(game.covers.map(NM.cover.coverRect), NM.building.decorRects(game),
        game.objects.filter((o) => !o.carried).map(NM.cover.objectRect))
      .map((r) => grow(r, NM.player.RADIUS + 1));
    const free = new Map();
    const seen = new Map();
    const at = (cx, cy) => ({ x: start.x + cx * STRIDE, y: start.y + cy * STRIDE });
    const isFree = (cx, cy) => {
      const key = cx * 1000 + cy;
      if (!free.has(key)) {
        const p = at(cx, cy);
        free.set(key, p.x > 48 && p.x < NM.building.WIDTH - 10 && p.y > 48 && p.y < NM.building.HEIGHT - 48 &&
          !solid.some((r) => NM.building.contains(r, p)));
      }
      return free.get(key);
    };
    const seenAt = (cx, cy, tick) => {
      const key = (cx * 1000 + cy) * 1000 + tick;
      if (!seen.has(key)) {
        // Real key presses can land a moment early or late, so the moments either side count too.
        const around = [tick, Math.max(0, tick - 1), Math.min(LOOK_AHEAD, tick + 1)];
        seen.set(key, around.some((t) => isSeen(NM, frames[t], at(cx, cy))) ? SEEN_COST : 0);
      }
      return seen.get(key);
    };
    let layer = new Map([[0, { cx: 0, cy: 0, cost: 0, from: null, keys: [] }]]);
    let best = null;
    for (let tick = 1; tick <= LOOK_AHEAD; tick++) {
      const next = new Map();
      for (const node of layer.values()) {
        if (best && node.cost + 1 >= best.total) continue;
        for (const [dx, dy, keys] of MOVES) {
          const cx = node.cx + dx;
          const cy = node.cy + dy;
          if ((dx || dy) && !isFree(cx, cy)) continue;
          const p = at(cx, cy);
          if (frames[tick].doors.some((d) => NM.building.contains(d, p, NM.player.RADIUS))) continue;
          const cost = node.cost + 1 + seenAt(cx, cy, tick) + (dx || dy ? 0.01 : 0);
          const key = cx * 1000 + cy;
          if (next.has(key) && next.get(key).cost <= cost) continue;
          const reached = { cx, cy, cost, from: node, keys };
          next.set(key, reached);
          if (Math.hypot(p.x - goal.x, p.y - goal.y) >= reach) continue;
          let total = cost;
          for (let k = 1; k <= linger && tick + k <= LOOK_AHEAD; k++) total += seenAt(cx, cy, tick + k);
          if (!best || total < best.total) best = { ...reached, total };
        }
      }
      layer = next;
    }
    if (!best) return null;
    const steps = [];
    for (let node = best; node.from; node = node.from) steps.unshift(node.keys);
    steps.risky = best.cost >= SEEN_COST;
    steps.safeHere = Array.from({ length: 8 }, (_, k) => seenAt(0, 0, k + 1)).every((cost) => cost === 0);
    return steps;
  }

  // Walks to a place, planning again every few steps because key timing drifts a little.
  function* goTo(NM, current, goal, reach = 40, linger = LINGER, limit = 900) {
    for (let used = 0; used < limit;) {
      const game = current();
      if (game.caughtBy) throw new Error(`caught by ${game.caughtBy} on the way to ${goal.x},${goal.y}`);
      if (game.won || Math.hypot(game.player.x - goal.x, game.player.y - goal.y) < reach) return;
      let steps = plan(NM, game, goal, reach, linger) || [[]];
      if (steps.risky && steps.safeHere) steps = [[], [], []]; // no safe way yet: wait for one
      for (const keys of steps.slice(0, globalThis.REPLAN_EVERY || 6)) {
        yield { hold: keys };
        used += 1;
      }
    }
    throw new Error(`never reached ${goal.x},${goal.y}`);
  }

  function* waitUntil(current, test, what, limit = 600) {
    for (let i = 0; i < limit; i++) {
      if (current().caughtBy) throw new Error(`caught while waiting for ${what}`);
      if (test(current())) return;
      yield { hold: [] };
    }
    throw new Error(`waited too long: ${what}`);
  }

  function* holdUntil(current, keys, test, what, limit = 200) {
    for (let i = 0; i < limit; i++) {
      if (test(current())) return;
      yield { hold: keys };
    }
    throw new Error(`held ${keys} too long: ${what}`);
  }

  // Walks straight from place to place without planning.
  function* stroll(current, places) {
    for (const { x, y } of places) {
      for (let i = 0; i < 60; i++) {
        const p = current().player;
        const keys = [];
        if (Math.abs(x - p.x) > 17) keys.push(x > p.x ? 'd' : 'a');
        if (Math.abs(y - p.y) > 17) keys.push(y > p.y ? 's' : 'w');
        if (!keys.length) break;
        yield { hold: keys };
      }
    }
  }

  // Tries a route on a copy of the game and reports how it went. The real game is not touched.
  function rehearse(NM, game, makeRoute) {
    const copy = structuredClone(game);
    for (const command of makeRoute(() => copy)) {
      if (command.press === 'e') NM.player.useHands(copy);
      const held = (key) => (command.hold.includes(key) ? 1 : 0);
      for (let i = 0; i < 12; i++) {
        NM.jobs.updateGame(copy, { x: held('d') - held('a'), y: held('s') - held('w'), creep: false }, 1 / 60);
      }
    }
    return { game: copy };
  }

  return { plan, goTo, stroll, rehearse, waitUntil, holdUntil, isSeen, forecast, TICK };
})();
