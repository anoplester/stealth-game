// Screens drawing: title, job select, and the cards for paused, caught and finished jobs.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, text, sheet, withShadow, ellipse } = NM.paper;
  const GRADE_COLOUR = { A: COLOUR.greenDark, B: COLOUR.blue, C: '#8a5600', D: COLOUR.ink };
  let buttons = [];

  // A button is drawn with its key on it, and works with the mouse too.
  function button(ctx, words, code, x, y, w, h = 58, colour = COLOUR.exit) {
    sheet(ctx, x, y, w, h, colour);
    text(ctx, words, x + w / 2, y + h / 2 + 1, 30, COLOUR.ink, 'center');
    buttons.push({ x, y, w, h, code });
  }

  function buttonAt(point) {
    const hit = buttons.find((b) => NM.building.contains(b, point));
    return hit ? hit.code : null;
  }

  function clearButtons() {
    buttons = [];
  }

  function plural(count, word) {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
  }

  function drawTitle(ctx, view) {
    ctx.save();
    ctx.scale(view.w / NM.building.WIDTH, view.w / NM.building.WIDTH);
    NM.drawRoom.drawBuilding(ctx, { ...NM.jobList[0], id: 'title', walls: [], decor: [], bright: [], shade: [], exit: { from: 800, to: 800 } });
    ctx.restore();
    ctx.fillStyle = COLOUR.ink;
    ctx.fillRect(0, 0, view.w, 330);
    text(ctx, 'NOTHING MOVED', view.w / 2, 132, 138, COLOUR.exit, 'center', '900');
    text(ctx, 'They remember the room. Leave it as they saw it.', view.w / 2, 244, 44, COLOUR.paper, 'center');

    // The rule as a picture: a porter, the gap they remember, and who is standing nearby.
    const porter = { kind: 'walker', x: 330, y: 480, facing: 0.14 };
    withShadow(ctx, 6, () => NM.paper.block(ctx, 60, 372, 190, 130, COLOUR.paper, 40));
    NM.drawObjects.drawObject(ctx, 'clock', 120, 437, 1.5);
    text(ctx, '?', 204, 440, 96, COLOUR.missing, 'center', '900');
    ellipse(ctx, 266, 470, 8, 8, COLOUR.paper);
    const gap = { type: 'object', kind: 'clock', x: 640, y: 525 };
    NM.drawMemory.drawNoticeLink(ctx, { ...porter, noticed: gap });
    NM.drawMemory.drawGap(ctx, gap);
    NM.drawPeople.drawPorterBody(ctx, porter, 1.9);
    NM.drawCover.drawCover(ctx, { kind: 'crate', x: 850, y: 540 }, 1.5);
    NM.drawPeople.drawWren(ctx, { x: 990, y: 560, facing: 3.1 }, 1.8);
    NM.drawObjects.drawObject(ctx, 'clock', 1060, 500, 1.1);

    text(ctx, 'You are Odd Wren. Carry the village\'s belongings home.', view.w / 2, 660, 32, COLOUR.ink, 'center');
    button(ctx, 'Enter  Choose a job', 'Enter', 330, 704, 360, 66);
    button(ctx, 'C  Codex', 'KeyC', 720, 704, 230, 66, COLOUR.paper);
  }

  function drawPlan(ctx, job, x, y, w) {
    const scale = w / NM.building.WIDTH;
    const game = NM.jobs.startJob(job);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    NM.drawRoom.drawBuilding(ctx, job);
    NM.drawRoom.drawExit(ctx, job, false);
    for (const cover of game.covers) NM.drawCover.drawCover(ctx, cover);
    for (const object of game.objects) NM.drawObjects.drawObject(ctx, object.kind, object.x, object.y, object.wanted ? 1.5 : 0.9);
    for (const porter of game.porters) NM.drawPeople.drawPorterBody(ctx, porter, 1.5);
    NM.drawPeople.drawWren(ctx, game.player, 1.7);
    ctx.restore();
  }

  function drawJobCard(ctx, job, index, best, x, y, w, h) {
    sheet(ctx, x, y, w, h, COLOUR.paper, 16);
    drawPlan(ctx, job, x + 14, y + 14, w - 28);
    const below = y + 14 + (w - 28) * NM.building.HEIGHT / NM.building.WIDTH;
    text(ctx, job.name, x + 20, below + 38, 35, COLOUR.ink);
    text(ctx, job.challenge, x + 20, below + 84, 34, COLOUR.blueDark);
    const wanted = job.objects.filter((o) => o.wanted).length;
    text(ctx, plural(job.rooms.length, 'room'), x + 20, below + 138, 31, COLOUR.ink);
    text(ctx, plural(job.porters.length, 'porter'), x + 20, below + 178, 31, COLOUR.ink);
    text(ctx, `${wanted} to carry`, x + 20, below + 218, 31, COLOUR.ink);
    text(ctx, best ? 'Best grade' : 'Not done', x + w - 92, below + 138, 28, COLOUR.ink, 'center');
    withShadow(ctx, 4, () => ellipse(ctx, x + w - 92, below + 198, 42, 42, best ? GRADE_COLOUR[best] : COLOUR.creamDark));
    text(ctx, best || '–', x + w - 92, below + 201, 62, COLOUR.paper, 'center', '900');
    button(ctx, `${index + 1}  Play`, `Digit${index + 1}`, x + 20, y + h - 76, w - 40, 60);
  }

  function drawJobSelect(ctx, view, best) {
    ctx.fillStyle = COLOUR.creamDark;
    ctx.fillRect(0, 0, view.w, view.h);
    const { jobs, rooms, porters } = NM.jobs.houseTotals();
    const done = NM.jobList.filter((job) => best[job.id]).length;
    NM.drawPanel.drawTopBar(ctx, view.w, 84, 'CHOOSE A JOB', `${done} of ${jobs} jobs done, ${rooms} rooms, ${porters} porters`);
    NM.jobList.forEach((job, i) => drawJobCard(ctx, job, i, best[job.id], 18 + i * 420, 98, 404, 630));
    button(ctx, 'C  Codex', 'KeyC', 440, 738, 190, 52, COLOUR.paper);
    button(ctx, 'Esc  Title', 'Escape', 650, 738, 190, 52, COLOUR.paper);
  }

  function card(ctx, x, y, w, h, heading, colour) {
    sheet(ctx, x, y, w, h, COLOUR.paper, 18);
    text(ctx, heading, x + w / 2, y + 58, 60, colour, 'center', '900');
  }

  function drawPaused(ctx, x, y) {
    card(ctx, x, y, 640, 500, 'PAUSED', COLOUR.ink);
    const keys = [
      ['WASD', 'move'], ['Shift', 'creep'], ['E', 'take, place, hide'], ['Click / Space', 'use tool'],
      ['1  2', 'choose tool'], ['Tab', 'porter routes'], ['M', NM.sound.isMuted() ? 'sound on' : 'mute'],
    ];
    keys.forEach(([key, use], i) => {
      text(ctx, key, x + 270, y + 120 + i * 40, 29, COLOUR.blueDark, 'right');
      text(ctx, use, x + 300, y + 120 + i * 40, 29, COLOUR.ink);
    });
    button(ctx, 'P  Go on', 'KeyP', x + 30, y + 420, 180);
    button(ctx, 'R  Restart', 'KeyR', x + 230, y + 420, 180, 58, COLOUR.creamDark);
    button(ctx, 'J  Jobs', 'KeyJ', x + 430, y + 420, 180, 58, COLOUR.creamDark);
  }

  function drawCaught(ctx, game, x, y) {
    card(ctx, x, y, 640, 320, 'CAUGHT', COLOUR.missing);
    text(ctx, `${game.caughtBy} has you by the collar.`, x + 320, y + 130, 34, COLOUR.ink, 'center');
    text(ctx, 'Try again from the last doorway.', x + 320, y + 180, 30, COLOUR.ink, 'center');
    button(ctx, 'E  Doorway', 'KeyE', x + 30, y + 236, 190);
    button(ctx, 'R  Restart', 'KeyR', x + 240, y + 236, 180, 58, COLOUR.creamDark);
    button(ctx, 'J  Jobs', 'KeyJ', x + 440, y + 236, 170, 58, COLOUR.creamDark);
  }

  function drawWon(ctx, game, x, y) {
    const { letter, words } = NM.jobs.gradeOf(game);
    const { carried, total } = NM.jobs.wantedCounts(game);
    card(ctx, x, y, 640, 470, 'CARRIED HOME', COLOUR.ink);
    withShadow(ctx, 5, () => ellipse(ctx, x + 130, y + 200, 82, 82, GRADE_COLOUR[letter]));
    text(ctx, letter, x + 130, y + 206, 124, COLOUR.paper, 'center', '900');
    text(ctx, words, x + 240, y + 132, 34, COLOUR.blueDark);
    const facts = [
      `Carried home: ${carried} of ${total}`, `Gaps noticed: ${game.notices}`, `Alarms: ${game.alarms}`,
      `Caught: ${game.timesCaught}`, `Time: ${Math.floor(game.time / 60)}:${String(Math.floor(game.time % 60)).padStart(2, '0')}`,
    ];
    facts.forEach((fact, i) => text(ctx, fact, x + 240, y + 180 + i * 40, 30, COLOUR.ink));
    button(ctx, NM.screens.nextJob() < 0 ? 'Enter  All jobs' : 'Enter  Next job', 'Enter', x + 30, y + 390, 250);
    button(ctx, 'R  Again', 'KeyR', x + 300, y + 390, 150, 58, COLOUR.creamDark);
    button(ctx, 'J  Jobs', 'KeyJ', x + 470, y + 390, 140, 58, COLOUR.creamDark);
  }

  NM.drawScreens = { buttonAt, clearButtons, button, drawTitle, drawJobSelect, drawPaused, drawCaught, drawWon };
})(globalThis.NM);
