// Main: fits the picture to the window, runs the rules at a steady pace and draws each frame.
(function (NM) {
  const VIEW = { w: 1280, h: 800 };
  const TOP_BAR = 84;
  const BOARD = { x: 8, y: 90 };
  const PANEL = { x: 980, y: 92, w: 288 };
  const STEP = 1 / 60;
  const { COLOUR, tag } = NM.paper;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let game = NM.jobs.startJob(NM.jobs.JOBS[0]);
  let paused = false;
  let last = null;
  let owed = 0;

  function fitToWindow() {
    const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
    const sharpness = devicePixelRatio || 1;
    canvas.style.width = `${VIEW.w * scale}px`;
    canvas.style.height = `${VIEW.h * scale}px`;
    canvas.width = Math.round(VIEW.w * scale * sharpness);
    canvas.height = Math.round(VIEW.h * scale * sharpness);
    ctx.setTransform(scale * sharpness, 0, 0, scale * sharpness, 0, 0);
  }

  function handlePresses() {
    for (const code of NM.controls.takePresses()) {
      if (code === 'KeyE' && !paused && !game.won) NM.player.useHands(game);
      if (code === 'KeyP') paused = !paused;
      if (code === 'KeyR') game = NM.jobs.startJob(game.job);
    }
  }

  function drawPrompt() {
    const action = NM.player.actionHere(game);
    if (action && !game.won) tag(ctx, `E  ${action.verb}`, game.player.x, game.player.y - 50, 22, COLOUR.ink, COLOUR.paper);
  }

  function drawBoard() {
    const noticing = game.porters.filter((p) => p.noticed);
    NM.drawRoom.drawFloor(ctx, game);
    NM.drawRoom.drawExit(ctx, game);
    for (const porter of game.porters) NM.drawPeople.drawCone(ctx, porter, game);
    for (const object of game.objects) {
      if (!object.carried) NM.drawObjects.drawObject(ctx, object.kind, object.x, object.y);
    }
    for (const porter of game.porters) NM.drawMemory.drawRemembered(ctx, porter, game);
    for (const cover of game.covers) NM.drawRoom.drawCover(ctx, cover);
    NM.drawRoom.drawWalls(ctx, game);
    for (const porter of noticing) NM.drawMemory.drawNoticeLink(ctx, porter);
    for (const porter of noticing) NM.drawMemory.drawGap(ctx, porter.noticed);
    for (const porter of game.porters) NM.drawPeople.drawPorter(ctx, porter);
    NM.drawPeople.drawPlayer(ctx, game);
    for (const porter of noticing) NM.drawMemory.drawThought(ctx, porter);
    drawPrompt();
  }

  function drawFrame() {
    ctx.fillStyle = COLOUR.creamDark;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.save();
    ctx.translate(BOARD.x, BOARD.y);
    ctx.beginPath();
    ctx.rect(0, 0, game.width, game.height);
    ctx.clip();
    drawBoard();
    ctx.restore();
    NM.drawPanel.drawTopBar(ctx, VIEW.w, TOP_BAR);
    NM.drawPanel.drawSidePanel(ctx, game, PANEL.x, PANEL.y, PANEL.w);
    const notice = game.won ? 'CARRIED HOME' : paused ? 'PAUSED' : null;
    if (notice) tag(ctx, notice, BOARD.x + game.width / 2, 440, 64, COLOUR.ink, COLOUR.paper);
  }

  function tick(now) {
    owed = Math.min(0.1, owed + (last === null ? 0 : (now - last) / 1000));
    last = now;
    handlePresses();
    for (; owed >= STEP; owed -= STEP) {
      if (!paused && !game.won) game = NM.jobs.updateGame(game, NM.controls.readMovement(), STEP);
    }
    drawFrame();
    requestAnimationFrame(tick);
  }

  // Lets the tests and the screenshot script look at the running game.
  NM.current = () => game;

  NM.controls.listen(window);
  window.addEventListener('resize', fitToWindow);
  fitToWindow();
  requestAnimationFrame(tick);
})(globalThis.NM);
