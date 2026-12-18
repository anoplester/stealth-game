// Sound: every effect and the music are made here from plain tones and noise. No sound files.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  const HEARING = 620; // pixels
  let audio = null;
  let master = null;
  let muted = false;
  let nextBeat = 0;
  let beat = 0;

  // Browsers only allow sound after a key press or a click.
  function wake() {
    if (audio) return;
    const Audio = globalThis.AudioContext;
    if (!Audio) return;
    audio = new Audio();
    master = audio.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(audio.destination);
    nextBeat = audio.currentTime + 0.1;
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
  }

  function tone(frequency, start, length, loudness, shape = 'triangle', slideTo = frequency) {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(loudness, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  // A short rustle of filtered noise, for feet, cloth and paper.
  function rustle(start, length, loudness, pitch) {
    const samples = Math.ceil(audio.sampleRate * length);
    const buffer = audio.createBuffer(1, samples, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < samples; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / samples) ** 2;
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = pitch;
    gain.gain.value = loudness;
    source.connect(filter).connect(gain).connect(master);
    source.start(start);
  }

  const tune = (t, notes, gap, length, loudness, shape) =>
    notes.forEach((note, i) => tone(note, t + i * gap, length, loudness, shape));

  const EFFECTS = {
    footstep: (t, near) => { tone(110, t, 0.09, 0.5 * near, 'sine', 60); rustle(t, 0.06, 0.5 * near, 900); },
    playerStep: (t) => rustle(t, 0.04, 0.16, 500),
    bump: (t) => tune(t, [98, 104, 147, 156], 0.02, 0.9, 0.3),
    windUp: (t) => { for (let i = 0; i < 6; i++) rustle(t + i * 0.09, 0.03, 0.5, 3000); },
    bird: (t, near) => [0, 0.16, 0.32, 0.6].forEach((at) => tone(1900, t + at, 0.12, 0.3 * near, 'sine', 2900)),
    take: (t) => tune(t, [523, 784], 0.07, 0.18, 0.22),
    place: (t) => { tone(196, t, 0.14, 0.4, 'sine', 120); rustle(t, 0.08, 0.3, 1500); },
    cloth: (t) => rustle(t, 0.35, 0.7, 2400),
    door: (t, near) => tone(90, t, 0.4, 0.5 * near, 'square', 55),
    curious: (t) => tune(t, [392, 466], 0.12, 0.2, 0.22),
    notice: (t) => tune(t, [466, 622, 466], 0.13, 0.28, 0.3),
    shrug: (t, near) => tune(t, [330, 262], 0.16, 0.25, 0.22 * near),
    nearMiss: (t) => { rustle(t, 0.4, 0.4, 700); tune(t, [330, 494, 659], 0.06, 0.22, 0.2); },
    alarm: (t) => { for (let i = 0; i < 5; i++) tone(i % 2 ? 740 : 988, t + i * 0.17, 0.16, 0.22, 'square'); },
    caught: (t) => tune(t, [392, 330, 262, 196], 0.16, 0.34, 0.3),
    won: (t) => tune(t, [392, 523, 659, 784, 1047], 0.12, 0.4, 0.28),
  };

  function playAll(game) {
    if (!audio) {
      game.sounds = [];
      return;
    }
    for (const { name, x, y } of game.sounds) {
      const away = x === undefined ? 0 : Math.hypot(x - game.player.x, y - game.player.y);
      if (away < HEARING) EFFECTS[name](audio.currentTime + 0.01, Math.max(0.05, 1 - away / HEARING));
    }
    game.sounds = [];
  }

  // Tiptoe music: a plucked walking bass with a small tune above. It speeds up as porters wake.
  const BASS = [147, 0, 220, 0, 175, 0, 220, 0, 131, 0, 196, 0, 165, 0, 220, 0];
  const TUNE = [0, 587, 0, 698, 0, 0, 659, 0, 0, 523, 0, 659, 0, 0, 587, 0];

  function playMusic(tension) {
    if (!audio) return;
    if (nextBeat < audio.currentTime - 1) nextBeat = audio.currentTime;
    while (nextBeat < audio.currentTime + 0.2) {
      const i = beat % BASS.length;
      const turn = Math.floor(beat / BASS.length) % 4;
      if (BASS[i]) tone(BASS[i] * (turn === 3 ? 0.891 : 1), nextBeat, 0.24, 0.16);
      if (TUNE[i] && turn > 0) tone(TUNE[i] * (turn === 3 ? 0.891 : 1), nextBeat, 0.16, 0.06, 'sine');
      if (tension > 0 && i % 2) tone(tension > 1 ? 1175 : 880, nextBeat, 0.05, 0.05, 'square');
      nextBeat += [0.21, 0.17, 0.125][tension];
      beat += 1;
    }
  }

  NM.sound = { wake, toggleMute, isMuted: () => muted, playAll, playMusic };
})(globalThis.NM);
