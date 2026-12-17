// Paper: the colours and the cut-paper helpers every drawing uses.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const COLOUR = {
    ink: '#2b2142', paper: '#fffaf0', cream: '#f7e9cc', creamDark: '#ead6ae',
    wall: '#55356b', wallTop: '#6d4887', rug: '#cfc8ec', rugDark: '#a197d3', mustard: '#e9b648',
    porter: '#ff7358', porterDark: '#c9452e', player: '#0aa79d', playerDark: '#056b66',
    missing: '#d0021b', blue: '#3d62b3', blueDark: '#294585', green: '#5b9e3f', greenDark: '#3c7327',
    wood: '#b97c43', woodDark: '#8a5629', exit: '#ffd94a',
  };
  const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

  // Draws with a soft shadow, as if the shape were a piece of paper lying on the one below.
  function withShadow(ctx, height, draw) {
    ctx.save();
    ctx.shadowColor = 'rgba(43, 33, 66, 0.38)';
    ctx.shadowBlur = height * 1.6;
    ctx.shadowOffsetX = height * 0.6;
    ctx.shadowOffsetY = height;
    draw();
    ctx.restore();
  }

  function roundedRect(ctx, x, y, w, h, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
  }

  function text(ctx, words, x, y, size, colour, align = 'left', weight = 'bold') {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colour;
    ctx.fillText(words, x, y);
  }

  // A small label: a coloured paper strip with words on it, centred on x.
  function tag(ctx, words, x, y, size, background, colour) {
    ctx.font = `bold ${size}px ${FONT}`;
    const w = ctx.measureText(words).width + size * 0.9;
    const h = size * 1.45;
    withShadow(ctx, 3, () => {
      ctx.fillStyle = background;
      roundedRect(ctx, x - w / 2, y - h / 2, w, h, 5);
      ctx.fill();
    });
    text(ctx, words, x, y + 1, size, colour, 'center');
  }

  NM.paper = { COLOUR, FONT, withShadow, roundedRect, text, tag };
})(globalThis.NM);
