// Player: Odd Wren walks, creeps, pushes crates, takes things, puts things down and hides.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const WALK = 165;
  const CREEP = 82;
  const RADIUS = 20;
  const REACH = 66;
  const STEP_LENGTH = 46; // pixels between two steps that can be heard

  function createPlayer(start) {
    return {
      x: start.x, y: start.y, facing: start.facing || 0, creeping: false, moving: false, carrying: [],
      hiddenIn: null, sheetedAt: null, sheetSpotted: false, unseenFor: 0, stillFor: 0, silentFor: 0, walked: 0,
    };
  }

  function movePlayer(game, input, dt) {
    const player = game.player;
    const length = Math.hypot(input.x, input.y);
    player.creeping = input.creep;
    player.moving = length > 0 && !player.hiddenIn;
    player.silentFor = Math.max(0, player.silentFor - dt);
    player.stillFor = player.moving ? 0 : player.stillFor + dt;
    if (!player.moving) return;
    player.sheetedAt = null;
    const dx = input.x / length;
    const dy = input.y / length;
    const speed = input.creep ? CREEP : WALK;
    player.facing = Math.atan2(dy, dx);
    player.x += dx * speed * dt;
    player.y += dy * speed * dt;
    hearSteps(game, speed * dt);
    for (const cover of NM.cover.solidCovers(game)) {
      if (!NM.cover.pushOut(player, RADIUS, NM.cover.coverRect(cover))) continue;
      if (cover.pushable && NM.cover.pushCover(cover, game, dx, dy, dt)) game.pushedAt = game.time;
      if (cover.kind === 'piano') NM.cover.bumpPiano(cover, game);
    }
    for (const object of game.objects) {
      if (!object.carried) NM.cover.pushOut(player, RADIUS, NM.cover.objectRect(object));
    }
    const solid = game.walls.concat(NM.building.shutDoors(game), NM.building.decorRects(game));
    for (const rect of solid) NM.cover.pushOut(player, RADIUS, rect);
  }

  // Creeping and felt shoes make no sound.
  function hearSteps(game, distance) {
    const player = game.player;
    if (player.creeping || player.silentFor > 0) return;
    player.walked += distance;
    if (player.walked < STEP_LENGTH) return;
    player.walked = 0;
    NM.noise.makeNoise(game, 'step', player.x, player.y);
  }

  function nearest(point, things, reach) {
    return things
      .map((thing) => ({ thing, away: Math.hypot(thing.x - point.x, thing.y - point.y) }))
      .filter((t) => t.away < reach)
      .sort((a, b) => a.away - b.away)
      .map((t) => t.thing)[0] || null;
  }

  // Places where something stood at the start of the job and nothing stands now.
  function emptySpots(game) {
    return game.spots.filter((spot) => !game.objects.some((o) => !o.carried && NM.memory.isAt(o, spot)));
  }

  // The best stand-in the player carries for a gap. Village belongings are never put back by mistake.
  function bestStandIn(player, spot) {
    return player.carrying
      .filter((o) => !o.wanted)
      .sort((a, b) => NM.memory.matchQuality(spot.kind, b.kind) - NM.memory.matchQuality(spot.kind, a.kind))[0] || null;
  }

  // What pressing E would do here: {verb, thing} or null.
  function actionHere(game) {
    const player = game.player;
    if (player.hiddenIn) return { verb: 'Step out', thing: player.hiddenIn };
    if (player.sheetedAt) return null;
    const spot = nearest(player, emptySpots(game), REACH);
    const standIn = spot && bestStandIn(player, spot);
    if (standIn) return { verb: `Place ${standIn.kind}`, thing: spot, standIn };
    const object = nearest(player, game.objects.filter((o) => !o.carried), REACH);
    if (object) return { verb: `Take ${object.kind}`, thing: object };
    const inside = nearest(player, game.covers.filter((c) => c.hideInside), 92);
    return inside ? { verb: 'Hide', thing: inside } : null;
  }

  function useHands(game) {
    const player = game.player;
    const action = actionHere(game);
    if (!action) return null;
    if (action.standIn) {
      player.carrying = player.carrying.filter((o) => o !== action.standIn);
      Object.assign(action.standIn, { carried: false, x: action.thing.x, y: action.thing.y });
      game.sounds.push({ name: 'place' });
    } else if (action.verb.startsWith('Take')) {
      action.thing.carried = true;
      player.carrying.push(action.thing);
      game.sounds.push({ name: 'take' });
    } else {
      player.hiddenIn = player.hiddenIn ? null : action.thing;
      game.sounds.push({ name: 'cloth' });
    }
    return action;
  }

  NM.player = { RADIUS, REACH, createPlayer, movePlayer, nearest, emptySpots, actionHere, useHands };
})(globalThis.NM);
