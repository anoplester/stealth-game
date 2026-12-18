// Job board: every job at once as a small plan, one column for each house.
(function (NM) {
  const { COLOUR, text, sheet, ellipse, block } = NM.paper;
  const TOP = 118;
  const HEADER = 46;
  const FOOT = 66;
  const EDGE = 8;
  const BADGES = 46; // the strip beside each plan
  const kept = new Map(); // painted plans, so showing them all costs nothing

  function paintPlan(ctx, job) {
    const game = NM.jobs.startJob(job);
    // A porter who starts under the EXIT sign is shown a moment later on the same round.
    const atExit = (p) => p.x > 870 && p.y > job.exit.from - 105 && p.y < job.exit.to + 105;
    for (let i = 0; i < 400 && game.porters.some(atExit); i++) NM.jobs.updateGame(game, { x: 0, y: 0 }, 0.05);
    NM.paper.setNight(job.night);
    NM.drawRoom.drawBuilding(ctx, job);
    NM.drawRoom.drawExit(ctx, job, false);
    for (const cover of game.covers) NM.drawCover.drawCover(ctx, cover);
    for (const object of game.objects) NM.drawObjects.drawObject(ctx, object.kind, object.x, object.y, object.wanted ? 1.6 : 0.9);
    for (const porter of game.porters) NM.drawPorters.drawPorterBody(ctx, porter, 1.7);
    NM.drawPeople.drawWren(ctx, game.player, 2);
    NM.paper.setNight(false);
  }

  function drawPlan(ctx, job, x, y, w, h) {
    const sharpness = ctx.getTransform().a;
    const key = `${job.id} ${w} ${sharpness}`;
    if (!kept.has(key)) {
      const picture = document.createElement('canvas');
      picture.width = Math.ceil(w * sharpness);
      picture.height = Math.ceil(h * sharpness);
      const pictureCtx = picture.getContext('2d');
      pictureCtx.scale(picture.width / NM.building.WIDTH, picture.height / NM.building.HEIGHT);
      paintPlan(pictureCtx, job);
      kept.set(key, picture);
    }
    ctx.drawImage(kept.get(key), x, y, w, h);
  }

  // The number and the grade stand beside the plan, so they hide nobody.
  function drawBadges(ctx, job, grade, x, y) {
    text(ctx, String(job.number), x, y + 24, 38, COLOUR.paper, 'center', '900');
    ellipse(ctx, x, y + 70, 21, 21, COLOUR.paper);
    ellipse(ctx, x, y + 70, 18, 18, grade ? NM.drawScreens.GRADE_COLOUR[grade] : COLOUR.creamDark);
    text(ctx, grade || '–', x, y + 72, 30, COLOUR.paper, 'center', '900');
  }

  function drawFoot(ctx, view, job) {
    const y = view.h - FOOT;
    block(ctx, 0, y, view.w, FOOT, COLOUR.ink);
    text(ctx, `${job.number}  ${job.name}`, 22, y + FOOT / 2 + 1, 34, COLOUR.exit);
    text(ctx, job.challenge, 500, y + FOOT / 2 + 1, 32, COLOUR.paper);
    NM.drawScreens.button(ctx, 'Enter  Play', 'Enter', 890, y + 7, 200, 50);
    NM.drawScreens.button(ctx, 'C  Codex', 'KeyC', 1104, y + 7, 160, 50, COLOUR.paper);
  }

  function drawJobBoard(ctx, view, state) {
    ctx.fillStyle = COLOUR.creamDark;
    ctx.fillRect(0, 0, view.w, view.h);
    const { jobs, houses, rooms, porters } = NM.jobs.houseTotals();
    NM.drawPanel.drawTotals(ctx, view.w, TOP, [[jobs, 'jobs'], [houses, 'houses'], [rooms, 'rooms'], [porters, 'porters']], 104, 60);

    const column = (view.w - EDGE) / houses;
    const most = Math.max(...NM.houses.map((house) => house.jobs.length));
    const row = (view.h - TOP - HEADER - FOOT - 6) / most;
    NM.houses.forEach((house, c) => {
      const left = EDGE + c * column;
      block(ctx, left, TOP + 5, column - EDGE, view.h - TOP - FOOT - 10, house.colours.board || house.colours.wallTop, 10);
      text(ctx, house.name, left + (column - EDGE) / 2, TOP + 28, 31, COLOUR.paper, 'center');
      house.jobs.forEach((job, r) => {
        const w = column - EDGE - BADGES - 16;
        const h = w * NM.building.HEIGHT / NM.building.WIDTH;
        const x = left + 10;
        const y = TOP + HEADER + 3 + r * row;
        const chosen = NM.jobList[state.selected] === job;
        sheet(ctx, x - 6, y - 5, w + 12, h + 10, chosen ? COLOUR.exit : COLOUR.paper, 6);
        drawPlan(ctx, job, x, y, w, h);
        text(ctx, job.name, left + (column - EDGE) / 2, y + h + 25, 24, chosen ? COLOUR.exit : COLOUR.paper, 'center');
        drawBadges(ctx, job, state.best[job.id], x + w + 7 + BADGES / 2, y);
        NM.drawScreens.addButton(`Job${job.number - 1}`, x, y, w, h);
      });
    });
    drawFoot(ctx, view, NM.jobList[state.selected]);
  }

  NM.drawJobBoard = { drawJobBoard };
})(globalThis.NM ??= {});
