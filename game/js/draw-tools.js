// Tool drawing: the icon of each tool, the bird on the floor and a wedged door.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, block, ellipse } = NM.paper;

  function bird(ctx) {
    ctx.fillStyle = COLOUR.blueDark;
    ctx.fill(new Path2D('M14 2 L40 -14 L34 10 Z')); // tail
    ellipse(ctx, 0, 4, 24, 19, COLOUR.blue);
    ellipse(ctx, -17, -14, 13, 13, COLOUR.blue);
    ellipse(ctx, -2, 9, 13, 9, '#9cc4f0');
    ctx.fillStyle = COLOUR.exit;
    ctx.fill(new Path2D('M-28 -18 L-42 -11 L-27 -8 Z'));
    ellipse(ctx, -20, -17, 4, 4, COLOUR.paper);
    ellipse(ctx, -20, -17, 2, 2, COLOUR.ink);
    ctx.strokeStyle = COLOUR.mustard; // the key in its back
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(6, -14);
    ctx.lineTo(6, -24);
    ctx.stroke();
    ellipse(ctx, 0, -29, 7, 6, COLOUR.mustard);
    ellipse(ctx, 12, -29, 7, 6, COLOUR.mustard);
  }

  function shoes(ctx) {
    for (const [x, y] of [[-4, -13], [4, 15]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = COLOUR.greenDark;
      ctx.fill(new Path2D('M-32 8 C-36 -14 -22 -14 -12 -12 C-2 -10 2 -2 16 -1 C32 0 34 10 28 12 L-30 12 Z'));
      ellipse(ctx, -18, -8, 12, 5, COLOUR.green);
      block(ctx, -32, 8, 62, 6, COLOUR.paper, 3);
      ctx.restore();
    }
  }

  function wedge(ctx) {
    ctx.fillStyle = COLOUR.woodDark;
    ctx.fill(new Path2D('M-36 20 L36 20 L36 -20 Z'));
    ctx.fillStyle = COLOUR.wood;
    ctx.fill(new Path2D('M-22 15 L31 15 L31 -12 Z'));
  }

  const ICONS = { bird, shoes, wedge };

  function drawToolIcon(ctx, kind, x, y, scale) {
    if (kind === 'sheet') return NM.drawPeople.drawSheeted(ctx, 'vase', x, y, scale);
    if (kind === 'forgery') {
      NM.drawObjects.drawObject(ctx, 'clock', x, y, scale * 0.95);
      NM.drawObjects.fillSilhouette(ctx, 'clock', x, y, scale * 0.95, 'rgba(255, 250, 240, 0.72)');
      return NM.drawObjects.outlineObject(ctx, 'clock', x, y, scale * 0.95, COLOUR.blueDark, 3, []);
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    withShadow(ctx, 5, () => ICONS[kind](ctx));
    ICONS[kind](ctx);
    ctx.restore();
  }

  function drawBirds(ctx, game) {
    for (const { x, y, next } of game.birds) {
      ellipse(ctx, x, y, 44, 38, COLOUR.paper);
      drawToolIcon(ctx, 'bird', x, y + Math.sin(next * 30) * 3, 1.05);
    }
  }

  // A shut wooden door with the wedge under it.
  function drawWedgedDoors(ctx, game) {
    for (const door of game.wedged) {
      withShadow(ctx, 5, () => block(ctx, door.x - 3, door.y - 3, door.w + 6, door.h + 6, COLOUR.woodDark, 4));
      block(ctx, door.x + 1, door.y + 1, door.w - 2, door.h - 2, COLOUR.wood, 3);
      const at = NM.building.centreOf(door);
      ellipse(ctx, at.x, at.y, 34, 30, COLOUR.paper);
      drawToolIcon(ctx, 'wedge', at.x, at.y, 0.7);
    }
  }

  NM.drawTools = { drawToolIcon, drawBirds, drawWedgedDoors };
})(globalThis.NM);
