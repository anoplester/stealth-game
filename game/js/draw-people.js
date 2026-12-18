// People: the porters' cones and footsteps, and the player (always teal).
(function (NM) {
  const { COLOUR, withShadow, tag, ellipse } = NM.paper;
  const CONE_STRENGTH = { Calm: 0.5, Curious: 0.6, Searching: 0.66, Alarm: 0.78 };

  function drawCone(ctx, porter, game, heardOnly) {
    if (NM.noise.isAsleep(porter)) return;
    const outline = NM.sight.coneOutline(porter, NM.cover.sightBlockers(game));
    ctx.save();
    ctx.beginPath();
    for (const point of outline) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    // White first, so a cone has the same colour on every floor.
    ctx.globalAlpha = heardOnly ? 0.4 : 0.6;
    ctx.fillStyle = COLOUR.paper;
    ctx.fill();
    ctx.globalAlpha = CONE_STRENGTH[porter.state] * (heardOnly ? 0.6 : 1);
    ctx.fillStyle = COLOUR.porter;
    ctx.fill();
    ctx.globalAlpha = heardOnly ? 0.5 : 0.95;
    ctx.strokeStyle = COLOUR.porter;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawWren(ctx, person, size = 1) {
    ctx.save();
    ctx.translate(person.x, person.y);
    ctx.rotate(person.facing);
    ctx.scale(size, size);
    withShadow(ctx, 6, () => ellipse(ctx, 0, 0, 23, 31, COLOUR.paper));
    ellipse(ctx, 0, 0, 19, 27, COLOUR.playerDark);
    ellipse(ctx, 3, 0, 18, 18, COLOUR.player);
    for (const side of [-7, 7]) {
      ellipse(ctx, 13, side, 4.5, 5.5, COLOUR.paper);
      ellipse(ctx, 15, side, 2.4, 2.8, COLOUR.ink);
    }
    ctx.restore();
  }

  // Under the dust sheet the player has the outline of the missing thing, with two eyes peeping out.
  function drawSheeted(ctx, kind, x, y, scale = 1.5) {
    NM.drawObjects.outlineObject(ctx, kind, x, y, scale, COLOUR.player, 10, []);
    withShadow(ctx, 6, () => NM.drawObjects.fillSilhouette(ctx, kind, x, y, scale, COLOUR.paper));
    ctx.strokeStyle = '#cfc6dd';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (const fold of [-18, 0, 18]) {
      ctx.moveTo(x + fold * 0.6, y + 2);
      ctx.lineTo(x + fold, y + 24 * scale);
    }
    ctx.stroke();
    for (const side of [-9, 9]) {
      ellipse(ctx, x + side, y - 12, 7, 8, COLOUR.player);
      ellipse(ctx, x + side, y - 11, 3, 4, COLOUR.ink);
    }
  }

  // The bundle on the player's back: everything they have taken and not yet put down.
  function drawBundle(ctx, player) {
    player.carrying.forEach((object, i) => {
      const spread = (i - (player.carrying.length - 1) / 2) * 34;
      NM.drawObjects.drawObject(ctx, object.kind, player.x + spread, player.y - 40, 0.62);
    });
  }

  // drawCurtains comes between the player and their label, so a curtain covers one and not the other.
  function drawPlayer(ctx, game, drawCurtains) {
    const { player } = game;
    const curtain = NM.cover.curtainOver(game, player);
    const at = player.hiddenIn || player;
    if (player.sheetedAt) drawSheeted(ctx, player.sheetedAt.kind, player.x, player.y);
    else if (!player.hiddenIn) {
      drawWren(ctx, player, 1.1);
      if (!curtain) drawBundle(ctx, player);
    }
    drawCurtains();
    const hunted = game.porters.some((p) => p.state !== NM.porters.STATE.CALM);
    const unseen = !game.porters.some((p) => p.seesPlayer);
    const words = player.hiddenIn || player.sheetedAt || curtain ? 'YOU, HIDDEN' : hunted && unseen ? 'YOU, UNSEEN' : 'YOU';
    const below = player.sheetedAt ? 70 : 52;
    tag(ctx, words, Math.max(130, Math.min(990, at.x)), Math.min(772, at.y + below), 31, COLOUR.playerDark, COLOUR.paper);
  }

  // Rings from footsteps on the far side of a wall.
  function drawFootsteps(ctx, game) {
    ctx.save();
    ctx.strokeStyle = COLOUR.porterDark;
    ctx.lineWidth = 4;
    for (const step of game.footsteps) {
      const porter = game.porters.find((p) => p.id === step.by);
      if (!porter || !isHeardOnly(game, porter)) continue;
      ctx.globalAlpha = (1 - step.age) * 0.8;
      ctx.beginPath();
      ctx.arc(step.x, step.y, 24 + step.age * 46, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rings where something made a noise: the player's own steps (near a sleeper), a piano or a bird.
  function drawNoises(ctx, game) {
    const sleeper = game.porters.some(NM.noise.isAsleep);
    ctx.save();
    ctx.strokeStyle = COLOUR.ink;
    for (const { kind, x, y, age } of game.noises) {
      if (kind === 'step' && !sleeper) continue;
      ctx.globalAlpha = (1 - age) * 0.8;
      ctx.lineWidth = kind === 'step' ? 4 : 8;
      for (const ring of kind === 'step' ? [1] : [0.5, 1]) {
        ctx.beginPath();
        ctx.arc(x, y, 20 + age * ring * (kind === 'step' ? 60 : 190), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function isHeardOnly(game, porter) {
    return !NM.sight.hasClearLine(game.player, porter, game.walls.concat(NM.building.shutDoors(game)));
  }

  NM.drawPeople = { drawCone, drawWren, drawSheeted, drawPlayer, drawFootsteps, drawNoises, isHeardOnly };
})(globalThis.NM ??= {});
