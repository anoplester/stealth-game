// Night memory: after dark a porter remembers only what their own lantern has shown them.
// A thing no lantern has lit can be taken without being missed. A thing that was lit leaves a "was here" outline.
(function (NM) {
  function isNight(game) {
    return Boolean(game.job.night);
  }

  // Everything standing in the light of this porter's lantern now.
  function litBy(porter, game) {
    if (NM.noise.isAsleep(porter)) return []; // a sleeper's lantern is out
    const blockers = NM.cover.sightBlockers(game);
    return NM.memory.thingsStandingIn(game).filter(({ thing }) =>
      NM.sight.canSeePoint(porter, thing, blockers.filter((b) => b.id !== thing.id)));
  }

  // Adds what the lantern shows to the porter's memory. A place they already remember stays as they first saw it.
  function rememberWhatIsLit(porter, game) {
    if (!isNight(game)) return;
    for (const lit of litBy(porter, game)) {
      const known = porter.memory.some((m) => m.type === lit.type && NM.memory.isAt(lit.thing, m));
      if (!known) porter.memory.push({ ...NM.memory.recordThing(lit), since: game.time });
    }
  }

  // After a search that finds nothing they forget the gap, and learn nothing about the rooms still in the dark.
  function forgetGaps(porter) {
    porter.memory = porter.memory.filter((m) => !m.missing);
  }

  // Every place any porter remembers, once each: the outlines the player is shown.
  function rememberedPlaces(game) {
    const places = [];
    for (const entry of game.porters.flatMap((p) => p.memory)) {
      if (!entry.missing && !places.some((p) => p.type === entry.type && NM.memory.isAt(p, entry))) places.push(entry);
    }
    return places;
  }

  // Would anyone miss this thing if it were taken now?
  function isRemembered(thing, game) {
    return game.porters.some((p) => p.memory.some((m) => m.type === 'object' && NM.memory.isAt(thing, m)));
  }

  NM.nightMemory = { isNight, rememberWhatIsLit, forgetGaps, rememberedPlaces, isRemembered };
})(globalThis.NM ??= {});
