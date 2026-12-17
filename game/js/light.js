// Light: window light makes the player easy to spot, cool shade makes them hard to spot.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const SPOTTING = { bright: 1.7, plain: 1, shade: 0.5 };

  // A patch leans sideways as it falls from the window: {x, y, w, h, lean}.
  function isInPatch(patch, point) {
    const down = (point.y - patch.y) / patch.h;
    if (down < 0 || down > 1) return false;
    const across = point.x - patch.x - (patch.lean || 0) * down;
    return across >= 0 && across <= patch.w;
  }

  function lightAt(game, point) {
    if (game.job.bright.some((p) => isInPatch(p, point))) return 'bright';
    if (game.job.shade.some((p) => isInPatch(p, point))) return 'shade';
    return 'plain';
  }

  NM.light = { SPOTTING, lightAt, isInPatch };
})(globalThis.NM);
