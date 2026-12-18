// Route planner for the test player. It only reads the game: it copies the state, lets the copy
// run ahead to learn where porters will look, and picks key presses that stay out of sight.
// Used by test/house-*.test.ts (without a browser) and tools/play_jobs.py (real keys in Chrome).
globalThis.PLANNER = (function () {
  const TICK = 0.2; // seconds; also one grid step at walking speed
  const STRIDE = 33;
  const LOOK_AHEAD = 190; // ticks
  const SEEN_COST = 500; // far more than waiting: the test player is patient
  const LINGER = 9; // usual number of ticks the player should stay unseen after arriving
  const LATE = 5; // a person may be a whole second late at any step and must still not be seen
  const MOVES = [[0, 0, []], [1, 0, ['d']], [-1, 0, ['a']], [0, 1, ['s']], [0, -1, ['w']]];

  function forecast(NM, game) {
    const copy = structuredClone(game);
    copy.player.hiddenIn = { x: 0, y: 0 };
    copy.sounds = [];
    const frames = [];
    for (let tick = 0; tick <= LOOK_AHEAD; tick++) {
      frames.push({
        eyes: copy.porters.map((p) => ({
          x: p.x, y: p.y, facing: p.facing, fov: p.fov + 0.16, range: NM.noise.isAsleep(p) ? 0 : p.range + 12,
        })),
        sleepers: copy.porters.filter(NM.noise.isAsleep).map((p) => ({ x: p.x, y: p.y })),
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

  // Everything the search needs to know about one place at one moment. Answers are kept.
  function makeChart(NM, game, frames) {
    const start = game.player;
    const grow = (r, by) => ({ x: r.x - by, y: r.y - by, w: r.w + by * 2, h: r.h + by * 2 });
    const solid = game.walls.filter((w) => !w.door)
      .concat(NM.cover.solidCovers(game).map((c) => grow(NM.cover.coverRect(c), c.kind === 'piano' ? 9 : 0)), NM.building.decorRects(game),
        game.objects.filter((o) => !o.carried).map(NM.cover.objectRect))
      .map((r) => grow(r, NM.player.RADIUS + 1));
    const curtains = game.covers.filter((c) => c.soft).map(NM.cover.coverRect);
    const keep = (find) => {
      const known = new Map();
      return (cx, cy, tick = 0) => {
        const key = (cx * 1000 + cy) * 1000 + tick;
        if (!known.has(key)) known.set(key, find(cx, cy, tick));
        return known.get(key);
      };
    };
    const at = (cx, cy) => ({ x: start.x + cx * STRIDE, y: start.y + cy * STRIDE });
    const seenNow = keep((cx, cy, tick) => isSeen(NM, frames[tick], at(cx, cy)));
    return {
      at,
      isFree: keep((cx, cy) => {
        const p = at(cx, cy);
        return p.x > 48 && p.x < NM.building.WIDTH - 10 && p.y > 48 && p.y < NM.building.HEIGHT - 48 &&
          !solid.some((r) => NM.building.contains(r, p));
      }),
      inCurtain: keep((cx, cy) => curtains.some((r) => NM.building.contains(r, at(cx, cy), -6))),
      // Seen at this step, a moment early, or up to a second late.
      seenCost: keep((cx, cy, tick) => {
        for (let t = Math.max(0, tick - 1); t <= Math.min(LOOK_AHEAD, tick + LATE); t++) if (seenNow(cx, cy, t)) return SEEN_COST;
        return 0;
      }),
      noiseCost: keep((cx, cy, tick) => {
        if (start.silentFor > tick * TICK + 0.4) return 0;
        const p = at(cx, cy);
        return frames[tick].sleepers.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < NM.noise.REACH.step + 16) ? SEEN_COST : 0;
      }),
      isShut: (cx, cy, tick) => frames[tick].doors.some((d) => NM.building.contains(d, at(cx, cy), NM.player.RADIUS)),
    };
  }

  // Returns a list of key lists, one per tick, that reaches the goal; null when there is no way.
  // It first tries with no risk at all. Only when that fails and staying is not safe either does it take one.
  function plan(NM, game, goal, reach, linger = LINGER) {
    const frames = forecast(NM, game);
    const chart = makeChart(NM, game, frames);
    const safeHere = chart.inCurtain(0, 0) || Array.from({ length: 8 }, (_, k) => chart.seenCost(0, 0, k + 1)).every((cost) => cost === 0);
    const steps = search(chart, frames, goal, reach, linger, SEEN_COST);
    if (steps) return steps;
    if (safeHere) return Object.assign([], { risky: true, safeHere });
    return search(chart, frames, goal, reach, linger, Infinity);
  }

  function search(chart, frames, goal, reach, linger, mostCost) {
    const mayCreep = frames[0].sleepers.length > 0;
    const layers = Array.from({ length: LOOK_AHEAD + 3 }, () => new Map());
    layers[0].set(0, { cx: 0, cy: 0, cost: 0, from: null, keys: [], ticks: 0 });
    let best = null;

    function step(node, tick, [dx, dy, keys], ticks) {
      const cx = node.cx + dx;
      const cy = node.cy + dy;
      const arrive = tick + ticks;
      const moves = dx !== 0 || dy !== 0;
      if (arrive > LOOK_AHEAD || (moves && !chart.isFree(cx, cy)) || chart.isShut(cx, cy, arrive)) return;
      const hidden = !moves && chart.inCurtain(cx, cy);
      let cost = node.cost + ticks + (moves ? 0.01 : 0) + (hidden ? 0 : chart.seenCost(cx, cy, arrive));
      if (moves && ticks === 1) cost += chart.noiseCost(cx, cy, arrive);
      if (cost >= mostCost) return;
      const key = cx * 1000 + cy;
      if (layers[arrive].has(key) && layers[arrive].get(key).cost <= cost) return;
      const reached = { cx, cy, cost, from: node, keys: ticks === 2 ? ['shift', ...keys] : keys, ticks };
      layers[arrive].set(key, reached);
      const p = chart.at(cx, cy);
      if (Math.hypot(p.x - goal.x, p.y - goal.y) >= reach) return;
      let total = cost;
      for (let k = 1; k <= linger && arrive + k <= LOOK_AHEAD; k++) total += chart.inCurtain(cx, cy) ? 0 : chart.seenCost(cx, cy, arrive + k);
      if (total < mostCost && (!best || total < best.total)) best = { ...reached, total };
    }

    for (let tick = 0; tick < LOOK_AHEAD; tick++) {
      for (const node of layers[tick].values()) {
        if (best && node.cost + 1 >= best.total) continue;
        for (const move of MOVES) {
          step(node, tick, move, 1);
          if (mayCreep && move[2].length) step(node, tick, move, 2);
        }
      }
    }
    if (!best) return null;
    const steps = [];
    for (let node = best; node.from; node = node.from) for (let i = 0; i < node.ticks; i++) steps.unshift(node.keys);
    steps.risky = best.cost >= SEEN_COST;
    return steps;
  }

  // Walks to a place, planning again every few steps because key timing drifts a little.
  function* goTo(NM, current, goal, reach = 40, linger = LINGER, limit = 900) {
    let nudges = 0;
    let waits = 0;
    for (let used = 0; used < limit;) {
      const game = current();
      if (game.caughtBy) throw new Error(`caught by ${game.caughtBy} on the way to ${goal.x},${goal.y}`);
      if (game.won || Math.hypot(game.player.x - goal.x, game.player.y - goal.y) < reach) return;
      let steps = plan(NM, game, goal, reach, linger);
      // The grid may just miss the only free spot. A small side step shifts it.
      if (!steps || (steps.safeHere && ++waits % 8 === 0)) steps = [['shift', ['a', 'w', 'd', 's'][nudges++ % 4]]];
      if (steps.risky && globalThis.ON_RISK) globalThis.ON_RISK(game, goal);
      if (steps.risky && steps.safeHere) steps = [[], [], [], [], []]; // no safe way yet: wait a second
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
