// Screens drawing: the title, buttons, and the cards for paused, caught and finished jobs.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const { COLOUR, text, sheet, withShadow, ellipse } = NM.paper;
  const GRADE_COLOUR = { A: COLOUR.greenDark, B: COLOUR.blue, C: '#8a5600', D: COLOUR.ink };
  let buttons = [];

  // A button is drawn with its key on it, and works with the mouse too.
  function button(ctx, words, code, x, y, w, h = 58, colour = COLOUR.exit) {
    sheet(ctx, x, y, w, h, colour);
    text(ctx, words, x + w / 2, y + h / 2 + 1, 30, COLOUR.ink, 'center');
    addButton(code, x, y, w, h);
  }

  function addButton(code, x, y, w, h) {
    buttons.push({ x, y, w, h, code });
  }

  function buttonAt(point) {
    const hit = buttons.find((b) => NM.building.contains(b, point));
    return hit ? hit.code : null;
  }

  function clearButtons() {
    buttons = [];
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
    NM.drawPorters.drawPorterBody(ctx, porter, 1.9);
    NM.drawCover.drawCover(ctx, { kind: 'crate', x: 850, y: 540 }, 1.5);
    NM.drawPeople.drawWren(ctx, { x: 990, y: 560, facing: 3.1 }, 1.8);
    NM.drawObjects.drawObject(ctx, 'clock', 1060, 500, 1.1);

    text(ctx, 'You are Odd Wren. Carry the village\'s belongings home.', view.w / 2, 660, 32, COLOUR.ink, 'center');
    button(ctx, 'Enter  Choose a job', 'Enter', 330, 704, 360, 66);
    button(ctx, 'C  Codex', 'KeyC', 720, 704, 230, 66, COLOUR.paper);
  }

  function card(ctx, x, y, w, h, heading, colour) {
    sheet(ctx, x, y, w, h, COLOUR.paper, 18);
    text(ctx, heading, x + w / 2, y + 58, 60, colour, 'center', '900');
  }

  function drawPaused(ctx, x, y) {
    card(ctx, x, y, 640, 500, 'PAUSED', COLOUR.ink);
    const keys = [
      ['WASD', 'move'], ['Shift', 'creep, no noise'], ['E', 'take, place, hide'], ['Click / Space', 'use tool'],
      ['1  2  3', 'choose tool'], ['Tab', 'porter routes'], ['M', NM.sound.isMuted() ? 'sound on' : 'mute'],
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

  NM.drawScreens = { GRADE_COLOUR, buttonAt, clearButtons, button, addButton, drawTitle, drawPaused, drawCaught, drawWon };
})(globalThis.NM);
