// Porters: who they are, how they turn and walk, and the calm round they repeat.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const STATE = { CALM: 'Calm', CURIOUS: 'Curious', SEARCHING: 'Searching', ALARM: 'Alarm' };
  const SPEED = { Calm: 76, Curious: 92, Searching: 98, Alarm: 146 };
  const TURN_SPEED = 2.6; // radians a second
  const STEP_LENGTH = 42; // pixels between two footsteps

  const KINDS = {
    walker: { name: 'Walker', about: 'Walks a fixed round', fov: 1.25, range: 440 },
    sitter: { name: 'Sitter', about: 'Stays put, calls others', fov: 0.84, range: 460 },
    counter: { name: 'Counter', about: 'Remembers everything', fov: 1.35, range: 440 },
  };

  function createPorter(data) {
    const kind = KINDS[data.kind];
    const start = data.stops[0];
    return {
      fov: kind.fov, range: kind.range, ...data,
      x: start.x, y: start.y, facing: start.look, state: STATE.CALM, stopIndex: 0, wait: 0, path: [],
      memory: [], noticed: null, suspicion: 0, peak: 0, react: 0, target: null, searchSpots: [],
      seesPlayer: false, lastSeen: null, walked: 0,
    };
  }

  function turnTowards(porter, angle, dt) {
    const difference = NM.sight.angleDifference(porter.facing, angle);
    const step = TURN_SPEED * (porter.state === STATE.ALARM ? 2.5 : 1) * dt;
    porter.facing += Math.max(-step, Math.min(step, difference));
    return Math.abs(difference) <= step;
  }

  function takeStep(porter, game, distance) {
    porter.walked += distance;
    if (porter.walked < STEP_LENGTH) return;
    porter.walked = 0;
    game.footsteps.push({ x: porter.x, y: porter.y, age: 0, by: porter.id });
    game.sounds.push({ name: 'footstep', x: porter.x, y: porter.y });
  }

  // Walks one step along the path. Returns true when the porter has arrived.
  function followPath(porter, game, dt) {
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
      takeStep(porter, game, step);
    }
    return false;
  }

  // A stop is a place, a direction to look in and how long to stand there.
  function walkRound(porter, game, dt) {
    const stop = porter.stops[porter.stopIndex];
    if (!porter.path.length && Math.hypot(stop.x - porter.x, stop.y - porter.y) > 2) {
      porter.path = NM.paths.findPath(game, porter, stop);
    }
    if (!followPath(porter, game, dt)) return;
    if (!turnTowards(porter, stop.look, dt)) return;
    porter.wait += dt;
    if (porter.wait >= stop.wait) {
      porter.wait = 0;
      porter.stopIndex = (porter.stopIndex + 1) % porter.stops.length;
    }
  }

  function updatePorter(porter, game, dt) {
    const noticed = NM.memory.noticeChanges(porter, game, dt);
    if (noticed) NM.searching.reactToGap(porter, game, noticed);
    if (porter.kind === 'sitter') NM.searching.mindFromChair(porter, game, dt);
    else if (porter.state === STATE.CALM) walkRound(porter, game, dt);
    else NM.searching.leaveRound(porter, game, dt);
  }

  NM.porters = { STATE, KINDS, createPorter, turnTowards, followPath, walkRound, updatePorter };
})(globalThis.NM);
