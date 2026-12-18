// Tools: dust sheet, forgery, wind-up bird, felt shoes and door wedge. Each tool is one small function.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const KINDS = {
    sheet: { name: 'Dust sheet', about: 'be the object' },
    forgery: { name: 'Forgery', about: 'fools from afar' },
    bird: { name: 'Bird', about: 'draws porters' },
    shoes: { name: 'Felt shoes', about: 'silent steps' },
    wedge: { name: 'Wedge', about: 'shuts a door' },
  };
  const FORGERY_REACH = 240;
  const AIM_REACH = 70;
  const THROW_REACH = 300;
  const SILENT_SECONDS = 10;
  const WEDGE_REACH = 120;
  const WEDGE_SECONDS = 12;

  function standUnderSheet(game) {
    const player = game.player;
    const spot = NM.player.nearest(player, NM.player.emptySpots(game), NM.player.REACH);
    if (!spot) return 'Stand in a gap';
    player.sheetSpotted = game.porters.some((p) => p.seesPlayer);
    Object.assign(player, { x: spot.x, y: spot.y, sheetedAt: spot, moving: false });
    game.sounds.push({ name: 'cloth' });
    return null;
  }

  // Aimed with the mouse; without a mouse it goes to the gap nearest the player.
  function placeForgery(game, tool, aim) {
    const inReach = NM.player.emptySpots(game)
      .filter((s) => Math.hypot(s.x - game.player.x, s.y - game.player.y) < FORGERY_REACH);
    const spot = aim ? NM.player.nearest(aim, inReach, AIM_REACH) : NM.player.nearest(game.player, inReach, FORGERY_REACH);
    if (!spot) return 'Aim at a gap';
    game.objects.push({ id: `forgery-${game.objects.length}`, kind: spot.kind, x: spot.x, y: spot.y, carried: false, forged: true });
    game.sounds.push({ name: 'place' });
    return null;
  }

  // Slides across the floor to where the mouse points; without a mouse it is set down here.
  function sendBird(game, tool, aim) {
    const { player } = game;
    const to = aim || player;
    const blockers = game.walls.concat(NM.building.shutDoors(game));
    if (Math.hypot(to.x - player.x, to.y - player.y) > THROW_REACH || !NM.sight.hasClearLine(player, to, blockers)) return 'Too far';
    NM.noise.windUpBird(game, to.x, to.y);
    game.sounds.push({ name: 'windUp' });
    return null;
  }

  function putOnShoes(game) {
    game.player.silentFor = SILENT_SECONDS;
    game.sounds.push({ name: 'cloth' });
    return null;
  }

  function wedgeNearestDoor(game, tool, aim) {
    const doors = game.doorways
      .filter((d) => !game.vaultDoors.some((v) => v.x === d.x && v.y === d.y))
      .map((d) => ({ ...d, ...NM.building.centreOf(d), rect: d }))
      .filter((d) => Math.hypot(d.x - game.player.x, d.y - game.player.y) < WEDGE_REACH);
    const door = NM.player.nearest(aim || game.player, doors, WEDGE_REACH);
    if (!door) return 'Stand by a door';
    const inTheWay = game.porters.concat(game.player).some((p) => NM.building.contains(door.rect, p, 24));
    if (inTheWay) return 'Door is blocked';
    NM.building.wedgeDoor(game, door.rect, WEDGE_SECONDS);
    game.sounds.push({ name: 'door', ...NM.building.centreOf(door.rect) });
    return null;
  }

  const USE = {
    sheet: standUnderSheet, forgery: placeForgery, bird: sendBird, shoes: putOnShoes, wedge: wedgeNearestDoor,
  };

  // Every use returns null, or a few words that say why it did not work.
  function useTool(game, aim) {
    const tool = game.tools[game.toolIndex];
    if (!tool || game.player.hiddenIn || game.player.sheetedAt) return;
    const problem = tool.left === 0 ? 'None left' : USE[tool.kind](game, tool, aim);
    if (!problem && tool.left) tool.left -= 1;
    game.message = problem ? { words: problem, time: 2 } : null;
  }

  NM.tools = { KINDS, useTool };
})(globalThis.NM);
