// Panel: the top bar with the main rule, and the side panel. Few words, all of them large.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, text, tag, sheet, block } = NM.paper;
  const RULE = 'They remember the room. Leave it as they saw it.';
  const STATE_COLOUR = { Calm: COLOUR.greenDark, Curious: '#8a5600', Searching: COLOUR.ink, Alarm: COLOUR.missing };

  function drawTopBar(ctx, width, height, title = 'NOTHING MOVED', words = RULE) {
    block(ctx, 0, 0, width, height, COLOUR.ink);
    text(ctx, title, 22, height / 2 + 1, 33, COLOUR.exit);
    text(ctx, words, width - 22, height / 2 + 1, 37, COLOUR.paper, 'right');
  }

  // The most urgent thing to say now: {heading, lines, colour}.
  function currentNews(game) {
    const keeper = NM.detection.keeperWithGap(game);
    const noticing = game.porters.find((p) => p.noticed);
    if (game.nearMissShownFor > 0) return { heading: 'NEAR MISS', lines: ['They almost', 'had you.'], colour: COLOUR.blueDark };
    if (game.shutFor > 0) {
      return { heading: `ALARM  ${Math.ceil(game.shutFor)}`, lines: [`${game.seenBy || 'A porter'} saw you.`, 'Hide. They will', 'give up.'], colour: COLOUR.missing };
    }
    if (keeper) {
      const { kind } = keeper.memory.find((m) => m.missing);
      return { heading: 'EXIT SHUT', lines: [`${keeper.name} misses`, `the ${kind}. Put`, 'one back.'], colour: COLOUR.missing };
    }
    if (noticing) {
      const { type, kind } = noticing.noticed;
      return { heading: `${noticing.name} noticed`, lines: [`${kind} ${type === 'cover' ? 'moved!' : 'gone!'}`, 'Stay hidden.'], colour: COLOUR.missing };
    }
    if (game.message) return { heading: 'Not yet', lines: [game.message.words], colour: COLOUR.blueDark };
    if (game.player.sheetedAt) return { heading: 'Keep still', lines: ['You are', `the ${game.player.sheetedAt.kind}.`], colour: COLOUR.greenDark };
    return { heading: game.job.challenge, lines: game.job.hint, colour: COLOUR.blueDark };
  }

  function drawNews(ctx, game, x, y, w) {
    const news = currentNews(game);
    sheet(ctx, x, y, w, 158, news.colour);
    text(ctx, news.heading, x + 16, y + 32, 32, COLOUR.exit);
    news.lines.forEach((line, i) => text(ctx, line, x + 16, y + 70 + i * 34, 30, COLOUR.paper));
  }

  function drawPorterList(ctx, game, x, y, w) {
    sheet(ctx, x, y, w, 162, COLOUR.paper);
    game.porters.forEach((porter, i) => {
      const middle = y + 30 + i * 51;
      NM.drawPeople.drawPorterBody(ctx, { kind: porter.kind, x: x + 28, y: middle, facing: 0 }, 0.5);
      text(ctx, porter.name, x + 64, middle, 29, COLOUR.ink);
      tag(ctx, porter.state, x + w - 72, middle, 23, STATE_COLOUR[porter.state], COLOUR.paper);
    });
  }

  function drawCarrying(ctx, game, x, y, w) {
    const { total, carried } = NM.jobs.wantedCounts(game);
    sheet(ctx, x, y, w, 118, COLOUR.paper);
    text(ctx, `Carrying ${carried} of ${total}`, x + 16, y + 27, 32, COLOUR.ink);
    game.objects.filter((o) => o.wanted).forEach((object, i) => {
      const at = x + 52 + i * 90;
      ctx.save();
      ctx.globalAlpha = object.carried ? 1 : 0.4;
      NM.drawObjects.drawObject(ctx, object.kind, at, y + 80, 0.85);
      ctx.restore();
      if (!object.carried) return;
      ctx.strokeStyle = COLOUR.greenDark;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(at + 14, y + 92);
      ctx.lineTo(at + 24, y + 102);
      ctx.lineTo(at + 40, y + 78);
      ctx.stroke();
    });
  }

  function drawToolIcon(ctx, kind, x, y, scale) {
    if (kind === 'sheet') return NM.drawPeople.drawSheeted(ctx, 'vase', x, y, scale);
    NM.drawObjects.drawObject(ctx, 'clock', x, y, scale * 0.95);
    NM.drawObjects.fillSilhouette(ctx, 'clock', x, y, scale * 0.95, 'rgba(255, 250, 240, 0.72)');
    NM.drawObjects.outlineObject(ctx, 'clock', x, y, scale * 0.95, COLOUR.blueDark, 3, []);
  }

  function drawToolbar(ctx, game, x, y, w) {
    if (!game.tools.length) return;
    const each = w / game.tools.length;
    game.tools.forEach((tool, i) => {
      const chosen = i === game.toolIndex;
      const left = x + i * each;
      sheet(ctx, left, y, each - (i < game.tools.length - 1 ? 8 : 0), 76, chosen ? COLOUR.exit : COLOUR.paper);
      text(ctx, String(i + 1), left + 12, y + 38, 32, COLOUR.ink);
      drawToolIcon(ctx, tool.kind, left + 66, y + 38, 0.95);
      const words = tool.left === undefined ? (game.tools.length === 1 ? 'Dust sheet' : '') : `x${tool.left}`;
      text(ctx, words, left + 102, y + 38, 31, COLOUR.ink);
    });
  }

  function drawLegend(ctx, x, y, w) {
    sheet(ctx, x, y, w, 162, COLOUR.paper);
    NM.drawObjects.outlineObject(ctx, 'clock', x + 34, y + 25, 0.5, COLOUR.remembered, 3, [5, 4]);
    text(ctx, 'was here', x + 68, y + 25, 29, COLOUR.remembered);
    NM.drawObjects.outlineObject(ctx, 'clock', x + 34, y + 63, 0.54, COLOUR.missing, 5, [8, 4]);
    text(ctx, 'missing now', x + 68, y + 63, 29, COLOUR.missing);
    block(ctx, x + 16, y + 86, 36, 28, '#fff07a', 4);
    text(ctx, 'light: seen fast', x + 68, y + 100, 28, COLOUR.ink);
    block(ctx, x + 16, y + 123, 36, 28, '#b4bcee', 4);
    text(ctx, 'shade: safer', x + 68, y + 137, 28, COLOUR.ink);
  }

  function drawSidePanel(ctx, game, x, y, w) {
    const spare = game.tools.length ? 0 : 20;
    let top = y;
    const place = (draw, height) => {
      draw(ctx, game, x, top, w);
      top += height + 7 + spare;
    };
    place(drawNews, 158);
    place(drawPorterList, 162);
    place(drawCarrying, 118);
    if (game.tools.length) place(drawToolbar, 76);
    drawLegend(ctx, x, top, w);
  }

  NM.drawPanel = { STATE_COLOUR, drawTopBar, drawSidePanel, drawToolIcon };
})(globalThis.NM);
