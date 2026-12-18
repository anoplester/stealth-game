// Routes: how the test player finishes each job, using the same keys a person would.
globalThis.ROUTES = (function () {
  const { goTo, waitUntil, holdUntil } = globalThis.PLANNER;

  function helper(NM, current) {
    const press = (key) => ({ hold: [], press: key });
    const object = (id) => current().objects.find((o) => o.id === id);
    const porter = (id) => current().porters.find((p) => p.id === id);
    const spotOf = (id) => {
      const { x, y } = current().job.objects.find((o) => o.id === id);
      return { x, y };
    };
    function* take(id, linger) {
      yield* goTo(NM, current, spotOf(id), 62, linger);
      for (let tries = 0; tries < 4 && !object(id).carried; tries++) yield { hold: [], press: 'e' };
      if (!object(id).carried) throw new Error(`could not take ${id}`);
    }
    // Takes something and fills the gap at once with the spare of the same kind.
    function* swap(id, linger) {
      yield* take(id, linger);
      yield { hold: [], press: 'e' };
      if (!current().objects.some((o) => !o.carried && NM.memory.isAt(o, spotOf(id)))) throw new Error(`${id} was not replaced`);
    }
    // Takes something and leaves a paper copy in its place.
    function* forge(id, linger) {
      yield* take(id, linger);
      yield { hold: [], press: String(current().tools.findIndex((t) => t.kind === 'forgery') + 1) };
      yield { hold: [], press: ' ' };
      if (!current().objects.some((o) => o.forged && NM.memory.isAt(o, spotOf(id)))) throw new Error(`${id} was not forged`);
    }
    // Takes something and stands in its place under the dust sheet, whatever tool that is.
    function* beObject(id) {
      yield* take(id, 1);
      yield { hold: [], press: String(current().tools.findIndex((t) => t.kind === 'sheet') + 1) };
      yield { hold: [], press: ' ' };
      if (!current().player.sheetedAt) throw new Error('not under the sheet');
    }
    // Steps out from under the sheet and leaves a match in the gap.
    function* outOfSheet(keys, id) {
      yield { hold: keys };
      yield { hold: [], press: 'e' };
      if (!current().objects.some((o) => !o.carried && NM.memory.isAt(o, spotOf(id)))) throw new Error(`${id} was not replaced`);
    }
    // Chooses a tool by its kind and uses it here.
    function* use(kind) {
      yield { hold: [], press: String(current().tools.findIndex((t) => t.kind === kind) + 1) };
      yield { hold: [], press: ' ' };
    }
    const leave = function* () {
      const { from, to } = current().job.exit;
      const middle = (from + to) / 2;
      yield* goTo(NM, current, { x: 1066, y: middle }, 34);
      yield* waitUntil(current, (g) => !NM.detection.isExitShut(g), 'the exit to open');
      yield* holdUntil(current, ['d'], (g) => g.won, 'walking out', 20);
    };
    return { press, object, porter, spotOf, take, swap, forge, use, beObject, outOfSheet, leave, go: (x, y, r) => goTo(NM, current, { x, y }, r) };
  }

  function* frontParlour(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-vase');
    yield* h.take('spare-teapot');
    yield* h.swap('vase');
    yield* h.swap('teapot');
    yield* h.leave();
  }

  function* clockRoom(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-clock');
    yield* h.take('spare-globe');
    yield* h.take('spare-vase');
    yield* h.swap('clock', 6);
    yield* h.swap('globe');
    yield* h.swap('vase');
    yield* h.leave();
  }

  function* palmCourt(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-lamp');
    yield* h.take('spare-vase');
    yield* h.go(700, 400, 40); // behind the screen
    yield* h.beObject('lamp');
    const fern = () => Math.cos(h.porter('fern').facing);
    yield* waitUntil(current, () => fern() > 0.6, 'Fern to look this way');
    yield* waitUntil(current, () => fern() < 0, 'Fern to look away');
    yield* h.outOfSheet(['a'], 'lamp');
    yield* h.swap('vase');
    yield* h.leave();
  }

  function* ballroom(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-teapot');
    yield* h.take('spare-globe');
    yield* h.take('spare-gramophone');
    yield* h.swap('globe', 1);
    yield* h.swap('gramophone', 1);
    yield* h.swap('teapot');
    yield* h.leave();
  }

  function* nightShift(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-globe');
    yield* h.take('spare-teapot');
    yield* h.take('clock');
    yield* h.swap('teapot');
    yield* h.swap('globe');
    yield* h.leave();
  }

  function* signalRoom(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-teapot');
    yield* h.take('spare-vase');
    yield* h.take('spare-gramophone');
    yield* h.swap('teapot');
    yield* h.go(600, 420, 22); // in the curtain
    yield* waitUntil(current, () => h.porter('merle').x < 300 && h.porter('merle').x > 180, 'Merle to leave the deck');
    yield* waitUntil(current, () => h.porter('merle').x < 180, 'Merle to reach the rope store');
    yield* h.go(460, 330, 30);
    yield* h.use('bird');
    yield* h.swap('gramophone', 2);
    yield* h.swap('vase');
    yield* h.leave();
  }

  function* musicRoom(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-lamp');
    yield* h.go(230, 390, 40);
    yield* h.use('shoes');
    yield* h.take('gramophone', 2);
    yield* h.take('chest', 2);
    yield* h.swap('lamp');
    yield* h.leave();
  }

  function* twins(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-lamp');
    yield* h.take('spare-vase');
    yield* h.swap('lamp', 2);
    yield* h.swap('vase', 2);
    yield* h.take('chest', 2);
    yield* h.leave();
  }

  function* springClean(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-vase');
    yield* h.take('spare-teapot');
    yield* h.swap('teapot', 2);
    yield* h.swap('vase', 2);
    yield* waitUntil(current, () => h.object('globe').x === 1000, 'Dab to put the globe down');
    yield* goTo(NM, current, h.object('globe'), 62, 2);
    yield { hold: [], press: 'e' };
    yield* h.leave();
  }

  function* lastSale(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-clock');
    yield* h.take('spare-globe');
    yield* h.swap('globe', 2);
    yield* h.forge('chest');
    yield* h.swap('clock', 2);
    yield* h.go(670, 505, 40); // behind the crate
    yield* h.go(490, 752, 24); // in the curtain beside the teapot
    const looksAway = () => Math.cos(h.porter('tarrow').facing) > 0;
    yield* waitUntil(current, () => !looksAway(), 'Tarrow to look at the teapot');
    yield* waitUntil(current, looksAway, 'Tarrow to look away');
    yield* h.forge('teapot');
    yield* h.go(490, 752, 24);
    yield* h.go(670, 505, 40);
    yield* h.leave();
  }

  function* countingHouse(NM, current) {
    const h = helper(NM, current);
    yield* h.forge('lamp');
    yield* h.forge('teapot');
    yield { hold: [], press: '1' };
    yield* h.take('chest'); // waits for Quill to open the vault, and slips in behind
    yield { hold: [], press: ' ' }; // dust sheet, in the gap the chest left
    if (!current().player.sheetedAt) throw new Error('not under the sheet');
    yield* waitUntil(current, () => h.porter('quill').x > 800, 'Quill to come in and count');
    yield* waitUntil(current, () => h.porter('quill').x < 640 && Math.cos(h.porter('quill').facing) < 0, 'Quill to leave');
    yield { hold: ['a'] }; // out from under the sheet
    yield { hold: [], press: '2' };
    yield { hold: [], press: ' ' }; // and a paper chest for the next count
    yield* h.leave();
  }

  function* longHall(NM, current) {
    const h = helper(NM, current);
    const crate = () => current().covers.find((c) => c.id === 'crate');
    yield* h.take('spare-vase');
    yield* h.take('spare-globe');
    yield* h.go(176, 425, 22);
    yield* holdUntil(current, ['d'], () => crate().x > 735, 'pushing the crate');
    yield* h.take('gramophone');
    yield* h.swap('globe');
    yield* h.swap('vase');
    yield* h.leave();
  }

  // At night the order matters: first what no lantern has lit yet, then the vase that Wick has seen.
  function* lightsOut(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-vase', 2);
    yield* h.take('gramophone', 2);
    yield* h.take('globe', 2);
    yield* h.swap('vase', 2);
    yield* h.leave();
  }

  function* moonGallery(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-globe', 1);
    yield* h.take('spare-lamp', 1);
    yield* h.go(550, 350, 30);
    yield* h.use('wedge'); // shuts Flint and his lantern out of the gallery
    yield* h.take('chest', 1);
    yield* h.swap('globe', 2);
    yield* h.swap('lamp', 4);
    yield* h.go(896, 752, 24); // in the curtain until Cinder has gone up
    yield* h.leave();
  }

  function* midnightCount(NM, current) {
    const h = helper(NM, current);
    yield* h.take('spare-lamp', 2);
    yield* h.take('chest', 2); // creeps: Snuff stays asleep, so nobody ever knew it was there
    yield* h.take('gramophone', 2);
    yield* h.swap('lamp', 2);
    yield* h.go(490, 752, 24); // in the curtain, until Vesper has looked at the clock and away again
    const looksDown = () => Math.sin(h.porter('vesper').facing) > 0.8;
    yield* waitUntil(current, () => !looksDown(), 'Vesper to look at the clock');
    yield* waitUntil(current, looksDown, 'Vesper to look away');
    yield* h.forge('clock', 1);
    yield* h.go(490, 752, 24);
    yield* h.leave();
  }

  return {
    'lights-out': lightsOut, 'moon-gallery': moonGallery, 'midnight-count': midnightCount,
    'front-parlour': frontParlour, 'clock-room': clockRoom, 'long-hall': longHall,
    'palm-court': palmCourt, 'counting-house': countingHouse, ballroom,
    'night-shift': nightShift, 'signal-room': signalRoom, 'music-room': musicRoom,
    twins, 'spring-clean': springClean, 'last-sale': lastSale,
  };
})();
