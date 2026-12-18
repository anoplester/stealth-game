// Main: fits the picture to the window, runs the rules at a steady pace and draws each frame.
(function (NM) {
  const VIEW = { w: 1280, h: 800 };
  const TOP_BAR = 84;
  const BOARD = { x: 8, y: 90, scale: 960 / NM.building.WIDTH };
  const PANEL = { x: 980, y: 92, w: 288 };
  const CARD = { x: 168, y: 190 };
  const STEP = 1 / 60;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const { state } = NM.screens;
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

  function toPicture(event) {
    const box = canvas.getBoundingClientRect();
    return { x: (event.clientX - box.left) * VIEW.w / box.width, y: (event.clientY - box.top) * VIEW.h / box.height };
  }

  function toBuilding(point) {
    return { x: (point.x - BOARD.x) / BOARD.scale, y: (point.y - BOARD.y) / BOARD.scale };
  }

  function handleEvents() {
    for (const event of NM.controls.takeEvents()) {
      NM.sound.wake();
      if (event.key) NM.screens.pressKey(event.key);
      else NM.screens.click(toBuilding(event.click), NM.drawScreens.buttonAt(event.click));
    }
  }

  function drawPlay() {
    const { game } = state;
    ctx.fillStyle = NM.paper.COLOUR.creamDark;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.save();
    ctx.translate(BOARD.x, BOARD.y);
    ctx.scale(BOARD.scale, BOARD.scale);
    ctx.beginPath();
    ctx.rect(0, 0, game.width, game.height);
    ctx.clip();
    NM.drawBoard.drawBoard(ctx, game, state.showRoutes);
    ctx.restore();
    NM.drawPanel.drawPlayBar(ctx, VIEW.w, TOP_BAR, game);
    NM.drawPanel.drawSidePanel(ctx, game, PANEL.x, PANEL.y, PANEL.w, state.showRoutes);
  }

  const DRAW = {
    title: () => NM.drawScreens.drawTitle(ctx, VIEW),
    jobs: () => NM.drawJobBoard.drawJobBoard(ctx, VIEW, state),
    codex: () => NM.drawCodex.drawCodex(ctx, VIEW),
    play: drawPlay,
    paused: () => { drawPlay(); NM.drawScreens.drawPaused(ctx, CARD.x, CARD.y); },
    caught: () => { drawPlay(); NM.drawScreens.drawCaught(ctx, state.game, CARD.x, CARD.y); },
    won: () => { drawPlay(); NM.drawScreens.drawWon(ctx, state.game, CARD.x, CARD.y); },
  };

  // 0 calm, 1 someone is looking, 2 alarm.
  function tension() {
    if (state.name !== 'play') return 0;
    if (state.game.shutFor > 0) return 2;
    return state.game.porters.some((p) => p.state !== NM.porters.STATE.CALM) ? 1 : 0;
  }

  function tick(now) {
    owed = Math.min(0.25, owed + (last === null ? 0 : (now - last) / 1000));
    last = now;
    handleEvents();
    for (; owed >= STEP; owed -= STEP) NM.screens.update(STEP);
    if (state.game) NM.sound.playAll(state.game);
    NM.sound.playMusic(tension());
    NM.drawScreens.clearButtons();
    DRAW[state.name]();
    requestAnimationFrame(tick);
  }

  // Lets the tests and the screenshot script look at the running game.
  NM.current = () => state.game;

  NM.controls.listen(window, toPicture);
  window.addEventListener('resize', fitToWindow);
  fitToWindow();
  requestAnimationFrame(tick);
})(globalThis.NM ??= {});
