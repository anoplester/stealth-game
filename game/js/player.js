// Player: Odd Wren walks, creeps, pushes crates, takes things, puts things down and hides.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const WALK = 165;
  const CREEP = 82;
  const RADIUS = 20;
  const REACH = 62;

  function createPlayer(start) {
    return { x: start.x, y: start.y, facing: 0, creeping: false, moving: false, carrying: [], hiddenIn: null };
  }

  function movePlayer(game, input, dt) {
    const player = game.player;
    const length = Math.hypot(input.x, input.y);
    player.creeping = input.creep;
    player.moving = length > 0 && !player.hiddenIn;
    if (!player.moving) return;
    const dx = input.x / length;
    const dy = input.y / length;
    const speed = input.creep ? CREEP : WALK;
    player.facing = Math.atan2(dy, dx);
    player.x += dx * speed * dt;
    player.y += dy * speed * dt;
    for (const cover of game.covers) {
      if (NM.cover.pushOut(player, RADIUS, NM.cover.coverRect(cover)) && cover.pushable) {
        NM.cover.pushCover(cover, game, dx, dy, dt);
      }
    }
    for (const object of game.objects) {
      if (!object.carried) NM.cover.pushOut(player, RADIUS, NM.cover.objectRect(object));
    }
    for (const wall of game.walls) NM.cover.pushOut(player, RADIUS, wall);
  }

  function nearest(player, things, reach) {
    return things
      .map((thing) => ({ thing, away: Math.hypot(thing.x - player.x, thing.y - player.y) }))
      .filter((t) => t.away < reach)
      .sort((a, b) => a.away - b.away)
      .map((t) => t.thing)[0] || null;
  }

  function emptySpots(game) {
    return game.spots.filter((spot) => !game.objects.some((o) => !o.carried && NM.memory.isAt(o, spot)));
  }

  // What pressing E would do here: {verb, thing} or null.
  function actionHere(game) {
    const player = game.player;
    if (player.hiddenIn) return { verb: 'Step out', thing: player.hiddenIn };
    const object = nearest(player, game.objects.filter((o) => !o.carried), REACH);
    if (object) return { verb: 'Take', thing: object };
    const spot = player.carrying.length ? nearest(player, emptySpots(game), REACH) : null;
    if (spot) return { verb: 'Place', thing: spot };
    const inside = nearest(player, game.covers.filter((c) => c.hideInside), 90);
    return inside ? { verb: 'Hide', thing: inside } : null;
  }

  function useHands(game) {
    const player = game.player;
    const action = actionHere(game);
    if (!action) return null;
    if (action.verb === 'Take') {
      action.thing.carried = true;
      player.carrying.push(action.thing);
    } else if (action.verb === 'Place') {
      const object = player.carrying.pop();
      Object.assign(object, { carried: false, x: action.thing.x, y: action.thing.y });
    } else {
      player.hiddenIn = action.verb === 'Hide' ? action.thing : null;
    }
    return action;
  }

  NM.player = { RADIUS, createPlayer, movePlayer, actionHere, useHands };
})(globalThis.NM);
