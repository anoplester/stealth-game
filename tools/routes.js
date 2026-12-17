// Routes: how the test player finishes each job, using the same keys a person would.
globalThis.ROUTES = (function () {
  const { goTo, waitUntil, holdUntil } = globalThis.PLANNER;

  function helper(NM, current) {
    const object = (id) => current().objects.find((o) => o.id === id);
    const porter = (id) => current().porters.find((p) => p.id === id);
    const spotOf = (id) => {
      const { x, y } = current().job.objects.find((o) => o.id === id);
      return { x, y };
    };
    function* take(id, linger) {
      yield* goTo(NM, current, spotOf(id), 60, linger);
      for (let tries = 0; tries < 4 && !object(id).carried; tries++) yield { hold: [], press: 'e' };
      if (!object(id).carried) throw new Error(`could not take ${id}`);
    }
    const leave = function* () {
      const { from, to } = current().job.exit;
      const middle = (from + to) / 2;
      yield* goTo(NM, current, { x: 1066, y: middle }, 34);
      yield* waitUntil(current, (g) => !NM.detection.isExitShut(g), 'the exit to open');
      yield* holdUntil(current, ['d'], (g) => g.won, 'walking out', 20);
    };
    return { object, porter, spotOf, take, leave, go: (x, y, r) => goTo(NM, current, { x, y }, r) };
  }

  function* clockRoom(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-clock');
    yield* h.take('clock', 4); // Mabel looks away only briefly
    yield { hold: [], press: 'e' }; // the spare goes straight into the gap
    if (h.object('spare-clock').carried) throw new Error('the spare clock was not placed');
    yield* h.take('globe');
    yield* h.take('vase');
    yield* h.leave();
  }

  function* countingHouse(NM, current) {
    const h = helper(NM, current);
    yield* h.take('lamp');
    yield* h.take('teapot');
    yield* h.take('chest'); // waits for Quill to open the vault, and slips in behind
    yield { hold: [], press: ' ' }; // dust sheet, in the gap the chest left
    if (!current().player.sheetedAt) throw new Error('not under the sheet');
    yield* waitUntil(current, () => h.porter('quill').x > 800, 'Quill to come in and count');
    yield* waitUntil(current, () => h.porter('quill').x < 640 && Math.cos(h.porter('quill').facing) < 0, 'Quill to leave');
    yield* h.leave();
  }

  function* longHall(NM, current) {
    const h = helper(NM, current);
    const crate = () => current().covers.find((c) => c.id === 'hall-crate');
    yield* h.go(176, 425, 22);
    yield* waitUntil(current, () => h.porter('pim').x > 560, 'Pim to be far away');
    yield* holdUntil(current, ['d'], () => crate().x > 735, 'pushing the crate');
    yield* h.take('gramophone');
    yield* h.take('vase');
    yield* h.take('globe');
    yield* h.leave();
  }

  return { 'clock-room': clockRoom, 'counting-house': countingHouse, 'long-hall': longHall };
})();
