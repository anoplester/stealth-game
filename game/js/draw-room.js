// Room: floors, window light, shade, walls, vault doors and the exit. The parts that never
// change are painted once and kept as a picture.
(function (NM) {
  const { COLOUR, line, withShadow, text, block } = NM.paper;
  const SIGN = { w: 112, h: 54 };
  const kept = new Map();

  const FLOOR = {
    planks(ctx, w, h) {
      for (let row = 0; row * 62 < h; row++) {
        ctx.rect(0, row * 62, w, 0);
        for (let x = row % 2 ? 210 : 80; x < w; x += 250) ctx.rect(x, row * 62, 0, 62);
      }
    },
    tiles(ctx, w, h) {
      for (let x = 0; x < w; x += 70) ctx.rect(x, 0, 0, h);
      for (let y = 0; y < h; y += 70) ctx.rect(0, y, w, 0);
    },
    checks(ctx, w, h) {
      ctx.fillStyle = ctx.strokeStyle;
      ctx.globalAlpha = 0.6;
      for (let y = 0; y * 80 < h; y++) for (let x = y % 2; x * 80 < w; x += 2) ctx.fillRect(x * 80, y * 80, 80, 80);
      ctx.globalAlpha = 1;
    },
    diamonds(ctx, w, h) {
      for (let x = -h; x < w; x += 90) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h, h);
        ctx.moveTo(x + h, 0);
        ctx.lineTo(x, h);
      }
    },
    slabs(ctx, w, h) {
      for (let row = 0; row * 96 < h; row++) {
        ctx.rect(0, row * 96, w, 0);
        for (let x = row % 2 ? 70 : 0; x < w; x += 140) ctx.rect(x, row * 96, 0, 96);
      }
    },
  };

  function tracePatch(ctx, p) {
    const lean = p.lean || 0;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.w, p.y);
    ctx.lineTo(p.x + p.w + lean, p.y + p.h);
    ctx.lineTo(p.x + lean, p.y + p.h);
    ctx.closePath();
  }

  function drawLight(ctx, job) {
    ctx.save();
    for (const patch of job.shade) {
      ctx.fillStyle = job.night ? 'rgba(6, 8, 40, 0.36)' : 'rgba(84, 104, 214, 0.27)';
      tracePatch(ctx, patch);
      ctx.fill();
    }
    for (const patch of job.bright) {
      if (job.night) NM.drawNight.paintMoonlight(ctx, patch, tracePatch);
      else {
        ctx.fillStyle = 'rgba(255, 240, 120, 0.8)';
        tracePatch(ctx, patch);
        ctx.fill();
      }
      // The shadow of the window bars.
      ctx.strokeStyle = job.night ? 'rgba(36, 48, 110, 0.55)' : 'rgba(160, 130, 60, 0.4)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      const lean = patch.lean || 0;
      ctx.moveTo(patch.x + patch.w / 2, patch.y);
      ctx.lineTo(patch.x + patch.w / 2 + lean, patch.y + patch.h);
      ctx.moveTo(patch.x + lean / 2, patch.y + patch.h / 2);
      ctx.lineTo(patch.x + patch.w + lean / 2, patch.y + patch.h / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWalls(ctx, walls, colours) {
    const solid = walls.filter((w) => !w.door);
    withShadow(ctx, 8, () => {
      ctx.fillStyle = colours.wall;
      ctx.beginPath();
      for (const w of solid) ctx.rect(w.x, w.y, w.w, w.h);
      ctx.fill();
    });
    for (const w of solid) block(ctx, w.x + 4, w.y + 4, w.w - 8, w.h - 8, colours.wallTop, 2);
  }

  // lit is the same room by lantern light: the picture a beam uncovers at night.
  function paintBuilding(ctx, job, lit) {
    const { WIDTH, HEIGHT, buildWalls } = NM.building;
    block(ctx, 0, 0, WIDTH, HEIGHT, lit ? job.colours.litFloor : job.colours.floor);
    ctx.strokeStyle = lit ? job.colours.litLine : job.colours.line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    FLOOR[job.floor](ctx, WIDTH, HEIGHT);
    ctx.stroke();
    NM.drawDecor.drawDecor(ctx, job, lit ? job.colours.litRug : job.colours);
    if (job.night && !lit) NM.drawNight.paintDarkness(ctx, WIDTH, HEIGHT);
    if (!lit) drawLight(ctx, job);
    drawWalls(ctx, buildWalls(job).walls, job.colours);
    if (job.night) NM.drawNight.paintWindows(ctx, job);
  }

  function drawBuilding(ctx, job, lit = false) {
    const { WIDTH, HEIGHT } = NM.building;
    const scale = Math.max(1, ctx.getTransform().a);
    const key = `${job.id} ${scale} ${lit}`;
    if (!kept.has(key)) {
      const picture = document.createElement('canvas');
      picture.width = Math.ceil(WIDTH * scale);
      picture.height = Math.ceil(HEIGHT * scale);
      const pictureCtx = picture.getContext('2d');
      pictureCtx.scale(scale, scale);
      paintBuilding(pictureCtx, job, lit);
      kept.set(key, picture);
    }
    ctx.drawImage(kept.get(key), 0, 0, WIDTH, HEIGHT);
  }

  function drawVaultDoors(ctx, game) {
    for (const door of game.vaultDoors) {
      const open = door.openFor > 0;
      const h = open ? 16 : door.h;
      withShadow(ctx, 5, () => block(ctx, door.x - 3, door.y, door.w + 6, h, '#66717f', 3));
      if (open) continue;
      for (let y = 12; y < door.h - 6; y += 22) block(ctx, door.x + 5, door.y + y, 10, 10, '#dfe5ec', 5);
    }
  }

  // The doorway itself is bright (or barred), with a small sign beside it.
  function drawExit(ctx, job, shut) {
    const { WIDTH, WALL } = NM.building;
    const { from, to } = job.exit;
    const middle = (from + to) / 2;
    const [back, front] = shut ? [COLOUR.missing, COLOUR.paper] : [COLOUR.exit, COLOUR.ink];
    withShadow(ctx, 5, () => {
      block(ctx, WIDTH - WALL - 2, from, WALL + 2, to - from, back, 3);
      block(ctx, WIDTH - WALL - SIGN.w - 8, middle - SIGN.h / 2, SIGN.w, SIGN.h, back, 8);
    });
    text(ctx, shut ? 'SHUT' : 'EXIT', WIDTH - WALL - 8 - SIGN.w / 2, middle + 2, 42, front, 'center');
    const x = WIDTH - WALL / 2;
    if (shut) for (const y of [from + 24, middle, to - 24]) line(ctx, front, 7, x - 8, y - 8, x + 8, y + 8, x, y, x + 8, y - 8, x - 8, y + 8);
    else for (const y of [middle - 34, middle, middle + 34]) line(ctx, front, 7, x - 6, y - 11, x + 6, y, x - 6, y + 11);
  }

  NM.drawRoom = { drawBuilding, drawVaultDoors, drawExit };
})(globalThis.NM ??= {});
