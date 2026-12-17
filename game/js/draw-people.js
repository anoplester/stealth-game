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

  const SKIN = '#ffd9bd';
  const HAIR = '#4b2430';
  const PEAK = '#6d1c14';

  function arm(ctx, fromY, toX, toY, colour, thick) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = thick;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, fromY);
    ctx.quadraticCurveTo(12, fromY * 1.3, toX, toY);
    ctx.stroke();
  }

  // What each kind holds or sits on. "under" is drawn below the body, "over" in the hands.
  const KIT = {
    walker: { // leans on a long feather duster
      shoulders: 33,
      hands: [[20, -25], [27, 22]],
      under() {},
      over(ctx) {
        ctx.strokeStyle = PEAK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(12, 22);
        ctx.lineTo(50, 22);
        ctx.stroke();
        for (const turn of [-0.8, -0.4, 0, 0.4, 0.8]) {
          ctx.save();
          ctx.translate(42, 22);
          ctx.rotate(turn);
          ellipse(ctx, 14, 0, 16, 6, COLOUR.paper);
          ellipse(ctx, 14, 0, 13, 3.5, COLOUR.porterPale);
          ctx.restore();
        }
      },
    },
    sitter: { // broad, in an armchair, hands on the arm rests
      shoulders: 31,
      hands: [[20, -33], [20, 33]],
      under(ctx) {
        block(ctx, -36, -46, 64, 92, COLOUR.paper, 14);
        block(ctx, -32, -42, 56, 84, '#8f2f22', 10);
        block(ctx, -12, -26, 36, 52, COLOUR.porterPale, 6);
        block(ctx, -32, -42, 14, 84, PEAK, 7);
      },
      over() {},
    },
    counter: { // narrow, elbows in, reading a clipboard
      shoulders: 27,
      hands: [[30, -18], [30, 18]],
      under() {},
      over(ctx) {
        block(ctx, 24, -19, 34, 38, COLOUR.paper, 5);
        block(ctx, 27, -16, 28, 32, PEAK, 3);
        block(ctx, 30, -13, 22, 26, COLOUR.paper, 1);
        for (const x of [34, 40, 46]) block(ctx, x, -9, 2.5, 18, PEAK);
      },
    },
  };

  // The head from above: hair at the back, ears, a flat cap and its dark peak pointing ahead.
  function drawHead(ctx) {
    ellipse(ctx, 0, 0, 19, 20, COLOUR.paper);
    ellipse(ctx, 10, 0, 18, 18, COLOUR.paper);
    for (const side of [-16, 16]) ellipse(ctx, 0, side, 4, 3.5, SKIN);
    ellipse(ctx, -4, 0, 14, 15, HAIR);
    ellipse(ctx, 10, 0, 15, 14.5, PEAK);
    ellipse(ctx, 3, 0, 14, 16, COLOUR.porter);
    ctx.strokeStyle = PEAK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const side of [-1, 1]) {
      ctx.moveTo(-9, side * 4);
      ctx.quadraticCurveTo(4, side * 6, 14, side * 9);
    }
    ctx.stroke();
  }

  // A porter from above, looking along +x: coat shoulders, two sleeves, two hands, head and cap.
  function drawPorterBody(ctx, porter, size = 1) {
    const kit = KIT[porter.kind];
    const wide = kit.shoulders;
    ctx.save();
    ctx.translate(porter.x, porter.y);
    ctx.rotate(porter.facing);
    ctx.scale(size, size);
    withShadow(ctx, 6, () => {
      kit.under(ctx);
      block(ctx, -18, -wide - 4, 30, wide * 2 + 8, COLOUR.paper, 15);
      for (const [x, y] of kit.hands) arm(ctx, Math.sign(y) * (wide - 7), x, y, COLOUR.paper, 20);
    });
    for (const [x, y] of kit.hands) arm(ctx, Math.sign(y) * (wide - 7), x, y, COLOUR.porterDark, 13);
    block(ctx, -14, -wide, 22, wide * 2, COLOUR.porterDark, 11);
    kit.over(ctx);
    for (const [x, y] of kit.hands) {
      ellipse(ctx, x, y, 7.5, 7, PEAK);
      ellipse(ctx, x, y, 6, 5.5, SKIN);
    }
    drawHead(ctx);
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
