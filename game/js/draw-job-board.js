// Job board: every job at once as a small plan, one column for each house.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, text, sheet, withShadow, ellipse, block } = NM.paper;
  const TOP = 84;
  const HEADER = 46;
  const FOOT = 66;
  const EDGE = 8;
  const kept = new Map(); // painted plans, so twelve of them cost nothing

  function paintPlan(ctx, job) {
    const game = NM.jobs.startJob(job);
    NM.drawRoom.drawBuilding(ctx, job);
    NM.drawRoom.drawExit(ctx, job, false);
    for (const cover of game.covers) NM.drawCover.drawCover(ctx, cover);
    for (const object of game.objects) NM.drawObjects.drawObject(ctx, object.kind, object.x, object.y, object.wanted ? 1.6 : 0.9);
    for (const porter of game.porters) NM.drawPorters.drawPorterBody(ctx, porter, 1.7);
    NM.drawPeople.drawWren(ctx, game.player, 2);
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

  function drawBadges(ctx, job, grade, x, y, w) {
    withShadow(ctx, 3, () => block(ctx, x - 4, y - 4, 54, 48, COLOUR.ink, 8));
    text(ctx, String(job.number), x + 23, y + 22, 36, COLOUR.paper, 'center', '900');
    withShadow(ctx, 4, () => ellipse(ctx, x + w - 26, y + 26, 32, 32, COLOUR.paper));
    ellipse(ctx, x + w - 26, y + 26, 27, 27, grade ? NM.drawScreens.GRADE_COLOUR[grade] : COLOUR.creamDark);
    text(ctx, grade || '–', x + w - 26, y + 28, 42, COLOUR.paper, 'center', '900');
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
    block(ctx, 0, 0, view.w, TOP, COLOUR.ink);
    text(ctx, `${jobs} jobs   ${houses} houses   ${rooms} rooms   ${porters} porters`, view.w / 2, TOP / 2 + 2, 52, COLOUR.paper, 'center');

    const column = (view.w - EDGE) / houses;
    const most = Math.max(...NM.houses.map((house) => house.jobs.length));
    const row = (view.h - TOP - HEADER - FOOT - 6) / most;
    NM.houses.forEach((house, c) => {
      const left = EDGE + c * column;
      block(ctx, left, TOP + 5, column - EDGE, view.h - TOP - FOOT - 10, house.colours.wallTop, 10);
      text(ctx, house.name, left + (column - EDGE) / 2, TOP + 28, 34, COLOUR.paper, 'center');
      house.jobs.forEach((job, r) => {
        const h = row - 10;
        const w = h * NM.building.WIDTH / NM.building.HEIGHT;
        const x = left + (column - EDGE - w) / 2;
        const y = TOP + HEADER + 3 + r * row;
        const chosen = NM.jobList[state.selected] === job;
        sheet(ctx, x - 6, y - 5, w + 12, h + 10, chosen ? COLOUR.exit : COLOUR.paper, 6);
        drawPlan(ctx, job, x, y, w, h);
        drawBadges(ctx, job, state.best[job.id], x, y, w);
        NM.drawScreens.addButton(`Job${job.number - 1}`, x, y, w, h);
      });
    });
    drawFoot(ctx, view, NM.jobList[state.selected]);
  }

  NM.drawJobBoard = { drawJobBoard };
})(globalThis.NM);
