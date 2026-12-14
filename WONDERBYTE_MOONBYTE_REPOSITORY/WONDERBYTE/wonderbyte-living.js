/* WONDERBYTE — Living Nova layer.
   City reactions, resident dialogue, environmental secrets, Wanderer encounters, Echoes,
   character previews and Settings. All saved state lives in NeonExpansion.progress.living
   (same save as chapters/Archives); settings use their own key so a progress reset keeps them. */
(() => {
  'use strict';
  const NE = window.NeonExpansion; if (!NE) return;
  const $ = id => document.getElementById(id), A = () => window.WBAudio || { sfx() {}, setMusic() {}, setSfx() {}, setMuted() {}, prefs: () => ({ music: .45, sfx: .7, muted: false }) };
  const LV = NE.progress.living, ORDER = ['sudoku', 'signal', 'memory', 'glow'];
  const stage = () => Math.min(4, NE.completedCount()), done = k => !!NE.progress.completed[k];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const save = () => NE.save();
  const lock = { prev: false };

  /* ---------- settings (separate key: progress reset never touches it) ---------- */
  const SKEY = 'wonderbyteSettingsV1';
  const S = window.WBSettings = { noFlash: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, motion: 1 };
  try { const r = JSON.parse(localStorage.getItem(SKEY) || '{}'); if (typeof r.noFlash === 'boolean') S.noFlash = r.noFlash; if (typeof r.calm === 'boolean') S.calm = r.calm; } catch { /* defaults */ }
  const applySettings = () => { S.motion = S.calm ? .3 : 1; document.body.classList.toggle('wb-noflash', S.noFlash); document.body.classList.toggle('wb-calm', S.calm); };
  const saveSettings = () => { try { localStorage.setItem(SKEY, JSON.stringify({ noFlash: S.noFlash, calm: S.calm })); } catch { /* ignore */ } };
  applySettings();

  /* ---------- small modal helper (one at a time, listeners removed on close) ---------- */
  let modal = null;
  function openModal(cls, html, onClose) {
    if (modal) return null;
    const el = document.createElement('div'); el.className = 'wb-modal ' + cls; el.innerHTML = html; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    lock.prev = !!window.neonTutorialOpen; window.neonTutorialOpen = true; window.WBGame?.pauseWorld?.(); const focus = document.activeElement;
    const close = () => { if (modal !== el) return; document.removeEventListener('keydown', onKey, true); el.remove(); modal = null; window.neonTutorialOpen = lock.prev; focus?.focus?.(); onClose?.(); window.WBGame?.resumeWorld?.(); };
    const onKey = e => { if (e.key === 'Escape' || (e.key.toLowerCase() === 'e' && cls.includes('wb-card'))) { e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true); el.addEventListener('click', e => { if (e.target === el) close(); });
    document.body.appendChild(el); modal = el; el.close = close; return el;
  }

  /* ---------- discoveries: environmental secrets, Echoes, Wanderer notes ---------- */
  const ECHOES = [
    { id: 'ticket', x: 260, y: 172, name: 'Ticket to the In-Between', where: 'The quiet strip left of the first gate', text: 'A tram ticket for a stop called IN-BETWEEN. The date has been scratched out, and the hole-punch is shaped like a triangle.' },
    { id: 'note', x: 770, y: 172, name: 'Handwritten note', where: 'The wall beside the right-hand street', text: '“Keep a light on for them.” The handwriting leans left. Nobody on this street has a porch.' },
    { id: 'photo', x: 240, y: 497, name: 'Lost photograph', where: 'The bottom pavement, left side', text: 'Four people waving from a rooftop. One face has been rubbed smooth, as if someone tried to remember it and could not.' },
    { id: 'disc', x: 740, y: 497, name: 'Mini-disc: “Under the Music”', where: 'The bottom pavement, right side', text: 'An ordinary recording of street noise. Listen long enough and a second track keeps time underneath.' }
  ];
  const SECRETS = [
    { id: 'sign', x: 655, y: 176, label: 'Street sign', t: () => ['Street sign', ['The arrow says NOVA — 0.4 km. The number looks scratched over.', 'The sign now says NOVA — 0 km, as if the city had moved closer.', 'The sign now says NOVA — 0 km, as if the city had moved closer.', 'Someone has painted THE IN-BETWEEN ↓ under the arrow.', 'Someone has painted THE IN-BETWEEN ↓ under the arrow.'][stage()]] },
    { id: 'vending', x: 45, y: 172, label: 'Vending machine', t: () => ['Vending machine', [stage() >= 2 ? 'Every slot shows ▲, except one that shows ●. Nothing is for sale.' : 'Every slot shows the same symbol: ▲. Nothing is for sale.'][0]] },
    { id: 'window', x: 140, y: 163, label: 'Flickering window', t: () => ['Window', [stage() >= 3 ? 'The light blinks four colours, in order, then settles into a steady glow.' : 'The light in this window blinks in the rhythm of a song you almost know.'][0]] },
    { id: 'poster', x: 860, y: 172, label: 'Faded poster', t: () => ['Faded poster', [stage() >= 1 ? 'The ▲ in the corner matches the vending machine. Taped to the back: a partly erased grid.' : 'A ▲ in the corner, the same as the one on the vending machine. The bottom half is torn off.'][0]] },
    { id: 'relay', x: 70, y: 495, label: 'Dead relay box', t: () => ['Relay box', [stage() >= 1 ? 'Labelled RELAY 00. It hums when you stand close. It did not before.' : 'Labelled RELAY 00. Cold, silent, and slightly too clean.'][0]] }
  ];
  const W = [{ x: 480, y: 95 }, { x: 265, y: 300 }, { x: 905, y: 262, glimpse: true }, { x: 560, y: 430 }, { x: 480, y: 95 }];
  const NOTES = [
    { id: 'wnote1', stg: 1, x: W[1].x, y: W[1].y, label: 'Torn note', t: ['Torn note', 'In a hurried hand: “The grid is only the first lock. Do not trust the numbers. Trust the order you read them.”'] },
    { id: 'wnote2', stg: 2, x: W[2].x, y: W[2].y, label: 'Folded note', t: ['Folded note', '“You hum the tune before it plays. Ask yourself who taught you.” There is no signature.'] }
  ];
  const wGone = n => LV.wand['gone' + n] === 1;
  const activeObjects = () => [
    ...SECRETS.map(o => ({ ...o, kind: 'secret' })),
    ...ECHOES.filter(e => !LV.echoes.includes(e.id)).map(e => ({ ...e, kind: 'echo', label: 'Faint glow' })),
    ...NOTES.filter(n => wGone(n.stg) && !LV.secrets.includes(n.id)).map(n => ({ ...n, kind: 'note' }))
  ];
  const burst = { x: 0, y: 0, t0: -1e9, c: '#9cf6ff' }; let lastP = { x: 0, y: 0 }, lastNear = null, nearNow = null;

  function nearby(p) {
    lastP = { x: p.x, y: p.y };
    if (!modal) { // Wanderer glimpse: fades out when approached, leaving a note
      const st = stage(), w = W[st];
      if (w.glimpse && !wGone(st) && Math.hypot(p.x - w.x, p.y - w.y) < 120) {
        LV.wand['gone' + st] = 1; save(); const npc = npcs.find(n => n.key === 'wanderer'); if (npc) { npc.hidden = true; npc.ghost = 0; }
        NE.toast('Someone was standing there. Something is left on the ground.'); A().sfx('discover');
      }
    }
    let best = null, bd = 42; activeObjects().forEach(o => { const d = Math.hypot(p.x - o.x, p.y - o.y); if (d < bd) { bd = d; best = o; } });
    nearNow = best; if (best && (!lastNear || lastNear.id !== best.id)) A().sfx('hover'); lastNear = best;
    return best;
  }
  function interact(p) {
    const o = nearby(p); if (!o || modal) return !!o;
    const first = o.kind === 'echo' ? !LV.echoes.includes(o.id) : !LV.secrets.includes(o.id);
    let title, text, tag = o.kind === 'echo' ? 'Echo recovered' : o.kind === 'note' ? 'Left behind' : 'You look closer';
    if (o.kind === 'echo') { title = o.name; text = o.text; if (first) { LV.echoes.push(o.id); burst.x = o.x; burst.y = o.y; burst.t0 = performance.now(); } }
    else { [title, text] = typeof o.t === 'function' ? o.t() : o.t; if (first) LV.secrets.push(o.id); }
    if (first) save(); A().sfx(first ? (o.kind === 'echo' ? 'recover' : 'discover') : 'select');
    const extra = o.kind === 'echo' ? `<p class="wb-card-meta">Saved to Archives → Echoes (${LV.echoes.length} / ${ECHOES.length}). Found: ${esc(o.where)}</p>` : '';
    const el = openModal('wb-card', `<article class="wb-card-body"><small>${tag}</small><h2>${esc(title)}</h2><p>${esc(text)}</p>${extra}<button type="button" class="wb-primary" id="wbCardOk">Close</button></article>`);
    if (el) { el.querySelector('#wbCardOk').onclick = el.close; el.querySelector('#wbCardOk').focus(); }
    return true;
  }

  /* ---------- resident dialogue (progression- and discovery-aware) ---------- */
  const B = {
    mika: ['I think it is not noise. It sounds like a voice learning how to speak.', 'Do not fix it too fast. I want to hear the whole recording first.', 'The static has a rhythm now. My foot tapped along before I noticed.', 'I hum it and the pigeons go quiet. They know the tune too.', 'Quiet suits it. Come back when you hear it again. I will keep my headphones on.'],
    pip: ['Everybody is scared of the Null Signal. I think Nova is just rearranging for company.', 'Rearranged again. The long way and the short way swapped. I like it.', 'Found a door that was not here at noon. Did not open it. Yet.', 'The map redraws itself when I am not looking. Rude, honestly.', 'The roads line up now. Somebody is tidying. Is it you?'],
    wanderer: ['I stand where the lights stutter first. Go on, the gate is open.', 'The mast will ask for an order. Remember who taught you to read it. No. Forget I said that.', 'You were not meant to find me here.', 'Funny. I once knew someone who hummed that tune, a little off-key.', 'I told you I would explain later. Later is a long street.']
  };
  const T = {
    observer: ['Same lamps', 'Wording changed', 'Cause and effect', 'Four lights', 'One inch'], pattern: ['Reading order', 'Cipher and receiver', 'Carrier wave', 'Six steps', 'One reader']
  }, ONE = {
    observer: ['Same lamps, same signs. Except the ones that are not. I keep a list.', 'The grid is fixed and the sign by the market changed its wording. I wrote it down.', 'The mast hums at nine. It did not until today. Cause, effect: pick one.', 'Four lights, one order. I have seen that order in a window on the left side of the street.', 'Everything moved by one inch. Nobody else noticed. I did.'],
    pattern: ['Four marks, one reading order. A page wants to be read left to right, top to bottom.', 'Good. The grid is a cipher and the mast is its receiver.', 'The transmission is a carrier, not the message. The message is in how it is held.', 'A pattern of six. Cyan, pink, gold, violet. You know the rest better than I do.', 'Everything encoded in Nova points back to one reader. I would rather not say who.']
  }, IDLE = { observer: 'Still watching. Nothing to add.', pattern: 'Still working it out. Give me a moment.' };
  const EXTRA = {
    mika: [['disc', () => LV.echoes.includes('disc'), 'You found that mini-disc? The second track on it keeps my beat. Keep it close.']],
    pip: [['sign', () => LV.secrets.includes('sign'), 'You read the sign by the road? It used to say a longer way. Told you Nova moves furniture.']],
    observer: [['window', () => LV.secrets.includes('window'), 'You saw the window light too. I clocked it three nights ago. Glad it is not only me.']],
    pattern: [['poster', () => LV.secrets.includes('poster'), 'The triangle on that poster is the first mark on the grid. That is not a coincidence.']],
    wanderer: [['echoes', () => LV.echoes.length >= 2, 'Collecting what Nova forgot? Careful. Some memories belong to somebody.']]
  };
  function dialogue(key) {
    const base = B[key] ? NE.npcDialogueBase(key) : { name: NE.CAST[key].name, role: NE.CAST[key].role, sprite: NE.castSprite(key), title: '', text: '' }, st = stage(), tk = key + st, n = LV.talk[tk] || 0;
    for (const [id, cond, text] of EXTRA[key] || []) { if (cond() && !LV.talk['x_' + key + '_' + id]) { LV.talk['x_' + key + '_' + id] = 1; save(); return { ...base, title: 'Something you found', text }; } }
    LV.talk[tk] = Math.min(998, n + 1); save();
    let text = base.text, title = base.title;
    if (B[key]) { if (key === 'wanderer' && st === 1) { text = n === 0 ? B.wanderer[1] : base.text; if (n === 0) watchClose(() => { LV.wand.gone1 = 1; save(); const w = npcs.find(x => x.key === 'wanderer'); if (w) w.hidden = true; NE.toast('The Wanderer slipped away. A note lies where they stood.'); A().sfx('discover'); }); }
      else if (n % 2 === 1) text = B[key][st]; }
    else { title = T[key][st]; text = n === 0 ? ONE[key][st] : IDLE[key]; }
    return { ...base, title, text };
  }
  NE.npcDialogue = dialogue;
  let closeTimer = 0;
  function watchClose(fn) { clearInterval(closeTimer); closeTimer = setInterval(() => { if (!$('nmNpcDialogue')) { clearInterval(closeTimer); fn(); } }, 150); }

  /* ---------- city reactions (derived from saved completion; one-time reveal flagged) ---------- */
  let npcs = [], reveal = {}, lastPing = 0;
  const MSG = { sudoku: 'Across the street, a relay sign flickers on.', signal: 'The transmitter on the mast starts broadcasting a faint message.', memory: 'Somewhere in the city, a colour pattern has appeared.', glow: 'The signal holds steady. Nova feels calmer.' };
  function onCityEnter(list) {
    npcs = list; const st = stage(), w = list.find(n => n.key === 'wanderer');
    if (w) { const p = W[st]; w.x = p.x; w.y = p.y; w.hidden = wGone(st); w.ghost = p.glimpse && !wGone(st) ? .45 : 0; }
    const fresh = ORDER.filter(k => done(k) && !LV.react[k]);
    fresh.forEach(k => { LV.react[k] = true; reveal[k] = performance.now(); });
    if (fresh.length) { save(); setTimeout(() => { NE.toast(MSG[fresh[fresh.length - 1]]); A().sfx('recover'); }, 600); }
  }
  const prog = (k, now) => !reveal[k] || S.noFlash ? 1 : Math.min(1, (now - reveal[k]) / 1800);
  const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const MESSAGES = ['…we kept your place…', '…is that you…', '…remember the colours…'];

  function drawBelow(c, t) {
    const m = S.motion, pulse = .6 + Math.sin(t * .003 * m) * .25 * m;
    c.save(); c.textAlign = 'center';
    // Game 1: relay sign + lamp by the first gate
    { const p = prog('sudoku', t), on = done('sudoku'); c.fillStyle = '#11152c'; c.fillRect(548, 150, 4, 18); c.fillRect(540, 122, 64, 18);
      c.strokeStyle = on ? '#57edff' : '#454a6e'; c.lineWidth = 2; c.strokeRect(540, 122, 64, 18); c.fillStyle = on ? '#9cf6ff' : '#4a5078'; c.font = '5px "NM PixelScript", "NM Chaos", monospace'; c.fillText(on ? 'relay ▲ 01' : 'Relay ░░', 572, 135);
      if (on) { glow(c, 572, 131, 46 + (1 - p) * 30, '87,237,255', .22 + (1 - p) * .3); glow(c, 550, 150, 26, '87,237,255', .2 * pulse); } }
    // Game 2: mast + message display
    { const p = prog('signal', t), on = done('signal'); c.fillStyle = '#11152c'; c.fillRect(96, 150, 6, 44); c.fillRect(86, 160, 26, 4); c.fillRect(90, 172, 18, 4);
      c.fillStyle = on ? '#ff58d8' : '#4a5078'; c.fillRect(95, 143, 8, 8);
      if (on) { c.strokeStyle = `rgba(255,88,216,${.5 * pulse})`; c.lineWidth = 2; [12, 20, 28].forEach((r, i) => { c.beginPath(); c.arc(99, 147, r + ((t * .012 * m + i * 8) % 10), -2.6, -.5); c.stroke(); }); }
      c.fillStyle = '#0b0f26'; c.fillRect(114, 156, 118, 18); c.strokeStyle = on ? '#ff58d8' : '#454a6e'; c.lineWidth = 2; c.strokeRect(114, 156, 118, 18);
      c.fillStyle = on ? '#ffd0f3' : '#454a6e'; c.font = '10px "NM Rainy Hearts", cursive'; c.fillText(on ? MESSAGES[Math.floor(t / 5200) % 3] : '▒▒▒▒ ▒▒▒ ▒▒▒▒', 173, 169);
      if (on && p < 1) glow(c, 99, 147, 60, '255,88,216', (1 - p) * .3);
      if (on && !document.hidden && t - lastPing > 22000 && !modal) { lastPing = t; A().sfx('ping'); } }
    // Game 3: remembered colour pattern on the right-hand street
    if (done('memory')) { const p = prog('memory', t); for (let i = 0; i < 6; i++) { const x = 730 + i * 24, lit = Math.floor(t / 900 * (S.calm ? 0 : 1)) % 8 === i ? 1 : .7; c.fillStyle = NE.COLORS[NE.KEY[i]]; c.globalAlpha = (.55 + .3 * lit) * p; c.beginPath(); c.arc(x, 128, 5, 0, 6.3); c.fill(); } c.globalAlpha = 1; }
    // secrets
    const near = (o, r) => Math.hypot(lastP.x - o.x, lastP.y - o.y) < r;
    SECRETS.forEach(o => {
      const seen = LV.secrets.includes(o.id); c.save();
      if (o.id === 'sign') { c.fillStyle = '#11152c'; c.fillRect(o.x - 2, o.y - 6, 4, 26); c.fillStyle = '#1f2850'; c.fillRect(o.x - 20, o.y - 16, 40, 14); c.strokeStyle = '#8da5df'; c.lineWidth = 1; c.strokeRect(o.x - 20, o.y - 16, 40, 14); c.fillStyle = '#cbd4f5'; c.font = '5px "NM PixelScript", "NM Chaos", monospace'; c.fillText(stage() >= 1 ? 'nova 0' : 'nova ↑', o.x, o.y - 6); }
      if (o.id === 'vending') { c.fillStyle = '#242a52'; c.fillRect(o.x - 12, o.y - 22, 24, 34); c.fillStyle = '#0b0f26'; c.fillRect(o.x - 8, o.y - 18, 16, 18); c.fillStyle = '#ffe58a'; c.font = '10px "NM Rainy Hearts", cursive'; c.fillText('▲', o.x, o.y - 6); glow(c, o.x, o.y - 8, 26, '255,229,138', .08 * pulse); }
      if (o.id === 'window') { const k = S.noFlash ? .35 : (Math.sin(t * .006 * m) > .2 ? .75 : .2); const col = stage() >= 3 ? '255,229,138' : '87,237,255'; c.fillStyle = `rgba(${col},${k})`; c.fillRect(133, 103, 13, 12); }
      if (o.id === 'poster') { c.fillStyle = '#3a2350'; c.fillRect(o.x - 12, o.y - 22, 24, 22); c.fillStyle = '#ff58d8'; c.font = '11px "NM Rainy Hearts", cursive'; c.fillText('▲', o.x, o.y - 8); c.fillStyle = '#17172f'; c.beginPath(); c.moveTo(o.x - 12, o.y); c.lineTo(o.x - 4, o.y - 4); c.lineTo(o.x + 12, o.y - 1); c.lineTo(o.x + 12, o.y + 3); c.lineTo(o.x - 12, o.y + 3); c.fill(); }
      if (o.id === 'relay') { const n = near(o, 110); c.fillStyle = '#242a52'; c.fillRect(o.x - 11, o.y - 9, 22, 18); c.fillStyle = n ? '#57edff' : '#454a6e'; c.fillRect(o.x - 3, o.y - 4, 6, 6); if (n) glow(c, o.x, o.y, 34, '87,237,255', .25 * pulse); }
      if (!seen && o.id !== 'window') { c.fillStyle = `rgba(255,229,138,${.35 * pulse})`; c.fillRect(o.x + 10, o.y - 26, 3, 3); }
      c.restore();
    });
    // Wanderer's notes
    NOTES.forEach(n => { if (wGone(n.stg) && !LV.secrets.includes(n.id)) { c.fillStyle = '#ffe58a'; c.save(); c.translate(n.x, n.y + Math.sin(t * .004 * m) * 1.5 * m); c.rotate(.3); c.fillRect(-5, -4, 10, 8); c.restore(); glow(c, n.x, n.y, 24, '255,229,138', .2 * pulse); } });
    // Echoes
    ECHOES.forEach(e => { if (LV.echoes.includes(e.id)) return; const b = Math.sin(t * .004 * m + e.x) * 3 * m; glow(c, e.x, e.y + b, 24, '156,246,255', .28 * pulse); c.fillStyle = '#9cf6ff'; c.save(); c.translate(e.x, e.y + b); c.rotate(.785); c.fillRect(-4, -4, 8, 8); c.restore(); });
    c.restore();
  }
  function drawAbove(c, t) {
    c.save();
    if (done('glow')) { const k = prog('glow', t); c.fillStyle = `rgba(255,229,138,${.035 * k})`; c.fillRect(0, 0, 960, 540); const g = c.createLinearGradient(470, 0, 490, 0); g.addColorStop(0, 'rgba(255,229,138,0)'); g.addColorStop(.5, `rgba(255,229,138,${.07 * k})`); g.addColorStop(1, 'rgba(255,229,138,0)'); c.fillStyle = g; c.fillRect(440, 30, 80, 480); }
    // calm hint: a lone butterfly lingers near the next gate now and then
    if (stage() < 4 && Math.floor(t / 12000) % 3 === 0 && !S.calm) { const gx = [480, 175, 785, 480][stage()], gy = [150, 225, 225, 340][stage()]; c.globalAlpha = .55 + Math.sin(t * .004) * .2; c.fillStyle = '#ff9be8'; const fl = Math.sin(t * .02) * 3; c.fillRect(gx + 54 + Math.sin(t * .0015) * 10, gy - 16 + Math.cos(t * .002) * 6, 6 + fl, 4); c.globalAlpha = 1; }
    const age = (t - burst.t0) / 1100; if (age >= 0 && age < 1) { c.strokeStyle = `rgba(156,246,255,${1 - age})`; c.lineWidth = 3; c.beginPath(); c.arc(burst.x, burst.y, 10 + age * (S.calm ? 22 : 46), 0, 6.3); c.stroke(); }
    c.restore();
  }

  /* ---------- Archives: optional Echo collection ---------- */
  function archiveHTML() {
    const rows = ECHOES.map(e => LV.echoes.includes(e.id)
      ? `<article class="wb-rec wb-rec-recovered"><header><h3>${esc(e.name)}</h3><span class="wb-badge">Echo</span></header><p>${esc(e.text)}</p><p class="wb-rec-key">Found: ${esc(e.where)}</p></article>`
      : `<article class="wb-rec wb-rec-locked"><header><h3>▒▒▒▒ Unknown echo</h3><span class="wb-badge">Undiscovered</span></header><p class="wb-rec-lock">Somewhere in Nova, something forgotten is waiting.</p></article>`).join('');
    return `<details class="wb-echoes"><summary>Echoes (optional) — ${LV.echoes.length} / ${ECHOES.length}</summary><div class="wb-archive-list">${rows}</div></details>`;
  }

  /* ---------- character personality previews + side arrows ---------- */
  // Provisional, costume-based notes: only what each sprite visibly shows. Edit freely once personalities are final.
  const PERSONA = [
    ['A hooded dinosaur with a gentle stomp.', 'Never takes the hood off.'], ['A foam-sword knight, brave on principle.', 'Carries the sword everywhere.'],
    ['Cat ears and headphones, always half-listening.', 'Hums along to something nobody else hears.'], ['Light-up wings and a bright, easy glow.', 'Wings flicker when excited.'],
    ['Drifts along beneath a lit umbrella.', 'The umbrella glows brighter in the dark.'], ['Light strips on a bone-white suit.', 'Lights blink in no pattern anyone can read.'],
    ['Goggles on, ideas in motion.', 'Rarely seen without the goggles.'], ['A skull mask over headphones; music first.', 'Keeps a beat going even when still.'],
    ['Night-watch helmet, with cat ears.', 'The ears were not part of the uniform.'], ['A hologram ghost, only partly here.', 'Fades slightly when standing still.'],
    ['Torn hoodie, tired but moving.', 'The hoodie is more patches than hoodie.'], ['Holds a crystal ball like a quiet secret.', 'The ball catches the neon.'],
    ['Wrapped in bandages and LED strips.', 'The strips shimmer when moving.'], ['Light-up sash, light on the feet.', 'The sash glows brighter when moving fast.'],
    ['Four extra arms and a lot of reach.', 'Always has a spare hand.']
  ];
  function previewCharacter(i) {
    const d = $('wbPersonaDesc'), s = $('wbPersonaDetail'), p = PERSONA[i]; if (!d || !p) return;
    d.textContent = p[0]; s.textContent = p[1]; const box = $('wbPersona'); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
  }
  (() => {
    const prev = document.querySelector('.character-preview'); if (!prev) return;
    const mk = (cls, label, dir) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wb-arrow ' + cls; b.textContent = dir < 0 ? '‹' : '›'; b.setAttribute('aria-label', label); b.onclick = () => step(dir); prev.insertBefore(b, prev.firstChild); };
    const step = dir => { const n = window.WBGame.characters.length, cur = window.WBGame.getSelected(); window.selectCharacter((cur + dir + n) % n); };
    mk('wb-arrow-l', 'Previous character', -1); mk('wb-arrow-r', 'Next character', 1);
    document.addEventListener('keydown', e => { if ($('characterScreen').style.display !== 'block' || window.neonTutorialOpen || modal) return; if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); } });
    previewCharacter(window.WBGame.getSelected());
  })();

  /* ---------- settings panel ---------- */
  const HELP = [['City', 'WASD or arrow keys, or the on-screen touch pad. E / Interact to talk or inspect. Esc closes a conversation.'], ['Character select', 'Click a card, use the ‹ › buttons or ← →, then Confirm.'], ['The Forgotten Grid', 'Click a cell, then press 1–6 or a number button. Use Clear cell to empty it and Submit grid when finished.'], ['Signal Breaker', 'Click a relay plate, then a slot. Click gold marks to inspect them.'], ['Memory Leak', 'Click the colours in order. Replay shows the pattern again.'], ['Glow Rush', 'WASD or arrow keys, or the on-screen touch pad on smaller/touch screens.'], ['Pause and exit', 'Pause button in every challenge (Esc also pauses the first three). Return to city keeps your progress.']];
  function openSettings() {
    if (modal) return;
    const extra = $('extraGameScreen'), gs = $('gameScreen');
    if (extra && extra.style.display === 'flex' && $('extraPause').textContent === 'Pause' && !$('extraPause').hidden) $('extraPause').click();
    else if (gs && gs.style.display === 'flex' && $('pauseButton').textContent === 'Pause' && !$('pauseButton').hidden) $('pauseButton').click();
    const pr = A().prefs();
    const el = openModal('wb-settings', `<section class="wb-settings-card"><header><h2>Settings</h2><button type="button" class="wb-x" id="wbSetClose" aria-label="Close settings">✕</button></header>
      <label>Music<input type="range" id="wbSetMusic" min="0" max="100" step="5" value="${Math.round(pr.music * 100)}"></label>
      <label>Sound effects<input type="range" id="wbSetSfx" min="0" max="100" step="5" value="${Math.round(pr.sfx * 100)}"></label>
      <label class="wb-row"><input type="checkbox" id="wbSetMute" ${pr.muted ? 'checked' : ''}> Mute everything</label>
      <label class="wb-row"><input type="checkbox" id="wbSetFlash" ${S.noFlash ? 'checked' : ''}> Reduce flashing</label>
      <label>Animation intensity<select id="wbSetMotion"><option value="full">Full</option><option value="calm" ${S.calm ? 'selected' : ''}>Reduced</option></select></label>
      <details class="wb-help"><summary>Controls</summary><ul>${HELP.map(h => `<li><b>${esc(h[0])}.</b> ${esc(h[1])}</li>`).join('')}</ul></details>
      <button type="button" class="wb-danger" id="wbSetReset">Reset progress…</button></section>`);
    if (!el) return;
    el.querySelector('#wbSetClose').onclick = el.close;
    el.querySelector('#wbSetMusic').oninput = e => A().setMusic(e.target.value / 100);
    el.querySelector('#wbSetSfx').oninput = e => A().setSfx(e.target.value / 100); el.querySelector('#wbSetSfx').onchange = () => A().sfx('confirm');
    el.querySelector('#wbSetMute').onchange = e => A().setMuted(e.target.checked);
    el.querySelector('#wbSetFlash').onchange = e => { S.noFlash = e.target.checked; applySettings(); saveSettings(); };
    el.querySelector('#wbSetMotion').onchange = e => { S.calm = e.target.value === 'calm'; applySettings(); saveSettings(); };
    el.querySelector('#wbSetReset').onclick = () => { const saved = lock.prev; el.close(); confirmReset(saved); };
    el.querySelector('#wbSetClose').focus();
  }
  function confirmReset() {
    const el = openModal('wb-settings', `<section class="wb-settings-card"><h2>Erase all progress?</h2><p>Chapters, Archives, Echoes and discoveries will be deleted. Volume and accessibility settings are kept.</p>
      <div class="wb-confirm"><button type="button" id="wbResetNo" class="wb-primary">Keep my progress</button><button type="button" id="wbResetYes" class="wb-danger" disabled>Erase progress (3)</button></div></section>`);
    if (!el) return; let n = 3; const yes = el.querySelector('#wbResetYes');
    const tick = setInterval(() => { n--; if (!el.isConnected) { clearInterval(tick); return; } if (n > 0) yes.textContent = `Erase progress (${n})`; else { yes.textContent = 'Yes, erase progress'; yes.disabled = false; clearInterval(tick); } }, 1000);
    el.querySelector('#wbResetNo').onclick = () => { clearInterval(tick); el.close(); }; el.querySelector('#wbResetNo').focus();
    yes.onclick = () => { if (yes.disabled) return; try { localStorage.removeItem(NE.SAVE_KEY); } catch { /* ignore */ } location.reload(); };
  }
  const gear = document.createElement('button'); gear.type = 'button'; gear.className = 'wb-gear'; gear.textContent = '⚙'; gear.setAttribute('aria-label', 'Settings'); gear.onclick = openSettings; document.body.appendChild(gear);

  window.WBLiving = { nearby, interact, drawBelow, drawAbove, onCityEnter, previewCharacter, archiveHTML, openSettings, debug: { LV, ECHOES, SECRETS, W } };
})();
