// Room: floor, rug, walls, the exit, and the four kinds of cover.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, withShadow, roundedRect, text } = NM.paper;

  function drawFloor(ctx, game) {
    ctx.fillStyle = COLOUR.cream;
    ctx.fillRect(0, 0, game.width, game.height);
    ctx.strokeStyle = COLOUR.creamDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let row = 0; row * 64 + game.wall < game.height; row++) {
      const y = row * 64 + game.wall;
      ctx.moveTo(0, y);
      ctx.lineTo(game.width, y);
      for (let x = row % 2 ? 220 : 90; x < game.width; x += 260) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 64);
      }
    }
    ctx.stroke();
    for (const rug of game.job.rugs) {
      withShadow(ctx, 3, () => {
        ctx.fillStyle = COLOUR.rug;
        roundedRect(ctx, rug.x, rug.y, rug.w, rug.h, 10);
        ctx.fill();
      });
      ctx.strokeStyle = COLOUR.rugDark;
      ctx.lineWidth = 5;
      roundedRect(ctx, rug.x + 14, rug.y + 14, rug.w - 28, rug.h - 28, 6);
      ctx.stroke();
    }
  }

  function drawWalls(ctx, game) {
    const solid = game.walls.filter((w) => !w.door);
    withShadow(ctx, 8, () => {
      ctx.fillStyle = COLOUR.wall;
      ctx.beginPath();
      for (const w of solid) ctx.rect(w.x, w.y, w.w, w.h);
      ctx.fill();
    });
    ctx.fillStyle = COLOUR.wallTop;
    for (const w of solid) ctx.fillRect(w.x + 5, w.y + 5, w.w - 10, w.h - 10);
  }

  function drawExit(ctx, game) {
    const { from, to } = game.job.exit;
    const middle = (from + to) / 2;
    const shut = game.shutFor > 0;
    withShadow(ctx, 5, () => {
      ctx.fillStyle = shut ? COLOUR.ink : COLOUR.exit;
      roundedRect(ctx, game.width - 168, from, 168, to - from, 8);
      ctx.fill();
    });
    const colour = shut ? COLOUR.paper : COLOUR.ink;
    text(ctx, shut ? 'SHUT' : 'EXIT', game.width - 88, middle - 20, 52, colour, 'center');
    ctx.strokeStyle = colour;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(game.width - 140, middle + 34);
    ctx.lineTo(game.width - 44, middle + 34);
    ctx.moveTo(game.width - 62, middle + 16);
    ctx.lineTo(game.width - 40, middle + 34);
    ctx.lineTo(game.width - 62, middle + 52);
    ctx.stroke();
  }

  const DRAW_COVER = {
    crate(ctx, w, h) {
      ctx.fillStyle = COLOUR.woodDark;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = COLOUR.wood;
      for (let i = 0; i < 3; i++) ctx.fillRect(-w / 2 + 7, -h / 2 + 7 + i * 22, w - 14, 19);
      ctx.strokeStyle = COLOUR.woodDark;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 8, h / 2 - 8);
      ctx.lineTo(w / 2 - 8, -h / 2 + 8);
      ctx.stroke();
    },
    wardrobe(ctx, w, h) {
      ctx.fillStyle = COLOUR.blueDark;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = COLOUR.blue;
      ctx.fillRect(-w / 2 + 6, -h / 2 + 6, w / 2 - 9, h - 12);
      ctx.fillRect(3, -h / 2 + 6, w / 2 - 9, h - 12);
      ctx.fillStyle = COLOUR.exit;
      ctx.fillRect(-12, -6, 6, 14);
      ctx.fillRect(6, -6, 6, 14);
    },
    screen(ctx, w, h) {
      const fold = h / 4;
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 ? COLOUR.green : COLOUR.greenDark;
        ctx.beginPath();
        ctx.moveTo(i % 2 ? 9 : -9, -h / 2 + 6 + i * (fold - 3));
        ctx.lineTo(i % 2 ? -9 : 9, -h / 2 + 6 + (i + 1) * (fold - 3));
        ctx.stroke();
      }
    },
    plant(ctx, w) {
      for (let ring = 0; ring < 2; ring++) {
        ctx.fillStyle = ring ? COLOUR.green : COLOUR.greenDark;
        const reach = ring ? w * 0.42 : w * 0.62;
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          const angle = (i + ring / 2) * Math.PI / 4;
          ctx.ellipse(Math.cos(angle) * reach / 2, Math.sin(angle) * reach / 2, reach / 2, 9, angle, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  };

  function drawCover(ctx, cover) {
    ctx.save();
    ctx.translate(cover.x, cover.y);
    withShadow(ctx, 9, () => DRAW_COVER[cover.kind](ctx, cover.w, cover.h));
    DRAW_COVER[cover.kind](ctx, cover.w, cover.h);
    ctx.restore();
  }

  NM.drawRoom = { drawFloor, drawWalls, drawExit, drawCover };
})(globalThis.NM);
