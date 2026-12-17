// Cover: furniture that blocks a look, what can be pushed, and bumping into things.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  // Every cover is placed by its centre. w and h are its footprint on the floor.
  const KINDS = {
    crate: { name: 'Crate', about: 'push it', w: 78, h: 78, pushable: true, hideInside: false },
    wardrobe: { name: 'Wardrobe', about: 'hide inside', w: 128, h: 62, pushable: false, hideInside: true },
    screen: { name: 'Folding screen', about: 'blocks sight', w: 150, h: 56, pushable: false, hideInside: false },
    plant: { name: 'Plant', about: 'small cover', w: 60, h: 60, pushable: false, hideInside: false },
  };
  const PUSH_SPEED = 70;

  function createCover(data) {
    const kind = KINDS[data.kind];
    return { ...data, w: kind.w, h: kind.h, pushable: kind.pushable, hideInside: kind.hideInside };
  }

  function coverRect(cover) {
    return { id: cover.id, x: cover.x - cover.w / 2, y: cover.y - cover.h / 2, w: cover.w, h: cover.h };
  }

  function sightBlockers(game) {
    return game.walls.concat(NM.building.shutDoors(game), game.covers.map(coverRect));
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function objectRect(object) {
    return { x: object.x - 16, y: object.y - 16, w: 32, h: 32 };
  }

  function pushCover(cover, game, dx, dy, dt) {
    const along = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
    const moved = { ...cover, x: cover.x + along.x * PUSH_SPEED * dt, y: cover.y + along.y * PUSH_SPEED * dt };
    const rect = coverRect(moved);
    const inTheWay = game.walls
      .concat(NM.building.shutDoors(game), NM.building.decorRects(game))
      .concat(game.covers.filter((c) => c !== cover).map(coverRect))
      .concat(game.objects.filter((o) => !o.carried).map(objectRect))
      .concat(game.porters.map((p) => ({ x: p.x - 22, y: p.y - 22, w: 44, h: 44 })));
    if (inTheWay.some((r) => overlaps(rect, r))) return false;
    cover.x = moved.x;
    cover.y = moved.y;
    return true;
  }

  // Moves a round body out of a rectangle it has walked into.
  function pushOut(body, radius, rect) {
    const nearX = Math.max(rect.x, Math.min(body.x, rect.x + rect.w));
    const nearY = Math.max(rect.y, Math.min(body.y, rect.y + rect.h));
    const dx = body.x - nearX;
    const dy = body.y - nearY;
    const distance = Math.hypot(dx, dy);
    if (distance >= radius || distance === 0) return false;
    body.x = nearX + (dx / distance) * radius;
    body.y = nearY + (dy / distance) * radius;
    return true;
  }

  NM.cover = { KINDS, createCover, coverRect, sightBlockers, objectRect, pushCover, pushOut };
})(globalThis.NM);
