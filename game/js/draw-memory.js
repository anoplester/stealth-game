// Memory drawing: the outlines a porter expects, and the red gap where one of them is wrong.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, roundedRect, text } = NM.paper;
  const GAP_SCALE = 1.5;

  function outlineBox(ctx, x, y, w, h, colour, width, dash) {
    ctx.save();
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.restore();
  }

  function drawRemembered(ctx, porter, game) {
    ctx.save();
    for (const entry of NM.memory.rememberedInView(porter, game)) {
      if (entry.missing) continue;
      if (entry.type === 'object') {
        NM.drawObjects.outlineObject(ctx, entry.kind, entry.x, entry.y, 1.42, COLOUR.remembered, 3.5, [9, 7]);
      } else {
        const { w, h } = NM.cover.KINDS[entry.kind];
        outlineBox(ctx, entry.x, entry.y, w + 18, h + 18, COLOUR.remembered, 3.5, [9, 7]);
      }
    }
    ctx.restore();
  }

  // A thick red arrow from the porter to the gap they have noticed.
  function drawNoticeLink(ctx, porter) {
    const gap = porter.noticed;
    const length = Math.hypot(gap.x - porter.x, gap.y - porter.y) - 58;
    if (length < 70) return;
    ctx.save();
    ctx.translate(porter.x, porter.y);
    ctx.rotate(NM.sight.angleBetween(porter, gap));
    ctx.lineJoin = 'round';
    for (const [colour, extra] of [[COLOUR.paper, 8], [COLOUR.missing, 0]]) {
      ctx.strokeStyle = colour;
      ctx.fillStyle = colour;
      ctx.lineWidth = 8 + extra;
      ctx.beginPath();
      ctx.moveTo(34, 0);
      ctx.lineTo(length - 16, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(length, 0);
      ctx.lineTo(length - 26, -17);
      ctx.lineTo(length - 26, 17);
      ctx.closePath();
      ctx.fill();
      if (extra) ctx.stroke();
    }
    ctx.restore();
  }

  function drawGap(ctx, entry) {
    if (entry.type === 'object') {
      const { outlineObject, fillSilhouette } = NM.drawObjects;
      outlineObject(ctx, entry.kind, entry.x, entry.y, GAP_SCALE, COLOUR.paper, 14, []);
      fillSilhouette(ctx, entry.kind, entry.x, entry.y, GAP_SCALE, COLOUR.paper);
      outlineObject(ctx, entry.kind, entry.x, entry.y, GAP_SCALE, COLOUR.missing, 7, [15, 8]);
    } else {
      ctx.fillStyle = COLOUR.paper;
      ctx.fillRect(entry.x - 46, entry.y - 46, 92, 92);
      outlineBox(ctx, entry.x, entry.y, 84, 84, COLOUR.missing, 7, [15, 8]);
    }
    text(ctx, '?', entry.x, entry.y + 3, 70, COLOUR.missing, 'center', '900');
  }

  // What the porter is thinking of: a picture of the thing that should be there.
  function drawThought(ctx, porter) {
    const entry = porter.noticed;
    // Beside the porter, on the side away from the gap, so neither the arrow nor the name is covered.
    const awayFromGap = entry.x >= porter.x ? -1 : 1;
    const fits = porter.x + awayFromGap * 205 > 20 && porter.x + awayFromGap * 205 < NM.building.WIDTH - 20;
    const side = fits ? awayFromGap : -awayFromGap;
    const x = porter.x + side * 134;
    const y = Math.max(86, porter.y - 14);
    withShadow(ctx, 6, () => {
      ctx.fillStyle = COLOUR.paper;
      roundedRect(ctx, x - 68, y - 50, 136, 100, 34);
      ctx.fill();
      for (const [away, radius] of [[57, 9], [42, 6]]) {
        ctx.beginPath();
        ctx.arc(porter.x + side * away, porter.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    if (entry.type === 'object') NM.drawObjects.drawObject(ctx, entry.kind, x - 22, y, 1.1);
    else NM.drawCover.drawCover(ctx, { kind: entry.kind, x: x - 22, y }, 0.8);
    text(ctx, '?', x + 36, y + 3, 72, COLOUR.missing, 'center', '900');
  }

  NM.drawMemory = { drawRemembered, drawNoticeLink, drawGap, drawThought };
})(globalThis.NM);
