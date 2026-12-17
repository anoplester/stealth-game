// Controls: which keys are down now, and which were pressed since the last step.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const down = new Set();
  let pressed = [];
  const USED = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Space'];

  function listen(target) {
    target.addEventListener('keydown', (event) => {
      if (USED.includes(event.code)) event.preventDefault();
      if (!event.repeat) pressed.push(event.code);
      down.add(event.code);
    });
    target.addEventListener('keyup', (event) => down.delete(event.code));
    target.addEventListener('blur', () => down.clear());
  }

  function readMovement() {
    const held = (...codes) => (codes.some((c) => down.has(c)) ? 1 : 0);
    return {
      x: held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
      y: held('KeyS', 'ArrowDown') - held('KeyW', 'ArrowUp'),
      creep: held('ShiftLeft', 'ShiftRight') === 1,
    };
  }

  function takePresses() {
    const list = pressed;
    pressed = [];
    return list;
  }

  NM.controls = { listen, readMovement, takePresses };
})(globalThis.NM);
