// Controls: which keys are down now, which were pressed since the last step, and the mouse.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const down = new Set();
  const mouse = { x: 0, y: 0 };
  let events = [];
  const USED = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Space'];

  // toPicture turns a mouse event into a place on the 1280 x 800 picture.
  function listen(target, toPicture) {
    target.addEventListener('keydown', (event) => {
      if (USED.includes(event.code)) event.preventDefault();
      if (!event.repeat) events.push({ key: event.code });
      down.add(event.code);
    });
    target.addEventListener('keyup', (event) => down.delete(event.code));
    target.addEventListener('blur', () => down.clear());
    target.addEventListener('mousemove', (event) => Object.assign(mouse, toPicture(event)));
    target.addEventListener('mousedown', (event) => {
      Object.assign(mouse, toPicture(event));
      events.push({ click: { ...mouse } });
    });
  }

  function isDown(code) {
    return down.has(code);
  }

  function readMovement() {
    const held = (...codes) => (codes.some(isDown) ? 1 : 0);
    return {
      x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
      creep: held('ShiftLeft', 'ShiftRight') === 1,
    };
  }

  function takeEvents() {
    const list = events;
    events = [];
    return list;
  }

  NM.controls = { mouse, listen, isDown, readMovement, takeEvents };
})(globalThis.NM);
