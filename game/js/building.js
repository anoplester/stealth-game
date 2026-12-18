// Building: turns the wall list of a job into solid walls, doorways and self-closing vault doors.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const WIDTH = 1120;
  const HEIGHT = 820;
  const WALL = 28;
  const INNER = 20;
  const DOOR_REACH = 92; // a porter this close holds a vault door open
  const DOOR_SECONDS = 3.4;

  // along 'y' is a wall running up and down at x = at; along 'x' runs left to right at y = at.
  function wallPiece(wall, from, to) {
    return wall.along === 'y'
      ? { x: wall.at - INNER / 2, y: from, w: INNER, h: to - from }
      : { x: from, y: wall.at - INNER / 2, w: to - from, h: INNER };
  }

  function buildWalls(job) {
    const { from, to } = job.exit;
    const walls = [
      { x: 0, y: 0, w: WIDTH, h: WALL },
      { x: 0, y: HEIGHT - WALL, w: WIDTH, h: WALL },
      { x: 0, y: 0, w: WALL, h: HEIGHT },
      { x: WIDTH - WALL, y: 0, w: WALL, h: from },
      { x: WIDTH - WALL, y: to, w: WALL, h: HEIGHT - to },
      { x: WIDTH - 6, y: from, w: 6, h: to - from, door: true },
    ];
    const doorways = [];
    const vaultDoors = [];
    for (const wall of job.walls) {
      let start = wall.from;
      for (const door of wall.doors) {
        walls.push(wallPiece(wall, start, door.from));
        const gap = wallPiece(wall, door.from, door.to);
        doorways.push(gap);
        if (door.vault) vaultDoors.push({ ...gap, openFor: 0 });
        start = door.to;
      }
      walls.push(wallPiece(wall, start, wall.to));
    }
    return { walls, doorways, vaultDoors };
  }

  function centreOf(rect) {
    return { x: rect.x + rect.w / 2, y: rect.y + rect.h / 2 };
  }

  function contains(rect, point, margin = 0) {
    return point.x > rect.x - margin && point.x < rect.x + rect.w + margin &&
      point.y > rect.y - margin && point.y < rect.y + rect.h + margin;
  }

  function shutDoors(game) {
    return game.vaultDoors.filter((d) => d.openFor <= 0).concat(game.wedged);
  }

  // Holds an ordinary door shut for a while. Porters and the player have to go round.
  function wedgeDoor(game, door, seconds) {
    game.wedged.push({ ...door, shutFor: seconds });
    for (const porter of game.porters) porter.path = [];
  }

  function updateDoors(game, dt) {
    updateVaultDoors(game, dt);
    for (const door of game.wedged) door.shutFor -= dt;
    game.wedged = game.wedged.filter((d) => d.shutFor > 0);
  }

  // Vault doors open for porters only, and swing shut a few seconds after they have gone.
  function updateVaultDoors(game, dt) {
    for (const door of game.vaultDoors) {
      const centre = centreOf(door);
      const held = game.porters.some((p) => Math.hypot(p.x - centre.x, p.y - centre.y) < DOOR_REACH);
      const wasOpen = door.openFor > 0;
      if (held) door.openFor = DOOR_SECONDS;
      else door.openFor = Math.max(0, door.openFor - dt);
      if (door.openFor === 0 && contains(door, game.player, 22)) door.openFor = 0.1;
      if (wasOpen !== door.openFor > 0) game.sounds.push({ name: 'door', x: centre.x, y: centre.y });
    }
  }

  function decorRects(game) {
    return game.job.decor.filter((d) => d.kind !== 'rug').map((d) => ({ x: d.x - d.w / 2, y: d.y - d.h / 2, w: d.w, h: d.h }));
  }

  function roomAt(game, point) {
    return game.job.rooms.find((room) => contains(room, point)) || null;
  }

  NM.building = {
    WIDTH, HEIGHT, WALL, buildWalls, centreOf, contains, shutDoors, wedgeDoor, updateDoors, decorRects, roomAt,
  };
})(globalThis.NM);
