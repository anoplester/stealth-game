// Searching: what a porter does when something is wrong.
// Curious (go and look) -> Searching (check nearby cover) -> Calm again, or Alarm (chase).
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const REACT_SECONDS = 1.5;
  const SEARCH_SPOTS = 3;
  const SEARCH_REACH = 330; // only cover this close to the trouble is checked
  const SPOT_SECONDS = 1.3;
  const CHAIR_FRET_SECONDS = 3;

  function goAndLook(porter, spot, noticed) {
    porter.state = NM.porters.STATE.CURIOUS;
    porter.noticed = noticed || null;
    porter.target = { x: spot.x, y: spot.y };
    porter.path = [];
    porter.wait = 0;
    porter.react = REACT_SECONDS;
    porter.onlyAToy = false;
  }

  // A sitter never gets up. They call the nearest porter who is walking a calm round.
  function callForHelp(sitter, game, spot) {
    const helper = game.porters
      .filter((p) => p.kind !== 'sitter' && p.state === NM.porters.STATE.CALM && !NM.noise.isAsleep(p))
      .sort((a, b) => Math.hypot(a.x - spot.x, a.y - spot.y) - Math.hypot(b.x - spot.x, b.y - spot.y))[0];
    if (helper) goAndLook(helper, spot);
  }

  function reactToGap(porter, game, entry) {
    if (porter.state !== NM.porters.STATE.CALM) return;
    // A moved crate brings them over but is no gap, and what the polisher moved is not your doing.
    if (entry.type === 'object' && !NM.polisher.leftThisGap(game, entry)) game.notices += 1;
    game.sounds.push({ name: 'notice', x: porter.x, y: porter.y });
    goAndLook(porter, entry, entry);
    if (porter.kind === 'sitter') callForHelp(porter, game, entry);
  }

  // The porter who raised the alarm stays alert until it is over.
  function isOnAlert(porter, game) {
    return game.shutFor > 0 && game.seenBy === porter.name;
  }

  function mindFromChair(porter, game, dt) {
    const { STATE, walkRound, turnTowards } = NM.porters;
    const fretsOverGap = porter.keepsExit && porter.noticed;
    if (porter.state === STATE.CALM || fretsOverGap) {
      walkRound(porter, game, dt);
      if (!fretsOverGap || porter.noticed.missing) return;
      if (!isOnAlert(porter, game)) calmDown(porter);
      else Object.assign(porter, { state: STATE.SEARCHING, noticed: null });
      return;
    }
    turnTowards(porter, NM.sight.angleBetween(porter, porter.seesPlayer ? porter.lastSeen : porter.target), dt);
    porter.wait += dt;
    if (porter.seesPlayer || porter.wait < CHAIR_FRET_SECONDS) return;
    if (isOnAlert(porter, game)) {
      porter.state = STATE.SEARCHING; // still looking, from the chair
      return;
    }
    if (porter.noticed) porter.memory = porter.memory.filter((m) => m !== porter.noticed);
    calmDown(porter);
  }

  // Searchers check the cover nearest to the trouble, one piece after another.
  function startSearch(porter, game) {
    porter.state = NM.porters.STATE.SEARCHING;
    porter.wait = 0;
    porter.searchSpots = game.covers
      .map((c) => ({ x: c.x, y: c.y + c.h / 2 + 44, away: Math.hypot(c.x - porter.target.x, c.y - porter.target.y) }))
      .filter((spot) => spot.away < SEARCH_REACH && NM.building.roomAt(game, spot) === NM.building.roomAt(game, porter.target))
      .sort((a, b) => a.away - b.away)
      .slice(0, SEARCH_SPOTS);
    porter.path = NM.paths.findPath(game, porter, porter.searchSpots[0] || porter);
  }

  function calmDown(porter) {
    Object.assign(porter, {
      state: NM.porters.STATE.CALM, noticed: null, target: null, path: [], wait: 0, suspicion: 0, peak: 0,
    });
  }

  // Nothing found: the porter shrugs, and the room as it stands becomes what they remember.
  function giveUp(porter, game) {
    calmDown(porter);
    NM.memory.acceptNewLayout(porter, game);
    game.sounds.push({ name: 'shrug', x: porter.x, y: porter.y });
  }

  function investigate(porter, game, dt) {
    if (porter.noticed && NM.memory.howWrongIsIt(porter.noticed, game, porter) === 'right') return giveUp(porter, game);
    if (porter.react > 0) {
      porter.react -= dt;
      NM.porters.turnTowards(porter, NM.sight.angleBetween(porter, porter.target), dt);
      if (porter.react <= 0) porter.path = NM.paths.findPath(game, porter, porter.target);
      return;
    }
    if (!NM.porters.followPath(porter, game, dt)) return;
    porter.wait += dt;
    if (porter.wait < SPOT_SECONDS) return;
    if (porter.onlyAToy) calmDown(porter); // a wind-up bird: nothing to look for
    else startSearch(porter, game);
  }

  function search(porter, game, dt) {
    if (!NM.porters.followPath(porter, game, dt)) return;
    porter.wait += dt;
    porter.facing += Math.sin(porter.wait * 5) * dt * 2.4;
    if (porter.wait < SPOT_SECONDS) return;
    porter.wait = 0;
    porter.searchSpots.shift();
    if (!porter.searchSpots.length) return isOnAlert(porter, game) ? startSearch(porter, game) : giveUp(porter, game);
    porter.path = NM.paths.findPath(game, porter, porter.searchSpots[0]);
  }

  function chase(porter, game, dt) {
    porter.react -= dt;
    if (porter.react <= 0) {
      porter.react = 0.25;
      porter.path = NM.paths.findPath(game, porter, porter.target);
    }
    if (NM.porters.followPath(porter, game, dt) && !porter.seesPlayer) startSearch(porter, game);
  }

  function leaveRound(porter, game, dt) {
    const { STATE } = NM.porters;
    if (porter.state === STATE.CURIOUS) investigate(porter, game, dt);
    else if (porter.state === STATE.SEARCHING) search(porter, game, dt);
    else chase(porter, game, dt);
  }

  NM.searching = { goAndLook, callForHelp, reactToGap, mindFromChair, leaveRound };
})(globalThis.NM);
