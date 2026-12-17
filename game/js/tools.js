// Tools: the dust sheet (become the missing object) and the forgery (a paper copy for a gap).
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const KINDS = {
    sheet: { name: 'Dust sheet', about: 'Stand in a gap' },
    forgery: { name: 'Forgery', about: 'Paper copy, fools from afar' },
  };
  const FORGERY_REACH = 240;
  const AIM_REACH = 70;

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
    if (tool.left === 0) return 'No forgeries left';
    const inReach = NM.player.emptySpots(game)
      .filter((s) => Math.hypot(s.x - game.player.x, s.y - game.player.y) < FORGERY_REACH);
    const spot = aim ? NM.player.nearest(aim, inReach, AIM_REACH) : NM.player.nearest(game.player, inReach, FORGERY_REACH);
    if (!spot) return 'Aim at a gap';
    tool.left -= 1;
    game.objects.push({ id: `forgery-${game.objects.length}`, kind: spot.kind, x: spot.x, y: spot.y, carried: false, forged: true });
    game.sounds.push({ name: 'place' });
    return null;
  }

  function useTool(game, aim) {
    const tool = game.tools[game.toolIndex];
    if (!tool || game.player.hiddenIn || game.player.sheetedAt) return;
    const problem = tool.kind === 'sheet' ? standUnderSheet(game) : placeForgery(game, tool, aim);
    game.message = problem ? { words: problem, time: 2 } : null;
  }

  NM.tools = { KINDS, useTool };
})(globalThis.NM);
