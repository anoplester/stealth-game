// Decor: the furniture that makes the rooms look lived in. It is solid but never blocks a look.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, block, ellipse } = NM.paper;
  const BOOKS = [COLOUR.blue, COLOUR.mustard, COLOUR.green, '#8e4fa8', COLOUR.blueDark, COLOUR.wood];

  // Every drawing fills the box from 0,0 to w,h.
  const DRAW = {
    rug(ctx, w, h, colours) {
      block(ctx, 0, 0, w, h, colours.rug, 8);
      ctx.strokeStyle = colours.rugLine;
      ctx.lineWidth = 4;
      NM.paper.roundedRect(ctx, 11, 11, w - 22, h - 22, 5);
      ctx.stroke();
    },
    shelf(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.woodDark, 3);
      let x = 5;
      for (let i = 0; x < w - 14; i++) {
        const thick = 8 + (i * 5) % 7;
        block(ctx, x, 4 + (i % 3) * 2, thick, h - 9 - (i % 3) * 2, BOOKS[(i * 5) % BOOKS.length], 1);
        x += thick + 2;
      }
    },
    table(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.woodDark, 10);
      block(ctx, 4, 4, w - 8, h - 10, COLOUR.wood, 8);
      ellipse(ctx, w * 0.32, h * 0.45, 15, 15, COLOUR.paper);
      ellipse(ctx, w * 0.32, h * 0.45, 9, 9, COLOUR.creamDark);
      ellipse(ctx, w * 0.7, h * 0.42, 9, 9, COLOUR.blue);
    },
    desk(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.woodDark, 5);
      block(ctx, 4, 4, w - 8, h - 8, COLOUR.wood, 4);
      block(ctx, 12, 14, w - 26, 30, COLOUR.paper, 2);
      block(ctx, 18, 50, w - 30, 22, COLOUR.creamDark, 2);
      ctx.strokeStyle = COLOUR.ink;
      ctx.lineWidth = 2;
      for (let y = 20; y < 42; y += 7) ctx.strokeRect(17, y, w - 38, 0.1);
    },
    bench(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.woodDark, 4);
      if (w > h) for (let y = 5; y < h - 6; y += 11) block(ctx, 4, y, w - 8, 8, COLOUR.wood, 2);
      else for (let x = 5; x < w - 6; x += 11) block(ctx, x, 4, 8, h - 8, COLOUR.wood, 2);
    },
    boxes(ctx, w, h) {
      block(ctx, 0, h * 0.3, w * 0.62, h * 0.7, COLOUR.wood, 2);
      block(ctx, w * 0.24, h * 0.3, 7, h * 0.7, COLOUR.creamDark);
      block(ctx, w * 0.45, 0, w * 0.55, h * 0.56, '#cf9a62', 2);
      block(ctx, w * 0.68, 0, 7, h * 0.56, COLOUR.paper);
    },
    piano(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.ink, 8);
      block(ctx, 5, 5, w * 0.5, h - 10, '#463764', 5);
      block(ctx, w * 0.62, 8, w * 0.3, h - 16, COLOUR.paper);
      for (let y = 15; y < h - 16; y += 11) block(ctx, w * 0.62, y, w * 0.17, 5, COLOUR.ink);
    },
    bars(ctx, w, h) {
      block(ctx, 0, 0, w, h, '#8f99a8', 2);
      for (let x = 8; x < w - 6; x += 16) block(ctx, x, 3, 7, h - 6, '#dfe5ec', 2);
    },
  };

  function drawDecor(ctx, job) {
    for (const item of job.decor) {
      ctx.save();
      ctx.translate(item.x - item.w / 2, item.y - item.h / 2);
      withShadow(ctx, item.kind === 'rug' ? 2 : 4, () => {
        block(ctx, 0, 0, item.w, item.h, item.kind === 'rug' ? job.colours.rug : 'rgba(43,33,66,0.5)', 4);
      });
      DRAW[item.kind](ctx, item.w, item.h, job.colours);
      ctx.restore();
    }
  }

  NM.drawDecor = { drawDecor };
})(globalThis.NM);
