// Cover drawing: crate, wardrobe, folding screen and plant, each centred on 0,0.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, block, ellipse } = NM.paper;

  function crate(ctx, w, h) {
    block(ctx, -w / 2, -h / 2, w, h, COLOUR.woodDark, 3);
    for (let i = 0; i < 3; i++) block(ctx, -w / 2 + 7, -h / 2 + 7 + i * 22, w - 14, 19, COLOUR.wood);
    ctx.strokeStyle = COLOUR.woodDark;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 8, h / 2 - 8);
    ctx.lineTo(w / 2 - 8, -h / 2 + 8);
    ctx.stroke();
  }

  function wardrobe(ctx, w, h) {
    block(ctx, -w / 2, -h / 2, w, h, COLOUR.blueDark, 4);
    block(ctx, -w / 2 + 6, -h / 2 + 6, w / 2 - 9, h - 12, COLOUR.blue, 2);
    block(ctx, 3, -h / 2 + 6, w / 2 - 9, h - 12, COLOUR.blue, 2);
    block(ctx, -12, -6, 6, 14, COLOUR.exit, 2);
    block(ctx, 6, -6, 6, 14, COLOUR.exit, 2);
  }

  // Three standing panels that fold to and fro, seen from the front like the belongings are.
  function screen(ctx, w, h) {
    const panel = w / 3;
    const tall = 92;
    const foot = h / 2;
    for (let i = 0; i < 3; i++) {
      const left = -w / 2 + i * panel;
      const near = i % 2 === 0 ? [0, -14] : [-14, 0]; // which edge stands nearer
      const shape = (inset) => {
        ctx.beginPath();
        ctx.moveTo(left + inset, foot + near[0] - inset);
        ctx.lineTo(left + inset, foot + near[0] - tall + inset);
        ctx.lineTo(left + panel - inset, foot + near[1] - tall + inset);
        ctx.lineTo(left + panel - inset, foot + near[1] - inset);
        ctx.closePath();
      };
      ctx.fillStyle = COLOUR.woodDark;
      shape(0);
      ctx.fill();
      ctx.fillStyle = i % 2 ? '#f1dfae' : COLOUR.paper;
      shape(6);
      ctx.fill();
      ctx.strokeStyle = COLOUR.woodDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(left + 4, foot + near[0] - 30);
      ctx.lineTo(left + panel - 4, foot + near[1] - 30);
      ctx.stroke();
      const middle = foot + (near[0] + near[1]) / 2 - 58;
      ellipse(ctx, left + panel / 2, middle, 10, 10, i % 2 ? COLOUR.blue : COLOUR.green);
      ellipse(ctx, left + panel / 2, middle, 4, 4, COLOUR.mustard);
    }
  }

  function plant(ctx, w) {
    ellipse(ctx, 0, 0, w * 0.4, w * 0.4, COLOUR.woodDark);
    for (let ring = 0; ring < 2; ring++) {
      const reach = ring ? w * 0.42 : w * 0.66;
      for (let i = 0; i < 8; i++) {
        const angle = (i + ring / 2) * Math.PI / 4;
        ellipse(ctx, Math.cos(angle) * reach / 2, Math.sin(angle) * reach / 2, reach / 2, 9,
          ring ? COLOUR.green : COLOUR.greenDark, angle);
      }
    }
  }

  const DRAW = { crate, wardrobe, screen, plant };

  function drawCover(ctx, cover, scale = 1) {
    const { w, h } = NM.cover.KINDS[cover.kind];
    ctx.save();
    ctx.translate(cover.x, cover.y);
    ctx.scale(scale, scale);
    withShadow(ctx, 9, () => DRAW[cover.kind](ctx, w, h));
    DRAW[cover.kind](ctx, w, h);
    ctx.restore();
  }

  NM.drawCover = { drawCover };
})(globalThis.NM);
