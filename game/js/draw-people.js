// People: the porters' cones and footsteps, and the player (always teal).
(function (NM) {
  const { COLOUR, withShadow, ellipse } = NM.paper;
  const CONE_STRENGTH = { Calm: 0.5, Curious: 0.6, Searching: 0.66, Alarm: 0.78 };

  function drawCone(ctx, porter, game, heardOnly) {
    if (NM.noise.isAsleep(porter)) return;
    const outline = NM.sight.coneOutline(porter, NM.cover.sightBlockers(game));
    if (porter.lantern) return NM.drawNight.drawBeam(ctx, game.job, porter, outline, heardOnly);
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

  // A hooded cloak that ends in a point behind: no porter and no furniture has this outline.
  const CLOAK = new Path2D('M22 0 C22 14 12 25 -1 25 C-12 25 -16 14 -34 0 C-16 -14 -12 -25 -1 -25 C12 -25 22 -14 22 0 Z');

  function drawWren(ctx, person, size = 1) {
    ctx.save();
    ctx.translate(person.x, person.y);
    ctx.rotate(person.facing);
    ctx.scale(size, size);
    // Ink, then a bright rim, then teal: the rim shows on dark floors and the ink on pale ones.
    ctx.lineJoin = 'round';
    const edge = (colour, width) => {
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke(CLOAK);
    };
    withShadow(ctx, 6, () => edge(COLOUR.ink, 15));
    edge(COLOUR.rim, 9);
    ctx.fillStyle = COLOUR.playerDark;
    ctx.fill(CLOAK);
    ellipse(ctx, 5, 0, 17, 18, COLOUR.player);
    for (const side of [-8, 8]) {
      ellipse(ctx, 13, side, 6, 6.5, COLOUR.paper);
      ellipse(ctx, 15, side, 3, 3.6, COLOUR.ink);
    }
    ctx.restore();
  }

  // Under the dust sheet the player has the outline of the missing thing, with two eyes peeping out.
  function drawSheeted(ctx, kind, x, y, scale = 1.5) {
    NM.drawObjects.outlineObject(ctx, kind, x, y, scale, COLOUR.player, 10, []);
    withShadow(ctx, 6, () => NM.drawObjects.fillSilhouette(ctx, kind, x, y, scale, COLOUR.paper));
    for (const fold of [-18, 0, 18]) NM.paper.line(ctx, '#cfc6dd', 4, x + fold * 0.6, y + 2, x + fold, y + 24 * scale);
    for (const side of [-9, 9]) {
      ellipse(ctx, x + side, y - 12, 7, 8, COLOUR.player);
      ellipse(ctx, x + side, y - 11, 3, 4, COLOUR.ink);
    }
  }

  // The bundle on the player's back: everything they have taken and not yet put down.
  function drawBundle(ctx, player) {
    player.carrying.forEach((object, i) => {
      const spread = (i - (player.carrying.length - 1) / 2) * 34;
      NM.drawObjects.drawObject(ctx, object.kind, player.x + spread, player.y - 46, 0.62);
    });
  }

  function drawPlayer(ctx, game, drawCurtains) {
    const { player } = game;
    const curtain = NM.cover.curtainOver(game, player);
    if (player.sheetedAt) drawSheeted(ctx, player.sheetedAt.kind, player.x, player.y);
    else if (!player.hiddenIn) {
      drawWren(ctx, player, 1.25);
      if (!curtain) drawBundle(ctx, player);
    }
    drawCurtains();
  }

  function playerLabel(game) {
    const { player } = game;
    const hidden = player.hiddenIn || player.sheetedAt || NM.cover.curtainOver(game, player);
    const hunted = game.porters.some((p) => p.state !== NM.porters.STATE.CALM) && !game.porters.some((p) => p.seesPlayer);
    return hidden ? 'YOU, HIDDEN' : hunted ? 'YOU, UNSEEN' : 'YOU';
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

  NM.drawPeople = { drawCone, drawWren, drawSheeted, drawPlayer, playerLabel, drawFootsteps, drawNoises, isHeardOnly };
})(globalThis.NM ??= {});
