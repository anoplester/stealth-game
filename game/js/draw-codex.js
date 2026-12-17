// Codex: everyone and everything in the house as pictures, read straight from the game's own lists.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, text, sheet, tag } = NM.paper;
  const COVER_USE = { crate: 'push it', wardrobe: 'hide inside', screen: 'blocks sight', plant: 'small cover' };
  const PORTER_USE = { walker: 'fixed round', sitter: 'calls others', counter: 'forgets nothing' };
  const TOOL_USE = { sheet: 'be the object', forgery: 'fools from afar' };
  const STATE_USE = { Calm: 'on the round', Curious: 'comes to look', Searching: 'checks cover', Alarm: 'chases you' };

  function cell(ctx, x, y, w, h, name, use, colour = COLOUR.paper) {
    sheet(ctx, x, y, w, h, colour);
    text(ctx, name, x + w / 2, y + h - 62, 33, COLOUR.ink, 'center');
    text(ctx, use, x + w / 2, y + h - 25, 28, COLOUR.blueDark, 'center');
  }

  function drawCone(ctx, x, y, strength) {
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.fillStyle = COLOUR.porter;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, 150, -0.5, 0.5);
    ctx.fill();
    ctx.restore();
  }

  function drawCodex(ctx, view) {
    ctx.fillStyle = COLOUR.creamDark;
    ctx.fillRect(0, 0, view.w, view.h);
    const { KINDS: porters, STATE } = NM.porters;
    const { KINDS: covers } = NM.cover;
    const { KINDS: tools } = NM.tools;
    const counts = [[porters, 'porters'], [covers, 'covers'], [tools, 'tools'], [STATE, 'alert states']]
      .map(([list, word]) => `${Object.keys(list).length} ${word}`).join(', ');
    NM.drawPanel.drawTopBar(ctx, view.w, 84, 'CODEX', counts);

    Object.entries(porters).forEach(([kind, { name }], i) => {
      const x = 18 + i * 250;
      cell(ctx, x, 98, 240, 226, name, PORTER_USE[kind]);
      drawCone(ctx, x + 84, 176, 0.35);
      NM.drawPeople.drawPorterBody(ctx, { kind, x: x + 84, y: 176, facing: 0 }, 1.55);
    });
    Object.entries(tools).forEach(([kind, { name }], i) => {
      const x = 768 + i * 250;
      cell(ctx, x, 98, 244, 226, name, TOOL_USE[kind], '#fff0b8');
      NM.drawPanel.drawToolIcon(ctx, kind, x + 122, 172, 1.9);
    });
    Object.entries(covers).forEach(([kind, { name }], i) => {
      const x = 18 + i * 312;
      cell(ctx, x, 336, 300, 210, name, COVER_USE[kind]);
      NM.drawCover.drawCover(ctx, { kind, x: x + 150, y: kind === 'screen' ? 424 : 400 }, kind === 'plant' ? 1.4 : kind === 'screen' ? 1.05 : 1.2);
    });
    Object.values(STATE).forEach((state, i) => {
      const x = 18 + i * 312;
      sheet(ctx, x, 558, 300, 168, COLOUR.paper);
      drawCone(ctx, x + 56, 618, 0.2 + i * 0.18);
      NM.drawPeople.drawPorterBody(ctx, { kind: 'walker', x: x + 56, y: 618, facing: 0 }, 0.95);
      tag(ctx, state, x + 210, 618, 31, NM.drawPanel.STATE_COLOUR[state], COLOUR.paper);
      text(ctx, STATE_USE[state], x + 150, 698, 29, COLOUR.ink, 'center');
    });
    NM.drawScreens.button(ctx, 'C  Close', 'KeyC', 545, 738, 190, 52);
  }

  NM.drawCodex = { drawCodex };
})(globalThis.NM);
