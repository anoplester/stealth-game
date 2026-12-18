// Noise: who hears what. Steps only wake a sleeping Dozer; loud noises bring every porter in earshot.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const REACH = { step: 150, bump: 380, bird: 430 }; // pixels
  const RING_SECONDS = 0.8;
  const BIRD = { fuse: 1.2, beat: 1.2, beats: 3 };

  // A Dozer sleeps whenever they are calm and back in their chair.
  function isAsleep(porter) {
    const chair = porter.stops[0];
    return porter.kind === 'dozer' && porter.state === NM.porters.STATE.CALM &&
      Math.hypot(porter.x - chair.x, porter.y - chair.y) < 3;
  }

  function hears(porter, kind, spot) {
    if (porter.state !== NM.porters.STATE.CALM) return false;
    if (kind === 'step' && !isAsleep(porter)) return false;
    return Math.hypot(porter.x - spot.x, porter.y - spot.y) < REACH[kind];
  }

  function makeNoise(game, kind, x, y) {
    game.noises.push({ kind, x, y, age: 0 });
    game.sounds.push({ name: kind === 'step' ? 'playerStep' : kind, x, y });
    for (const porter of game.porters) {
      if (!hears(porter, kind, { x, y })) continue;
      NM.searching.goAndLook(porter, { x, y });
      porter.onlyAToy = kind === 'bird';
      game.sounds.push({ name: 'curious', x: porter.x, y: porter.y });
    }
  }

  // A wind-up bird ticks for a moment, then sings a few times and is done.
  function windUpBird(game, x, y) {
    game.birds.push({ x, y, next: BIRD.fuse, beatsLeft: BIRD.beats });
  }

  function updateNoise(game, dt) {
    for (const noise of game.noises) noise.age += dt / RING_SECONDS;
    game.noises = game.noises.filter((n) => n.age < 1);
    for (const bird of game.birds) {
      bird.next -= dt;
      if (bird.next > 0) continue;
      makeNoise(game, 'bird', bird.x, bird.y);
      bird.next = BIRD.beat;
      bird.beatsLeft -= 1;
    }
    game.birds = game.birds.filter((b) => b.beatsLeft > 0);
  }

  NM.noise = { REACH, isAsleep, makeNoise, windUpBird, updateNoise };
})(globalThis.NM);
