// Codex: everyone and everything in the houses as large pictures, read straight from the game's own lists,
// with the night rule and what the marks on the floor mean.
(function (NM) {
  const { COLOUR, text, sheet, tag, block } = NM.paper;
  const EDGE = 10;

  function drawCone(ctx, x, y, strength, length) {
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.fillStyle = COLOUR.porter;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, length, -0.45, 0.45);
    ctx.fill();
    ctx.restore();
  }

  // One row of cards: a picture from draw(kind, x, y) and one or two words under it.
  function row(ctx, kinds, left, top, width, height, colour, draw) {
    const each = width / kinds.length;
    kinds.forEach(([kind, name], i) => {
      const x = left + i * each;
      sheet(ctx, x, top, each - EDGE, height, colour);
      draw(kind, x + (each - EDGE) / 2, top + (height - 40) / 2 + 4);
      text(ctx, name, x + (each - EDGE) / 2, top + height - 22, 33, COLOUR.ink, 'center');
    });
  }

  const named = (kinds) => Object.entries(kinds).map(([kind, { name }]) => [kind, name]);

  // The night rule as a picture: a lantern has lit the clock, but not the vase.
  function drawNightRule(ctx, x, y, w, h) {
    const { colours } = NM.houses.find((house) => house.night);
    ctx.save();
    NM.paper.roundedRect(ctx, x, y, w, h, 12);
    ctx.clip();
    block(ctx, x, y, w, h, colours.board);
    const eye = { x: x + 62, y: y + 116 };
    const light = ctx.createRadialGradient(eye.x, eye.y, 10, eye.x, eye.y, 300);
    light.addColorStop(0, '#fff6c4');
    light.addColorStop(1, '#ffb83d');
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(eye.x, eye.y);
    ctx.arc(eye.x, eye.y, 300, -0.2, 0.2);
    ctx.fill();
    ctx.restore();
    NM.paper.setNight(true);
    NM.drawPorters.drawPorterBody(ctx, { kind: 'walker', ...eye, facing: 0, lantern: true }, 1.15);
    for (const [kind, at] of [['clock', 272], ['vase', 560]]) NM.drawObjects.drawObject(ctx, kind, x + at, eye.y, 1.15);
    NM.paper.setNight(false);
    const clock = { type: 'object', kind: 'clock', x: x + 272, y: eye.y };
    NM.drawNight.drawOutline(ctx, clock, 1.12);
    text(ctx, 'NIGHT RULE', x + 20, y + 30, 32, COLOUR.exit, 'left', '900');
    text(ctx, 'Lanterns make memories.', x + 256, y + 31, 31, COLOUR.paper);
    text(ctx, 'Lit: they miss it', x + 272, y + h - 20, 27, NM.drawNight.WAS_HERE, 'center');
    text(ctx, 'Not lit: take it', x + 560, y + h - 20, 27, COLOUR.paper, 'center');
  }

  function drawCodex(ctx, view) {
    ctx.fillStyle = COLOUR.creamDark;
    ctx.fillRect(0, 0, view.w, view.h);
    const { KINDS: porters, STATE } = NM.porters;
    const { KINDS: covers } = NM.cover;
    const { KINDS: tools } = NM.tools;
    const counts = [[porters, 'porter kinds'], [covers, 'covers'], [tools, 'tools'], [STATE, 'moods']]
      .map(([list, word]) => [Object.keys(list).length, word]);
    NM.drawPanel.drawTotals(ctx, view.w, 84, counts, 84, 50);

    const width = view.w - EDGE;
    row(ctx, named(porters), EDGE, 94, width, 178, COLOUR.paper, (kind, x, y) => {
      if (kind === 'dozer') text(ctx, 'Zz', x + 66, y - 42, 40, COLOUR.ink, 'center', '900');
      else drawCone(ctx, x - 20, y, 0.35, 104);
      NM.drawPorters.drawPorterKind(ctx, kind, x - (kind === 'polisher' ? 28 : 18), y, 0, kind === 'pair' ? 1.05 : 1.2);
    });
    row(ctx, named(covers), EDGE, 280, width, 142, COLOUR.paper, (kind, x, y) => {
      const { w, h } = covers[kind];
      const drop = kind === 'screen' ? 16 : kind === 'curtain' ? 8 : 0;
      NM.drawCover.drawCover(ctx, { kind, x, y: y + drop }, Math.min(130 / w, (kind === 'curtain' ? 56 : 76) / h, kind === 'screen' ? 0.86 : 1.2));
    });
    row(ctx, named(tools), EDGE, 430, width, 130, '#ffedaa', (kind, x, y) => {
      NM.drawTools.drawToolIcon(ctx, kind, x, y + (kind === 'bird' ? 6 : 0), kind === 'sheet' || kind === 'forgery' ? 1.08 : kind === 'shoes' ? 1.1 : 1.35);
    });
    drawNightRule(ctx, EDGE, 568, 742, 222);
    NM.drawPanel.drawLegend(ctx, 762, 568, 276, false);
    sheet(ctx, 762, 738, 276, 52, COLOUR.paper);
    text(ctx, 'In a job: hold Tab', 900, 765, 27, COLOUR.ink, 'center');
    Object.values(STATE).forEach((state, i) => {
      sheet(ctx, 1048, 568 + i * 56, 222, 50, COLOUR.paper);
      NM.drawPorters.drawPorterBody(ctx, { kind: 'walker', x: 1078, y: 593 + i * 56, facing: 0 }, 0.58);
      tag(ctx, state, 1186, 593 + i * 56, 25, NM.drawPanel.STATE_COLOUR[state], COLOUR.paper);
    });
    NM.drawScreens.addButton('KeyC', 0, 0, view.w, view.h); // a click anywhere closes it
  }

  NM.drawCodex = { drawCodex };
})(globalThis.NM ??= {});
