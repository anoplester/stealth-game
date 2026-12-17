// Detection: how quickly porters spot the player, near misses, the house alarm and being caught.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const CURIOUS_AT = 0.4;
  const CATCH_DISTANCE = 44;
  const HOUSE_STEPS = 4; // this many steps shut the exit
  const SHUT_SECONDS = 12;

  function canSeePlayer(porter, game) {
    const player = game.player;
    if (player.hiddenIn) return false;
    const blockers = NM.cover.sightBlockers(game);
    const edges = [[0, 0], [-14, 0], [14, 0], [0, -14], [0, 14]];
    return edges.filter(([x, y]) =>
      NM.sight.canSeePoint(porter, { x: player.x + x, y: player.y + y }, blockers)).length >= 2;
  }

  function spottingSpeed(porter, player) {
    const distance = Math.hypot(porter.x - player.x, porter.y - player.y);
    const closeness = 1 - Math.min(1, distance / porter.range);
    return (0.45 + closeness * 2.2) * (player.creeping ? 0.6 : 1);
  }

  function raiseHouseAlarm(game, steps) {
    if (game.shutFor > 0) return;
    game.houseAlarm = Math.min(HOUSE_STEPS, game.houseAlarm + steps);
    if (game.houseAlarm === HOUSE_STEPS) game.shutFor = SHUT_SECONDS;
  }

  function watchForPlayer(porter, game, dt) {
    const STATE = NM.porters.STATE;
    porter.seesPlayer = canSeePlayer(porter, game);
    if (porter.seesPlayer) {
      porter.suspicion = Math.min(1, porter.suspicion + spottingSpeed(porter, game.player) * dt);
      porter.peak = Math.max(porter.peak, porter.suspicion);
      porter.lastSeen = { x: game.player.x, y: game.player.y };
      if (porter.state === STATE.ALARM) porter.target = porter.lastSeen;
    } else {
      porter.suspicion = Math.max(0, porter.suspicion - dt * 0.35);
    }
    if (porter.suspicion >= 1 && porter.state !== STATE.ALARM) {
      porter.state = STATE.ALARM;
      porter.noticed = null;
      porter.target = porter.lastSeen;
      porter.react = 0;
      porter.peak = 0;
      raiseHouseAlarm(game, HOUSE_STEPS);
    } else if (porter.suspicion >= CURIOUS_AT && porter.state === STATE.CALM) {
      NM.porters.goAndLook(porter, porter.lastSeen);
    }
    // Nearly caught, then out of sight again: the house grows one step more nervous.
    if (porter.suspicion === 0 && porter.peak >= CURIOUS_AT) {
      porter.peak = 0;
      game.nearMisses += 1;
      game.nearMissShownFor = 2;
      raiseHouseAlarm(game, 1);
    }
  }

  function updateDetection(game, dt) {
    for (const porter of game.porters) {
      watchForPlayer(porter, game, dt);
      const reach = Math.hypot(porter.x - game.player.x, porter.y - game.player.y);
      if (porter.state === NM.porters.STATE.ALARM && porter.seesPlayer && reach < CATCH_DISTANCE) game.caught = true;
    }
    game.nearMissShownFor = Math.max(0, game.nearMissShownFor - dt);
    if (game.shutFor > 0) {
      game.shutFor = Math.max(0, game.shutFor - dt);
      if (game.shutFor === 0) game.houseAlarm = 1;
    }
  }

  NM.detection = { HOUSE_STEPS, canSeePlayer, raiseHouseAlarm, updateDetection };
})(globalThis.NM);
