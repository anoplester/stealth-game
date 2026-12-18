// Paths: how a porter walks round the furniture. A grid search, then the corners are pulled straight.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const CELL = 20;
  const BODY = 22; // half a porter's width

  function grow(rect, by) {
    return { x: rect.x - by, y: rect.y - by, w: rect.w + by * 2, h: rect.h + by * 2 };
  }

  function obstaclesFor(game) {
    const things = game.objects.filter((o) => !o.carried).map((o) => ({ x: o.x - 14, y: o.y - 14, w: 28, h: 28 }));
    return game.walls.concat(game.wedged, NM.cover.solidCovers(game).map(NM.cover.coverRect), NM.building.decorRects(game), things).map((r) => grow(r, BODY - 4));
  }

  function isInside(point, rect) {
    return point.x > rect.x && point.x < rect.x + rect.w && point.y > rect.y && point.y < rect.y + rect.h;
  }

  function findPath(game, from, to) {
    const obstacles = obstaclesFor(game);
    const isFree = (p) => !obstacles.some((r) => isInside(p, r));
    if (isFree(to) && NM.sight.hasClearLine(from, to, obstacles)) return [{ x: to.x, y: to.y }];

    const columns = Math.ceil(game.width / CELL);
    const rows = Math.ceil(game.height / CELL);
    const centre = (i) => ({ x: (i % columns + 0.5) * CELL, y: (Math.floor(i / columns) + 0.5) * CELL });
    const cellOf = (p) => Math.floor(p.y / CELL) * columns + Math.floor(p.x / CELL);
    const free = Array.from({ length: columns * rows }, (_, i) => isFree(centre(i)));

    const start = cellOf(from);
    const cameFrom = new Map([[start, -1]]);
    const queue = [start];
    let best = start;
    const distanceToGoal = (i) => Math.hypot(centre(i).x - to.x, centre(i).y - to.y);
    for (let head = 0; head < queue.length; head++) {
      const here = queue[head];
      if (distanceToGoal(here) < distanceToGoal(best)) best = here;
      const column = here % columns;
      for (const next of [column > 0 ? here - 1 : -1, column < columns - 1 ? here + 1 : -1, here - columns, here + columns]) {
        if (next < 0 || next >= free.length || !free[next] || cameFrom.has(next)) continue;
        cameFrom.set(next, here);
        queue.push(next);
      }
    }

    const cells = [];
    for (let i = best; i !== start && i !== -1; i = cameFrom.get(i)) cells.unshift(centre(i));
    return straighten(from, cells, obstacles);
  }

  function straighten(from, points, obstacles) {
    const result = [];
    let here = from;
    for (let i = 0; i < points.length;) {
      let furthest = i;
      for (let j = i; j < points.length; j++) {
        if (NM.sight.hasClearLine(here, points[j], obstacles)) furthest = j;
      }
      here = points[furthest];
      result.push(here);
      i = furthest + 1;
    }
    return result;
  }

  NM.paths = { findPath };
})(globalThis.NM);
