// Paper: the colours and the cut-paper helpers every drawing uses.
(function (NM) {
  const COLOUR = {
    ink: '#2b2142', paper: '#fffaf0', cream: '#f7e9cc', creamDark: '#ead6ae',
    porterPale: '#ffc3b3', remembered: '#1d2b5c', mustard: '#e9b648',
    porter: '#ff7358', porterDark: '#c9452e', player: '#0aa79d', playerDark: '#056b66', rim: '#7dffe6',
    missing: '#d0021b', blue: '#3d62b3', blueDark: '#294585', green: '#5b9e3f', greenDark: '#3c7327',
    wood: '#b97c43', woodDark: '#8a5629', exit: '#ffd94a',
  };
  const FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

  // Shadows are ink by day. At night they turn into a pale rim, so things stand out from a dark floor.
  const DAY = { colour: 'rgba(43, 33, 66, 0.38)', blur: 1.6, drop: 1 };
  const NIGHT = { colour: 'rgba(190, 206, 255, 0.75)', blur: 1.3, drop: 0 };
  let shadow = DAY;

  function setNight(night) {
    shadow = night ? NIGHT : DAY;
  }

  // Draws with a soft shadow, as if the shape were a piece of paper lying on the one below.
  function withShadow(ctx, height, draw) {
    ctx.save();
    ctx.shadowColor = shadow.colour;
    ctx.shadowBlur = height * shadow.blur;
    ctx.shadowOffsetX = height * 0.6 * shadow.drop;
    ctx.shadowOffsetY = height * shadow.drop;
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

  // A line through the points x1, y1, x2, y2, …
  function line(ctx, colour, width, ...points) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(`M${points}`));
  }

  function tagSize(ctx, words, size) {
    ctx.font = `bold ${size}px ${FONT}`;
    return { w: ctx.measureText(words).width + size * 0.9, h: size * 1.45 };
  }

  // A small label: a coloured paper strip with words on it, centred on x.
  function tag(ctx, words, x, y, size, background, colour) {
    const { w, h } = tagSize(ctx, words, size);
    withShadow(ctx, 3, () => {
      ctx.fillStyle = background;
      roundedRect(ctx, x - w / 2, y - h / 2, w, h, 5);
      ctx.fill();
    });
    text(ctx, words, x, y + 1, size, colour, 'center');
  }

  function ellipse(ctx, x, y, rx, ry, colour, turn = 0) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
    ctx.fill();
  }

  function block(ctx, x, y, w, h, colour, radius = 0) {
    ctx.fillStyle = colour;
    roundedRect(ctx, x, y, w, h, radius);
    ctx.fill();
  }

  // A sheet of coloured paper with a shadow, used for cards and panels.
  function sheet(ctx, x, y, w, h, colour, radius = 12) {
    withShadow(ctx, 4, () => block(ctx, x, y, w, h, colour, radius));
  }

  NM.paper = { COLOUR, FONT, setNight, withShadow, roundedRect, text, tag, tagSize, line, ellipse, block, sheet };
})(globalThis.NM ??= {});
