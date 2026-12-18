// Decor: the furniture that makes the rooms look lived in. It is solid but never blocks a look.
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
    flowers(ctx, w, h) {
      block(ctx, 0, 0, w, h, '#8a5a34', 12);
      block(ctx, 5, 5, w - 10, h - 10, COLOUR.greenDark, 9);
      const petals = ['#ff8fb8', COLOUR.paper, '#b779e0', COLOUR.exit];
      for (let i = 0, y = 16; y < h - 8; y += 20) {
        for (let x = 16 + (i % 2) * 8; x < w - 8; x += 22, i++) {
          ellipse(ctx, x, y, 9, 9, petals[(i * 3) % petals.length]);
          ellipse(ctx, x, y, 3.5, 3.5, COLOUR.mustard);
        }
      }
    },
    fountain(ctx, w, h) {
      for (const [size, colour] of [[1, '#9fa9ba'], [0.88, '#d3dae4'], [0.76, '#5fb8e8'], [0.56, '#8fd3f4'], [0.3, '#d3dae4'], [0.14, COLOUR.paper]]) {
        ellipse(ctx, w / 2, h / 2, (w / 2) * size, (h / 2) * size, colour);
      }
    },
    sofa(ctx, w, h) {
      block(ctx, 0, 0, w, h, '#7a3b8f', 12);
      block(ctx, w > h ? 8 : w * 0.34, w > h ? h * 0.34 : 8, w > h ? w - 16 : w * 0.62, w > h ? h * 0.62 : h - 16, '#a566bb', 8);
      if (w > h) block(ctx, w / 2 - 2, h * 0.38, 4, h * 0.55, '#7a3b8f');
      else block(ctx, w * 0.38, h / 2 - 2, w * 0.55, 4, '#7a3b8f');
    },
    barrels(ctx, w, h) {
      const r = Math.min(w, h) / 2;
      const along = w > h ? [1, 0] : [0, 1];
      for (let at = r; at <= Math.max(w, h) - r + 1; at += r * 2) {
        const x = along[0] ? at : r;
        const y = along[1] ? at : r;
        ellipse(ctx, x, y, r, r, COLOUR.woodDark);
        ellipse(ctx, x, y, r - 5, r - 5, COLOUR.wood);
        ellipse(ctx, x, y, r - 12, r - 12, '#8f99a8');
        ellipse(ctx, x, y, r - 16, r - 16, COLOUR.wood);
      }
    },
    rope(ctx, w, h) {
      for (const [size, colour] of [[1, '#b08a4a'], [0.8, '#e0c084'], [0.6, '#b08a4a'], [0.42, '#e0c084'], [0.22, '#b08a4a']]) {
        ellipse(ctx, w / 2, h / 2, (w / 2) * size, (h / 2) * size, colour);
      }
    },
    boat(ctx, w, h) {
      const hull = (inset, colour) => {
        ctx.fillStyle = colour;
        ctx.fill(new Path2D(`M${inset} ${h / 2} Q${w * 0.2} ${inset - 4} ${w * 0.6} ${inset} L${w - inset} ${inset} L${w - inset} ${h - inset} L${w * 0.6} ${h - inset} Q${w * 0.2} ${h - inset + 4} ${inset} ${h / 2} Z`));
      };
      hull(0, COLOUR.paper);
      hull(5, '#d8452f');
      hull(12, COLOUR.wood);
      for (const at of [0.42, 0.64, 0.84]) block(ctx, w * at, 8, 14, h - 16, COLOUR.woodDark, 2);
    },
    bunk(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.woodDark, 6);
      block(ctx, 6, 6, w - 12, h - 12, COLOUR.paper, 5);
      block(ctx, 14, 12, w - 28, 24, '#cfd9ee', 6);
      block(ctx, 6, 46, w - 12, h - 52, COLOUR.blue, 5);
      block(ctx, 6, 46, w - 12, 12, COLOUR.paper);
    },
    harp(ctx, w, h) {
      for (let i = 1; i < 8; i++) NM.paper.line(ctx, COLOUR.paper, 2, (w * i) / 8, h * 0.12, (w * i) / 8, h * (0.95 - i * 0.08));
      ctx.strokeStyle = COLOUR.mustard;
      ctx.lineWidth = 10;
      ctx.stroke(new Path2D(`M8 ${h - 6} L8 12 C${w * 0.4} -8 ${w * 0.6} 30 ${w - 6} 10 L8 ${h - 6}`));
    },
    statue(ctx, w, h) {
      block(ctx, 0, 0, w, h, '#a9b0bd', 8);
      block(ctx, 6, 6, w - 12, h - 12, '#cfd5df', 6);
      ellipse(ctx, w / 2, h / 2, w * 0.36, h * 0.24, COLOUR.paper);
      ellipse(ctx, w / 2, h / 2, w * 0.16, h * 0.17, '#e6eaf0');
    },
    bed(ctx, w, h) {
      block(ctx, 0, 0, w, h, COLOUR.woodDark, 8);
      block(ctx, 6, 6, w - 12, h - 12, COLOUR.paper, 6);
      for (const x of [12, w / 2 + 3]) block(ctx, x, 12, w / 2 - 15, 24, '#cfd9ee', 7);
      block(ctx, 6, 44, w - 12, h - 50, '#8e4fa8', 6);
      block(ctx, 6, 44, w - 12, 13, '#e7c9f2', 3);
      for (let y = 72; y < h - 12; y += 18) block(ctx, 6, y, w - 12, 4, '#a566bb');
    },
    telescope(ctx, w, h) {
      for (const [x, y] of [[0.1, 0.9], [0.5, 1], [0.9, 0.85]]) NM.paper.line(ctx, COLOUR.woodDark, 6, w / 2, h / 2, w * x, h * y);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-0.8);
      block(ctx, -w * 0.5, -8, w * 0.45, 16, COLOUR.mustard, 4);
      block(ctx, -w * 0.1, -12, w * 0.6, 24, '#d8a23a', 4);
      block(ctx, w * 0.42, -15, 10, 30, COLOUR.woodDark, 3);
      ctx.restore();
    },
    bath(ctx, w, h) {
      block(ctx, 0, 0, w, h, '#8f99a8', w / 2);
      block(ctx, 4, 4, w - 8, h - 8, COLOUR.paper, w / 2);
      block(ctx, 11, 11, w - 22, h - 22, '#8fd3f4', w / 2);
      ellipse(ctx, w / 2, 20, 5, 5, COLOUR.mustard);
    },
    bars(ctx, w, h) {
      block(ctx, 0, 0, w, h, '#8f99a8', 2);
      for (let x = 8; x < w - 6; x += 16) block(ctx, x, 3, 7, h - 6, '#dfe5ec', 2);
    },
  };

  function drawDecor(ctx, job, rugColours = job.colours) {
    for (const item of job.decor) {
      ctx.save();
      ctx.translate(item.x - item.w / 2, item.y - item.h / 2);
      withShadow(ctx, item.kind === 'rug' ? 2 : 4, () => DRAW[item.kind](ctx, item.w, item.h, rugColours));
      ctx.restore();
    }
  }

  NM.drawDecor = { drawDecor };
})(globalThis.NM ??= {});
