// Sight: what can be seen from where. Cover and walls are rectangles {x, y, w, h} that stop a look.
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
  // This runs thousands of times a frame, so it makes no lists.
  function rayToRect(origin, dx, dy, rect) {
    const left = rect.x - origin.x;
    const top = rect.y - origin.y;
    let near = 0;
    let far = Infinity;
    if (Math.abs(dx) < 1e-9) {
      if (left > 0 || left + rect.w < 0) return Infinity;
    } else {
      const a = left / dx;
      const b = (left + rect.w) / dx;
      near = Math.max(near, Math.min(a, b));
      far = Math.max(a, b);
    }
    if (Math.abs(dy) < 1e-9) {
      if (top > 0 || top + rect.h < 0) return Infinity;
    } else {
      const a = top / dy;
      const b = (top + rect.h) / dy;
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
    const dx = (to.x - from.x) / (distance || 1);
    const dy = (to.y - from.y) / (distance || 1);
    return !blockers.some((rect) => rayToRect(from, dx, dy, rect) < distance - 0.5);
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
})(globalThis.NM ??= {});
