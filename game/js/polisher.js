// Polisher: carries belongings to new places on the round, so what the others remember goes out of date.
// In the job data a stop can say `lifts: 'vase'`, and a later stop `puts: {x, y}`.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const ARM = 110; // how close a belonging must stand to the stop
  const NOWHERE = -900; // a belonging in the polisher's hands stands in no room

  function doChore(porter, stop, game) {
    if (stop.lifts && !porter.holding) liftObject(porter, stop, game);
    else if (stop.puts && porter.holding) putObject(porter, stop.puts, game);
  }

  function liftObject(porter, stop, game) {
    const object = game.objects.find((o) => o.id === stop.lifts);
    if (object.carried || Math.hypot(object.x - stop.x, object.y - stop.y) > ARM) return;
    const { puts } = porter.stops.find((s) => s.puts);
    game.tidied.push({ id: object.id, x: object.x, y: object.y });
    porter.memory = porter.memory.filter((m) => m.id !== object.id);
    porter.holding = object.id;
    Object.assign(object, { x: NOWHERE, y: NOWHERE, goingTo: { ...puts } });
    game.sounds.push({ name: 'take', x: porter.x, y: porter.y });
  }

  function putObject(porter, spot, game) {
    const object = game.objects.find((o) => o.id === porter.holding);
    Object.assign(object, { x: spot.x, y: spot.y, goingTo: null });
    porter.holding = null;
    porter.memory.push({ type: 'object', id: object.id, kind: object.kind, x: spot.x, y: spot.y, doubt: 0, missing: false });
    game.spots.push({ x: spot.x, y: spot.y, kind: object.kind });
    game.sounds.push({ name: 'place', x: porter.x, y: porter.y });
  }

  // True when this gap is the polisher's doing and not the player's.
  function leftThisGap(game, entry) {
    return game.tidied.some((t) => t.id === entry.id && NM.memory.isAt(t, entry));
  }

  // After a fresh start nobody is holding anything: it stands where it was being taken.
  function setDownEverything(game) {
    for (const object of game.objects.filter((o) => o.goingTo)) Object.assign(object, object.goingTo, { goingTo: null });
  }

  NM.polisher = { doChore, leftThisGap, setDownEverything };
})(globalThis.NM);
