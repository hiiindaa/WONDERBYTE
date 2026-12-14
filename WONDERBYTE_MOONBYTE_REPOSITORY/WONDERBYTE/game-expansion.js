/* WONDERBYTE — The Null Signal
   Chapters: 1 The Forgotten Grid -> 2 Signal Breaker -> 3 Memory Leak -> 4 Glow Rush (in game.js).
   This file owns: the single save/progression store, chapters 1-3, gate dialogue, Archives,
   the opening sequence and the prologue ending. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const A = () => window.WBAudio || { sfx() {}, music() {}, memoryTone() {} };
  const screen = $('extraGameScreen'), canvas = $('extraCanvas'), ctx = canvas.getContext('2d');
  const overlay = $('tutorialOverlay'), portrait = $('tutorialPortrait');
  const sudokuControls = $('sudokuControls'), sudokuSubmit = $('sudokuSubmit');
  const order = ['sudoku', 'signal', 'memory', 'glow'];
  const titles = { sudoku: 'The Forgotten Grid', signal: 'Signal Breaker', memory: 'Memory Leak', glow: 'Glow Rush' };
  const badges = { sudoku: 'Grid Keeper', signal: 'Signal Decoder', memory: 'Memory Diver', glow: 'Signal Seeker' };
  const COLORS = ['#ff58d8', '#57edff', '#ffe58a', '#a75aff'];
  const COLOR_NAMES = ['Pink', 'Cyan', 'Gold', 'Violet'];
  const KEY = [1, 0, 2, 3, 1, 0];            // the recovered memory pattern (Cyan, Pink, Gold, Violet, Cyan, Pink)
  const MARKS = [4, 8, 11, 17];              // grid cells carrying the relay marks, in reading order
  const MARK_GLYPHS = ['▲', '●', '■', '◆'];
  const MARK_VALUES = [5, 6, 3, 1];          // what sits under each mark in the solved grid
  const CODE = '5631';

  /* ---------------- SAVE (single source of truth) ---------------- */
  const SAVE_KEY = 'neonMisfitsProgressV2';
  function sanitize(raw) {
    const p = { completed: {}, best: {}, badges: [], clues: {}, transmissions: [], traces: [], character: 0, introSeen: false, prologue: false, archiveSeen: [], living: { echoes: [], secrets: [], talk: {}, wand: {}, react: {} } };
    if (!raw || typeof raw !== 'object') return p;
    let chain = true;
    order.forEach(k => { if (chain && raw.completed && raw.completed[k] === true) p.completed[k] = true; else chain = false; });
    order.forEach(k => { const b = raw.best && raw.best[k]; if (p.completed[k] && Number.isFinite(b) && b >= 0) p.best[k] = b; });
    p.badges = order.filter(k => p.completed[k]).map(k => badges[k]);
    if (p.completed.sudoku) p.clues.sudoku = CODE;
    if (p.completed.signal) { p.clues.signal = 'TRANSMISSION'; p.transmissions = ['transmission-01']; }
    if (p.completed.memory) p.clues.memory = KEY.slice();
    if (Array.isArray(raw.traces)) p.traces = [...new Set(raw.traces.filter(n => Number.isInteger(n) && n >= 0 && n < 4))];
    if (Number.isInteger(raw.character) && raw.character >= 0 && raw.character < 15) p.character = raw.character;
    const lv = raw.living && typeof raw.living === 'object' ? raw.living : {}, ids = a => Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && x.length < 40))].slice(0, 40) : [];
    const cnt = o => { const r = {}; if (o && typeof o === 'object') Object.keys(o).slice(0, 40).forEach(k => { if (Number.isInteger(o[k]) && o[k] >= 0 && o[k] < 999) r[k] = o[k]; }); return r; };
    p.living = { echoes: ids(lv.echoes), secrets: ids(lv.secrets), talk: cnt(lv.talk), wand: cnt(lv.wand), react: {} };
    order.forEach(k => { if (p.completed[k] && lv.react && lv.react[k] === true) p.living.react[k] = true; });
    p.introSeen = raw.introSeen === true;
    p.prologue = raw.prologue === true && order.every(k => p.completed[k]);
    return p;
  }
  const progress = (() => { try { return sanitize(JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch { return sanitize(null); } })();
  const save = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) { console.warn('Could not save progress', e); } };
  const isUnlocked = game => { const i = order.indexOf(game); return i === 0 || (i > 0 && order.slice(0, i).every(k => progress.completed[k] === true)); };
  const completedCount = () => order.filter(k => progress.completed[k]).length;

  /* ---------------- shared helpers ---------------- */
  let active = null, page = 0, raf = 0, last = 0, paused = false, state = {}, launching = false, resultAdvanceTimer = 0;
  const charName = () => $('previewName')?.textContent || 'Dinosaur Boy';
  const portraitPath = () => $('previewImage')?.getAttribute('src') || 'assets/characters/halloween_partygoers/boy_in_a_dinosaur_costume_with_a_hood.png';
  const charPath = 'assets/characters/halloween_partygoers/';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Fixed supporting cast: each role keeps one face. If the player picked that sprite, the next fallback is used.
  const CAST = {
    mika: { name: 'Mika', role: 'The Listener', prefs: [7, 9, 2] },
    pip: { name: 'Pip', role: 'The Drifter', prefs: [13, 14, 8] },
    wanderer: { name: 'The Wanderer', role: 'Unknown', prefs: [11, 12, 6] },
    observer: { name: 'Juno', role: 'The Observer', prefs: [2, 3, 4] },
    pattern: { name: 'Dr. Vex', role: 'The Pattern Reader', prefs: [6, 5, 1] }
  };
  function castIndex(key) {
    const sel = window.WBGame?.getSelected() ?? progress.character, used = new Set([sel]);
    for (const k of Object.keys(CAST)) { const pick = CAST[k].prefs.find(i => !used.has(i)); if (pick === undefined) continue; if (k === key) return pick; used.add(pick); }
    return CAST[key].prefs[0];
  }
  function castSprite(key) { const c = window.WBGame?.characters?.[castIndex(key)]; return c ? charPath + c.file : portraitPath(); }

  function toast(msg) {
    document.querySelectorAll('.wb-toast').forEach(n => n.remove());
    const t = document.createElement('div'); t.className = 'wb-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
  }

  /* ---------------- gate dialogue ---------------- */
  const gateInfo = {
    sudoku: { speaker: 'pattern', purpose: 'A maintenance record, torn in half. Restoring its grid rebuilds the relay arrangement Nova once used to keep its districts connected.', open: 'Rows are missing, but the rules are simple. I will hold the other half of the page.' },
    signal: { speaker: 'mika', purpose: 'A damaged transmitter hums on a mast above the street. Use the restored grid to seat its four relays in the right firing order.', open: 'It only crackles when I stand near it. Bring the grid, and a good ear.' },
    memory: { speaker: 'observer', purpose: 'The transmission carried more than data. A pattern of colours is buried in it. Watch it, hold it, and rebuild it.', open: 'Same four lights, every time I walk past. But the order keeps changing. Or I keep forgetting it.' },
    glow: { speaker: 'pip', purpose: 'Unstable signal fragments are drifting through the street. Use the memory pattern to gather them in order and steady the signal.', open: 'They move like they are looking for someone. Try catching them in the right order.' }
  };
  function openGate(game) {
    if (!titles[game] || window.neonTutorialOpen || document.getElementById('nmLockedWarning')) return;
    const info = gateInfo[game], idx = order.indexOf(game), unlocked = isUnlocked(game), done = !!progress.completed[game];
    const prev = titles[order[Math.max(0, idx - 1)]], who = CAST[info.speaker];
    const panel = document.createElement('div'); panel.id = 'nmLockedWarning'; panel.className = 'nm-locked-warning';
    const status = done ? 'Completed — you can replay it' : unlocked ? 'Available' : 'Locked';
    const line = unlocked ? info.open : `This gate is sealed. Finish <strong>${esc(prev)}</strong> first, and it will open.`;
    panel.innerHTML = `<section class="nm-locked-card wb-gate-card" role="dialog" aria-modal="true" aria-label="${esc(titles[game])}">
      <div class="nm-locked-portrait"><img src="${castSprite(info.speaker)}" alt="${esc(who.name)}"></div>
      <div class="nm-locked-copy"><small>Gate 0${idx + 1} - ${esc(who.name)}, ${esc(who.role.toLowerCase())}</small>
      <h2>${esc(titles[game])}</h2><span class="wb-status wb-status-${done ? 'done' : unlocked ? 'open' : 'locked'}">${status}</span>
      <p>${unlocked ? esc(info.purpose) : ''} ${line}</p>
      <div class="wb-gate-actions">${unlocked ? '<button type="button" id="wbEnter" class="wb-primary">Enter challenge</button>' : ''}<button type="button" id="nmLockedClose">${unlocked ? 'Not yet' : 'Back to the street'}</button></div></div></section>`;
    document.body.appendChild(panel); window.neonTutorialOpen = true; window.WBGame?.pauseWorld?.();
    A().sfx(unlocked ? 'gate' : 'locked');
    const close = () => { panel.remove(); window.neonTutorialOpen = false; document.removeEventListener('keydown', onKey, true); window.WBGame?.resumeWorld?.(); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    panel.querySelector('#nmLockedClose').onclick = close;
    panel.onclick = e => { if (e.target === panel) close(); };
    const enter = panel.querySelector('#wbEnter');
    if (enter) { enter.onclick = () => { enter.disabled = true; close(); showTutorial(game); }; enter.focus(); } else panel.querySelector('#nmLockedClose').focus();
  }

  /* ---------------- NPC dialogue (called from game.js) ---------------- */
  const NPC_LINES = {
    mika: ['Did you hear that? Under the music there is a second track — static with a pulse. The grid at Gate 01 hums in the same rhythm.',
      'The grid is still warm. My headphones keep catching a voice in that signal. It stops mid-sentence, every time.',
      'That transmission… I recorded it too. Mine ends differently. Same signal, different endings. Funny, right?',
      'The colours — I have been humming them all day without knowing why. Whatever waits at Gate 04 is going to want that tune.',
      'It is quiet now. Not silent. Quiet like someone holding their breath.'],
    pip: ['Shortcuts are my thing, and the alley behind the grid ends at a wall that was not there yesterday. Nova is moving the furniture.',
      'Gate 02 used to be a minute away. Today it takes forever or no time at all, depending on how you walk. Try it.',
      'I took a stairwell down and came out on a roof. Same stairwell. Do not ask me how.',
      'Last gate is hiding something. Nothing is where it should be, but I think the signal does that on purpose.',
      'The roads are lining up again. Almost. One still goes somewhere I cannot find on any map.'],
    wanderer: ['You walk like someone this street remembers. No, I will not explain. Start with the grid.',
      'Good. Numbers first, wires second. Read the marks the way a reader would meet them.',
      'Did the voice sound familiar? Do not answer. Just keep listening.',
      'Colours, then. Hold them in order — you will need them where the light moves fast.',
      'Rest. Tomorrow is a different chapter. And yes, it knew you. That part I cannot say yet.']
  };
  const NPC_TITLES = { mika: ['Under the music', 'A voice that stops', 'Different endings', 'The tune I cannot lose', 'Holding its breath'],
    pip: ['Moving furniture', 'The long short way', 'Stairs that lie', 'On purpose', 'One road left'],
    wanderer: ['Start with the grid', 'Read like a reader', 'Keep listening', 'In order', 'Not yet'] };
  function npcDialogue(key) {
    const stage = Math.min(4, completedCount()), who = CAST[key];
    return { name: who.name, role: who.role, sprite: castSprite(key), title: NPC_TITLES[key][stage], text: NPC_LINES[key][stage] };
  }

  /* ---------------- tutorials ---------------- */
  const tutorials = {
    sudoku: [
      ['Chapter 01 - The torn record', 'A page of Nova’s maintenance log', 'You found half of a city maintenance record. Its grid is damaged. Restoring it rebuilds a relay arrangement Nova once used to connect its districts.', 'Four gold marks sit on the grid. Remember them.'],
      ['Field notes - Grid rules', 'Every row, column and box matters', 'Fill each empty square with a number from 1 to 6. No number may repeat in a row, a column, or a 2x3 box.', 'Click a cell, then pick a number. Clashing numbers glow pink.'],
      ['Mission - Rebuild the arrangement', 'Restore the grid', 'Solve every empty cell. The puzzle has one answer and it can be reached by logic alone — no guessing.', 'You can change or clear any number before you submit.']
    ],
    signal: [
      ['Chapter 02 - The mast', 'A transmitter with a broken voice', 'The transmitter on the mast lost its relay order. The grid you restored is its repair record, and it is all the evidence you have.', 'Your restored grid is on the left.'],
      ['Field notes - Relays', 'Read the marks', 'Four relay plates must go into four firing slots. Each plate matches a symbol on the grid, and its channel is the number beneath that symbol.', 'Click a symbol on the grid to inspect its cell.'],
      ['Mission - Fire in order', 'Rebuild the signal', 'Read the repair note, place the plates, then test the signal. Right plates lock in. Wrong ones slide back out.', 'Stuck? The hint button gives one nudge at a time.']
    ],
    memory: [
      ['Chapter 03 - The recording', 'The signal remembers', 'The transmitter held more than machinery. Buried in its static is a pattern of colours — a memory that does not belong to the mast.', 'Watch closely. Each round adds another light.'],
      ['Field notes - Pattern memory', 'Repeat what you see', 'Watch the lights, then press the same colours in the same order. Every round reveals one more step of the pattern.', 'You can replay the sequence at any time.'],
      ['Mission - Rebuild the memory', 'Complete five rounds', 'Finish all five rounds to recover the full pattern. You will need it for the last gate.', 'Three mistakes are allowed.']
    ]
  };

  function showTutorial(game) {
    if (!titles[game] || active || launching || !overlay.hidden) return;
    window.WBGame?.pauseWorld?.();
    if (!isUnlocked(game)) { openGate(game); return; }
    if (game === 'glow') { window.openGameScreen?.(); return; }
    active = null; page = 0; tutGame = game; window.neonTutorialOpen = true;
    portrait.src = portraitPath(); $('tutorialCharacterName').textContent = charName();
    overlay.hidden = false; overlay.className = 'rush-briefing-overlay';
    const swap = (sel, cls) => { const el = overlay.querySelector(sel); if (el) el.className = cls; };
    swap('.tutorial-card, .rush-briefing-card', 'rush-briefing-card'); swap('.tutorial-brand, .rush-briefing-topline', 'rush-briefing-topline');
    swap('.tutorial-character, .rush-briefing-character-wrap', 'rush-briefing-character-wrap'); swap('.tutorial-copy, .rush-briefing-copy', 'rush-briefing-copy');
    $('tutorialTag').className = 'rush-briefing-tag'; $('tutorialHint').className = 'rush-briefing-hint'; $('tutorialDots').className = 'rush-briefing-dots'; $('tutorialNext').className = 'rush-briefing-next';
    renderTutorial();
  }
  let tutGame = null;
  function renderTutorial() {
    const list = tutorials[tutGame], t = list[page];
    $('tutorialTag').textContent = t[0]; $('tutorialTitle').textContent = t[1]; $('tutorialText').textContent = t[2]; $('tutorialHint').textContent = t[3];
    $('tutorialDots').innerHTML = list.map((_, i) => `<span class="${i === page ? 'active' : ''}"></span>`).join('');
    $('tutorialNext').innerHTML = page === list.length - 1 ? `Start ${titles[tutGame]} <span>▶</span>` : 'Next <span>▶</span>';
  }
  $('tutorialNext').addEventListener('click', () => {
    if (launching || !tutGame) return;
    const list = tutorials[tutGame];
    if (page < list.length - 1) { page++; renderTutorial(); return; }
    launching = true; const game = tutGame; overlay.classList.add('briefing-exit');
    setTimeout(() => { overlay.hidden = true; overlay.classList.remove('briefing-exit'); window.neonTutorialOpen = false; tutGame = null; launching = false; start(game); }, 350);
  });

  /* ---------------- screens ---------------- */
  function showScreen() { ['lobby', 'characterScreen', 'worldScreen', 'gameScreen'].forEach(id => $(id).style.display = 'none'); screen.style.display = 'flex'; }
  function baseState(game) { return { game, done: false, score: 0, round: 0, mistakes: 0, phase: 'watch', phaseTime: 0, sequence: [], input: [], feedback: '', selected: -1, grid: [], given: [], flash: -1, flashT: 0, hints: 0, hintText: '', plates: [], slotFx: [], inspected: {}, inspect: -1, powered: false, powerT: 0, selPlate: -1, testT: 0 }; }

  /* ---------------- Game 1 data ---------------- */
  const sudokuSolution = [1,2,3,4,5,6,4,5,6,1,2,3,2,3,4,5,6,1,5,6,1,2,3,4,3,4,5,6,1,2,6,1,2,3,4,5];
  const sudokuPuzzle = [1,0,3,0,5,0,0,5,0,1,0,3,2,0,4,0,6,0,5,0,1,2,0,4,0,4,0,6,0,2,6,0,2,0,4,0];

  function start(game) {
    if (!isUnlocked(game)) { openGate(game); return; }
    if (active) return;
    window.WBGame?.pauseWorld?.();
    active = game; state = baseState(game);
    if (game === 'sudoku') { state.grid = sudokuPuzzle.slice(); state.given = sudokuPuzzle.map(Boolean); }
    if (game === 'signal') { state.plates = [2, 3, 0, 1].map(sym => ({ sym, slot: -1, locked: false, fx: 0 })); }
    if (game === 'memory') nextMemoryRound();
    showScreen(); A().music('puzzle');
    $('extraGameTitle').textContent = titles[game]; $('extraGameLabel').textContent = `WONDERBYTE - ${charName()}`;
    $('extraPause').hidden = false; $('extraPause').textContent = 'Pause'; $('extraHub').hidden = false; paused = false;
    const prompts = { sudoku: 'Restore the grid. The four gold marks will matter later.', signal: 'Read the note, inspect the marks, then seat the four relays.', memory: 'Watch the lights, then repeat the pattern.' };
    $('extraPrompt').style.display = game === 'sudoku' ? 'none' : 'block'; $('extraPrompt').textContent = prompts[game];
    $('extraControls').textContent = { sudoku: 'Select a cell, choose a number, then submit.', signal: 'Click a plate, then a slot. Click a grid symbol to inspect it.', memory: 'Click the colours in the same order.' }[game];
    sudokuControls.hidden = game !== 'sudoku'; sudokuControls.setAttribute('aria-hidden', game !== 'sudoku' ? 'true' : 'false');
    $('extraStats').textContent = ''; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
  }
  function nextMemoryRound() { state.sequence = KEY.slice(0, state.round + 2); state.input = []; state.phase = 'watch'; state.phaseTime = 0; }
  function loop(t) { if (!active) return; const dt = Math.min((t - last) / 1000, .05); last = t; if (!paused && !state.done) update(dt); draw(t); if (active && !state.done) raf = requestAnimationFrame(loop); }

  const STEP = .8, LIT = .55;
  function update(dt) {
    if (state.flashT > 0) { state.flashT -= dt; if (state.flashT <= 0) state.flash = -1; }
    if (active === 'memory') {
      if (state.phase === 'watch') {
        const before = Math.floor(state.phaseTime / STEP); state.phaseTime += dt; const after = Math.floor(state.phaseTime / STEP);
        const idx = after, within = state.phaseTime - idx * STEP;
        if (idx < state.sequence.length && (after !== before || state.phaseTime === dt)) { if (within < LIT) A().memoryTone(state.sequence[idx]); }
        if (state.phaseTime > state.sequence.length * STEP + .5) { state.phase = 'input'; state.phaseTime = 0; $('extraPrompt').textContent = 'Your turn. Repeat the colours in order.'; }
      } else if (state.phase === 'between') {
        state.phaseTime += dt; if (state.phaseTime > .9) { nextMemoryRound(); $('extraPrompt').textContent = 'Watch the lights, then repeat them.'; }
      }
    }
    if (active === 'signal') {
      state.plates.forEach(p => { if (p.fx > 0) p.fx -= dt; });
      if (state.testT > 0) { state.testT -= dt; if (state.testT <= 0) state.plates.forEach(p => { if (!p.locked && p.slot >= 0) { p.slot = -1; } }); }
      if (state.powered) { state.powerT += dt; if (state.powerT > 4.4) finish(true); }
    }
  }

  /* ---------------- drawing ---------------- */
  const FONT_UI = '"NM Rainy Hearts", sans-serif', FONT_NUM = '"NM PixelScript", "NM Rainy Hearts", monospace';
  function wrap(text, x, y, maxW, lh) {
    const words = text.split(' '); let line = '';
    words.forEach(w => { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = test; });
    if (line) ctx.fillText(line, x, y); return y + lh;
  }
  function draw(t) {
    ctx.clearRect(0, 0, 960, 540);
    const bg = ctx.createLinearGradient(0, 0, 0, 540); bg.addColorStop(0, '#10162d'); bg.addColorStop(1, '#090b1c'); ctx.fillStyle = bg; ctx.fillRect(0, 0, 960, 540);
    ctx.strokeStyle = 'rgba(87,237,255,.07)'; ctx.lineWidth = 1;
    for (let x = 0; x < 960; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 540); ctx.stroke(); }
    for (let y = 0; y < 540; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
    ctx.textAlign = 'center'; ctx.fillStyle = '#57edff'; ctx.font = '26px "NM Chaos", monospace'; ctx.fillText(titles[active], 480, 44);
    if (active === 'sudoku') drawSudoku(); if (active === 'signal') drawSignal(t); if (active === 'memory') drawMemory(t);
    if (paused) { ctx.fillStyle = '#090b1cee'; ctx.fillRect(0, 0, 960, 540); ctx.fillStyle = '#ffe58a'; ctx.textAlign = 'center'; ctx.font = '34px "NM Chaos", monospace'; ctx.fillText('Signal on hold', 480, 270); }
    ctx.textAlign = 'left';
  }
  function conflicts(grid) {
    const bad = new Set(), groups = [];
    for (let r = 0; r < 6; r++) groups.push(Array.from({ length: 6 }, (_, c) => r * 6 + c));
    for (let c = 0; c < 6; c++) groups.push(Array.from({ length: 6 }, (_, r) => r * 6 + c));
    for (let br = 0; br < 6; br += 2) for (let bc = 0; bc < 6; bc += 3) { const g = []; for (let r = br; r < br + 2; r++) for (let c = bc; c < bc + 3; c++) g.push(r * 6 + c); groups.push(g); }
    groups.forEach(g => { const seen = {}; g.forEach(i => { const v = grid[i]; if (!v) return; (seen[v] ||= []).push(i); }); Object.values(seen).forEach(l => { if (l.length > 1) l.forEach(i => bad.add(i)); }); });
    return bad;
  }
  function drawMark(x, y, size, i, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#ffe58a'; ctx.font = `${Math.round(size * .42)}px ${FONT_NUM}`; ctx.textAlign = 'right'; ctx.fillText(MARK_GLYPHS[i], x + size - 4, y + size * .36); ctx.restore();
  }
  function drawSudoku() {
    const size = 54, left = 318, top = 92, bad = conflicts(state.grid);
    ctx.textAlign = 'center'; ctx.fillStyle = '#cbd4f5'; ctx.font = `17px ${FONT_UI}`;
    ctx.fillText('Fill each row, column and 2x3 box with the numbers 1–6.', 480, 76);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, x = left + c * size, y = top + r * size;
      ctx.fillStyle = state.selected === i ? '#35477b' : state.given[i] ? '#26345b' : '#171d3e'; ctx.fillRect(x, y, size, size);
      if (bad.has(i)) { ctx.fillStyle = 'rgba(255,88,216,.28)'; ctx.fillRect(x, y, size, size); }
      ctx.strokeStyle = state.selected === i ? '#ffe58a' : '#52618e'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, size - 1, size - 1);
      ctx.textAlign = 'center'; ctx.fillStyle = bad.has(i) ? '#c987bd' : state.given[i] ? '#83bac8' : '#c7d1e8'; ctx.font = `17px ${FONT_NUM}`; ctx.fillText(state.grid[i] || '', x + size / 2, y + 34);
      const m = MARKS.indexOf(i); if (m >= 0) { drawMark(x, y, size, m); ctx.strokeStyle = 'rgba(255,229,138,.7)'; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, size - 4, size - 4); }
    }
    ctx.save(); ctx.strokeStyle = '#8da5df'; ctx.lineWidth = 3;
    [left, left + 162, left + 324].forEach(x => { ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + 324); ctx.stroke(); });
    [top, top + 108, top + 216, top + 324].forEach(y => { ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(left + 324, y); ctx.stroke(); }); ctx.restore();
    ctx.textAlign = 'center';
    if (state.feedback) { ctx.fillStyle = '#ffe58a'; ctx.font = `16px ${FONT_UI}`; ctx.fillText(state.feedback, 480, 527); }
    ctx.fillStyle = '#9aa8d6'; ctx.font = `14px ${FONT_UI}`; ctx.fillText('Gold marks: relay cells on the record.', 150, 120);
    ctx.textAlign = 'left';
  }

  /* ---- Game 2 layout (canvas coordinates) ---- */
  const G2 = { gx: 48, gy: 128, gs: 44, slotX: 660, slotY: 150, slotW: 58, slotH: 76, slotGap: 66, trayY: 330, test: { x: 640, y: 448, w: 130, h: 38 }, hint: { x: 790, y: 448, w: 130, h: 38 } };
  const NOTE = 'The gold marks reveal four relay channels. Read them in the recovered order: 5 → 6 → 3 → 1. Seat each matching plate in slots 1–4, then test the signal.';
  const HINTS = ['Inspect each gold mark on the restored grid. Its number is the relay channel.', 'The recovered code is 5631. Read it as the four firing channels, from first slot to fourth.', 'Match each plate channel to the next digit: 5, then 6, then 3, then 1.'];
  function slotPos(i) { return { x: G2.slotX + i * G2.slotGap, y: G2.slotY }; }
  function trayPos(i) { return { x: 646 + i * 74, y: G2.trayY }; }
  function plateRect(p, i) { return p.slot >= 0 ? { ...slotPos(p.slot), w: G2.slotW, h: G2.slotH } : { ...trayPos(i), w: 62, h: 76 }; }
  function drawPlate(p, rect, t) {
    const shake = p.fx > 0 ? Math.sin(p.fx * 60) * 4 : 0, sel = state.selPlate === state.plates.indexOf(p);
    const x = rect.x + shake, y = rect.y;
    ctx.fillStyle = p.locked ? '#16365a' : '#232b52'; ctx.fillRect(x, y, rect.w, rect.h);
    ctx.lineWidth = sel ? 3 : 2; ctx.strokeStyle = p.locked ? '#57edff' : p.fx > 0 ? '#ff58d8' : sel ? '#ffe58a' : '#8da5df'; ctx.strokeRect(x + 1, y + 1, rect.w - 2, rect.h - 2);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffe58a'; ctx.font = `30px ${FONT_NUM}`; ctx.fillText(MARK_GLYPHS[p.sym], x + rect.w / 2, y + 34);
    const known = state.inspected?.[p.sym] || p.locked || state.powered;
    ctx.fillStyle = known ? '#9cf6ff' : '#6a769e'; ctx.font = `15px ${FONT_UI}`; ctx.fillText(known ? `Ch ${MARK_VALUES[p.sym]}` : 'Ch ?', x + rect.w / 2, y + 62);
  }
  function drawSignal(t) {
    state.inspected ||= {};
    // left: restored grid
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffe58a'; ctx.font = `15px ${FONT_UI}`; ctx.fillText('Restored grid - maintenance record', G2.gx, G2.gy - 14);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, x = G2.gx + c * G2.gs, y = G2.gy + r * G2.gs, m = MARKS.indexOf(i);
      ctx.fillStyle = state.inspect === m && m >= 0 ? '#35477b' : '#171d3e'; ctx.fillRect(x, y, G2.gs, G2.gs);
      ctx.strokeStyle = m >= 0 ? '#ffe58a' : '#3c4873'; ctx.lineWidth = m >= 0 ? 2 : 1; ctx.strokeRect(x + .5, y + .5, G2.gs - 1, G2.gs - 1);
      ctx.textAlign = 'center'; ctx.fillStyle = m >= 0 ? '#fff' : '#8d9bc7'; ctx.font = `20px ${FONT_NUM}`; ctx.fillText(sudokuSolution[i], x + G2.gs / 2, y + 29);
      if (m >= 0) drawMark(x, y, G2.gs, m);
    }
    ctx.textAlign = 'left'; ctx.fillStyle = '#cbd4f5'; ctx.font = `14px ${FONT_UI}`;
    const readout = state.inspect >= 0 ? `${MARK_GLYPHS[state.inspect]}  row ${Math.floor(MARKS[state.inspect] / 6) + 1}, column ${MARKS[state.inspect] % 6 + 1} - channel ${MARK_VALUES[state.inspect]}` : 'Click a gold mark to inspect its cell.';
    ctx.fillText(readout, G2.gx, G2.gy + 6 * G2.gs + 24);
    // middle: note + hints
    ctx.fillStyle = '#10162d'; ctx.fillRect(350, 100, 270, 200); ctx.strokeStyle = '#a75aff'; ctx.lineWidth = 2; ctx.strokeRect(351, 101, 268, 198);
    ctx.fillStyle = '#ff9be8'; ctx.font = `15px ${FONT_UI}`; ctx.fillText('Maintenance note', 364, 124);
    ctx.fillStyle = '#e6ecff'; ctx.font = `14px ${FONT_UI}`; wrap(NOTE, 364, 148, 244, 18);
    ctx.fillStyle = '#10162d'; ctx.fillRect(350, 316, 270, 76); ctx.strokeStyle = '#52618e'; ctx.lineWidth = 1; ctx.strokeRect(351, 317, 268, 74);
    ctx.fillStyle = '#ffe58a'; ctx.font = `13px ${FONT_UI}`; wrap(state.hintText || 'Need a nudge? Press Hint.', 364, 339, 242, 17);
    // right: transmitter
    ctx.fillStyle = '#10162d'; ctx.fillRect(636, 96, 290, 150); ctx.strokeStyle = state.powered ? '#ffe58a' : '#57edff'; ctx.lineWidth = 2; ctx.strokeRect(637, 97, 288, 148);
    ctx.textAlign = 'left'; ctx.fillStyle = '#57edff'; ctx.font = `15px ${FONT_UI}`; ctx.fillText(state.powered ? 'Transmitter - online' : 'Transmitter - damaged', 650, 118);
    for (let i = 0; i < 4; i++) {
      const s = slotPos(i); ctx.strokeStyle = '#52618e'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.strokeRect(s.x + 1, s.y + 1, G2.slotW - 2, G2.slotH - 2); ctx.setLineDash([]);
      ctx.textAlign = 'center'; ctx.fillStyle = '#8d9bc7'; ctx.font = `12px ${FONT_UI}`; ctx.fillText(['1st', '2nd', '3rd', '4th'][i], s.x + G2.slotW / 2, s.y + G2.slotH + 15);
    }
    ctx.textAlign = 'left'; ctx.fillStyle = '#cbd4f5'; ctx.font = `13px ${FONT_UI}`; ctx.fillText('Spare relay plates', 646, G2.trayY - 10);
    let trayIdx = 0;
    state.plates.forEach(p => { if (p.slot >= 0) drawPlate(p, plateRect(p, 0), t); else { drawPlate(p, plateRect(p, trayIdx), t); trayIdx++; } });
    // tray layout recomputes so loose plates stay together
    // buttons
    const btn = (b, label, color) => { ctx.fillStyle = '#10162d'; ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2); ctx.textAlign = 'center'; ctx.fillStyle = color; ctx.font = `16px ${FONT_UI}`; ctx.fillText(label, b.x + b.w / 2, b.y + 25); };
    btn(G2.test, 'Test signal', '#57edff'); btn(G2.hint, state.hints >= 3 ? 'Hint 3/3' : `Hint ${state.hints}/3`, '#ffe58a');
    ctx.textAlign = 'left'; ctx.fillStyle = '#ff9be8'; ctx.font = `13px ${FONT_UI}`; if (state.feedback) wrap(state.feedback, 350, 416, 270, 17);
    if (state.powered) {
      const k = Math.min(1, state.powerT / 1.2); ctx.fillStyle = `rgba(9,11,28,${.82 * k})`; ctx.fillRect(0, 0, 960, 540);
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffe58a'; ctx.font = `54px ${FONT_NUM}`; ctx.globalAlpha = k; ctx.fillText('5   6   3   1', 480, 190);
      ctx.fillStyle = '#57edff'; ctx.font = `18px ${FONT_UI}`; ctx.fillText('The mast hums. Something is coming through…', 480, 232);
      const lines = ['“…n… nova…?”', '“…is that you? …we kept your place on the line…”', '“…remember the colours…”'];
      ctx.fillStyle = '#e6ecff'; ctx.font = `22px ${FONT_UI}`; lines.forEach((l, i) => { const a = Math.min(1, Math.max(0, (state.powerT - 1.2 - i * .95) / .6)); ctx.globalAlpha = a * k; ctx.fillText(l, 480, 300 + i * 40); });
      ctx.globalAlpha = 1;
    }
  }
  function drawMemory(t) {
    ctx.textAlign = 'center'; ctx.fillStyle = '#dce5ff'; ctx.font = `18px ${FONT_UI}`;
    ctx.fillText(state.phase === 'watch' ? 'Watch the lights' : state.phase === 'between' ? 'Memory held' : 'Repeat the pattern', 480, 100);
    ctx.fillStyle = '#ffe58a'; ctx.font = `17px ${FONT_UI}`; ctx.fillText(`Round ${Math.min(5, state.round + 1)}/5   -   Mistakes ${state.mistakes}/3`, 480, 134);
    // sequence pips
    const len = state.sequence.length; for (let i = 0; i < len; i++) { const px = 480 + (i - (len - 1) / 2) * 26; ctx.fillStyle = i < state.input.length ? '#ffe58a' : '#2c3563'; ctx.fillRect(px - 8, 156, 16, 8); }
    const lit = state.phase === 'watch' ? (() => { const idx = Math.floor(state.phaseTime / STEP); return idx < len && state.phaseTime - idx * STEP < LIT ? state.sequence[idx] : -1; })() : state.flash;
    for (let i = 0; i < 4; i++) {
      const x = 210 + i * 180, on = lit === i;
      ctx.save(); ctx.shadowBlur = on ? 45 : 8; ctx.shadowColor = COLORS[i]; ctx.fillStyle = COLORS[i]; ctx.globalAlpha = on ? 1 : .5; ctx.beginPath(); ctx.arc(x, 290, 58, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      ctx.strokeStyle = on ? '#fff' : '#10162d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, 290, 58, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#10162d'; ctx.font = `22px ${FONT_NUM}`; ctx.fillText(String(i + 1), x, 298); ctx.fillStyle = '#cbd4f5'; ctx.font = `15px ${FONT_UI}`; ctx.fillText(COLOR_NAMES[i], x, 372);
    }
    const rb = { x: 400, y: 410, w: 160, h: 34 }; ctx.fillStyle = '#10162d'; ctx.fillRect(rb.x, rb.y, rb.w, rb.h); ctx.strokeStyle = '#57edff'; ctx.lineWidth = 2; ctx.strokeRect(rb.x + 1, rb.y + 1, rb.w - 2, rb.h - 2); ctx.fillStyle = '#57edff'; ctx.font = `15px ${FONT_UI}`; ctx.fillText('Replay sequence', 480, 432);
    ctx.fillStyle = '#9aa8d6'; ctx.font = `14px ${FONT_UI}`; ctx.fillText('Every round reveals one more step of the recovered pattern.', 480, 480);
  }

  /* ---------------- Game 1 logic ---------------- */
  function submitSudoku() {
    if (active !== 'sudoku' || state.done) return;
    if (state.grid.some(v => !v)) { state.feedback = 'Fill every square before submitting.'; A().sfx('reject'); return; }
    const bad = conflicts(state.grid);
    if (bad.size) { state.feedback = 'Some numbers clash. The pink squares share a row, column or box.'; A().sfx('reject'); return; }
    if (state.grid.every((v, i) => v === sudokuSolution[i])) { A().sfx('success'); finish(true, `Read the four gold marks in order: ${MARK_VALUES.join(' - ')}.`); }
    else { state.feedback = 'No clashes — but one square is still wrong. Re-check the logic.'; A().sfx('reject'); }
  }
  function sudokuClick(x, y) {
    const left = 318, top = 92, size = 54;
    if (x >= left && x < left + size * 6 && y >= top && y < top + size * 6) { const i = Math.floor((y - top) / size) * 6 + Math.floor((x - left) / size); if (!state.given[i]) { state.selected = i; A().sfx('select'); } }
  }
  function chooseSudokuNumber(number) {
    if (active !== 'sudoku' || paused || state.done || state.selected < 0 || state.given[state.selected]) return;
    if (!Number.isInteger(number) || number < 0 || number > 6) return;
    state.grid[state.selected] = number; state.feedback = ''; A().sfx('select');
  }
  sudokuControls.querySelectorAll('[data-sudoku-number]').forEach(b => b.addEventListener('click', () => chooseSudokuNumber(Number(b.dataset.sudokuNumber))));
  sudokuSubmit.addEventListener('click', submitSudoku);

  /* ---------------- Game 2 logic ---------------- */
  const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  function signalClick(x, y) {
    if (state.powered) return;
    // grid inspection
    if (x >= G2.gx && x < G2.gx + 6 * G2.gs && y >= G2.gy && y < G2.gy + 6 * G2.gs) {
      const i = Math.floor((y - G2.gy) / G2.gs) * 6 + Math.floor((x - G2.gx) / G2.gs), m = MARKS.indexOf(i);
      if (m >= 0) { state.inspect = m; state.inspected[m] = true; A().sfx('select'); } else { state.inspect = -1; }
      return;
    }
    if (inRect(x, y, G2.hint)) { if (state.hints < 3) { state.hints++; } state.hintText = HINTS[Math.min(state.hints, 3) - 1] || HINTS[0]; A().sfx('confirm'); return; }
    if (inRect(x, y, G2.test)) { testSignal(); return; }
    // plates: slots first, then tray
    let trayIdx = 0; const hits = [];
    state.plates.forEach((p, idx) => { const r = p.slot >= 0 ? plateRect(p, 0) : plateRect(p, trayIdx++); if (inRect(x, y, r)) hits.push(idx); });
    if (hits.length) {
      const idx = hits[0], p = state.plates[idx]; if (p.locked) return;
      state.selPlate = state.selPlate === idx ? -1 : idx; if (state.selPlate >= 0) { state.inspect = MARK_GLYPHS.indexOf(MARK_GLYPHS[p.sym]); state.inspected[p.sym] = state.inspected[p.sym] || false; } A().sfx('select'); return;
    }
    for (let i = 0; i < 4; i++) {
      const s = slotPos(i);
      if (inRect(x, y, { x: s.x, y: s.y, w: G2.slotW, h: G2.slotH })) {
        if (state.selPlate < 0) return;
        const mine = state.plates[state.selPlate], occupant = state.plates.find(p => p.slot === i);
        if (occupant && occupant.locked) return;
        if (occupant) occupant.slot = mine.slot;
        mine.slot = i; state.selPlate = -1; state.feedback = ''; A().sfx('place'); return;
      }
    }
    state.selPlate = -1;
  }
  function testSignal() {
    if (state.testT > 0) return;
    if (state.plates.some(p => p.slot < 0)) { state.feedback = 'Seat all four relay plates first.'; A().sfx('reject'); return; }
    let right = 0;
    state.plates.forEach(p => {
      if (p.locked) { right++; return; }
      // The Sudoku code is the actual firing order: each slot expects that channel.
      if (MARK_VALUES[p.sym] === Number(CODE[p.slot])) { p.locked = true; right++; } else p.fx = .8;
    });
    if (right === 4) { state.powered = true; state.powerT = 0; state.feedback = ''; A().sfx('success'); setTimeout(() => A().sfx('discover'), 1300); }
    else { state.feedback = right ? `${right} relay${right > 1 ? 's' : ''} locked in. The others slide back out — re-read the note.` : 'No relay caught. Check what order the marks appear in.'; state.testT = .9; A().sfx('reject'); }
  }

  /* ---------------- Game 3 logic ---------------- */
  function memoryPick(i) {
    if (state.phase !== 'input' || state.done) return;
    state.flash = i; state.flashT = .25; A().memoryTone(i);
    state.input.push(i); const pos = state.input.length - 1;
    if (state.sequence[pos] !== i) {
      state.mistakes++; state.input = []; A().sfx('reject');
      if (state.mistakes >= 3) { finish(false, 'The memory slipped back into the static.'); return; }
      state.phase = 'watch'; state.phaseTime = 0; $('extraPrompt').textContent = 'Not quite. Watch the pattern again.'; return;
    }
    if (state.input.length === state.sequence.length) {
      state.round++; state.score += state.round * 150; A().sfx('accept');
      if (state.round >= 5) { setTimeout(() => finish(true, 'The full pattern is yours: Cyan - Pink - Gold - Violet - Cyan - Pink.'), 450); state.phase = 'between'; return; }
      state.phase = 'between'; state.phaseTime = 0; $('extraPrompt').textContent = 'Memory held. The next step surfaces…';
    }
  }
  function pointerPos(e) { const r = canvas.getBoundingClientRect(); if (!r.width || !r.height) return { x: -1, y: -1 }; return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) }; }
  canvas.addEventListener('pointerdown', e => {
    if (!active || paused || state.done) return;
    const { x, y } = pointerPos(e);
    if (active === 'sudoku') sudokuClick(x, y);
    else if (active === 'signal') signalClick(x, y);
    else if (active === 'memory') {
      if (inRect(x, y, { x: 400, y: 410, w: 160, h: 34 }) && state.phase !== 'between') { state.phase = 'watch'; state.phaseTime = 0; state.input = []; return; }
      if (y > 220 && y < 360) { const i = Math.round((x - 210) / 180); if (i >= 0 && i <= 3 && Math.abs(x - (210 + i * 180)) < 62) memoryPick(i); }
    }
  });

  /* ---------------- results ---------------- */
  const RESULT = {
    sudoku: { head: 'Grid restored', story: 'The torn page was a relay map. Four gold marks stood on 5, 6, 3 and 1 — read in order they give 5631, the arrangement that once kept Nova’s districts connected.', recovered: 'Recovered code  5 - 6 - 3 - 1', gate: 'Gate 02 - Signal Breaker is now open.', record: 'The Forgotten Grid' },
    signal: { head: 'Transmitter online', story: 'The mast hums back to life, and a message plays through the static: “…is that you? …we kept your place on the line…” The Null Signal carries pieces of things that should not be missing — and it spoke as if it knew you.', recovered: 'Transmission recorded - source unknown', gate: 'Gate 03 - Memory Leak is now open.', record: 'Unidentified Transmission' },
    memory: { head: 'Memory reconstructed', story: 'The pattern was not only colour. It was a melody someone once hummed in this city — and you knew the next note before it played.', recovered: 'Pattern recovered', gate: 'Gate 04 - Glow Rush is now open.', record: 'Reconstructed Memory' }
  };
  function finish(won, message) {
    if (state.done) return; state.done = true; cancelAnimationFrame(raf);
    const game = active, wasDone = !!progress.completed[game];
    if (won) { progress.completed[game] = true; progress.best[game] = Math.max(progress.best[game] || 0, state.score); progress.badges = order.filter(k => progress.completed[k]).map(k => badges[k]); progress.clues = sanitize({ ...progress, completed: progress.completed }).clues; progress.transmissions = sanitize(progress).transmissions; }
    save(); refreshGateLocks(); addArchiveButtons(); sudokuControls.hidden = true;
    const next = order[order.indexOf(game) + 1] || null, r = RESULT[game];
    const dots = game === 'memory' && won ? `<div class="wb-key-dots" aria-label="Recovered pattern">${KEY.map(k => `<i style="background:${COLORS[k]}" title="${COLOR_NAMES[k]}"></i>`).join('')}</div>` : '';
    const result = document.createElement('div'); result.className = 'completion-overlay nm-chapter-lobby';
    result.innerHTML = `<div class="completion-card nm-chapter-card" role="dialog" aria-modal="true"><div class="nm-chapter-hero"><img src="${portraitPath()}" alt="${esc(charName())}"><div><small>Chapter ${order.indexOf(game) + 1} - ${esc(titles[game])}</small><h1>${won ? esc(r.head) : 'Signal interrupted'}</h1><p>${won ? 'You recovered another piece of Nova.' : 'Nothing is lost. The clue is still waiting.'}</p></div></div>
      <p class="nm-chapter-lore">${won ? esc(r.story) : esc(message || 'Take a breath and try again.')}</p>
      ${won ? `<div class="nm-chapter-reward"><span class="nm-reward-label">Recovered</span><strong class="wb-recovered">${esc(r.recovered)}</strong>${dots}</div>
      <p class="wb-progress-line">${esc(r.gate)} <span>Archive updated: ${esc(r.record)}.</span></p>${next ? '<p class="nm-auto-count">The next chapter will open automatically in a few seconds. You can return to Nova instead.</p>' : ''}` : ''}
      <div class="nm-chapter-actions"><button id="nmBackCity" class="wb-primary">Return to Nova</button>${won && next ? `<button id="nmNextChapter">Next: ${esc(titles[next])}</button>` : ''}<button id="nmReplay">${won ? 'Replay' : 'Try again'}</button></div></div>`;
    document.body.appendChild(result);
    const clearAdvance = () => { if (resultAdvanceTimer) clearTimeout(resultAdvanceTimer); resultAdvanceTimer = 0; };
    const once = fn => { let used = false; return () => { if (used) return; used = true; clearAdvance(); result.remove(); fn(); }; };
    $('nmBackCity').onclick = once(() => goHub(won ? r.gate : null));
    $('nmReplay').onclick = once(() => { const g = game; active = null; start(g); });
    if ($('nmNextChapter')) $('nmNextChapter').onclick = once(() => { active = null; screen.style.display = 'none'; showStoryTransition(next); });
    if (won) { A().music('story'); A().sfx('recover'); if (!wasDone) toast(`Archive updated - ${r.record}`); }
    $('nmBackCity').focus();
    // Keep the story/result readable, then continue automatically. Return/Replay always cancels it.
    if (won && next) resultAdvanceTimer = setTimeout(() => {
      if (!result.isConnected) return;
      result.remove(); active = null; screen.style.display = 'none'; showStoryTransition(next);
    }, 9000);
  }
  function showStoryTransition(to) {
    if (!to) return;
    const panel = document.createElement('div'); panel.className = 'nm-story-transition';
    panel.innerHTML = `<div class="nm-transition-card"><small>Signal path restored · Next challenge</small><h2>${esc(titles[to])}</h2><p>${esc(gateInfo[to].purpose)}</p><p class="nm-auto-count">Opening the next briefing…</p><button id="wbTc" class="wb-primary">Open briefing now</button><button id="wbTcc">Return to Nova</button></div>`;
    document.body.appendChild(panel); window.neonTutorialOpen = true; window.WBGame?.pauseWorld?.(); let used = false, timer = 0;
    const open = () => { if (used) return; used = true; clearTimeout(timer); panel.remove(); window.neonTutorialOpen = false; goHub(null, true); setTimeout(() => showTutorial(to), 60); };
    const back = () => { if (used) return; used = true; clearTimeout(timer); panel.remove(); window.neonTutorialOpen = false; goHub(); };
    $('wbTc').onclick = open; $('wbTcc').onclick = back;
    timer = setTimeout(open, 2400);
  }
  function goHub(message, silent) {
    if (resultAdvanceTimer) clearTimeout(resultAdvanceTimer); resultAdvanceTimer = 0;
    active = null; paused = false; cancelAnimationFrame(raf); screen.style.display = 'none'; sudokuControls.hidden = true; A().music('city'); A().sfx('transition');
    if (typeof window.returnToCity === 'function') window.returnToCity(); else $('worldScreen').style.display = 'flex';
    if (message && !silent) setTimeout(() => toast(message), 400);
  }
  function refreshGateLocks() { if (!window.worldGates) return; const map = { 1: 'sudoku', 2: 'signal', 3: 'memory', 4: 'glow' }; window.worldGates.forEach(g => { g.unlocked = isUnlocked(map[g.id]); g.done = !!progress.completed[map[g.id]]; }); }

  $('extraPause').addEventListener('click', () => { if (!active || state.done) return; paused = !paused; $('extraPause').textContent = paused ? 'Resume' : 'Pause'; if (!paused) last = performance.now(); });
  $('extraHub').addEventListener('click', () => { if (!active) return; const o = document.querySelector('.nm-chapter-lobby'); if (o) o.remove(); goHub(); });
  document.addEventListener('keydown', e => {
    if (!overlay.hidden) { if (e.key === 'Enter') e.preventDefault(); return; }
    if (!active || state.done) return;
    if (e.key === 'Escape') { $('extraPause').click(); return; }
    if (paused) return;
    if (active === 'sudoku') {
      if (/^[1-6]$/.test(e.key)) chooseSudokuNumber(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') chooseSudokuNumber(0);
      else if (e.key.startsWith('Arrow') && state.selected >= 0) {
        e.preventDefault(); const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -6, ArrowDown: 6 }[e.key];
        let n = state.selected + d;
        const valid = i => i >= 0 && i < 36 && !(Math.abs(d) === 1 && Math.floor(i / 6) !== Math.floor(state.selected / 6));
        while (valid(n) && state.given[n]) n += d;
        if (valid(n)) state.selected = n;
      }
      else if (e.key === 'Enter') submitSudoku();
    }
  });

  /* ---------------- Glow Rush hooks (game.js) ---------------- */
  function completeGlow(score, won = true) {
    if (!won) return;
    progress.completed.glow = true; progress.best.glow = Math.max(progress.best.glow || 0, score);
    progress.badges = order.filter(k => progress.completed[k]).map(k => badges[k]); save(); refreshGateLocks(); addArchiveButtons();
    toast('Archive updated - The Connection');
  }

  /* ---------------- Archives ---------------- */
  const RECORDS = [
    { id: 'before', title: 'Before the Disturbance', state: () => progress.introSeen ? 'recovered' : 'locked', locked: 'Begin your walk through Nova to open this record.', recovered: 'Nova ran on small, ordinary connections: a sign that always flickered at seven, a stairwell that always went down, a bench that was always warm. Nobody wrote them down. The city simply kept them.', highlight: 'Nothing here is out of place — yet.' },
    { id: 'signal', title: 'The Null Signal', state: () => !progress.introSeen ? 'locked' : progress.prologue ? 'recovered' : 'corrupted', locked: 'Begin your walk through Nova to open this record.', corrupted: 'Signs began speaking in a language nobody taught them. Lights blink in order. Source: ▒▒▒▒▒▒. Intent: ▒▒▒▒▒.', recovered: 'The Null Signal is not an attack. It is a message trying to reconnect something Nova lost — and it keeps arriving addressed to someone.', highlight: 'Addressed to someone.' },
    { id: 'grid', title: 'The Forgotten Grid', state: () => progress.completed.sudoku ? 'recovered' : progress.introSeen ? 'corrupted' : 'locked', locked: 'Begin your walk through Nova to open this record.', corrupted: 'A torn maintenance record. Rows are missing. A relay arrangement waits to be rebuilt.', recovered: 'A relay arrangement once kept Nova’s districts connected. Four gold marks stood on its grid, and read in order they give a sequence.', highlight: 'Sequence 5 - 6 - 3 - 1' },
    { id: 'transmission', title: 'Unidentified Transmission', state: () => progress.completed.signal ? 'recovered' : progress.completed.sudoku ? 'corrupted' : 'locked', locked: 'Restore The Forgotten Grid to open this record.', corrupted: 'A damaged transmitter on a mast above the street. Four relays, order unknown.', recovered: 'A voice through the static: “…is that you? …we kept your place on the line…” The speaker knows the listener. The source is unknown.', highlight: 'It spoke as if it knew you.' },
    { id: 'memory', title: 'Reconstructed Memory', state: () => progress.completed.memory ? 'recovered' : progress.completed.signal ? 'corrupted' : 'locked', locked: 'Repair the transmitter to open this record.', corrupted: 'A colour pattern buried in the static. Only the first notes survive.', recovered: 'Cyan, Pink, Gold, Violet, Cyan, Pink — a melody someone hummed here long ago. You recognised it before it finished, and cannot say why.', highlight: 'You knew the next note.' },
    { id: 'connection', title: 'The Connection', state: () => progress.prologue ? 'recovered' : progress.completed.glow ? 'corrupted' : progress.completed.memory ? 'corrupted' : 'locked', locked: 'Reconstruct the memory to open this record.', corrupted: 'The four discoveries point to one last frequency. Complete Glow Rush and stay with the signal to reveal what they mean together.', recovered: 'The grid, the mast, the melody and the drifting fragments were one message sent in pieces. The signal is trying to reconnect something Nova lost — and Nova reacts to you.', highlight: 'Why does Nova remember you?' }
  ];
  let archiveEl = null, archiveReturnFocus = null;
  function archiveHTML() {
    const done = RECORDS.filter(r => r.state() === 'recovered').length;
    const items = RECORDS.map(r => {
      const s = r.state(), label = { recovered: 'Recovered', corrupted: 'Corrupted', locked: 'Locked' }[s];
      const body = s === 'locked' ? `<p class="wb-rec-lock">${esc(r.locked)}</p>` : s === 'corrupted' ? `<p class="wb-rec-glitch">${esc(r.corrupted)}</p>` : `<p>${esc(r.recovered)}</p><p class="wb-rec-key">${esc(r.highlight)}</p>`;
      return `<article class="wb-rec wb-rec-${s}"><header><h3>${s === 'locked' ? '▒▒▒▒ ' : ''}${esc(r.title)}</h3><span class="wb-badge">${label}</span></header>${body}</article>`;
    }).join('');
    return `<section class="wb-archive-card" role="dialog" aria-modal="true" aria-labelledby="wbArchTitle"><header class="wb-archive-head"><div><small>City archives</small><h2 id="wbArchTitle">Nova records</h2></div><span class="wb-archive-count">${done} / 6 recovered</span><button type="button" class="wb-archive-close" aria-label="Close archives">✕</button></header><div class="wb-archive-list">${items}</div>${window.WBLiving ? window.WBLiving.archiveHTML() : ''}<footer class="wb-archive-foot"><button type="button" class="wb-reset" id="wbReset">Start a new game</button></footer></section>`;
  }
  function openArchives() {
    if (archiveEl) return; archiveReturnFocus = document.activeElement;
    archiveEl = document.createElement('div'); archiveEl.className = 'wb-archive'; archiveEl.innerHTML = archiveHTML(); document.body.appendChild(archiveEl);
    window.neonTutorialOpen = true; window.WBGame?.pauseWorld?.(); A().sfx('archive');
    const close = () => { if (!archiveEl) return; archiveEl.remove(); archiveEl = null; window.neonTutorialOpen = false; document.removeEventListener('keydown', onKey, true); archiveReturnFocus?.focus?.(); window.WBGame?.resumeWorld?.(); };
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    archiveEl.querySelector('.wb-archive-close').onclick = close; archiveEl.onclick = e => { if (e.target === archiveEl) close(); };
    archiveEl.querySelector('#wbReset').onclick = e => {
      const b = e.currentTarget;
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Erase all progress? Click again to confirm'; b.classList.add('armed'); setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Start a new game'; b.classList.remove('armed'); } }, 4000); return; }
      try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } location.reload();
    };
    archiveEl.querySelector('.wb-archive-close').focus();
  }
  function addArchiveButtons() {
    const menu = document.querySelector('.game-menu');
    if (menu && !$('archivesButton')) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'archivesButton'; b.className = 'menu-button wb-archives-btn';
      b.innerHTML = '<span class="button-symbol">▤</span> Archives <span class="wb-rec-count" id="wbArchCount"></span>'; b.addEventListener('click', openArchives); menu.insertBefore(b, menu.querySelector('.location-status'));
    }
    const foot = $('worldMenuButton')?.parentElement;
    if (foot && !$('worldArchives')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'worldArchives'; b.className = 'game-pause-button'; b.textContent = 'Archives'; b.addEventListener('click', openArchives); foot.insertBefore(b, $('worldMenuButton')); }
    const c = $('wbArchCount'); if (c) c.textContent = progress.introSeen ? `${RECORDS.filter(r => r.state() === 'recovered').length}/6` : '';
  }

  /* ---------------- opening sequence ---------------- */
  function playIntro(done) {
    if (progress.introSeen) { done?.(); return; }
    const beats = [
      { cls: 'b1', who: '', text: 'Nova, early evening. Every window is lit, every sign is buzzing, and somewhere a street cat is wearing headphones.' },
      { cls: 'b2', who: '', text: 'Then the lights stutter. The signs flicker through a message nobody wrote: ∅ ∅ ∅.' },
      { cls: 'b3', who: 'You', text: `That symbol… I have never been here before. So why does it feel like I wrote it?` },
      { cls: 'b4', who: 'The Wanderer', text: 'You walk like someone this street remembers. Interesting.' },
      { cls: 'b5', who: 'The Wanderer', text: 'Do not ask me how. Start with Gate 01 — it is already open.' }
    ];
    const el = document.createElement('div'); el.className = 'wb-intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Opening');
    el.innerHTML = `<div class="wb-intro-sky"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="wb-intro-stage"><img class="wb-intro-you" src="${portraitPath()}" alt=""><img class="wb-intro-wanderer" src="${castSprite('wanderer')}" alt=""><div class="wb-intro-sign">∅ ∅ ∅</div></div>
      <div class="wb-intro-box"><small id="wbIntroWho"></small><p id="wbIntroText"></p><div class="wb-intro-foot"><button type="button" id="wbIntroSkip">Skip</button><button type="button" id="wbIntroNext" class="wb-primary">Next ▶</button></div></div>`;
    document.body.appendChild(el); window.neonTutorialOpen = true; window.WBGame?.pauseWorld?.(); A().music('story'); let i = 0, closed = false, timer = 0;
    const set = () => { const b = beats[i]; el.className = `wb-intro ${b.cls}`; $('wbIntroWho').textContent = b.who; $('wbIntroText').textContent = b.text; $('wbIntroNext').textContent = i === beats.length - 1 ? 'Begin ▶' : 'Next ▶'; if (i === 1) A().sfx('transition'); if (i === 3) A().sfx('discover'); };
    const end = () => { if (closed) return; closed = true; clearTimeout(timer); document.removeEventListener('keydown', onKey, true); el.classList.add('out'); progress.introSeen = true; save(); addArchiveButtons(); A().music('city'); setTimeout(() => { el.remove(); window.neonTutorialOpen = false; window.WBGame?.resumeWorld?.(); done?.(); }, 400); };
    const step = () => { if (closed) return; clearTimeout(timer); if (i >= beats.length - 1) { end(); return; } i++; set(); timer = setTimeout(step, 6500); };
    const onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); step(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); } };
    document.addEventListener('keydown', onKey, true); $('wbIntroNext').onclick = step; $('wbIntroSkip').onclick = end; set(); timer = setTimeout(step, 6500); $('wbIntroNext').focus();
  }

  /* ---------------- prologue ending ---------------- */
  function showFinale() {
    if ($('wbEnding')) return;
    const steps = [
      { k: 'The signal steadies', t: 'The drifting fragments fall into the pattern you rebuilt. The static thins out, and for the first time the signal sounds like a voice instead of noise.', cls: 'wave' },
      { k: 'The Wanderer', t: '“You followed it all the way down. The grid, the mast, the melody — you put them back in the order they were sent.” They study you a moment too long. “It was never attacking Nova. It was trying to reach someone.”', who: 'wanderer' },
      { k: 'Recovered message', t: '“…you were never gone… we kept your place on the line… come back to the In-Between…”', key: true },
      { k: 'The pieces align', t: 'The grid, the mast, the melody and the fragments were one message, sent in pieces — and it is addressed to you. The final archive record is ready to be restored.', arch: true },
      { k: 'Prologue complete - The Null Signal', t: 'The signal is steady, but it points somewhere Nova has no street for. Who was the voice calling for — and why does the city answer to you?', end: true }
    ];
    const panel = document.createElement('div'); panel.id = 'wbEnding'; panel.className = 'wb-ending'; document.body.appendChild(panel); window.neonTutorialOpen = true;
    A().music('story'); A().sfx('discover'); let i = 0, busy = false;
    const renderPrologueComplete = () => {
      panel.innerHTML = `<section class="wb-prologue-complete" role="dialog" aria-modal="true" aria-labelledby="wbCompleteTitle">
        <div class="wb-complete-signal" aria-hidden="true">✦</div>
        <p class="wb-complete-kicker">NOVA ARCHIVE · ALL FOUR FREQUENCIES RESTORED</p>
        <h1 id="wbCompleteTitle">The Null Signal<br><em>is complete.</em></h1>
        <p class="wb-complete-copy">You rebuilt the grid, brought the transmitter online, recovered the melody and gathered the drifting fragments. The message reached Nova — and it knew your name.</p>
        <div class="wb-complete-chapters"><span>01 · Grid restored</span><span>02 · Signal decoded</span><span>03 · Memory recovered</span><span>04 · Glow Rush cleared</span></div>
        <p class="wb-complete-next">The next frequency is waiting beyond the In-Between. For now, Nova is yours to explore.</p>
        <p class="wb-complete-credit">A PROLOGUE BY <strong>MOONBYTE</strong> · PRESENTED FOR INFOBRAIN GAME JAM</p>
        <div class="wb-complete-actions"><button type="button" id="wbCompleteExplore" class="wb-primary">Explore Nova</button><button type="button" id="wbCompleteArchives">Review the Archives</button></div>
      </section>`;
      $('wbCompleteExplore').onclick = () => { panel.remove(); window.neonTutorialOpen = false; goHub('The Null Signal prologue is complete.'); };
      $('wbCompleteArchives').onclick = () => { panel.remove(); window.neonTutorialOpen = false; goHub(); setTimeout(openArchives, 180); };
      $('wbCompleteExplore').focus();
    };
    const render = () => {
      const s = steps[i], pic = s.who ? castSprite(s.who) : portraitPath();
      panel.innerHTML = `<div class="wb-ending-card ${s.cls || ''}" role="dialog" aria-modal="true"><div class="wb-ending-pic"><img src="${pic}" alt=""></div><div class="wb-ending-copy"><small>${esc(s.k)}</small><p class="${s.key ? 'wb-final-msg' : ''}">${esc(s.t)}</p>${s.arch ? `<div class="wb-key-dots">${RECORDS.map(() => '<i style="background:#ffe58a"></i>').join('')}</div>` : ''}${s.end ? '<p class="wb-chapter-hint">Chapter 01 awaits: someone has been answering from the In-Between.</p>' : ''}
        <div class="wb-ending-foot"><div class="rush-briefing-dots">${steps.map((_, n) => `<span class="${n === i ? 'active' : ''}"></span>`).join('')}</div><button type="button" id="wbEndNext" class="wb-primary">${s.end ? 'Return to Nova' : 'Continue ▶'}</button></div></div></div>`;
      $('wbEndNext').onclick = () => {
        if (busy) return;
        if (i < steps.length - 1) { i++; A().sfx(i === 2 ? 'recover' : 'confirm'); render(); return; }
        busy = true; progress.prologue = true; save(); refreshGateLocks(); addArchiveButtons();
        A().sfx('success'); renderPrologueComplete();
      };
      $('wbEndNext').focus();
    };
    render();
  }

  /* ---------------- persistence of small things ---------------- */
  function saveCharacter(i) { if (Number.isInteger(i) && i >= 0 && i < 15 && progress.character !== i) { progress.character = i; save(); } }
  function traceFound(i) { if (!progress.traces.includes(i)) { progress.traces.push(i); save(); } }

  const worldFootBtn = document.querySelector('#worldMenuButton');
  if (worldFootBtn) { /* Archives button is injected below once the DOM is ready */ }
  addArchiveButtons(); refreshGateLocks();
  if (typeof window.selectCharacter === 'function') window.selectCharacter(progress.character);
  window.NeonExpansion = { launchTutorial: showTutorial, openGate, progress, completeGlow, isUnlocked, refreshGateLocks, showFinale, playIntro, openArchives, npcDialogue, castSprite, castIndex, saveCharacter, traceFound, toast, KEY, COLORS, COLOR_NAMES, completedCount, CAST, save, SAVE_KEY, npcDialogueBase: npcDialogue };
})();
