// Codex: everyone and everything in the houses as large pictures, read straight from the game's own lists.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, text, sheet, tag } = NM.paper;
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
      text(ctx, name, x + (each - EDGE) / 2, top + height - 24, 33, COLOUR.ink, 'center');
    });
  }

  const named = (kinds) => Object.entries(kinds).map(([kind, { name }]) => [kind, name]);

  function drawCodex(ctx, view) {
    ctx.fillStyle = COLOUR.creamDark;
    ctx.fillRect(0, 0, view.w, view.h);
    const { KINDS: porters, STATE } = NM.porters;
    const { KINDS: covers } = NM.cover;
    const { KINDS: tools } = NM.tools;
    const counts = [[porters, 'porter kinds'], [covers, 'covers'], [tools, 'tools'], [STATE, 'alert states']]
      .map(([list, word]) => `${Object.keys(list).length} ${word}`).join('   ');
    NM.drawPanel.drawTopBar(ctx, view.w, 84, 'CODEX', counts, 44);

    const width = view.w - EDGE;
    row(ctx, named(porters), EDGE, 94, width, 224, COLOUR.paper, (kind, x, y) => {
      if (kind === 'dozer') text(ctx, 'Zz', x + 70, y - 58, 44, COLOUR.ink, 'center', '900');
      else drawCone(ctx, x - 20, y, 0.35, 116);
      NM.drawPorters.drawPorterKind(ctx, kind, x - (kind === 'polisher' ? 28 : 18), y, 0, kind === 'pair' ? 1.35 : 1.5);
    });
    row(ctx, named(covers), EDGE, 328, width, 176, COLOUR.paper, (kind, x, y) => {
      const { w, h } = covers[kind];
      const drop = kind === 'screen' ? 20 : kind === 'curtain' ? 8 : 0;
      NM.drawCover.drawCover(ctx, { kind, x, y: y + drop }, Math.min(160 / w, (kind === 'curtain' ? 84 : 104) / h, 1.4));
    });
    row(ctx, named(tools), EDGE, 514, width, 160, '#ffedaa', (kind, x, y) => {
      NM.drawTools.drawToolIcon(ctx, kind, x, y + (kind === 'bird' ? 6 : 0), kind === 'sheet' || kind === 'forgery' ? 1.55 : 1.75);
    });
    Object.values(STATE).forEach((state, i) => {
      const each = width / Object.keys(STATE).length;
      const x = EDGE + i * each;
      sheet(ctx, x, 684, each - EDGE, 106, COLOUR.paper);
      drawCone(ctx, x + 56, 737, 0.2 + i * 0.18, 104);
      NM.drawPorters.drawPorterBody(ctx, { kind: 'walker', x: x + 46, y: 737, facing: 0 }, 1.05);
      tag(ctx, state, x + 206, 737, 32, NM.drawPanel.STATE_COLOUR[state], COLOUR.paper);
    });
    NM.drawScreens.addButton('KeyC', 0, 0, view.w, view.h); // a click anywhere closes it
  }

  NM.drawCodex = { drawCodex };
})(globalThis.NM);
