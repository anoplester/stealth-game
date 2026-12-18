// Pair: two porters who walk together. They share one memory, and what alarms one alarms both.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const TRAIL_STEP = 9; // pixels between two points of the leader's trail
  const TRAIL_LENGTH = 8; // so the partner walks about 70 pixels behind
  const LOOK_BACK = 2.5; // radians: the partner watches the other way
  const CATCH_UP = 92; // pixels a second

  function leaderOf(porter, game) {
    return game.porters.find((p) => p.id === porter.follows);
  }

  function leaveTrail(leader) {
    const last = leader.trail[leader.trail.length - 1];
    if (last && Math.hypot(last.x - leader.x, last.y - leader.y) < TRAIL_STEP) return;
    leader.trail.push({ x: leader.x, y: leader.y });
    if (leader.trail.length > TRAIL_LENGTH) leader.trail.shift();
  }

  // The partner walks where the leader walked; at a stop they turn and look behind.
  function followLeader(porter, game, dt) {
    const leader = leaderOf(porter, game);
    const goal = leader.trail[0] || leader;
    const away = Math.hypot(goal.x - porter.x, goal.y - porter.y);
    const leaderStands = leader.path.length === 0;
    if (away > 90) {
      if (!porter.path.length) porter.path = NM.paths.findPath(game, porter, goal);
      NM.porters.followPath(porter, game, dt);
      return;
    }
    porter.path = [];
    if (away > 3) {
      const angle = NM.sight.angleBetween(porter, goal);
      const step = Math.min(away, CATCH_UP * dt);
      porter.x += Math.cos(angle) * step;
      porter.y += Math.sin(angle) * step;
      if (!leaderStands) NM.porters.turnTowards(porter, angle, dt);
      NM.porters.takeStep(porter, game, step);
    }
    if (leaderStands) NM.porters.turnTowards(porter, leader.stops[leader.stopIndex].look + LOOK_BACK, dt);
  }

  function updatePairs(game) {
    const { CALM } = NM.porters.STATE;
    for (const porter of game.porters.filter((p) => p.follows)) {
      const leader = leaderOf(porter, game);
      if (leader.state === CALM) leaveTrail(leader);
      for (const [one, other] of [[leader, porter], [porter, leader]]) {
        if (one.wasCalm && one.state !== CALM && other.state === CALM) {
          NM.searching.goAndLook(other, one.target || one);
          other.onlyAToy = one.onlyAToy;
        }
      }
      leader.wasCalm = leader.state === CALM;
      porter.wasCalm = porter.state === CALM;
    }
  }

  // Whatever one of them has just learnt, the other knows too.
  function shareMemory(porter, game) {
    for (const other of game.porters) {
      if (other.follows === porter.id || porter.follows === other.id) other.memory = porter.memory;
    }
  }

  NM.pair = { followLeader, updatePairs, shareMemory };
})(globalThis.NM);
