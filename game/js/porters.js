// Porters: their rounds, and what they do when something is wrong.
// Calm -> Curious (go and look) -> Searching (check nearby cover) -> Calm, or Alarm (chase).
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const STATE = { CALM: 'Calm', CURIOUS: 'Curious', SEARCHING: 'Searching', ALARM: 'Alarm' };
  const SPEED = { Calm: 72, Curious: 88, Searching: 96, Alarm: 148 };
  const TURN_SPEED = 2.6; // radians a second
  const REACT_SECONDS = 1.5;
  const SEARCH_SPOTS = 3;
  const SEARCH_REACH = 330; // only cover this close to the trouble is checked
  const SPOT_SECONDS = 1.3;

  function createPorter(data) {
    return {
      ...data, facing: data.facing || 0, fov: data.fov || 1.25, range: data.range || 460,
      state: STATE.CALM, stopIndex: 0, wait: 0, path: [], memory: [], noticed: null,
      suspicion: 0, peak: 0, react: 0, target: null, searchSpots: [], home: { x: data.x, y: data.y },
    };
  }

  function turnTowards(porter, angle, dt) {
    const difference = NM.sight.angleDifference(porter.facing, angle);
    const step = TURN_SPEED * (porter.state === STATE.ALARM ? 2.5 : 1) * dt;
    porter.facing += Math.max(-step, Math.min(step, difference));
    return Math.abs(difference) <= step;
  }

  // Walks one step along the path. Returns true when the porter has arrived.
  function followPath(porter, dt) {
    const next = porter.path[0];
    if (!next) return true;
    const distance = Math.hypot(next.x - porter.x, next.y - porter.y);
    const step = SPEED[porter.state] * dt;
    if (distance <= step) {
      porter.x = next.x;
      porter.y = next.y;
      porter.path.shift();
      return porter.path.length === 0;
    }
    const angle = NM.sight.angleBetween(porter, next);
    turnTowards(porter, angle, dt);
    if (Math.abs(NM.sight.angleDifference(porter.facing, angle)) < 0.9) {
      porter.x += Math.cos(angle) * step;
      porter.y += Math.sin(angle) * step;
    }
    return false;
  }

  function walkRound(porter, game, dt) {
    const stop = porter.stops[porter.stopIndex];
    if (!porter.path.length && Math.hypot(stop.x - porter.x, stop.y - porter.y) > 2) {
      porter.path = NM.paths.findPath(game, porter, stop);
    }
    if (!followPath(porter, dt)) return;
    if (stop.look !== undefined) turnTowards(porter, stop.look, dt);
    porter.wait += dt;
    if (porter.wait >= (stop.wait || 0)) {
      porter.wait = 0;
      porter.stopIndex = (porter.stopIndex + 1) % porter.stops.length;
    }
  }

  function goAndLook(porter, spot, noticed) {
    porter.state = STATE.CURIOUS;
    porter.noticed = noticed || null;
    porter.target = { x: spot.x, y: spot.y };
    porter.path = [];
    porter.wait = 0;
    porter.react = REACT_SECONDS;
  }

  // Searchers check the cover nearest to the trouble, one piece after another.
  function startSearch(porter, game) {
    porter.state = STATE.SEARCHING;
    porter.wait = 0;
    porter.searchSpots = game.covers
      .map((c) => ({ x: c.x, y: c.y + c.h / 2 + 44, away: Math.hypot(c.x - porter.target.x, c.y - porter.target.y) }))
      .filter((spot) => spot.away < SEARCH_REACH)
      .sort((a, b) => a.away - b.away)
      .slice(0, SEARCH_SPOTS);
    porter.path = NM.paths.findPath(game, porter, porter.searchSpots[0] || porter);
  }

  function giveUp(porter, game) {
    porter.state = STATE.CALM;
    porter.noticed = null;
    porter.target = null;
    porter.path = [];
    porter.suspicion = 0;
    porter.peak = 0;
    NM.memory.acceptNewLayout(porter, game);
  }

  function investigate(porter, game, dt) {
    if (porter.noticed && NM.memory.howWrongIsIt(porter.noticed, game) === 'right') return giveUp(porter, game);
    if (porter.react > 0) {
      porter.react -= dt;
      turnTowards(porter, NM.sight.angleBetween(porter, porter.target), dt);
      if (porter.react <= 0) porter.path = NM.paths.findPath(game, porter, porter.target);
      return;
    }
    if (!followPath(porter, dt)) return;
    porter.wait += dt;
    if (porter.wait > SPOT_SECONDS) startSearch(porter, game);
  }

  function search(porter, game, dt) {
    if (!followPath(porter, dt)) return;
    porter.wait += dt;
    porter.facing += Math.sin(porter.wait * 5) * dt * 2.4;
    if (porter.wait < SPOT_SECONDS) return;
    porter.wait = 0;
    porter.searchSpots.shift();
    if (!porter.searchSpots.length) return giveUp(porter, game);
    porter.path = NM.paths.findPath(game, porter, porter.searchSpots[0]);
  }

  function chase(porter, game, dt) {
    porter.react -= dt;
    if (porter.react <= 0) {
      porter.react = 0.25;
      porter.path = NM.paths.findPath(game, porter, porter.target);
    }
    if (followPath(porter, dt) && !porter.seesPlayer) startSearch(porter, game);
  }

  function updatePorter(porter, game, dt) {
    const noticed = NM.memory.noticeChanges(porter, game, dt);
    if (noticed && porter.state === STATE.CALM) goAndLook(porter, noticed, noticed);
    if (porter.state === STATE.CALM) walkRound(porter, game, dt);
    else if (porter.state === STATE.CURIOUS) investigate(porter, game, dt);
    else if (porter.state === STATE.SEARCHING) search(porter, game, dt);
    else chase(porter, game, dt);
  }

  NM.porters = { STATE, createPorter, updatePorter, goAndLook };
})(globalThis.NM);
