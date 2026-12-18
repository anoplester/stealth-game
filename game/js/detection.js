// Detection: how quickly porters spot the player, near misses, the house alarm and the shut exit.
(function (NM) {
  const WARY_SECONDS = 4;
  const CURIOUS_AT = 0.4;
  const CATCH_DISTANCE = 46;
  const HOUSE_STEPS = 4; // this many steps shut the exit
  const SHUT_SECONDS = 14;
  const COOL_PER_SECOND = 0.35;

  function isDisguised(player, game) {
    return Boolean(player.hiddenIn || (player.sheetedAt && !player.sheetSpotted) || NM.cover.curtainOver(game, player));
  }

  function canSeePlayer(porter, game) {
    const player = game.player;
    if (NM.noise.isAsleep(porter) || isDisguised(player, game) || player.unseenFor > 0) return false;
    const blockers = NM.cover.sightBlockers(game);
    const edges = [[0, 0], [-14, 0], [14, 0], [0, -14], [0, 14]];
    return edges.filter(([x, y]) =>
      NM.sight.canSeePoint(porter, { x: player.x + x, y: player.y + y }, blockers)).length >= 2;
  }

  function spottingSpeed(porter, game) {
    const { player } = game;
    const distance = Math.hypot(porter.x - player.x, porter.y - player.y);
    const closeness = 1 - Math.min(1, distance / porter.range);
    const light = NM.light.SPOTTING[NM.light.lightAt(game, player)];
    return (0.45 + closeness * 2.2) * light * (player.creeping ? 0.6 : 1);
  }

  function raiseHouseAlarm(game, steps) {
    if (game.shutFor > 0) return;
    game.houseAlarm = Math.min(HOUSE_STEPS, game.houseAlarm + steps);
    if (game.houseAlarm < HOUSE_STEPS) return;
    game.shutFor = SHUT_SECONDS;
    game.alarms += 1;
    game.sounds.push({ name: 'alarm' });
  }

  function keeperWithGap(game) {
    return game.porters.find((p) => p.keepsExit && p.memory.some((m) => m.missing)) || null;
  }

  // A keeper who suspected something keeps the exit shut until they have had time to look round.
  const waryKeeper = (game) => game.porters.find((p) => p.keepsExit && p.waryFor > 0);

  function isExitShut(game) {
    return game.shutFor > 0 || Boolean(keeperWithGap(game) || waryKeeper(game));
  }

  function soundTheAlarm(porter, game) {
    porter.state = NM.porters.STATE.ALARM;
    porter.target = porter.lastSeen;
    porter.react = 0;
    porter.peak = 0;
    porter.wait = 0;
    game.seenBy = porter.name;
    if (!porter.keepsExit) porter.noticed = null;
    if (porter.kind === 'sitter') NM.searching.callForHelp(porter, game, porter.lastSeen);
    raiseHouseAlarm(game, HOUSE_STEPS);
  }

  function watchForPlayer(porter, game, dt) {
    const { STATE } = NM.porters;
    porter.seesPlayer = canSeePlayer(porter, game);
    porter.waryFor = porter.state === STATE.CALM ? porter.waryFor - dt : WARY_SECONDS;
    if (porter.seesPlayer) {
      porter.suspicion = Math.min(1, porter.suspicion + spottingSpeed(porter, game) * dt);
      if (porter.state !== STATE.ALARM) porter.peak = Math.max(porter.peak, porter.suspicion);
      porter.lastSeen = { x: game.player.x, y: game.player.y };
      if (porter.state === STATE.ALARM) porter.target = porter.lastSeen;
    } else {
      porter.suspicion = Math.max(0, porter.suspicion - dt * COOL_PER_SECOND);
    }
    if (porter.suspicion >= 1 && porter.state !== STATE.ALARM) {
      soundTheAlarm(porter, game);
    } else if (porter.suspicion >= CURIOUS_AT && porter.state === STATE.CALM) {
      NM.searching.goAndLook(porter, porter.lastSeen);
      game.sounds.push({ name: 'curious', x: porter.x, y: porter.y });
    }
    // Nearly caught, then out of sight again: the house grows one step more nervous.
    if (porter.suspicion === 0 && porter.peak >= CURIOUS_AT) {
      porter.peak = 0;
      game.nearMisses += 1;
      game.nearMissShownFor = 2.5;
      game.sounds.push({ name: 'nearMiss' });
      raiseHouseAlarm(game, 1);
    }
  }

  function updateDetection(game, dt) {
    for (const porter of game.porters) {
      watchForPlayer(porter, game, dt);
      const reach = Math.hypot(porter.x - game.player.x, porter.y - game.player.y);
      const canCatch = porter.state === NM.porters.STATE.ALARM && porter.kind !== 'sitter' && porter.seesPlayer;
      if (canCatch && reach < CATCH_DISTANCE) game.caughtBy = porter.name;
    }
    game.player.unseenFor = Math.max(0, game.player.unseenFor - dt);
    game.nearMissShownFor = Math.max(0, game.nearMissShownFor - dt);
    if (game.shutFor > 0) {
      game.shutFor = Math.max(0, game.shutFor - dt);
      if (game.shutFor === 0) Object.assign(game, { houseAlarm: 1, seenBy: null });
    }
  }

  NM.detection = { HOUSE_STEPS, canSeePlayer, raiseHouseAlarm, keeperWithGap, waryKeeper, isExitShut, updateDetection };
})(globalThis.NM ??= {});
