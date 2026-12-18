// Labels: finds a free place for every name and thought, where it covers no cone, character or object.
// A label with no free place is left out: the side panel says the same thing.
(function (NM) {
  const { COLOUR, tag, tagSize } = NM.paper;
  const TURNS = [0.25, 0.75, 0.15, 0.35, 0.65, 0.85, 0, 0.5]; // parts of a full turn: below first, then above
  const lastPlace = new WeakMap(); // a label stays where it is while it can, so it does not jump about
  const MARGIN = 30;

  const box = (x, y, w, h) => ({ x: x - w / 2, y: y - h / 2, w, h });
  const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  // A folding screen stands up taller than its footprint.
  function drawnRect(cover) {
    const rect = NM.cover.coverRect(cover);
    return cover.kind === 'screen' ? { ...rect, y: rect.y - 50, h: rect.h + 50 } : rect;
  }

  // Everything on the board that a label must keep clear of, cones apart.
  function thingsInTheWay(game) {
    const { player, job } = game;
    const { WIDTH } = NM.building;
    return [
      ...game.porters.map((p) => box(p.x, p.y, 84, 84)),
      player.hiddenIn?.w ? NM.cover.coverRect(player.hiddenIn) : box(player.x, player.y, 72, 72),
      ...player.carrying.map((_, i) => box(player.x + (i - (player.carrying.length - 1) / 2) * 34, player.y - 46, 40, 40)),
      ...game.objects.filter((o) => !o.carried).map((o) => box(o.x, o.y, 64, 64)),
      ...game.porters.filter((p) => p.noticed).map((p) => box(p.noticed.x, p.noticed.y, 92, 92)),
      ...game.covers.map(drawnRect),
      { x: WIDTH - 160, y: job.exit.from, w: 160, h: job.exit.to - job.exit.from },
    ];
  }

  // A place finder for one frame. Whatever it has placed is in the way of the next.
  function startPlacing(game) {
    const taken = thingsInTheWay(game);
    const blockers = NM.cover.sightBlockers(game);
    const eyes = game.porters.filter((p) => !NM.noise.isAsleep(p));

    function isInCone(area) {
      for (let i = 0; i <= 6; i++) {
        for (let j = 0; j <= 2; j++) {
          const point = { x: area.x + (area.w * i) / 6, y: area.y + (area.h * j) / 2 };
          if (eyes.some((eye) => NM.sight.canSeePoint(eye, point, blockers))) return true;
        }
      }
      return false;
    }

    function isFree(area) {
      const inside = area.x > MARGIN && area.y > MARGIN && area.x + area.w < game.width - MARGIN && area.y + area.h < game.height - MARGIN;
      return inside && !taken.some((other) => overlap(area, other)) && !isInCone(area);
    }

    // Tries places round a point, near ones first. key is who the label belongs to.
    function place(key, at, w, h) {
      const spots = [];
      for (const far of [0, 26, 56, 90]) {
        for (const turn of TURNS) {
          const angle = turn * Math.PI * 2;
          spots.push({ dx: Math.cos(angle) * (w / 2 + 44 + far), dy: Math.sin(angle) * (h / 2 + 40 + far) });
        }
      }
      const before = lastPlace.get(key);
      if (before) spots.unshift(before);
      const spot = spots.find(({ dx, dy }) => isFree(box(at.x + dx, at.y + dy, w, h)));
      if (!spot) return null;
      lastPlace.set(key, spot);
      taken.push(box(at.x + spot.dx, at.y + spot.dy, w, h));
      return { x: at.x + spot.dx, y: at.y + spot.dy };
    }

    return { place };
  }

  // Each label: [who, words, size, colour, where]. The first ones choose first.
  function drawLabels(ctx, placing, labels) {
    for (const [who, words, size, colour, at = who] of labels) {
      const { w, h } = tagSize(ctx, words, size);
      const spot = placing.place(who, at, w, h);
      if (spot) tag(ctx, words, spot.x, spot.y, size, colour, COLOUR.paper);
    }
  }

  NM.drawLabels = { startPlacing, drawLabels };
})(globalThis.NM ??= {});
