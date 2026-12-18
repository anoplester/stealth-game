// Porters drawn from above: always coral, with a different outline for each kind.
(function (NM) {
  const { COLOUR, withShadow, tag, text, ellipse, block } = NM.paper;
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
    dozer: { // slumped in a soft chair under a blanket, with a nightcap
      shoulders: 30,
      hands: [],
      nightcap: true,
      under(ctx) {
        ellipse(ctx, 0, 0, 45, 48, COLOUR.paper);
        ellipse(ctx, 0, 0, 41, 44, '#8f2f22');
        ellipse(ctx, 6, 0, 31, 34, COLOUR.porterPale);
      },
      over(ctx) {
        block(ctx, 4, -31, 36, 62, COLOUR.paper, 10);
        block(ctx, 7, -28, 30, 56, COLOUR.porterDark, 8);
        for (const y of [-18, 0, 18]) block(ctx, 7, y - 3, 30, 6, COLOUR.porterPale);
      },
    },
    pair: { // each swings a lantern on the outer side
      shoulders: 30,
      hands: [[22, -20], [24, 26]],
      under() {},
      over(ctx) {
        ellipse(ctx, 37, 30, 15, 15, COLOUR.paper);
        ellipse(ctx, 37, 30, 12, 12, PEAK);
        ellipse(ctx, 37, 30, 8, 8, COLOUR.exit);
      },
    },
    polisher: { // both hands on a wide mop
      shoulders: 32,
      hands: [[20, -10], [38, 6]],
      under() {},
      over(ctx) {
        ctx.strokeStyle = PEAK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(12, -16);
        ctx.lineTo(60, 14);
        ctx.stroke();
        block(ctx, 50, -18, 24, 60, COLOUR.paper, 10);
        block(ctx, 53, -15, 18, 54, COLOUR.porterPale, 8);
        for (const y of [-5, 8, 21]) block(ctx, 53, y, 18, 3, COLOUR.porterDark);
      },
    },
  };

  // The head from above: hair at the back, ears, a flat cap and its dark peak pointing ahead.
  function drawHead(ctx, nightcap) {
    if (nightcap) return drawNightcap(ctx);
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

  // The Dozer's long cap hangs over one shoulder and ends in a bobble.
  function drawNightcap(ctx) {
    ellipse(ctx, 0, 0, 19, 20, COLOUR.paper);
    ellipse(ctx, 5, 0, 14, 15, SKIN);
    ctx.lineJoin = 'round';
    for (const [colour, width] of [[COLOUR.paper, 9], [COLOUR.porter, 1]]) {
      ctx.fillStyle = colour;
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(6, -16);
      ctx.quadraticCurveTo(-18, -22, -14, 10);
      ctx.lineTo(-22, 46);
      ctx.lineTo(6, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ellipse(ctx, -22, 47, 10, 10, COLOUR.paper);
    ellipse(ctx, -22, 47, 7, 7, PEAK);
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
    drawHead(ctx, kit.nightcap);
    ctx.restore();
  }

  // Two partners, side by side: the way a Pair is shown in lists.
  function drawPorterKind(ctx, kind, x, y, facing, size) {
    const places = kind === 'pair' ? [[-13, -22], [13, 22]] : [[0, 0]];
    const small = kind === 'pair' ? size * 0.82 : size;
    for (const [dx, dy] of places) drawPorterBody(ctx, { kind, x: x + dx * size, y: y + dy * size, facing }, small);
  }

  // Partners who walk together share one name tag, so their names never cover each other.
  function nameTag(porter, game) {
    const near = (other) => Math.hypot(other.x - porter.x, other.y - porter.y) < 150;
    if (game.porters.some((p) => p.id === porter.follows && near(p))) return '';
    const partner = game.porters.find((p) => p.follows === porter.id && near(p));
    return partner ? `${porter.name}+${partner.name}` : porter.name;
  }

  function drawPorter(ctx, porter, game) {
    const asleep = NM.noise.isAsleep(porter);
    drawPorterBody(ctx, porter, 1.22);
    if (porter.holding) {
      const { kind } = game.objects.find((o) => o.id === porter.holding);
      NM.drawObjects.drawObject(ctx, kind, porter.x + Math.cos(porter.facing) * 44, porter.y + Math.sin(porter.facing) * 44, 0.8);
    }
    const below = porter.y + 64 > NM.building.HEIGHT - 26 ? porter.y - 66 : porter.y + 64;
    const name = nameTag(porter, game);
    if (name) tag(ctx, name, porter.x, below, 28, COLOUR.porterDark, COLOUR.paper);
    if (!asleep) return;
    const sway = Math.sin(game.time * 2) * 4;
    text(ctx, 'Z', porter.x + 44, porter.y - 44 + sway, 46, COLOUR.ink, 'center', '900');
    text(ctx, 'z', porter.x + 72, porter.y - 68 - sway, 38, COLOUR.ink, 'center', '900');
  }

  // Walking inside this ring wakes the sleeper. Creeping does not.
  function drawEarshot(ctx, porter) {
    if (!NM.noise.isAsleep(porter)) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(porter.x, porter.y, NM.noise.REACH.step, 0, Math.PI * 2);
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = COLOUR.porter;
    ctx.fill();
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = COLOUR.porterDark;
    ctx.lineWidth = 5;
    ctx.setLineDash([3, 15]);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // A dotted line between partners: one memory, two pairs of eyes.
  function drawPartnerLink(ctx, porter, game) {
    const leader = game.porters.find((p) => p.id === porter.follows);
    if (!leader || Math.hypot(leader.x - porter.x, leader.y - porter.y) > 200) return;
    ctx.save();
    ctx.strokeStyle = COLOUR.porterDark;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.setLineDash([1, 14]);
    ctx.beginPath();
    ctx.moveTo(porter.x, porter.y);
    ctx.lineTo(leader.x, leader.y);
    ctx.stroke();
    ctx.restore();
  }

  NM.drawPorters = { drawPorterBody, drawPorterKind, drawPorter, drawEarshot, drawPartnerLink };
})(globalThis.NM ??= {});
