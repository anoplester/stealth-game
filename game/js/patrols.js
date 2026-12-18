// Porters: who they are, how they turn and walk, and the calm round they repeat.
(function (NM) {
  const STATE = { CALM: 'Calm', CURIOUS: 'Curious', SEARCHING: 'Searching', ALARM: 'Alarm' };
  const SPEED = { Calm: 76, Curious: 92, Searching: 98, Alarm: 146 };
  const TURN_SPEED = 2.6; // radians a second
  const STEP_LENGTH = 42; // pixels between two footsteps

  const KINDS = {
    walker: { name: 'Walker', about: 'fixed round', fov: 1.25, range: 440 },
    sitter: { name: 'Sitter', about: 'calls others', fov: 0.84, range: 460 },
    counter: { name: 'Counter', about: 'forgets nothing', fov: 1.35, range: 440 },
    dozer: { name: 'Dozer', about: 'wakes at noise', fov: 1.25, range: 380 },
    pair: { name: 'Pair', about: 'share a memory', fov: 1.1, range: 400 },
    polisher: { name: 'Polisher', about: 'moves things', fov: 1.1, range: 380 },
  };

  // Everyone in a job. The second of a pair has no round of their own: they take the leader's.
  function createPorters(job) {
    return job.porters.map((data) => createPorter({
      ...data, lantern: job.night, stops: data.stops || job.porters.find((p) => p.id === data.follows).stops,
    }));
  }

  function createPorter(data) {
    const kind = KINDS[data.kind];
    const start = data.stops[0];
    const behind = data.follows ? 60 : 0;
    return {
      fov: kind.fov, range: kind.range, ...data, lantern: Boolean(data.lantern),
      x: start.x - Math.cos(start.look) * behind, y: start.y - Math.sin(start.look) * behind, facing: start.look, state: STATE.CALM, stopIndex: 0, wait: 0, path: [],
      memory: [], noticed: null, suspicion: 0, peak: 0, react: 0, target: null, searchSpots: [],
      seesPlayer: false, lastSeen: null, walked: 0, onlyAToy: false, waryFor: 0, holding: null, trail: [], wasCalm: true, blockedFor: 0,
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
      // A wedged door may be in the way: then they stand there and try again now and then.
      porter.blockedFor -= dt;
      if (porter.blockedFor > 0) return;
      porter.path = NM.paths.findPath(game, porter, stop);
      const end = porter.path[porter.path.length - 1] || porter;
      if (Math.hypot(end.x - stop.x, end.y - stop.y) > 2 && game.wedged.length) porter.blockedFor = 0.5;
    }
    if (!followPath(porter, game, dt)) return;
    if (!turnTowards(porter, stop.look, dt)) return;
    if (porter.wait === 0) NM.polisher.doChore(porter, stop, game);
    porter.wait += dt;
    if (porter.wait >= stop.wait) {
      porter.wait = 0;
      porter.stopIndex = (porter.stopIndex + 1) % porter.stops.length;
    }
  }

  function updatePorter(porter, game, dt) {
    if (NM.noise.isAsleep(porter)) {
      turnTowards(porter, porter.stops[0].look, dt);
      return;
    }
    NM.nightMemory.rememberWhatIsLit(porter, game);
    const noticed = NM.memory.noticeChanges(porter, game, dt);
    if (noticed) NM.searching.reactToGap(porter, game, noticed);
    if (porter.kind === 'sitter') NM.searching.mindFromChair(porter, game, dt);
    else if (porter.state !== STATE.CALM) NM.searching.leaveRound(porter, game, dt);
    else if (porter.follows) NM.pair.followLeader(porter, game, dt);
    else walkRound(porter, game, dt);
    NM.pair.shareMemory(porter, game);
  }

  NM.porters = { STATE, KINDS, createPorters, turnTowards, takeStep, followPath, walkRound, updatePorter };
})(globalThis.NM ??= {});
