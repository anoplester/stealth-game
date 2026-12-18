// Night drawing for Midnight House: moonlit windows, lantern beams, and the "was here" outlines lanterns leave.
(function (NM) {
  const { COLOUR, block, ellipse } = NM.paper;
  const WAS_HERE = '#ffe08a';
  const POP_SECONDS = 0.5; // an outline shrinks onto a thing as it is lit for the first time
  // The middle and the far end of a beam, for each mood.
  const BEAM = {
    Calm: ['#fff6c4', '#ffb83d'], Curious: ['#fff0b0', '#ff9a3a'], Searching: ['#ffe6a0', '#ff8533'], Alarm: ['#ffd9a8', '#ff4f34'],
  };

  // Cools the painted floor and furniture down, so only the moon and the lanterns are bright.
  function paintDarkness(ctx, w, h) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    block(ctx, 0, 0, w, h, '#8790d6');
    ctx.restore();
  }

  function paintMoonlight(ctx, patch, trace) {
    const light = ctx.createLinearGradient(0, patch.y, 0, patch.y + patch.h);
    light.addColorStop(0, 'rgba(214, 232, 255, 0.85)');
    light.addColorStop(1, 'rgba(150, 188, 255, 0.4)');
    ctx.fillStyle = light;
    trace(ctx, patch);
    ctx.fill();
  }

  // The window in the outer wall that the moonlight falls through.
  function paintWindows(ctx, job) {
    for (const { x, y, w } of job.bright) {
      if (y > NM.building.WALL) continue;
      block(ctx, x - 6, 3, w + 12, 24, '#0b1030', 4);
      for (const pane of [0, 1]) block(ctx, x + pane * (w / 2 + 1), 7, w / 2 - 2, 16, '#e4f0ff', 2);
    }
  }

  // The beam is the vision cone: the same outline, cut by the same walls and cover. It uncovers the lit room.
  function drawBeam(ctx, job, porter, outline, heardOnly) {
    const [middle, end] = BEAM[porter.state];
    const light = ctx.createRadialGradient(porter.x, porter.y, 10, porter.x, porter.y, porter.range);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(0.4, middle);
    light.addColorStop(1, end);
    ctx.save();
    ctx.beginPath();
    for (const point of outline) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = heardOnly ? 0.9 : 1; // a little dimmer behind a wall
    NM.drawRoom.drawBuilding(ctx, job, true);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = light;
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = end;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Held out in front of a porter who looks along +x.
  function drawLantern(ctx) {
    ellipse(ctx, 40, 0, 17, 17, '#3a1c10');
    ellipse(ctx, 40, 0, 13.5, 13.5, '#ffb83d');
    ellipse(ctx, 40, 0, 8, 8, '#fffbe0');
  }

  // Every place a lantern has shown somebody. Taking one of these leaves a gap; taking the rest does not.
  function drawWasHere(ctx, game) {
    for (const entry of NM.nightMemory.rememberedPlaces(game)) {
      const age = Math.min(1, (game.time - (entry.since ?? -9)) / POP_SECONDS);
      const grow = 1 + (1 - age) * 0.7;
      const taken = entry.type === 'object' && !game.objects.some((o) => !o.carried && NM.memory.isAt(o, entry));
      drawOutline(ctx, entry, grow, taken ? '#ff8d7a' : WAS_HERE);
    }
  }

  // Bright dashes on ink, so it shows on the dark floor and in the light.
  function drawOutline(ctx, entry, grow = 1, colour = WAS_HERE) {
    outline(ctx, entry, grow, COLOUR.ink, 9, []);
    outline(ctx, entry, grow, colour, 4.5, [10, 6]);
  }

  function outline(ctx, entry, grow, colour, width, dash) {
    if (entry.type === 'object') {
      NM.drawObjects.outlineObject(ctx, entry.kind, entry.x, entry.y, 1.45 * grow, colour, width, dash);
      return;
    }
    const { w, h } = NM.cover.KINDS[entry.kind];
    NM.drawMemory.outlineBox(ctx, entry.x, entry.y, (w + 18) * grow, (h + 18) * grow, colour, width, dash);
  }

  NM.drawNight = { WAS_HERE, paintDarkness, paintMoonlight, paintWindows, drawBeam, drawLantern, drawOutline, drawWasHere };
})(globalThis.NM ??= {});
