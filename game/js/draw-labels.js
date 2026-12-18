// Labels: puts every name where it covers no character and no other name.
(function (NM) {
  const { COLOUR, tag, tagSize } = NM.paper;
  const SIDES = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [0, -2]];
  const lastSide = new WeakMap(); // a name stays on its side while it can, so it does not jump about

  const box = (x, y, w, h) => ({ x: x - w / 2, y: y - h / 2, w, h });
  const shared = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x))
    * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

  // Each label: [who, words, size, colour, pixels below, where]. The first ones choose first.
  function drawLabels(ctx, game, labels) {
    const { WIDTH, HEIGHT } = NM.building;
    const { player } = game;
    const taken = game.porters.map((p) => box(p.x, p.y, 84, 84));
    taken.push(player.hiddenIn || box(player.x, player.y, 64, player.sheetedAt ? 92 : 64));
    for (const [who, words, size, colour, away, at = who.hiddenIn || who] of labels) {
      const { w, h } = tagSize(ctx, words, size);
      const [best] = SIDES.map(([dx, dy], side) => {
        const x = Math.max(30 + w / 2, Math.min(WIDTH - 30 - w / 2, at.x + dx * (w / 2 + 46)));
        const y = Math.max(30 + h / 2, Math.min(HEIGHT - 30 - h / 2, at.y + dy * away));
        const covered = taken.reduce((sum, other) => sum + shared(box(x, y, w, h), other), 0);
        return { x, y, side, cost: covered * 9 + side * 40 - (lastSide.get(who) === side ? 60 : 0) };
      }).sort((a, b) => a.cost - b.cost);
      lastSide.set(who, best.side);
      taken.push(box(best.x, best.y, w, h));
      tag(ctx, words, best.x, best.y, size, colour, COLOUR.paper);
    }
  }

  NM.drawLabels = { drawLabels };
})(globalThis.NM ??= {});
