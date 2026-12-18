// Board: puts one frame of the building together, from the floor up.
(function (NM) {
  const { COLOUR, ellipse } = NM.paper;
  const NAME_SECONDS = 5;

  function drawRoutes(ctx, game) {
    ctx.save();
    ctx.strokeStyle = COLOUR.porterDark;
    ctx.lineWidth = 7;
    ctx.setLineDash([4, 14]);
    ctx.lineCap = 'round';
    for (const porter of game.porters.filter((p) => !p.follows)) {
      ctx.beginPath();
      porter.stops.forEach((stop, i) => {
        const next = porter.stops[(i + 1) % porter.stops.length];
        ctx.moveTo(stop.x, stop.y);
        for (const point of NM.paths.findPath(game, stop, next)) ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
      for (const stop of porter.stops) ellipse(ctx, stop.x, stop.y, 9, 9, COLOUR.porterDark);
    }
    ctx.restore();
  }

  // Names help at the start of a job, when somebody is worried, and whenever Tab is held. Otherwise the floor stays clear.
  function labels(game, showNames) {
    const { player } = game;
    const action = NM.player.actionHere(game);
    const you = NM.drawPeople.playerLabel(game);
    const starting = showNames || game.time < NAME_SECONDS;
    return [
      [player, (starting || you !== 'YOU') && you, 31, COLOUR.playerDark, player.hiddenIn || player],
      [player.carrying, action && `E  ${action.verb}`, 28, COLOUR.ink, player],
      ...game.porters.map((p) => [p, (starting || p.state !== NM.porters.STATE.CALM) && NM.drawPorters.nameTag(p, game), 28, COLOUR.porterDark]),
    ].filter(([, words]) => words);
  }

  function drawBoard(ctx, game, showRoutes) {
    const { drawPeople, drawPorters, drawMemory, drawTools } = NM;
    const heardOnly = (porter) => drawPeople.isHeardOnly(game, porter);
    const noticing = game.porters.filter((p) => p.noticed);
    NM.paper.setNight(game.job.night);
    NM.drawRoom.drawBuilding(ctx, game.job);
    for (const porter of game.porters) drawPeople.drawCone(ctx, porter, game, heardOnly(porter));
    for (const porter of game.porters) drawPorters.drawEarshot(ctx, porter);
    NM.drawRoom.drawExit(ctx, game.job, NM.detection.isExitShut(game));
    if (showRoutes) drawRoutes(ctx, game);
    for (const object of game.objects) {
      if (!object.carried) NM.drawObjects.drawObject(ctx, object.kind, object.x, object.y);
    }
    if (game.job.night) NM.drawNight.drawWasHere(ctx, game);
    else for (const porter of game.porters) drawMemory.drawRemembered(ctx, porter, game);
    NM.drawRoom.drawVaultDoors(ctx, game);
    drawTools.drawWedgedDoors(ctx, game);
    for (const cover of NM.cover.solidCovers(game)) NM.drawCover.drawCover(ctx, cover);
    drawTools.drawBirds(ctx, game);
    drawPeople.drawFootsteps(ctx, game);
    drawPeople.drawNoises(ctx, game);
    for (const porter of noticing) drawMemory.drawNoticeLink(ctx, porter);
    for (const porter of noticing) {
      if (!game.player.sheetedAt || !NM.memory.isAt(game.player, porter.noticed)) drawMemory.drawGap(ctx, porter.noticed);
    }
    for (const porter of game.porters) drawPorters.drawPartnerLink(ctx, porter, game);
    for (const porter of game.porters) drawPorters.drawPorter(ctx, porter, game);
    drawPeople.drawPlayer(ctx, game, () => {
      for (const cover of game.covers.filter((c) => c.soft)) NM.drawCover.drawCover(ctx, cover);
    });
    NM.paper.setNight(false);
    const placing = NM.drawLabels.startPlacing(game);
    for (const porter of noticing) drawMemory.drawThought(ctx, porter, placing);
    NM.drawLabels.drawLabels(ctx, placing, labels(game, showRoutes));
  }

  NM.drawBoard = { drawBoard };
})(globalThis.NM ??= {});
