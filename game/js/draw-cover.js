// Cover drawing: crate, wardrobe, folding screen, plant, piano and curtain, each centred on 0,0.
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

  // A grand piano from above: curved lid, keys along the near side.
  function piano(ctx, w, h) {
    const shape = (inset) => {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + inset, h / 2 - inset);
      ctx.lineTo(-w / 2 + inset, -h / 2 + inset);
      ctx.bezierCurveTo(-w * 0.1, -h / 2 + inset, 0, -h * 0.12 + inset, w * 0.26, -h * 0.16 + inset);
      ctx.bezierCurveTo(w / 2, -h * 0.16 + inset, w / 2 - inset, h * 0.1, w / 2 - inset, h / 2 - inset);
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = COLOUR.ink;
    shape(0);
    ctx.fillStyle = '#4a3a6e';
    shape(7);
    block(ctx, -w / 2 + 6, h / 2 - 34, w - 12, 28, COLOUR.paper, 2);
    for (let x = -w / 2 + 16; x < w / 2 - 14; x += 16) block(ctx, x, h / 2 - 34, 8, 16, COLOUR.ink);
  }

  // Heavy folds on a rail. Drawn over the player, so they vanish into it.
  function curtain(ctx, w, h) {
    const fold = w / 6;
    for (let i = 0; i < 6; i++) {
      const left = -w / 2 + i * fold;
      block(ctx, left, -h / 2 - 12, fold + 1, h + 18 + (i % 2) * 6, i % 2 ? '#a8487e' : '#8c2f66', 3);
      block(ctx, left + 4, -h / 2 - 8, 4, h + 8, '#c474a4', 2);
    }
    block(ctx, -w / 2 - 8, -h / 2 - 20, w + 16, 12, COLOUR.mustard, 6);
    for (const x of [-w / 2 - 8, w / 2 + 8]) ellipse(ctx, x, -h / 2 - 14, 9, 9, COLOUR.mustard);
  }

  const DRAW = { crate, wardrobe, screen, plant, piano, curtain };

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
