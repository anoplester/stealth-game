// Sight: what can be seen from where. Cover and walls are rectangles {x, y, w, h} that stop a look.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const CONE_RAYS = 72;

  function angleBetween(from, to) {
    return Math.atan2(to.y - from.y, to.x - from.x);
  }

  function angleDifference(a, b) {
    let d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  // How far a ray travels before it enters the rectangle; Infinity when it misses.
  function rayToRect(origin, dx, dy, rect) {
    let near = 0;
    let far = Infinity;
    for (const [start, step, low, high] of [
      [origin.x, dx, rect.x, rect.x + rect.w],
      [origin.y, dy, rect.y, rect.y + rect.h],
    ]) {
      if (Math.abs(step) < 1e-9) {
        if (start < low || start > high) return Infinity;
        continue;
      }
      const a = (low - start) / step;
      const b = (high - start) / step;
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
    }
    return near <= far ? near : Infinity;
  }

  function castLook(origin, angle, range, blockers) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let distance = range;
    for (const rect of blockers) distance = Math.min(distance, rayToRect(origin, dx, dy, rect));
    return distance;
  }

  function hasClearLine(from, to, blockers) {
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    return castLook(from, angleBetween(from, to), distance, blockers) >= distance - 0.5;
  }

  // eye: {x, y, facing, fov, range}
  function canSeePoint(eye, point, blockers) {
    if (Math.hypot(point.x - eye.x, point.y - eye.y) > eye.range) return false;
    if (Math.abs(angleDifference(eye.facing, angleBetween(eye, point))) > eye.fov / 2) return false;
    return hasClearLine(eye, point, blockers);
  }

  // The outline of the vision cone after cover has cut pieces out of it.
  function coneOutline(eye, blockers) {
    const points = [{ x: eye.x, y: eye.y }];
    for (let i = 0; i <= CONE_RAYS; i++) {
      const angle = eye.facing - eye.fov / 2 + (eye.fov * i) / CONE_RAYS;
      const distance = castLook(eye, angle, eye.range, blockers);
      points.push({ x: eye.x + Math.cos(angle) * distance, y: eye.y + Math.sin(angle) * distance });
    }
    return points;
  }

  NM.sight = { angleBetween, angleDifference, castLook, hasClearLine, canSeePoint, coneOutline };
})(globalThis.NM);
