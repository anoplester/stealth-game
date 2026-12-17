// Panel: the top bar with the main rule, and the side panel that explains what is happening.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, roundedRect, text, tag } = NM.paper;
  const RULE = 'They remember the room. Leave it as they saw it.';
  const STATE_COLOUR = { Calm: COLOUR.greenDark, Curious: '#9a6200', Searching: COLOUR.ink, Alarm: COLOUR.missing };

  function drawTopBar(ctx, width, height) {
    ctx.fillStyle = COLOUR.ink;
    ctx.fillRect(0, 0, width, height);
    text(ctx, 'NOTHING MOVED', 22, height / 2 + 1, 33, COLOUR.exit);
    text(ctx, RULE, width - 22, height / 2 + 1, 37, COLOUR.paper, 'right');
  }

  function card(ctx, x, y, w, h, heading, background = COLOUR.paper, colour = COLOUR.ink) {
    withShadow(ctx, 4, () => {
      ctx.fillStyle = background;
      roundedRect(ctx, x, y, w, h, 12);
      ctx.fill();
    });
    text(ctx, heading, x + 18, y + 30, 29, colour);
  }

  function drawNews(ctx, game, x, y, w) {
    const porter = game.porters.find((p) => p.noticed);
    if (!porter) {
      card(ctx, x, y, w, 178, 'Nothing noticed');
      text(ctx, 'Fill a gap before', x + 18, y + 80, 25, COLOUR.ink, 'left', 'normal');
      text(ctx, 'a porter looks at it.', x + 18, y + 112, 25, COLOUR.ink, 'left', 'normal');
      return;
    }
    card(ctx, x, y, w, 178, `${porter.name} noticed!`, COLOUR.missing, COLOUR.paper);
    const problem = porter.noticed.type === 'cover' ? 'has moved.' : 'is gone.';
    text(ctx, `The ${porter.noticed.kind} ${problem}`, x + 18, y + 76, 26, COLOUR.paper);
    text(ctx, 'Put one back,', x + 18, y + 116, 25, COLOUR.paper, 'left', 'normal');
    text(ctx, 'or stay hidden.', x + 18, y + 147, 25, COLOUR.paper, 'left', 'normal');
  }

  function drawPorterList(ctx, game, x, y, w) {
    card(ctx, x, y, w, 200, 'Porters');
    game.porters.forEach((porter, i) => {
      const top = y + 56 + i * 70;
      NM.drawPeople.drawFigure(ctx, { x: x + 38, y: top + 30, facing: 0 }, COLOUR.porter, COLOUR.porterDark, 0.8);
      text(ctx, porter.name, x + 72, top + 13, 25, COLOUR.ink);
      text(ctx, `remembers ${porter.memory.length}`, x + 72, top + 46, 22, COLOUR.ink, 'left', 'normal');
      tag(ctx, porter.state, x + w - 64, top + 11, 20, STATE_COLOUR[porter.state], COLOUR.paper);
    });
  }

  function drawCarried(ctx, game, x, y, w) {
    const { total, carried } = NM.jobs.wantedCounts(game);
    card(ctx, x, y, w, 134, `Carry home ${carried} / ${total}`);
    game.objects.filter((o) => o.wanted).forEach((object, i) => {
      const at = x + 52 + i * 90;
      ctx.save();
      ctx.globalAlpha = object.carried ? 1 : 0.45;
      NM.drawObjects.drawObject(ctx, object.kind, at, y + 88, 0.95);
      ctx.restore();
      if (!object.carried) return;
      ctx.strokeStyle = COLOUR.greenDark;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(at + 12, y + 102);
      ctx.lineTo(at + 22, y + 112);
      ctx.lineTo(at + 40, y + 86);
      ctx.stroke();
    });
  }

  function drawKey(ctx, x, y, w) {
    card(ctx, x, y, w, 154, 'In a porter\'s mind');
    NM.drawObjects.outlineObject(ctx, 'clock', x + 42, y + 78, 0.62, COLOUR.porterDark, 3, [6, 4]);
    text(ctx, 'was here', x + 78, y + 78, 26, COLOUR.ink);
    NM.drawObjects.outlineObject(ctx, 'clock', x + 42, y + 124, 0.68, COLOUR.missing, 5, [9, 5]);
    text(ctx, '?', x + 42, y + 125, 28, COLOUR.missing, 'center');
    text(ctx, 'missing now', x + 78, y + 124, 26, COLOUR.missing);
  }

  function drawSidePanel(ctx, game, x, y, w) {
    drawNews(ctx, game, x, y, w);
    drawPorterList(ctx, game, x, y + 190, w);
    drawCarried(ctx, game, x, y + 402, w);
    drawKey(ctx, x, y + 548, w);
  }

  NM.drawPanel = { drawTopBar, drawSidePanel };
})(globalThis.NM);
