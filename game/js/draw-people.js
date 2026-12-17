// People: porters (always coral), their vision cones, and the player (always teal).
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, tag } = NM.paper;
  const CONE_STRENGTH = { Calm: 0.3, Curious: 0.42, Searching: 0.5, Alarm: 0.62 };

  function drawCone(ctx, porter, game) {
    const outline = NM.sight.coneOutline(porter, NM.cover.sightBlockers(game));
    ctx.save();
    ctx.beginPath();
    for (const point of outline) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.globalAlpha = CONE_STRENGTH[porter.state];
    ctx.fillStyle = COLOUR.porter;
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = COLOUR.porter;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function ellipse(ctx, x, y, rx, ry, colour) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // A person from above, drawn looking along +x and then turned.
  function drawFigure(ctx, person, light, dark, size) {
    ctx.save();
    ctx.translate(person.x, person.y);
    ctx.rotate(person.facing);
    ctx.scale(size, size);
    withShadow(ctx, 7, () => ellipse(ctx, 0, 0, 23, 33, COLOUR.paper));
    ellipse(ctx, 0, 0, 19, 29, dark);
    ellipse(ctx, 3, 0, 18, 18, light);
    for (const side of [-7, 7]) {
      ellipse(ctx, 13, side, 4.5, 5.5, COLOUR.paper);
      ellipse(ctx, 15, side, 2.4, 2.8, COLOUR.ink);
    }
    ctx.restore();
  }

  function drawPorter(ctx, porter) {
    drawFigure(ctx, porter, COLOUR.porter, COLOUR.porterDark, 1);
    tag(ctx, porter.name, porter.x, porter.y + 52, 22, COLOUR.porterDark, COLOUR.paper);
  }

  function drawPlayer(ctx, game) {
    const player = game.player;
    if (!player.hiddenIn) drawFigure(ctx, player, COLOUR.player, COLOUR.playerDark, 0.92);
    const at = player.hiddenIn || player;
    const hunted = game.porters.some((p) => p.state !== NM.porters.STATE.CALM);
    const unseen = !game.porters.some((p) => p.seesPlayer);
    const words = player.hiddenIn ? 'YOU, HIDDEN' : hunted && unseen ? 'YOU, UNSEEN' : 'YOU';
    tag(ctx, words, at.x, at.y + 50, 26, COLOUR.playerDark, COLOUR.paper);
  }

  NM.drawPeople = { drawCone, drawFigure, drawPorter, drawPlayer };
})(globalThis.NM);
