// Board: puts one frame of the building together, from the floor up.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, tag, ellipse } = NM.paper;

  function drawRoutes(ctx, game) {
    ctx.save();
    ctx.strokeStyle = COLOUR.porterDark;
    ctx.lineWidth = 7;
    ctx.setLineDash([4, 14]);
    ctx.lineCap = 'round';
    for (const porter of game.porters) {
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

  function drawPrompt(ctx, game) {
    const { player } = game;
    const action = NM.player.actionHere(game);
    if (action) tag(ctx, `E  ${action.verb}`, player.x, player.y - (player.carrying.length ? 88 : 56), 28, COLOUR.ink, COLOUR.paper);
  }

  function drawBoard(ctx, game, showRoutes) {
    const { drawPeople, drawMemory } = NM;
    const heardOnly = (porter) => drawPeople.isHeardOnly(game, porter);
    const noticing = game.porters.filter((p) => p.noticed);
    NM.drawRoom.drawBuilding(ctx, game.job);
    NM.drawRoom.drawExit(ctx, game.job, NM.detection.isExitShut(game));
    for (const porter of game.porters) drawPeople.drawCone(ctx, porter, game, heardOnly(porter));
    if (showRoutes) drawRoutes(ctx, game);
    for (const object of game.objects) {
      if (!object.carried) NM.drawObjects.drawObject(ctx, object.kind, object.x, object.y);
    }
    for (const porter of game.porters) drawMemory.drawRemembered(ctx, porter, game);
    NM.drawRoom.drawVaultDoors(ctx, game);
    for (const cover of game.covers) NM.drawCover.drawCover(ctx, cover);
    drawPeople.drawFootsteps(ctx, game);
    for (const porter of noticing) drawMemory.drawNoticeLink(ctx, porter);
    for (const porter of noticing) {
      if (!game.player.sheetedAt || !NM.memory.isAt(game.player, porter.noticed)) drawMemory.drawGap(ctx, porter.noticed);
    }
    for (const porter of game.porters) drawPeople.drawPorter(ctx, porter);
    drawPeople.drawPlayer(ctx, game);
    for (const porter of noticing) drawMemory.drawThought(ctx, porter);
    drawPrompt(ctx, game);
  }

  NM.drawBoard = { drawBoard };
})(globalThis.NM);
