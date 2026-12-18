// Memory: each porter keeps a list of where things stood, and compares it with what they see now.
(function (NM) {
  const SAME_PLACE = 30; // a thing this close to its remembered spot has not moved
  const PAPER_SHOWS = 105; // closer than this, a porter can tell a forgery is only paper
  const DOUBT_SECONDS = { gap: 0.4, poorMatch: 2.6 };

  // Which things could pass for each other: the same kind fools a porter, the same family buys time.
  const FAMILY = {
    clock: 'box', gramophone: 'box', chest: 'box',
    globe: 'round', vase: 'round', teapot: 'round',
    lamp: 'tall', chair: 'tall',
  };

  function matchQuality(rememberedKind, kindThere) {
    if (rememberedKind === kindThere) return 1;
    return FAMILY[rememberedKind] === FAMILY[kindThere] ? 0.5 : 0;
  }

  function isAt(thing, spot) {
    return Math.hypot(thing.x - spot.x, thing.y - spot.y) < SAME_PLACE;
  }

  function thingsStandingIn(game) {
    const objects = game.objects.filter((o) => !o.carried).map((o) => ({ type: 'object', thing: o }));
    const covers = game.covers.filter((c) => c.pushable).map((c) => ({ type: 'cover', thing: c }));
    return objects.concat(covers);
  }

  function recordThing({ type, thing }) {
    return { type, id: thing.id, kind: thing.kind, x: thing.x, y: thing.y, doubt: 0, missing: false };
  }

  // At the start of a job a porter knows everything they can see from the stops on their round.
  // Counters have it all written down. Nobody keeps track of the spares.
  function learnRound(porter, game) {
    if (NM.nightMemory.isNight(game)) return; // at night they start knowing nothing
    const blockers = NM.cover.sightBlockers(game);
    const stops = porter.stops.length ? porter.stops : [porter];
    porter.memory = thingsStandingIn(game)
      .filter(({ thing }) => !thing.spare)
      .filter(({ thing }) => porter.kind === 'counter' || stops.some((stop) =>
        Math.hypot(stop.x - thing.x, stop.y - thing.y) < porter.range &&
        NM.sight.hasClearLine(stop, thing, blockers.filter((b) => b.id !== thing.id))))
      .map(recordThing);
  }

  // After a search that finds nothing, the room as it now stands becomes the truth.
  function acceptNewLayout(porter, game) {
    if (NM.nightMemory.isNight(game)) return NM.nightMemory.forgetGaps(porter);
    const standing = thingsStandingIn(game);
    const known = new Set(porter.memory.map((m) => m.id));
    porter.memory = standing
      .filter(({ thing }) => known.has(thing.id) || porter.memory.some((m) => isAt(thing, m)))
      .map(recordThing);
  }

  // Before a fresh start, porters let go of every gap except the ones a keeper guards.
  function forgiveGaps(porter, game) {
    if (!porter.keepsExit) porter.memory = porter.memory.filter((m) => howWrongIsIt(m, game, porter) === 'right');
    for (const entry of porter.memory) Object.assign(entry, { doubt: 0, missing: false });
  }

  // Compares one remembered thing with the room: 'right', 'poorMatch' or 'gap'.
  function howWrongIsIt(entry, game, porter) {
    if (entry.type === 'cover') {
      return isAt(game.covers.find((c) => c.id === entry.id), entry) ? 'right' : 'gap';
    }
    if (game.player.sheetedAt && isAt(game.player, entry)) return 'right';
    const there = game.objects.find((o) => !o.carried && isAt(o, entry));
    if (!there) return 'gap';
    if (there.forged && Math.hypot(porter.x - there.x, porter.y - there.y) < PAPER_SHOWS) return 'poorMatch';
    const quality = matchQuality(entry.kind, there.kind);
    return quality === 1 ? 'right' : quality > 0 ? 'poorMatch' : 'gap';
  }

  function rememberedInView(porter, game) {
    const blockers = NM.cover.sightBlockers(game);
    return porter.memory.filter((entry) =>
      NM.sight.canSeePoint(porter, entry, blockers.filter((b) => b.id !== entry.id)));
  }

  // Returns the entry a porter has just realised is wrong, or null.
  function noticeChanges(porter, game, dt) {
    let noticed = null;
    for (const entry of rememberedInView(porter, game)) {
      const problem = howWrongIsIt(entry, game, porter);
      if (problem === 'right') {
        entry.doubt = 0;
        entry.missing = false;
        continue;
      }
      entry.doubt += dt / DOUBT_SECONDS[problem];
      if (entry.doubt >= 1 && !entry.missing) {
        entry.missing = true;
        noticed = noticed || entry;
      }
    }
    return noticed;
  }

  NM.memory = { matchQuality, isAt, thingsStandingIn, recordThing, learnRound, acceptNewLayout, forgiveGaps, howWrongIsIt, rememberedInView, noticeChanges };
})(globalThis.NM ??= {});
