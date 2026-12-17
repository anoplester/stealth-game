// Objects: each belonging is one silhouette plus a few paper details, centred on 0,0 in a 60 px box.
// The same silhouettes draw the outlines that porters remember.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR } = NM.paper;

  function dots(ctx, colour, list) {
    ctx.fillStyle = colour;
    for (const [x, y, r] of list) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function lines(ctx, colour, width, d) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(d));
  }

  const SHAPES = {
    clock: {
      path: 'M-24 28 L-24 -6 A24 24 0 0 1 24 -6 L24 28 Z', fill: COLOUR.woodDark,
      details(ctx) {
        dots(ctx, COLOUR.paper, [[0, -5, 16]]);
        lines(ctx, COLOUR.ink, 4, 'M0 -16 L0 -5 L8 0');
        dots(ctx, COLOUR.mustard, [[0, 20, 4]]);
      },
    },
    vase: {
      path: 'M-10 -28 L10 -28 L7 -16 C28 -6 24 18 11 28 L-11 28 C-24 18 -28 -6 -7 -16 Z', fill: COLOUR.blue,
      details(ctx) {
        lines(ctx, COLOUR.paper, 4, 'M-18 2 L-9 -5 L0 2 L9 -5 L18 2');
        lines(ctx, COLOUR.mustard, 4, 'M-15 14 L15 14');
      },
    },
    globe: {
      path: 'M-8 28 L-8 20 A24 24 0 1 1 8 20 L8 28 L16 30 L-16 30 Z', fill: COLOUR.blueDark,
      details(ctx) {
        ctx.fillStyle = '#9cc46b';
        ctx.fill(new Path2D('M-15 -14 C-4 -22 2 -10 -4 -2 C-10 4 -18 0 -15 -14 Z M5 -2 C16 -8 20 4 10 13 C3 12 1 4 5 -2 Z'));
      },
    },
    lamp: {
      path: 'M-14 -28 L14 -28 L26 2 L5 2 L5 20 L14 28 L-14 28 L-5 20 L-5 2 L-26 2 Z', fill: COLOUR.mustard,
      details(ctx) {
        lines(ctx, COLOUR.woodDark, 5, 'M0 3 L0 24 M-11 26 L11 26');
        lines(ctx, COLOUR.paper, 3, 'M-9 -24 L-16 -2 M0 -24 L0 -2 M9 -24 L16 -2');
      },
    },
    gramophone: {
      path: 'M-26 8 L-2 8 C2 -4 -2 -10 -10 -14 L10 -30 C26 -24 30 -8 24 6 C18 0 12 0 8 8 L20 8 L20 28 L-26 28 Z', fill: COLOUR.wood,
      details(ctx) {
        dots(ctx, COLOUR.ink, [[-10, 18, 6]]);
        lines(ctx, COLOUR.exit, 4, 'M-6 -15 L10 -27 M10 -27 C22 -20 26 -8 23 2');
      },
    },
    chest: {
      path: 'M-30 28 L-30 -8 C-30 -24 -18 -26 0 -26 C18 -26 30 -24 30 -8 L30 28 Z', fill: COLOUR.woodDark,
      details(ctx) {
        ctx.fillStyle = COLOUR.wood;
        ctx.fillRect(-24, 4, 48, 18);
        lines(ctx, COLOUR.mustard, 5, 'M-29 -2 L29 -2 M-17 -22 L-17 26 M17 -22 L17 26');
        dots(ctx, COLOUR.exit, [[0, 2, 7]]);
        dots(ctx, COLOUR.ink, [[0, 3, 3]]);
      },
    },
    teapot: {
      path: 'M-18 -12 C-10 -20 -6 -20 -5 -26 L5 -26 C6 -20 10 -20 17 -12 L28 -18 L31 -12 L21 6 C22 18 16 26 10 28 L-12 28 C-18 26 -22 20 -22 14 C-36 12 -34 -12 -18 -12 Z', fill: '#8e4fa8',
      details(ctx) {
        lines(ctx, COLOUR.paper, 4, 'M-14 -8 L14 -8');
        dots(ctx, COLOUR.exit, [[-8, 8, 4], [4, 8, 4], [-2, 18, 4], [0, -22, 4]]);
      },
    },
    chair: {
      path: 'M-18 -28 L18 -28 L18 2 L22 2 L22 28 L14 28 L14 14 L-14 14 L-14 28 L-22 28 L-22 2 L-18 2 Z', fill: COLOUR.greenDark,
      details(ctx) {
        ctx.fillStyle = COLOUR.green;
        ctx.fillRect(-12, -22, 24, 18);
        ctx.fillRect(-18, 4, 36, 8);
      },
    },
  };

  const silhouettes = Object.fromEntries(Object.entries(SHAPES).map(([kind, s]) => [kind, new Path2D(s.path)]));

  function placed(ctx, x, y, scale, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    draw();
    ctx.restore();
  }

  function drawObject(ctx, kind, x, y, scale = 1) {
    placed(ctx, x, y, scale, () => {
      NM.paper.withShadow(ctx, 5, () => {
        ctx.strokeStyle = COLOUR.paper;
        ctx.lineWidth = 8;
        ctx.stroke(silhouettes[kind]);
      });
      ctx.fillStyle = SHAPES[kind].fill;
      ctx.fill(silhouettes[kind]);
      SHAPES[kind].details(ctx);
    });
  }

  function outlineObject(ctx, kind, x, y, scale, colour, width, dash) {
    placed(ctx, x, y, scale, () => {
      ctx.lineCap = 'butt';
      ctx.strokeStyle = colour;
      ctx.lineWidth = width / scale;
      ctx.setLineDash(dash.map((d) => d / scale));
      ctx.stroke(silhouettes[kind]);
    });
  }

  function fillSilhouette(ctx, kind, x, y, scale, colour) {
    placed(ctx, x, y, scale, () => {
      ctx.fillStyle = colour;
      ctx.fill(silhouettes[kind]);
    });
  }

  NM.drawObjects = { drawObject, outlineObject, fillSilhouette };
})(globalThis.NM);
