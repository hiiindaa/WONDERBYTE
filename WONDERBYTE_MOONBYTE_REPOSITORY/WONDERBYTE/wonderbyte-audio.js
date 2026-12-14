/* WONDERBYTE — audio engine.
   Everything is synthesised with the Web Audio API, so there are no audio files to license
   or to go missing. Music never starts before the first user gesture. Separate music / effects
   volumes are saved under their own key (audio preferences are not progression data). */
(() => {
  'use strict';
  const KEY = 'wonderbyteAudioV1';
  const prefs = { music: .45, sfx: .7, muted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (Number.isFinite(saved.music)) prefs.music = Math.min(1, Math.max(0, saved.music));
    prefs.muted = saved.muted === true;
    if (Number.isFinite(saved.sfx)) prefs.sfx = Math.min(1, Math.max(0, saved.sfx));
  } catch { /* corrupted preferences fall back to defaults */ }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { /* storage unavailable */ } };

  let ac = null, master = null, musicBus = null, sfxBus = null;
  let current = null, wanted = null, timer = null, step = 0, nextTime = 0;

  const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const MAJ = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10];
  const TRACKS = {
    theme: { bpm: 92, base: 60, scale: MAJ, roots: [0, -3, -5, -2], wave: 'triangle', arp: [0,2,4,2,1,3,4,3,0,2,4,3,2,1,0,1], bass: true, kick: false, hat: false, pad: true, vol: .8 },
    city: { bpm: 84, base: 57, scale: MIN, roots: [0, -4, -2, -5], wave: 'triangle', arp: [0,-1,2,-1,3,-1,2,-1,0,-1,4,-1,3,-1,1,-1], bass: true, kick: true, hat: false, pad: true, vol: .7 },
    puzzle: { bpm: 104, base: 57, scale: MIN, roots: [0, 0, -2, -5], wave: 'square', arp: [0,-1,-1,2,-1,-1,3,-1,0,-1,-1,4,-1,-1,2,-1], bass: true, kick: true, hat: true, pad: false, vol: .5 },
    glow: { bpm: 140, base: 60, scale: MAJ, roots: [0, -3, -7, -5], wave: 'square', arp: [0,2,4,2,3,4,2,0,4,3,2,4,3,2,0,2], bass: true, kick: true, hat: true, pad: false, vol: .55 },
    story: { bpm: 68, base: 57, scale: MAJ, roots: [0, -5, -3, -7], wave: 'sine', arp: [0,-1,-1,-1,2,-1,-1,-1,4,-1,-1,-1,2,-1,-1,-1], bass: false, kick: false, hat: false, pad: true, vol: .9 }
  };

  function ensure() {
    if (ac) return ac;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ac = new Ctor();
      master = ac.createGain(); master.gain.value = prefs.muted ? 0 : .9; master.connect(ac.destination);
      musicBus = ac.createGain(); musicBus.gain.value = prefs.music * .35; musicBus.connect(master);
      sfxBus = ac.createGain(); sfxBus.gain.value = prefs.sfx * .6; sfxBus.connect(master);
    } catch { ac = null; }
    return ac;
  }

  function tone(freq, start, dur, type, vol, bus, slideTo) {
    if (!ac) return;
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), start + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, start + dur);
    osc.connect(gain); gain.connect(bus); osc.start(start); osc.stop(start + dur + .03);
  }
  function noise(start, dur, vol, bus, hp) {
    if (!ac) return;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur)), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), gain = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = hp || 6000; src.buffer = buf;
    gain.gain.setValueAtTime(vol, start); gain.gain.exponentialRampToValueAtTime(.0001, start + dur);
    src.connect(f); f.connect(gain); gain.connect(bus); src.start(start); src.stop(start + dur);
  }

  function scheduleStep(t, tr, s) {
    const sd = 60 / tr.bpm / 4, bar = Math.floor(s / 16) % tr.roots.length, pos = s % 16, root = tr.base + tr.roots[bar];
    const a = tr.arp[pos];
    if (a !== undefined && a >= 0) {
      const oct = a >= tr.scale.length ? 12 : 0;
      tone(midi(root + 12 + tr.scale[a % tr.scale.length] + oct), t, sd * 1.6, tr.wave, .16 * tr.vol, musicBus);
    }
    if (tr.bass && pos % 4 === 0) tone(midi(root - 12), t, sd * 3, 'triangle', .3 * tr.vol, musicBus);
    if (tr.kick && pos % 8 === 0) tone(120, t, .14, 'sine', .35 * tr.vol, musicBus, 40);
    if (tr.hat && pos % 2 === 1) noise(t, .04, .08 * tr.vol, musicBus, 7000);
    if (tr.pad && pos === 0) [0, 2, 4].forEach(i => tone(midi(root + tr.scale[i]), t, sd * 15, 'sine', .08 * tr.vol, musicBus));
  }
  function pump() {
    if (!ac || !current) return;
    const tr = TRACKS[current];
    while (nextTime < ac.currentTime + .25) { scheduleStep(nextTime, tr, step); nextTime += 60 / tr.bpm / 4; step++; }
  }
  function startTrack(name) {
    if (!TRACKS[name]) return;
    current = name; step = 0;
    if (ac) nextTime = ac.currentTime + .08;
    if (!timer) timer = setInterval(pump, 80);
  }

  const SFX = {
    click: t => tone(660, t, .06, 'square', .2, sfxBus),
    hover: t => tone(880, t, .03, 'sine', .07, sfxBus),
    confirm: t => { tone(523, t, .09, 'square', .22, sfxBus); tone(784, t + .08, .14, 'square', .22, sfxBus); },
    locked: t => { tone(180, t, .16, 'sawtooth', .22, sfxBus, 110); tone(140, t + .13, .2, 'sawtooth', .2, sfxBus, 80); },
    gate: t => [392, 523, 659, 784].forEach((f, i) => tone(f, t + i * .08, .25, 'triangle', .24, sfxBus)),
    archive: t => { tone(440, t, .1, 'sine', .2, sfxBus); tone(660, t + .09, .18, 'sine', .2, sfxBus); noise(t, .08, .05, sfxBus, 5000); },
    recover: t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .09, .3, 'triangle', .22, sfxBus)),
    select: t => tone(740, t, .05, 'square', .15, sfxBus),
    place: t => tone(300, t, .09, 'square', .2, sfxBus, 220),
    success: t => [523, 659, 784, 988, 1319].forEach((f, i) => tone(f, t + i * .1, .35, 'square', .2, sfxBus)),
    accept: t => { tone(880, t, .1, 'square', .2, sfxBus); tone(1175, t + .1, .2, 'square', .2, sfxBus); },
    reject: t => { tone(220, t, .14, 'sawtooth', .2, sfxBus, 150); tone(165, t + .12, .18, 'sawtooth', .2, sfxBus, 110); },
    pop: t => { tone(520, t, .09, 'square', .22, sfxBus, 1040); noise(t, .05, .08, sfxBus, 4000); },
    combo: t => [659, 784, 988].forEach((f, i) => tone(f, t + i * .05, .12, 'square', .2, sfxBus)),
    score: t => tone(1047, t, .07, 'triangle', .16, sfxBus),
    count: t => tone(440, t, .12, 'square', .2, sfxBus),
    discover: t => [392, 494, 587, 784].forEach((f, i) => tone(f, t + i * .14, .6, 'sine', .2, sfxBus)),
    ping: t => tone(1568, t, .7, 'sine', .05, sfxBus),
    transition: t => { tone(200, t, .35, 'sawtooth', .12, sfxBus, 900); noise(t, .25, .05, sfxBus, 3000); }
  };
  const MEMORY_TONES = [523, 659, 784, 988];

  const api = {
    unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume().catch(() => {}); if (c && wanted && current !== wanted) startTrack(wanted); },
    sfx(name) { if (!ensure() || ac.state === 'closed') return; if (ac.state === 'suspended') return; const f = SFX[name]; if (f) f(ac.currentTime + .005); },
    memoryTone(i) { if (!ensure() || ac.state !== 'running') return; tone(MEMORY_TONES[i % 4], ac.currentTime + .005, .45, 'sine', .3, sfxBus); tone(MEMORY_TONES[i % 4] * 2, ac.currentTime + .005, .3, 'triangle', .08, sfxBus); },
    music(name) { wanted = name; if (ac && ac.state === 'running' && current !== name) startTrack(name); },
    setMusic(v) { prefs.music = Math.min(1, Math.max(0, v)); if (musicBus) musicBus.gain.value = prefs.music * .35; persist(); },
    setSfx(v) { prefs.sfx = Math.min(1, Math.max(0, v)); if (sfxBus) sfxBus.gain.value = prefs.sfx * .6; persist(); },
    setMuted(m) { prefs.muted = !!m; if (master) master.gain.value = prefs.muted ? 0 : .9; persist(); },
    prefs: () => ({ ...prefs })
  };
  window.WBAudio = api;

  const firstGesture = () => { api.unlock(); };
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, firstGesture, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });

  /* UI sound delegation: every button gets a click; hover is kept very quiet. */
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button, .character-card')) api.sfx('click'); }, true);
  let lastHover = null;
  document.addEventListener('pointerover', e => {
    const b = e.target.closest && e.target.closest('button, .character-card');
    if (b && b !== lastHover) { lastHover = b; api.sfx('hover'); } else if (!b) lastHover = null;
  });

  /* Volume panel */
  function buildPanel() {
    const wrap = document.createElement('div');
    wrap.className = 'wb-audio';
    wrap.innerHTML = `<button type="button" class="wb-audio-toggle" aria-label="Sound settings" aria-expanded="false">♪</button>
      <div class="wb-audio-panel" hidden><label>Music<input type="range" min="0" max="100" step="5" id="wbMusicVol" aria-label="Music volume"></label>
      <label>Effects<input type="range" min="0" max="100" step="5" id="wbSfxVol" aria-label="Sound effects volume"></label></div>`;
    document.body.appendChild(wrap);
    const toggle = wrap.querySelector('.wb-audio-toggle'), panel = wrap.querySelector('.wb-audio-panel');
    const music = wrap.querySelector('#wbMusicVol'), sfx = wrap.querySelector('#wbSfxVol');
    music.value = Math.round(prefs.music * 100); sfx.value = Math.round(prefs.sfx * 100);
    toggle.addEventListener('click', () => { panel.hidden = !panel.hidden; toggle.setAttribute('aria-expanded', String(!panel.hidden)); });
    music.addEventListener('input', () => api.setMusic(music.value / 100));
    sfx.addEventListener('input', () => api.setSfx(sfx.value / 100));
    sfx.addEventListener('change', () => api.sfx('confirm'));
  }
  /* The floating volume widget is replaced by the Settings panel (wonderbyte-living.js). */
})();
