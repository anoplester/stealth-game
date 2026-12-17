// People: porters (always coral, one silhouette for each kind), their cones, and the player (always teal).
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, tag, ellipse, block } = NM.paper;
  const CONE_STRENGTH = { Calm: 0.34, Curious: 0.44, Searching: 0.5, Alarm: 0.62 };

  function drawCone(ctx, porter, game, heardOnly) {
    const outline = NM.sight.coneOutline(porter, NM.cover.sightBlockers(game));
    ctx.save();
    ctx.beginPath();
    for (const point of outline) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.globalAlpha = CONE_STRENGTH[porter.state] * (heardOnly ? 0.6 : 1);
    ctx.fillStyle = COLOUR.porter;
    ctx.fill();
    ctx.globalAlpha = heardOnly ? 0.5 : 0.95;
    ctx.strokeStyle = COLOUR.porter;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  function arm(ctx, fromY, toX, toY, colour, thick) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = thick;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, fromY);
    ctx.quadraticCurveTo(10, fromY * 1.25, toX, toY);
    ctx.stroke();
  }

  // What each kind holds or sits on. "under" is drawn below the body, "over" above the arms.
  const KIT = {
    walker: {
      hands: [[18, -22], [26, 20]],
      under() {},
      over(ctx) {
        ctx.strokeStyle = COLOUR.porterDark;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(20, 20);
        ctx.lineTo(40, 22);
        ctx.stroke();
        for (const [x, y, r] of [[44, 14, 8], [44, 30, 8], [54, 22, 10], [46, 22, 9], [60, 13, 6], [60, 31, 6]]) {
          ellipse(ctx, x, y, r + 2, r + 2, COLOUR.paper);
          ellipse(ctx, x, y, r, r, COLOUR.porterPale);
        }
      },
    },
    sitter: {
      hands: [[16, -20], [16, 20]],
      under(ctx) {
        block(ctx, -32, -36, 62, 72, COLOUR.paper, 12);
        block(ctx, -28, -32, 54, 64, COLOUR.porterDark, 9);
        block(ctx, -40, -38, 18, 76, COLOUR.paper, 8);
        block(ctx, -37, -35, 12, 70, '#9c3322', 6);
      },
      over() {},
    },
    counter: {
      hands: [[24, -13], [24, 13]],
      under() {},
      over(ctx) {
        block(ctx, 20, -20, 34, 40, COLOUR.porterDark, 4);
        block(ctx, 24, -16, 26, 32, COLOUR.paper, 2);
        block(ctx, 46, -8, 8, 16, COLOUR.porterPale, 3);
        for (const x of [29, 35, 41]) block(ctx, x, -11, 3, 22, COLOUR.porterDark);
      },
    },
  };

  // A porter from above, looking along +x: shoulders, arms, what they carry, head and peaked cap.
  function drawPorterBody(ctx, porter, size = 1) {
    const kit = KIT[porter.kind];
    ctx.save();
    ctx.translate(porter.x, porter.y);
    ctx.rotate(porter.facing);
    ctx.scale(size, size);
    withShadow(ctx, 6, () => {
      kit.under(ctx);
      ellipse(ctx, -1, 0, 20, 34, COLOUR.paper);
      for (const [x, y] of kit.hands) arm(ctx, Math.sign(y) * 24, x, y, COLOUR.paper, 18);
    });
    for (const [x, y] of kit.hands) arm(ctx, Math.sign(y) * 24, x, y, COLOUR.porterDark, 12);
    ellipse(ctx, -1, 0, 16, 30, COLOUR.porterDark);
    ellipse(ctx, -3, 0, 11, 22, COLOUR.porter);
    for (const [x, y] of kit.hands) ellipse(ctx, x, y, 6, 6, COLOUR.porterPale);
    kit.over(ctx);
    ellipse(ctx, 4, 0, 17, 17, COLOUR.paper);
    ellipse(ctx, 12, 0, 13, 13, COLOUR.porterDark); // the peak of the cap
    ellipse(ctx, 2, 0, 14, 14, COLOUR.porter);
    ellipse(ctx, 2, 0, 4, 4, COLOUR.porterDark);
    ctx.restore();
  }

  function drawPorter(ctx, porter) {
    drawPorterBody(ctx, porter, 1.22);
    tag(ctx, porter.name, porter.x, porter.y + 64, 28, COLOUR.porterDark, COLOUR.paper);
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

  function drawPlayer(ctx, game) {
    const { player } = game;
    const at = player.hiddenIn || player;
    if (player.sheetedAt) drawSheeted(ctx, player.sheetedAt.kind, player.x, player.y);
    else if (!player.hiddenIn) {
      drawWren(ctx, player, 1.1);
      drawBundle(ctx, player);
    }
    const hunted = game.porters.some((p) => p.state !== NM.porters.STATE.CALM);
    const unseen = !game.porters.some((p) => p.seesPlayer);
    const words = player.hiddenIn || player.sheetedAt ? 'YOU, HIDDEN' : hunted && unseen ? 'YOU, UNSEEN' : 'YOU';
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

  function isHeardOnly(game, porter) {
    return !NM.sight.hasClearLine(game.player, porter, game.walls.concat(NM.building.shutDoors(game)));
  }

  NM.drawPeople = { drawCone, drawPorterBody, drawPorter, drawWren, drawSheeted, drawPlayer, drawFootsteps, isHeardOnly };
})(globalThis.NM);
