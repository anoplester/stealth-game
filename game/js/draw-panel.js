// Panel: the top bar with the main rule, and the side panel. Few words, all of them large.
(function (NM) {
  const { COLOUR, text, tag, sheet, block } = NM.paper;
  const RULE = 'They remember the room. Leave it as they saw it.';
  const STATE_COLOUR = { Calm: COLOUR.greenDark, Curious: '#8a5600', Searching: COLOUR.ink, Alarm: COLOUR.missing };

  // Huge counts with their words, spread evenly over a dark bar: [[12, 'jobs'], …].
  function drawTotals(ctx, width, height, totals, numeral, words) {
    block(ctx, 0, 0, width, height, COLOUR.ink);
    const measure = (value, size, weight) => {
      ctx.font = `${weight} ${size}px ${NM.paper.FONT}`;
      return ctx.measureText(String(value)).width;
    };
    const sizes = totals.map(([count, word]) => [measure(count, numeral, '900'), measure(word, words, '700')]);
    const gap = 12;
    const space = (width - sizes.reduce((sum, [a, b]) => sum + a + gap + b, 0)) / (totals.length + 1);
    let x = space;
    totals.forEach(([count, word], i) => {
      text(ctx, String(count), x, height / 2 + 4, numeral, COLOUR.exit, 'left', '900');
      text(ctx, word, x + sizes[i][0] + gap, height / 2 + 4 + (numeral - words) * 0.3, words, COLOUR.paper);
      x += sizes[i][0] + gap + sizes[i][1] + space;
    });
  }

  function drawPlayBar(ctx, width, height, game) {
    block(ctx, 0, 0, width, height, COLOUR.ink);
    text(ctx, 'NOTHING MOVED', 22, height / 2 + 1, 33, COLOUR.exit);
    text(ctx, RULE, width - 22, height / 2 + 1, 33, COLOUR.paper, 'right');
    NM.paper.tag(ctx, `${game.job.number} of ${NM.jobList.length}`, 382, height / 2, 30, COLOUR.exit, COLOUR.ink);
  }

  // The most urgent thing to say now: {heading, lines, colour}.
  function currentNews(game) {
    const keeper = NM.detection.keeperWithGap(game);
    const noticing = game.porters.find((p) => p.noticed);
    if (game.nearMissShownFor > 0) return { heading: 'NEAR MISS', lines: ['They almost', 'had you.'], colour: COLOUR.blueDark };
    if (game.shutFor > 0) {
      return { heading: `ALARM  ${Math.ceil(game.shutFor)}`, lines: [game.seenBy ? `${game.seenBy} saw you.` : 'Too many near misses.', 'Hide. They will', 'give up.'], colour: COLOUR.missing };
    }
    if (keeper) {
      const { kind } = keeper.memory.find((m) => m.missing);
      return { heading: 'EXIT SHUT', lines: [`${keeper.name} misses`, `the ${kind}. Put`, 'one back.'], colour: COLOUR.missing };
    }
    const wary = NM.detection.waryKeeper(game);
    if (wary) return { heading: 'EXIT SHUT', lines: [`${wary.name} is wary.`, 'Hide and wait.'], colour: COLOUR.missing };
    if (noticing) {
      const { type, kind } = noticing.noticed;
      return { heading: `${noticing.name} noticed`, lines: [`${kind} ${type === 'cover' ? 'moved!' : 'gone!'}`, 'Stay hidden.'], colour: COLOUR.missing };
    }
    if (game.message) return { heading: 'Not yet', lines: [game.message.words], colour: COLOUR.blueDark };
    if (game.player.silentFor > 0) return { heading: `Silent  ${Math.ceil(game.player.silentFor)}`, lines: ['Nobody hears', 'your steps.'], colour: COLOUR.greenDark };
    if (game.player.sheetedAt) return { heading: 'Keep still', lines: ['You are', `the ${game.player.sheetedAt.kind}.`], colour: COLOUR.greenDark };
    return { heading: game.job.challenge, lines: game.job.hint, colour: COLOUR.blueDark };
  }

  function drawNews(ctx, game, x, y, w) {
    const news = currentNews(game);
    sheet(ctx, x, y, w, 158, news.colour);
    text(ctx, news.heading, x + 16, y + 32, 32, COLOUR.exit);
    news.lines.forEach((line, i) => text(ctx, line, x + 16, y + 70 + i * 34, 30, COLOUR.paper));
  }

  // Partners share one line. The word is the more worried of the two.
  function porterRows(game) {
    const worry = Object.values(NM.porters.STATE);
    return game.porters.filter((p) => !p.follows).map((porter) => {
      const partner = game.porters.find((p) => p.follows === porter.id);
      const state = partner && worry.indexOf(partner.state) > worry.indexOf(porter.state) ? partner.state : porter.state;
      return {
        kind: porter.kind, name: partner ? `${porter.name}+${partner.name}` : porter.name, state,
        word: NM.noise.isAsleep(porter) ? 'Asleep' : state,
      };
    });
  }

  function drawPorterList(ctx, game, x, y, w) {
    sheet(ctx, x, y, w, 162, COLOUR.paper);
    const rows = porterRows(game);
    const each = Math.min(51, 154 / rows.length);
    const size = rows.length > 3 ? 25 : 29;
    rows.forEach((row, i) => {
      const middle = y + 4 + each / 2 + i * each + (rows.length < 3 ? 14 : 0);
      NM.drawPorters.drawPorterKind(ctx, row.kind, x + 28, middle, 0, each > 45 ? 0.5 : 0.4, game.job.night);
      text(ctx, row.name, x + 60, middle, row.name.includes('+') ? 25 : size, COLOUR.ink);
      tag(ctx, row.word, x + w - 72, middle, each > 45 ? 23 : 21, STATE_COLOUR[row.state], COLOUR.paper);
    });
  }

  function drawCarrying(ctx, game, x, y, w) {
    const { total, carried } = NM.jobs.wantedCounts(game);
    sheet(ctx, x, y, w, 118, COLOUR.paper);
    text(ctx, `Carrying ${carried} of ${total}`, x + 16, y + 27, 32, COLOUR.ink);
    game.objects.filter((o) => o.wanted).forEach((object, i) => {
      const at = x + (total > 3 ? 42 + i * 64 : 52 + i * 90);
      ctx.save();
      ctx.globalAlpha = object.carried ? 1 : 0.4;
      NM.drawObjects.drawObject(ctx, object.kind, at, y + 80, 0.85);
      ctx.restore();
      if (!object.carried) return;
      NM.paper.line(ctx, COLOUR.greenDark, 8, at + 4, y + 92, at + 14, y + 102, at + 30, y + 78);
    });
  }

  function drawToolbar(ctx, game, x, y, w) {
    const each = w / game.tools.length;
    const narrow = game.tools.length > 2;
    game.tools.forEach((tool, i) => {
      const left = x + i * each;
      sheet(ctx, left, y, each - (i < game.tools.length - 1 ? 8 : 0), 76, i === game.toolIndex ? COLOUR.exit : COLOUR.paper);
      ctx.save();
      ctx.globalAlpha = tool.left === 0 ? 0.3 : 1;
      NM.drawTools.drawToolIcon(ctx, tool.kind, left + (narrow ? each * 0.48 : 66), y + (narrow ? 32 : 38), narrow ? 0.68 : 0.95);
      ctx.restore();
      text(ctx, String(i + 1), left + 8, y + (narrow ? 18 : 38), narrow ? 24 : 32, COLOUR.ink);
      if (tool.left !== undefined) text(ctx, `x${tool.left}`, left + each - 14, y + (narrow ? 60 : 38), narrow ? 24 : 31, COLOUR.ink, 'right');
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

  NM.drawPanel = { STATE_COLOUR, currentNews, drawTotals, drawPlayBar, drawSidePanel };
})(globalThis.NM ??= {});
