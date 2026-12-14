/* ==================================================
   WONDERBYTE — GAME SYSTEM
   Lobby → Character Selection → City Hub → The Forgotten Grid → Signal Breaker → Memory Leak → Glow Rush
   Uses the elements already present in index.html.
================================================== */

/* ---------- DOM ELEMENTS ---------- */
const showcaseScreen = document.getElementById('showcaseScreen');
const lobby = document.getElementById('lobby');
const characterScreen = document.getElementById('characterScreen');
const worldScreen = document.getElementById('worldScreen');
const gameScreen = document.getElementById('gameScreen');

const layers = [1, 2, 3, 4, 5].map(n => document.getElementById(`layer${n}`));
const layerNames = ['sky', 'mountains', 'hills', 'forest', 'foreground'];
const switchButton = document.getElementById('switchButton');
const playButton = document.getElementById('playButton');
const charactersButton = document.getElementById('charactersButton');
const locationName = document.getElementById('locationName');

const rosterGrid = document.getElementById('rosterGrid');
const previewImage = document.getElementById('previewImage');
const previewName = document.getElementById('previewName');
const previewNumber = document.getElementById('previewNumber');
const backButton = document.getElementById('backButton');
const confirmButton = document.getElementById('confirmButton');

const worldCanvas = document.getElementById('worldCanvas');
const worldCtx = worldCanvas.getContext('2d');
const interactionHint = document.getElementById('interactionHint');
const interactionText = document.getElementById('interactionText');
const interactionChapter = document.getElementById('interactionChapter');
const evidenceValue = document.getElementById('evidenceValue');
const objectiveTitle = document.getElementById('objectiveTitle');
const objectiveText = document.getElementById('objectiveText');
const worldMenuButton = document.getElementById('worldMenuButton');

const gameCanvas = document.getElementById('gameCanvas');
const ctx = gameCanvas.getContext('2d');
const pauseButton = document.getElementById('pauseButton');
const returnWorldButton = document.getElementById('returnWorldButton');
const retryButton = document.getElementById('retryButton');
const scoreValue = document.getElementById('scoreValue');
const timerValue = document.getElementById('timerValue');

/* ---------- CHARACTER COLLECTION ---------- */
const characters = [
    { name: 'Dinosaur Boy', file: 'boy_in_a_dinosaur_costume_with_a_hood.png' },
    { name: 'Knight Boy', file: 'boy_in_a_knight_costume_with_a_foam_sword.png' },
    { name: 'Cat Girl', file: 'girl_in_a_cat_costume_with_cat_ear_headphones.png' },
    { name: 'Fairy Girl', file: 'girl_in_a_fairy_costume_with_light_up_wings.png' },
    { name: 'Jellyfish Girl', file: 'girl_in_a_jellyfish_costume_holding_a_lit_umbrella.png' },
    { name: 'Skeleton Kid', file: 'kid_in_a_skeleton_bodysuit_with_light_strips.png' },
    { name: 'Mad Scientist', file: 'man_in_a_mad_scientist_costume_with_goggles.png' },
    { name: 'Skull DJ', file: 'party_dj_in_a_skull_mask_with_headphones.png' },
    { name: 'Cat Guard', file: 'security_guard_in_a_helmet_with_cat_ears.png' },
    { name: 'Ghost Teen', file: 'teen_in_a_hologram_ghost_costume.png' },
    { name: 'Zombie Teen', file: 'teen_in_a_zombie_costume_with_a_torn_hoodie.png' },
    { name: 'Fortune Teller', file: 'woman_in_a_fortune_teller_costume_holding_a_crystal_ball.png' },
    { name: 'Neon Mummy', file: 'woman_in_a_mummy_costume_of_wrapped_bandages_with_led_strips.png' },
    { name: 'Neon Ninja', file: 'woman_in_a_ninja_costume_with_a_light_up_sash.png' },
    { name: 'Spider Girl', file: 'woman_in_a_spider_costume_with_four_extra_arms.png' }
];

const characterPath = 'assets/characters/halloween_partygoers/';
let selectedCharacter = 0;

/* ---------- SCREEN NAVIGATION ---------- */
function showScreen(screenToShow) {
    if (window.WBAudio) window.WBAudio.music(screenToShow === worldScreen ? 'city' : screenToShow === gameScreen ? 'glow' : 'theme');
    [showcaseScreen, lobby, characterScreen, worldScreen, gameScreen].forEach(screen => {
        if (!screen) return;
        screen.style.display = screen !== screenToShow ? 'none' : (screen === showcaseScreen || screen === lobby || screen === characterScreen ? 'block' : 'flex');
        if (screen === worldScreen || screen === gameScreen) screen.style.flexDirection = 'column';
    });
}

function openCharacterScreen() {
    stopWorld();
    stopGame();
    showScreen(characterScreen);
}

function openExplorationScreen(resume = false) {
    stopGame();
    showScreen(worldScreen);
    loadWorldCharacter();
    startWorld(!resume);
    refreshStoryHud();
}

function confirmCharacter() {
    if (window.NeonExpansion) window.NeonExpansion.saveCharacter(selectedCharacter);
    openExplorationScreen(false);
    if (window.NeonExpansion) window.NeonExpansion.playIntro();
}

function openGameScreen() {
    if (!window.NeonExpansion || !window.NeonExpansion.isUnlocked('glow')) {
        if (window.NeonExpansion) window.NeonExpansion.openGate('glow');
        return;
    }
    stopWorld();
    showScreen(gameScreen);
    showRushBriefing();
}

function returnToCity() {
    stopGame();
    if (briefingOverlay) { briefingOverlay.remove(); briefingOverlay = null; }
    openExplorationScreen(true);
}

playButton.addEventListener('click', openCharacterScreen);
charactersButton.addEventListener('click', openCharacterScreen);
const enterShowcase = () => showScreen(lobby);
['showcaseEnterTop', 'showcaseEnter', 'showcaseEnterBottom'].forEach(id => {
    const button = document.getElementById(id);
    if (button) button.addEventListener('click', enterShowcase);
});
const returnShowcaseButton = document.getElementById('returnShowcaseButton');
if (returnShowcaseButton) returnShowcaseButton.addEventListener('click', () => showScreen(showcaseScreen));
const showcaseExploreCity = document.getElementById('showcaseExploreCity');
if (showcaseExploreCity) showcaseExploreCity.addEventListener('click', enterShowcase);
const showcaseCharacters = document.getElementById('showcaseCharacters');
if (showcaseCharacters) showcaseCharacters.addEventListener('click', () => showScreen(characterScreen));
backButton.addEventListener('click', () => {
    stopWorld();
    stopGame();
    showScreen(lobby);
});
confirmButton.addEventListener('click', confirmCharacter);
worldMenuButton.addEventListener('click', () => {
    stopWorld();
    showScreen(lobby);
});
returnWorldButton.addEventListener('click', returnToCity);

/* ---------- LOBBY BACKGROUND ---------- */
let currentLocation = 'rooftops';
let mouseX = 0;
let mouseY = 0;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('mousemove', event => {
    mouseX = event.clientX / window.innerWidth - 0.5;
    mouseY = event.clientY / window.innerHeight - 0.5;
});

function animateCity(timestamp) {
    const motionScale = Math.min(window.innerWidth / 1200, 1);
    layers.forEach((layer, index) => {
        if (!layer) return;
        const strength = (index + 1) * 5 * motionScale;
        const speed = 0.00010 + index * 0.000018;
        const amplitude = (8 + index * 4) * motionScale;
        const driftX = reduceMotion ? 0 : Math.sin(timestamp * speed + index * 1.35) * amplitude;
        const driftY = reduceMotion ? 0 : Math.cos(timestamp * speed * 0.65 + index) * amplitude * 0.18;
        layer.style.transform = `translate(${mouseX * strength + driftX}px, ${mouseY * strength + driftY}px)`;
    });
    requestAnimationFrame(animateCity);
}
requestAnimationFrame(animateCity);

switchButton.addEventListener('click', () => {
    currentLocation = currentLocation === 'rooftops' ? 'downtown' : 'rooftops';
    layers.forEach((layer, index) => {
        layer.src = `assets/backgrounds/neon_${currentLocation}/layer_${index + 1}_${layerNames[index]}.png`;
    });
    locationName.textContent = currentLocation === 'rooftops' ? 'Rooftops' : 'Downtown';
});

/* ---------- CHARACTER SELECT ---------- */
function createCharacterCards() {
    rosterGrid.innerHTML = '';
    characters.forEach((character, index) => {
        const card = document.createElement('div');
        card.className = 'character-card';
        card.style.setProperty('--float-delay', (index % 5) * 0.25);
        card.innerHTML = `
            <span class="card-number">#${String(index + 1).padStart(2, '0')}</span>
            <img src="${characterPath + character.file}" alt="${character.name}">
            <div class="card-name">${character.name}</div>
        `;
        card.addEventListener('click', () => selectCharacter(index));
        rosterGrid.appendChild(card);
    });
}

function selectCharacter(index) {
    selectedCharacter = index;
    const character = characters[index];
    previewImage.classList.remove('preview-enter');
    previewImage.src = characterPath + character.file;
    previewName.textContent = character.name;
    previewNumber.textContent = `Character ${String(index + 1).padStart(2, '0')} / ${characters.length}`;
    void previewImage.offsetWidth;
    previewImage.classList.add('preview-enter');
    if (window.WBLiving) window.WBLiving.previewCharacter(index);
    document.querySelectorAll('.character-card').forEach((card, cardIndex) => {
        card.classList.toggle('selected', cardIndex === index);
    });
}

/* ==================================================
   CITY EXPLORATION WORLD
================================================== */
let worldRunning = false;
let worldAnimationFrame = null;
let lastWorldFrame = 0;
const worldKeys = Object.create(null);
const worldPlayerImage = new Image();

/* ---------- NEW NEON CITY ART ASSETS ----------
   All art is loaded from the supplied asset pack.
   Canvas fallbacks remain in place if an image is missing.
------------------------------------------------ */
const neonAssetRoot = 'assets/neon-misfits/';
function loadPixelAsset(relativePath) {
    const image = new Image();
    image.src = neonAssetRoot + relativePath;
    return image;
}
const worldArt = {
    asphalt: loadPixelAsset('tiles/highways_and_overpasses/floors/highway_asphalt.png'),
    lane: loadPixelAsset('tiles/highways_and_overpasses/floors/highway_dashed_lane.png'),
    graffiti: loadPixelAsset('tiles/walls/graffiti_brick_wall.png'),
    water: loadPixelAsset('tiles/canals_and_waterfront/floors/violet_canal_water.png'),
    boardwalk: loadPixelAsset('tiles/canals_and_waterfront/floors/canal_boardwalk.png'),
    butterfly: loadPixelAsset('sprites/cyber_critters/holo_butterfly.png'),
    firefly: loadPixelAsset('sprites/cyber_critters/firefly_drone.png'),
    jellyfish: loadPixelAsset('sprites/cyber_critters/neon_jellyfish.png'),
    streetCat: loadPixelAsset('sprites/cyber_critters/cat_with_headphones.png'),
    experience: loadPixelAsset('sprites/energy_and_health_pickups/large_experience_orb_with_an_orbiting_spark.png'),
    star: loadPixelAsset('sprites/energy_and_health_pickups/experience_star.png')
};
// Shared with the branded loader so canvas-only environment art is included in preload readiness.
window.WBAssetImages = Object.values(worldArt);
const ambientCritters = Array.from({ length: 9 }, (_, index) => ({
    type: index < 5 ? 'butterfly' : index < 8 ? 'firefly' : 'jellyfish',
    x: 70 + Math.random() * 820, y: 65 + Math.random() * 410,
    homeX: 70 + Math.random() * 820, homeY: 65 + Math.random() * 410,
    phase: Math.random() * Math.PI * 2, speed: 7 + Math.random() * 12,
    scale: index < 5 ? 1.15 : .9
}));
let ambientClock = 0;
const worldPlayer = { x: 480, y: 490, width: 42, height: 58, speed: 210 };
let nearbyGate = null;
let evidenceFound = 0;
const TRACE_NOTES = ['Signal trace: the same triangle is scratched under three street signs.', 'Signal trace: a lamp here blinks in the rhythm of a song you almost know.', 'Signal trace: someone chalked “we kept your place” on the wall, then rubbed it out.', 'Signal trace: this stairwell lists three floors. The building has two.'];

const worldBuildings = [
    { x: 45, y: 35, w: 245, h: 105, color: '#29305c' },
    { x: 670, y: 35, w: 245, h: 105, color: '#29305c' },
    { x: 45, y: 335, w: 245, h: 125, color: '#42305f' },
    { x: 670, y: 335, w: 245, h: 125, color: '#42305f' }
];

const worldGates = [
    { id: 1, x: 430, y: 145, width: 100, height: 78, name: 'THE FORGOTTEN GRID', unlocked: true },
    { id: 2, x: 130, y: 220, width: 90, height: 65, name: 'SIGNAL BREAKER', unlocked: false },
    { id: 3, x: 740, y: 220, width: 90, height: 65, name: 'MEMORY LEAK', unlocked: false },
    { id: 4, x: 430, y: 315, width: 100, height: 70, name: 'GLOW RUSH', unlocked: false }
];

window.worldGates = worldGates;

const evidenceItems = [
    { x: 360, y: 385, found: false },
    { x: 600, y: 385, found: false },
    { x: 340, y: 85, found: false },
    { x: 620, y: 85, found: false }
];

// Residents keep one face each; Nova's cast comes from the roster (never the player's own sprite).
const cityNPCs = [
    { key: 'mika', x: 390, y: 275, phase: 0.4, name: 'Mika', role: 'The Listener' },
    { key: 'pip', x: 570, y: 275, phase: 2.1, name: 'Pip', role: 'The Drifter' },
    { key: 'wanderer', x: 480, y: 95, phase: 4.2, name: 'The Wanderer', role: 'Unknown' },
    { key: 'observer', x: 690, y: 300, phase: 1.3, name: 'Juno', role: 'The Observer' },
    { key: 'pattern', x: 405, y: 100, phase: 3.1, name: 'Dr. Vex', role: 'The Pattern Reader' }
];
let nearbyNPC = null;
window.WBGame = { characters, getSelected: () => selectedCharacter };
function interactWithNPC(npc) {
    if (document.getElementById('nmNpcDialogue') || window.neonTutorialOpen) return;
    const line = window.NeonExpansion ? window.NeonExpansion.npcDialogue(npc.key) : { name: npc.name, role: npc.role, sprite: characterPath + characters[0].file, title: '…', text: '…' };
    const panel = document.createElement('div');
    panel.id = 'nmNpcDialogue'; panel.className = 'nm-npc-dialogue';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    const portrait = document.createElement('img'); portrait.src = line.sprite; portrait.alt = line.name;
    const copy = document.createElement('div'); copy.className = 'nm-npc-copy';
    const kicker = document.createElement('small'); kicker.textContent = `${line.name} - ${line.role.toLowerCase()}`;
    const title = document.createElement('h2'); title.textContent = line.title;
    const dialogue = document.createElement('p'); dialogue.textContent = line.text;
    const close = document.createElement('button'); close.type = 'button'; close.textContent = 'Back to the street';
    const dismiss = () => { panel.remove(); window.neonTutorialOpen = false; document.removeEventListener('keydown', onKey, true); if (worldScreen.style.display === 'flex') startWorld(false); };
    const onKey = event => { if (event.key === 'Escape' || event.key.toLowerCase() === 'e') { event.preventDefault(); event.stopPropagation(); dismiss(); } };
    close.addEventListener('click', dismiss);
    copy.append(kicker, title, dialogue, close); panel.append(portrait, copy);
    panel.addEventListener('click', event => { if (event.target === panel) dismiss(); });
    document.body.append(panel); window.neonTutorialOpen = true; stopWorld(); document.addEventListener('keydown', onKey, true); close.focus();
    if (window.WBAudio) window.WBAudio.sfx('confirm');
}

const STAGE_TEXT = ['Something is wrong with Nova.', 'The grid is restored. The mast is next.', 'A voice came through the static.', 'The memory is rebuilt. One gate left.', 'The signal is steady. The mystery is not.'];
function refreshStoryHud() {
    const n = window.NeonExpansion ? window.NeonExpansion.completedCount() : 0;
    const el = document.getElementById('storyStage'); if (el) el.textContent = STAGE_TEXT[Math.min(4, n)];
    const names = ['The Forgotten Grid', 'Signal Breaker', 'Memory Leak', 'Glow Rush'];
    if (n < 4) {
        objectiveTitle.textContent = `Next: ${names[n]}`;
        objectiveText.textContent = ['Something is interrupting Nova’s lights. Start at the glowing gate.', 'Take what the grid revealed to the transmitter gate.', 'The recording hides a pattern. Find the memory gate.', 'Fragments are drifting through the street. Open the last gate.'][n];
    } else { objectiveTitle.textContent = 'The signal is steady'; objectiveText.textContent = 'Nova is quiet. Talk to the people on the street.'; }
    const d = document.getElementById('districtName'); if (d) d.textContent = currentLocation === 'rooftops' ? 'Rooftops' : 'Downtown';
}

function loadWorldCharacter() {
    worldPlayerImage.src = characterPath + characters[selectedCharacter].file;
    cityNPCs.forEach(npc => {
        const idx = window.NeonExpansion ? window.NeonExpansion.castIndex(npc.key) : 0;
        npc.image = new Image(); npc.image.src = characterPath + characters[idx].file;
    });
    if (window.WBLiving) window.WBLiving.onCityEnter(cityNPCs);
    const saved = window.NeonExpansion ? window.NeonExpansion.progress.traces : [];
    evidenceItems.forEach((item, i) => { item.found = saved.includes(i); });
    evidenceFound = evidenceItems.filter(item => item.found).length;
    evidenceValue.textContent = `${evidenceFound} / ${evidenceItems.length}`;
}

function resetWorldPlayer() {
    worldPlayer.x = 480;
    worldPlayer.y = 490;
}

function rectanglesOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function canMoveTo(nextX, nextY) {
    const box = { x: nextX - 13, y: nextY - 12, w: 26, h: 25 };
    if (box.x < 12 || box.y < 12 || box.x + box.w > worldCanvas.width - 12 || box.y + box.h > worldCanvas.height - 12) return false;
    for (const building of worldBuildings) {
        const obstacle = { x: building.x - 7, y: building.y - 7, w: building.w + 14, h: building.h + 14 };
        if (rectanglesOverlap(box, obstacle)) return false;
    }
    return true;
}

function updateNearbyGate() {
    if (window.NeonExpansion?.refreshGateLocks) window.NeonExpansion.refreshGateLocks();
    const interactLabel = (window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 760) ? 'Tap Interact' : 'Press E';
    nearbyGate = null; nearbyNPC = null;
    let npcDistance=54; cityNPCs.forEach(npc=>{ if(npc.hidden||npc.ghost) return; const d=Math.hypot(worldPlayer.x-npc.x,worldPlayer.y-npc.y); if(d<npcDistance){npcDistance=d;nearbyNPC=npc;} });
    if (nearbyNPC) { interactionHint.classList.add('active'); interactionHint.classList.remove('gate-nearby'); interactionChapter.textContent = `${nearbyNPC.name} - ${nearbyNPC.role.toLowerCase()}`; interactionText.textContent = interactLabel + ' to talk'; return; }
    const wbNear = window.WBLiving ? window.WBLiving.nearby(worldPlayer) : null;
    if (wbNear) { interactionHint.classList.add('active'); interactionHint.classList.remove('gate-nearby'); interactionChapter.textContent = wbNear.label; interactionText.textContent = interactLabel + ' to inspect'; nearbyGate = null; return; }
    let nearest = 78;
    worldGates.forEach(gate => {
        const distance = Math.hypot(worldPlayer.x - (gate.x + gate.width / 2), worldPlayer.y - (gate.y + gate.height / 2));
        if (distance < nearest) {
            nearest = distance;
            nearbyGate = gate;
        }
    });

    if (nearbyGate) {
        interactionHint.classList.add('active', 'gate-nearby');
        const chapter = ({1:'01',2:'02',3:'03',4:'04'})[nearbyGate.id];
        interactionChapter.textContent = `Chapter ${chapter} - ${nearbyGate.name}`;
        interactionText.textContent = nearbyGate.done ? `Completed - ${interactLabel} to revisit` : nearbyGate.unlocked ? `Available - ${interactLabel}` : `Locked - ${interactLabel} to see why`;
    } else {
        interactionHint.classList.remove('active', 'gate-nearby');
        interactionChapter.textContent = 'Explore the city';
        interactionText.textContent = 'Approach a gate to interact';
    }
}

function updateWorld(deltaTime) {
    let dx = 0;
    let dy = 0;
    if (worldKeys.w || worldKeys.arrowup) dy--;
    if (worldKeys.s || worldKeys.arrowdown) dy++;
    if (worldKeys.a || worldKeys.arrowleft) dx--;
    if (worldKeys.d || worldKeys.arrowright) dx++;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    const distance = worldPlayer.speed * deltaTime;
    if (canMoveTo(worldPlayer.x + dx * distance, worldPlayer.y)) worldPlayer.x += dx * distance;
    if (canMoveTo(worldPlayer.x, worldPlayer.y + dy * distance)) worldPlayer.y += dy * distance;

    evidenceItems.forEach(item => {
        if (!item.found && Math.hypot(worldPlayer.x - item.x, worldPlayer.y - item.y) < 28) {
            item.found = true;
            evidenceFound++;
            evidenceValue.textContent = `${evidenceFound} / ${evidenceItems.length}`;
            const index = evidenceItems.indexOf(item);
            if (window.NeonExpansion) { window.NeonExpansion.traceFound(index); window.NeonExpansion.toast(TRACE_NOTES[index]); }
            if (window.WBAudio) window.WBAudio.sfx('discover');
        }
    });
    ambientClock += deltaTime;
    cityNPCs.forEach((npc,i)=>{ npc.x += Math.sin(ambientClock*.55+npc.phase)*2.2*deltaTime; npc.y += Math.cos(ambientClock*.42+npc.phase)*1.4*deltaTime; });
    ambientCritters.forEach((critter, index) => {
        // Gentle, independent wandering keeps the street life from moving in formation.
        const t = ambientClock * (0.55 + index * 0.035) + critter.phase;
        critter.x += Math.cos(t * 0.73) * critter.speed * deltaTime;
        critter.y += Math.sin(t) * critter.speed * 0.52 * deltaTime;
        if (critter.x < 24 || critter.x > 936) critter.homeX = 480;
        critter.x = Math.max(24, Math.min(936, critter.x));
        critter.y = Math.max(24, Math.min(516, critter.y));
    });
    updateNearbyGate();
}

function interactWithWorld() {
    if (window.neonTutorialOpen) return;
    if (nearbyNPC) { interactWithNPC(nearbyNPC); return; }
    if (window.WBLiving && window.WBLiving.interact(worldPlayer)) return;
    if (!nearbyGate || !window.NeonExpansion) return;
    const gateChapter = ({1:'sudoku',2:'signal',3:'memory',4:'glow'})[nearbyGate.id];
    if (gateChapter) window.NeonExpansion.openGate(gateChapter);
}

document.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (window.neonTutorialOpen || worldScreen.style.display !== 'flex') return;
    if (key.startsWith('arrow') || key === ' ') event.preventDefault();
    worldKeys[key] = true;
    if (key === 'e' && !event.repeat) interactWithWorld();
});

document.addEventListener('keyup', event => { worldKeys[event.key.toLowerCase()] = false; });
window.addEventListener('blur', () => Object.keys(worldKeys).forEach(key => { worldKeys[key] = false; }));

function drawStreetLight(x, y, timestamp) {
    const n = window.NeonExpansion ? window.NeonExpansion.completedCount() : 0;
    const pulse = 0.7 + Math.sin(timestamp * (0.003 + n * 0.0006) + y) * 0.15;
    const tone = n >= 4 ? '255,229,138' : (n >= 2 && Math.round(y / 80) % 2 === 0) ? '255,88,216' : '87,237,255';
    worldCtx.fillStyle = '#11152c';
    worldCtx.fillRect(x - 4, y, 8, 22);
    worldCtx.fillStyle = `rgba(${tone},${pulse})`;
    worldCtx.fillRect(x - 8, y - 5, 16, 7);
    worldCtx.fillStyle = `rgba(${tone},.12)`;
    worldCtx.beginPath(); worldCtx.arc(x, y, 19, 0, Math.PI * 2); worldCtx.fill();
}

function drawWorldFloor(timestamp) {
    const ctx = worldCtx;
    ctx.fillStyle = '#17172f'; ctx.fillRect(0, 0, 960, 540);
    for (let y = 0; y < 540; y += 32) {
        for (let x = 0; x < 960; x += 32) {
            ctx.fillStyle = ((x / 32 + y / 32) % 2 === 0) ? '#20203c' : '#24213f';
            ctx.fillRect(x, y, 32, 32);
        }
    }
    ctx.fillStyle = '#34344a';
    ctx.fillRect(350, 0, 260, 540);
    ctx.fillRect(0, 225, 960, 100);
    ctx.fillStyle = '#55516c';
    ctx.fillRect(320, 0, 30, 540); ctx.fillRect(610, 0, 30, 540);
    ctx.fillRect(0, 195, 960, 25); ctx.fillRect(0, 330, 960, 25);
    ctx.strokeStyle = 'rgba(255,229,138,.55)'; ctx.lineWidth = 3; ctx.setLineDash([18, 18]);
    ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(480, 540); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 275); ctx.lineTo(960, 275); ctx.stroke(); ctx.setLineDash([]);
    // Supplied pixel-art asphalt subtly textures the road without changing collision geometry.
    if (worldArt.asphalt.complete && worldArt.asphalt.naturalWidth) {
        for (let y = 0; y < 540; y += 32) for (let x = 350; x < 610; x += 32) worldCtx.drawImage(worldArt.asphalt, x, y, 32, 32);
        for (let y = 225; y < 325; y += 32) for (let x = 0; x < 960; x += 32) worldCtx.drawImage(worldArt.asphalt, x, y, 32, 32);
    }
    if (worldArt.lane.complete && worldArt.lane.naturalWidth) {
        worldCtx.globalAlpha = .42;
        for (let x = 390; x < 590; x += 64) worldCtx.drawImage(worldArt.lane, x, 250, 32, 32);
        worldCtx.globalAlpha = 1;
    }
    for (let y = 35; y < 520; y += 80) { drawStreetLight(335, y, timestamp); drawStreetLight(625, y, timestamp); }
}

function drawWorldBuildings() {
    worldBuildings.forEach((b, index) => {
        worldCtx.fillStyle = '#090b1b'; worldCtx.fillRect(b.x + 8, b.y + 9, b.w, b.h);
        worldCtx.fillStyle = b.color; worldCtx.fillRect(b.x, b.y, b.w, b.h);
        worldCtx.strokeStyle = '#8b75d0'; worldCtx.lineWidth = 4; worldCtx.strokeRect(b.x, b.y, b.w, b.h);
        worldCtx.fillStyle = '#55457e'; worldCtx.fillRect(b.x + 10, b.y + 10, b.w - 20, 12);
        if (worldArt.graffiti.complete && worldArt.graffiti.naturalWidth) {
            worldCtx.globalAlpha = .34;
            worldCtx.drawImage(worldArt.graffiti, b.x + 12, b.y + 28, 48, 48);
            worldCtx.globalAlpha = 1;
        }
        const colors = ['#57edff', '#ff58d8', '#a75aff', '#ffe58a'];
        for (let x = b.x + 20; x < b.x + b.w - 15; x += 34) {
            for (let y = b.y + 38; y < b.y + b.h - 10; y += 30) {
                worldCtx.fillStyle = colors[Math.floor((x + y + index) / 34) % colors.length];
                worldCtx.fillRect(x, y, 13, 12);
            }
        }
        worldCtx.fillStyle = '#17142f'; worldCtx.fillRect(b.x + b.w / 2 - 38, b.y - 8, 76, 20);
        worldCtx.strokeStyle = '#ff58d8'; worldCtx.strokeRect(b.x + b.w / 2 - 38, b.y - 8, 76, 20);
        worldCtx.fillStyle = '#ff9be8'; worldCtx.font = '9px "NM Rainy Hearts", cursive'; worldCtx.textAlign = 'center';
        worldCtx.fillText(['NOODLES', 'RECORDS', 'ARCADE', 'TEA'][index % 4], b.x + b.w / 2, b.y + 6);
    });
}

function drawWorldGates(timestamp) {
    worldGates.forEach(gate => {
        const pulse = 0.7 + Math.sin(timestamp * 0.004) * 0.3;
        const cx = gate.x + gate.width / 2;
        const cy = gate.y + gate.height / 2;
        const color = gate.done ? '#ffe58a' : gate.unlocked ? '#57edff' : '#6c6685';
        worldCtx.fillStyle = gate.unlocked ? `rgba(87,237,255,${0.08 + pulse * 0.12})` : 'rgba(100,100,130,.08)';
        worldCtx.fillRect(gate.x - 15, gate.y - 15, gate.width + 30, gate.height + 30);
        worldCtx.fillStyle = '#17142f'; worldCtx.fillRect(gate.x, gate.y, gate.width, gate.height);
        worldCtx.strokeStyle = color; worldCtx.lineWidth = 4; worldCtx.strokeRect(gate.x, gate.y, gate.width, gate.height);
        worldCtx.fillStyle = gate.unlocked ? `rgba(87,237,255,${0.15 + pulse * 0.2})` : 'rgba(100,100,130,.15)';
        worldCtx.fillRect(gate.x + 9, gate.y + 9, gate.width - 18, gate.height - 18);
        worldCtx.fillStyle = color; worldCtx.font = '20px "NM PixelScript", "NM Chaos", monospace'; worldCtx.textAlign = 'center';
        worldCtx.fillText(gate.done ? '✓' : String(gate.id).padStart(2, '0'), cx, cy + 7);
        if (!gate.unlocked) { worldCtx.fillStyle = color; worldCtx.fillRect(cx - 7, cy + 16, 14, 10); worldCtx.fillRect(cx - 4, cy + 10, 2, 7); worldCtx.fillRect(cx + 2, cy + 10, 2, 7); }
        // Chapter name and access state are shown in the nearby interaction bubble, not as floating canvas labels.
    });
}

function drawEvidence(timestamp) {
    evidenceItems.forEach(item => {
        if (item.found) return;
        const pulse = 1 + Math.sin(timestamp * 0.006 + item.x) * 0.15;
        worldCtx.save(); worldCtx.translate(item.x, item.y); worldCtx.scale(pulse, pulse);
        worldCtx.fillStyle = 'rgba(255,229,138,.18)'; worldCtx.beginPath(); worldCtx.arc(0, 0, 17, 0, Math.PI * 2); worldCtx.fill();
        worldCtx.fillStyle = '#ffe58a'; worldCtx.fillRect(-5, -5, 10, 10);
        worldCtx.strokeStyle = '#fff4bd'; worldCtx.lineWidth = 2; worldCtx.strokeRect(-5, -5, 10, 10);
        worldCtx.restore();
    });
}

function drawAmbientCritters(timestamp) {
    ambientCritters.forEach((critter, index) => {
        const sprite = worldArt[critter.type];
        const bob = Math.sin(timestamp * .003 + critter.phase) * 3;
        const width = critter.type === 'jellyfish' ? 27 : 25;
        const height = critter.type === 'jellyfish' ? 30 : 22;
        worldCtx.save();
        worldCtx.globalAlpha = critter.type === 'firefly' ? .78 + Math.sin(timestamp * .008 + index) * .18 * (window.WBSettings && window.WBSettings.noFlash ? .25 : 1) : .96;
        worldCtx.shadowBlur = critter.type === 'firefly' ? 13 : 8;
        worldCtx.shadowColor = critter.type === 'butterfly' ? '#ff58d8' : '#57edff';
        if (sprite && sprite.complete && sprite.naturalWidth) {
            worldCtx.drawImage(sprite, critter.x - width / 2, critter.y - height / 2 + bob, width, height);
        } else {
            worldCtx.fillStyle = '#57edff'; worldCtx.fillRect(critter.x - 3, critter.y - 3 + bob, 6, 6);
        }
        worldCtx.restore();
    });
}

function drawCityNPCs(timestamp) {
    cityNPCs.forEach((npc,i)=>{
        if (npc.hidden) return;
        const wbm = window.WBSettings ? window.WBSettings.motion : 1;
        if(!npc.image) { const charIndex=window.NeonExpansion?window.NeonExpansion.castIndex(npc.key):0; npc.image=new Image(); npc.image.src=characterPath+characters[charIndex].file; }
        const bob=Math.sin(timestamp*.004+npc.phase)*2.5*wbm;
        worldCtx.save(); if(npc.ghost) worldCtx.globalAlpha=npc.ghost; worldCtx.shadowBlur=12; worldCtx.shadowColor=i===1?'#ff58d8':'#57edff';
        if(npc.image.complete&&npc.image.naturalWidth) worldCtx.drawImage(npc.image,npc.x-17,npc.y-27+bob,34,48);
        else {worldCtx.fillStyle='#57edff';worldCtx.fillRect(npc.x-10,npc.y-18,20,30);}
        worldCtx.restore();
        worldCtx.fillStyle='#fff';worldCtx.font='10px "NM Rainy Hearts", cursive';worldCtx.textAlign='center';worldCtx.fillText(npc.name,npc.x,npc.y-33+bob);
    });
}

function drawWorldPlayer() {
    worldCtx.fillStyle = 'rgba(0,0,0,.4)'; worldCtx.beginPath();
    worldCtx.ellipse(worldPlayer.x, worldPlayer.y + 20, 20, 8, 0, 0, Math.PI * 2); worldCtx.fill();
    if (worldPlayerImage.complete && worldPlayerImage.naturalWidth) {
        worldCtx.drawImage(worldPlayerImage, worldPlayer.x - worldPlayer.width / 2, worldPlayer.y - worldPlayer.height / 2, worldPlayer.width, worldPlayer.height);
    } else {
        worldCtx.fillStyle = '#57edff'; worldCtx.fillRect(worldPlayer.x - 12, worldPlayer.y - 15, 24, 30);
    }
}

function drawWorld(timestamp) {
    worldCtx.clearRect(0, 0, worldCanvas.width, worldCanvas.height);
    drawWorldFloor(timestamp); drawWorldBuildings(); if (window.WBLiving) window.WBLiving.drawBelow(worldCtx, timestamp); drawEvidence(timestamp); drawAmbientCritters(timestamp); drawCityNPCs(timestamp); drawWorldGates(timestamp); drawWorldPlayer(); if (window.WBLiving) window.WBLiving.drawAbove(worldCtx, timestamp);
}

function worldLoop(timestamp) {
    if (!worldRunning) return;
    const delta = lastWorldFrame ? Math.min((timestamp - lastWorldFrame) / 1000, 0.05) : 0;
    lastWorldFrame = timestamp;
    updateWorld(delta); drawWorld(timestamp);
    worldAnimationFrame = requestAnimationFrame(worldLoop);
}

function startWorld(resetPosition = true) {
    if (worldRunning) return;
    worldRunning = true; lastWorldFrame = 0;
    if (resetPosition) resetWorldPlayer();
    updateNearbyGate();
    worldAnimationFrame = requestAnimationFrame(worldLoop);
}

function stopWorld() {
    worldRunning = false;
    if (worldAnimationFrame !== null) cancelAnimationFrame(worldAnimationFrame);
    worldAnimationFrame = null; lastWorldFrame = 0;
    Object.keys(worldKeys).forEach(key => { worldKeys[key] = false; });
}
window.WBGame.pauseWorld = stopWorld;
window.WBGame.resumeWorld = () => { if (worldScreen.style.display === 'flex') startWorld(false); };

/* ==================================================
   GLOW RUSH — RECOVER THE LOST LIGHT
   Story link: Gate 01 contains a corrupted city-memory
   signal. Every fragment recovered helps rebuild it.
================================================== */
let score = 0;
let timeLeft = 60;
let gameRunning = false;
let gamePaused = false;
let timerInterval = null;
let gameAnimationFrame = null;
let lastGameFrame = 0;
let autoReturnTimer = null;
let gameKeys = Object.create(null);
function bindHoldControls(selector, keyState) {
    document.querySelectorAll(selector).forEach(button => {
        const key = button.dataset.wbHold;
        const down = event => { event.preventDefault(); keyState[key] = true; button.classList.add('is-pressed'); try { button.setPointerCapture(event.pointerId); } catch {} };
        const up = event => { if (event) event.preventDefault(); keyState[key] = false; button.classList.remove('is-pressed'); };
        button.addEventListener('pointerdown', down);
        ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave'].forEach(name => button.addEventListener(name, up));
    });
}
bindHoldControls('.world-footer [data-wb-hold]', worldKeys);
bindHoldControls('.game-footer [data-wb-hold]', gameKeys);
document.getElementById('worldTouchInteract')?.addEventListener('click', interactWithWorld);
let combo = 0;
let bestCombo = 0;
let comboClock = 0;
let collectedCount = 0;
let glitchLevel = 0;
let resultOverlay = null;
let resultShown = false;
const TOTAL_FRAGMENTS = 12;
const playerImage = new Image();
const player = { x: 480, y: 270, width: 70, height: 90, speed: 270 };
let energyOrbs = [];
let rushParticles = [];

const rushKey = () => (window.NeonExpansion ? window.NeonExpansion.KEY : [1, 0, 2, 3, 1, 0]);
const rushColors = () => (window.NeonExpansion ? window.NeonExpansion.COLORS : ['#ff58d8', '#57edff', '#ffe58a', '#a75aff']);
const rushNames = () => (window.NeonExpansion ? window.NeonExpansion.COLOR_NAMES : ['Pink', 'Cyan', 'Gold', 'Violet']);
let seqCursor = 0, seqHits = 0, floaters = [], keyShown = '';

function makeEnergyOrbs() {
    const key = rushKey();
    energyOrbs = [];
    for (let index = 0; index < TOTAL_FRAGMENTS; index++) {
        let x, y, tries = 0;
        do { x = 75 + Math.random() * 810; y = 85 + Math.random() * 370; tries++; }
        while (tries < 40 && (Math.hypot(x - 480, y - 270) < 90 || energyOrbs.some(o => Math.hypot(o.x - x, o.y - y) < 70)));
        const color = key[index % key.length];
        energyOrbs.push({ x, y, collected: false, phase: Math.random() * Math.PI * 2, color, rare: color === 2, size: color === 2 ? 10 : 8 });
    }
    // Keep the first fragment away from the starting character.
    energyOrbs[0].x = 640; energyOrbs[0].y = 270;
}

function currentTarget() {
    const key = rushKey();
    for (let k = 0; k < key.length; k++) {
        const step = (seqCursor + k) % key.length;
        if (energyOrbs.some(o => !o.collected && o.color === key[step])) return { color: key[step], step };
    }
    return null;
}

function renderKeyBar() {
    const bar = document.getElementById('rushKeyBar'); if (!bar) return;
    const key = rushKey(), colors = rushColors(), target = currentTarget();
    const html = key.map((c, i) => `<i class="${target && i === target.step ? 'now' : ''}" style="background:${colors[c]}"></i>`).join('');
    if (html !== keyShown) { bar.innerHTML = html; keyShown = html; }
}

function createRushStats() {
    let stats = document.getElementById('rushLiveStats');
    if (!stats) {
        stats = document.createElement('div');
        stats.id = 'rushLiveStats';
        stats.className = 'rush-live-stats';
        stats.innerHTML = '<span>Combo <strong id="rushComboValue">x1</strong></span><span class="rush-key">Pattern <b id="rushKeyBar" aria-label="Memory pattern, next colour highlighted"></b></span><span>Fragments <strong id="rushFragmentsValue">00 / 12</strong></span>';
        const hud = gameScreen.querySelector('.game-hud');
        if (hud) hud.appendChild(stats);
        else gameScreen.appendChild(stats);
    }
    stats.hidden = false;
    document.getElementById('rushComboValue').textContent = 'x1';
    document.getElementById('rushFragmentsValue').textContent = '00 / 12';
    keyShown = ''; renderKeyBar();
}

function updateRushStats() {
    scoreValue.textContent = String(score).padStart(5, '0');
    document.getElementById('rushComboValue').textContent = `x${Math.max(1, Math.min(combo, 5))}`;
    document.getElementById('rushFragmentsValue').textContent = `${String(collectedCount).padStart(2, '0')} / ${TOTAL_FRAGMENTS}`;
    renderKeyBar();
}

/* ---------- GLOW RUSH STORY BRIEFING ---------- */
let briefingOverlay = null;
let briefingPage = 0;
let briefingBusy = false;
function getBriefingPages() {
    const names = rushKey().map(k => rushNames()[k]).join(', ');
    return [
        { tag: 'Incoming transmission - Gate 04', title: 'The signal is coming apart', text: 'Fragments of the Null Signal are drifting through the street. If they scatter, the voice you heard is gone for good.', hint: 'Gather every fragment before time runs out.' },
        { tag: 'Memory pattern', title: 'Follow the pattern you rebuilt', text: `The pattern from Memory Leak is the key: ${names}. Gather fragments in that order. A ring marks which colour is next.`, hint: 'Out-of-order pickups still count, but they break your combo.' },
        { tag: 'Field notes - Controls', title: 'Chain your pickups', text: 'Move with WASD or the arrow keys. Pickups in the right order build your combo and score more. Gold fragments are worth the most.', hint: 'Watch the pattern bar at the top: the bright pip is next.' },
        { tag: 'Ready when you are', title: 'Steady the signal', text: 'Ready? Let’s bring the signal back.', hint: 'Press Start Glow Rush when you are ready.' }
    ];
}
let briefingPages = [];

function showRushBriefing() {
    removeRushResults();
    stopGame();
    if (briefingOverlay) briefingOverlay.remove();
    briefingPage = 0; briefingPages = getBriefingPages(); briefingBusy = false;
    briefingOverlay = document.createElement('div');
    briefingOverlay.className = 'rush-briefing-overlay';
    briefingOverlay.innerHTML = `
      <div class="rush-briefing-card">
        <div class="rush-briefing-topline">WONDERBYTE <span> - Field notes</span></div>
        <div class="rush-briefing-character-wrap">
          <div class="rush-briefing-scanline"></div>
          <img class="rush-briefing-character" src="${characterPath + characters[selectedCharacter].file}" alt="Your selected character">
          <span class="rush-briefing-character-label">Field guide - ${characters[selectedCharacter].name}</span>
        </div>
        <div class="rush-briefing-copy">
          <div class="rush-briefing-tag" id="rushBriefingTag"></div>
          <h2 id="rushBriefingTitle"></h2>
          <p id="rushBriefingText"></p>
          <div class="rush-briefing-hint" id="rushBriefingHint"></div>
          <div class="rush-briefing-bottom">
            <div class="rush-briefing-dots" id="rushBriefingDots"></div>
            <button class="rush-briefing-next" id="rushBriefingNext" type="button">NEXT <span>▶</span></button>
          </div>
        </div>
      </div>`;
    gameScreen.appendChild(briefingOverlay);
    updateRushBriefingPage();
}

function updateRushBriefingPage() {
    if (!briefingOverlay) return;
    const page = briefingPages[briefingPage];
    briefingOverlay.querySelector('#rushBriefingTag').textContent = page.tag;
    briefingOverlay.querySelector('#rushBriefingTitle').textContent = page.title;
    briefingOverlay.querySelector('#rushBriefingText').textContent = page.text;
    briefingOverlay.querySelector('#rushBriefingHint').textContent = page.hint;
    briefingOverlay.querySelector('#rushBriefingDots').innerHTML = briefingPages.map((_, i) => `<span class="${i === briefingPage ? 'active' : ''}"></span>`).join('');
    const next = briefingOverlay.querySelector('#rushBriefingNext');
    next.innerHTML = briefingPage === briefingPages.length - 1 ? 'Start Glow Rush <span>▶</span>' : 'Next <span>▶</span>';
    next.onclick = () => {
        if (briefingPage < briefingPages.length - 1) {
            briefingPage++;
            updateRushBriefingPage();
        } else {
            if (briefingBusy) return; briefingBusy = true;
            briefingOverlay.classList.add('briefing-exit');
            setTimeout(() => {
                if (briefingOverlay) briefingOverlay.remove();
                briefingOverlay = null;
                startGame();
            }, 380);
        }
    };
}

function startGame() {
    if (!window.NeonExpansion || !window.NeonExpansion.isUnlocked('glow')) { returnToCity(); return; }
    stopGame();
    removeRushResults();
    seqCursor = 0; seqHits = 0; floaters = []; keyShown = '';
    score = 0;
    timeLeft = 60;
    try { const boosts=JSON.parse(localStorage.getItem('neonMisfitsBoosts')||'{}'); const b=boosts.glow; if(b){ score += b.score||0; if(b.energy) timeLeft += 10; delete boosts.glow; localStorage.setItem('neonMisfitsBoosts',JSON.stringify(boosts)); } } catch {}
    combo = 0;
    bestCombo = 0;
    comboClock = 0;
    collectedCount = 0;
    glitchLevel = 0;
    resultShown = false;
    gamePaused = false;
    gameRunning = true;
    player.x = 480;
    player.y = 270;
    scoreValue.textContent = String(score).padStart(5, '0');
    timerValue.textContent = String(timeLeft).padStart(2, '0');
    pauseButton.textContent = 'Pause';
    pauseButton.hidden = false;
    returnWorldButton.hidden = true;
    retryButton.hidden = true;
    playerImage.src = characterPath + characters[selectedCharacter].file;
    makeEnergyOrbs();
    createRushStats();
    rushParticles = Array.from({ length: 55 }, () => ({
        x: Math.random() * 960, y: Math.random() * 540,
        speed: 12 + Math.random() * 35, size: 1 + Math.random() * 2,
        phase: Math.random() * Math.PI * 2
    }));
    timerInterval = setInterval(() => {
        if (!gameRunning || gamePaused) return;
        timeLeft--;
        timerValue.textContent = String(timeLeft).padStart(2, '0');
        if (timeLeft <= 5 && timeLeft > 0 && window.WBAudio) window.WBAudio.sfx('count');
        if (timeLeft <= 0) endGame('timeout');
    }, 1000);
    lastGameFrame = 0;
    gameAnimationFrame = requestAnimationFrame(gameLoop);
}

function collectFragment(orb) {
    const target = currentTarget();
    const onKey = !!target && orb.color === target.color;
    orb.collected = true;
    collectedCount++;
    if (onKey) { combo = comboClock > 0 ? combo + 1 : 1; seqHits++; seqCursor = (target.step + 1) % rushKey().length; }
    else { combo = 1; }
    comboClock = 3.4;
    bestCombo = Math.max(bestCombo, combo);
    const multiplier = Math.min(combo, 5);
    const points = (orb.rare ? 300 : 100) * multiplier + (onKey ? 100 : 0);
    score += points;
    floaters.push({ x: orb.x, y: orb.y - 14, text: onKey ? `+${points}` : 'Off-key', color: onKey ? '#ffe58a' : '#ff58d8', life: 1.1 });
    if (window.WBAudio) { window.WBAudio.sfx('pop'); if (onKey && combo >= 3) window.WBAudio.sfx('combo'); else if (!onKey) window.WBAudio.sfx('reject'); }
    for (let i = 0; i < 13; i++) {
        rushParticles.push({ x: orb.x, y: orb.y, speed: 35 + Math.random() * 125, size: 2 + Math.random() * 3, phase: Math.random() * Math.PI * 2, life: 1 });
    }
    updateRushStats();
    if (collectedCount >= TOTAL_FRAGMENTS) endGame('complete');
}

function updateGame(delta) {
    let dx = 0, dy = 0;
    if (gameKeys.w || gameKeys.arrowup) dy--;
    if (gameKeys.s || gameKeys.arrowdown) dy++;
    if (gameKeys.a || gameKeys.arrowleft) dx--;
    if (gameKeys.d || gameKeys.arrowright) dx++;
    if (dx && dy) { dx *= Math.SQRT1_2; dy *= Math.SQRT1_2; }
    player.x = Math.max(35, Math.min(925, player.x + dx * player.speed * delta));
    player.y = Math.max(50, Math.min(490, player.y + dy * player.speed * delta));
    comboClock = Math.max(0, comboClock - delta);
    if (comboClock <= 0) combo = 0;
    energyOrbs.forEach(orb => {
        if (!orb.collected && Math.hypot(player.x - orb.x, player.y - orb.y) < 34) collectFragment(orb);
    });
    floaters.forEach(f => { f.life -= delta; f.y -= 28 * delta; });
    floaters = floaters.filter(f => f.life > 0);
    rushParticles.forEach(p => {
        p.y -= p.speed * delta;
        p.x += Math.sin(performance.now() * .001 + p.phase) * 9 * delta;
        if (p.life !== undefined) p.life -= delta;
        if (p.y < -5 || p.life <= 0) { p.y = 545; p.x = Math.random() * 960; p.life = undefined; }
    });
    // The corrupted signal intensifies as the countdown gets lower.
    glitchLevel = timeLeft <= 15 ? 3 : timeLeft <= 30 ? 2 : timeLeft <= 45 ? 1 : 0;
    updateRushStats();
}

function drawBuilding(x, y, width, height, color) {
    ctx.fillStyle = color; ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#8bf5ff'; ctx.lineWidth = 2; ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = '#57edff';
    for (let wx = x + 12; wx < x + width - 10; wx += 25) {
        for (let wy = y + 12; wy < y + height - 10; wy += 22) ctx.fillRect(wx, wy, 8, 9);
    }
}

function drawGame(timestamp) {
    ctx.clearRect(0, 0, 960, 540);
    const pulse = .5 + Math.sin(timestamp * .002) * .5;
    ctx.fillStyle = '#090d24'; ctx.fillRect(0, 0, 960, 540);
    // Digital floor and circuit lanes.
    ctx.strokeStyle = `rgba(87,237,255,${.10 + glitchLevel * .035})`; ctx.lineWidth = 1;
    for (let x = 0; x <= 960; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 540); ctx.stroke(); }
    for (let y = 0; y <= 540; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(960, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,88,216,.22)'; ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 924, 504);
    ctx.strokeStyle = 'rgba(87,237,255,.45)'; ctx.lineWidth = 2;
    ctx.strokeRect(31, 31, 898, 478);
    drawBuilding(35, 40, 100, 65, '#49358f'); drawBuilding(790, 45, 120, 80, '#326cb0');
    drawBuilding(50, 430, 110, 70, '#854474'); drawBuilding(800, 420, 100, 75, '#49358f');
    // Floating digital dust.
    rushParticles.forEach(p => {
        ctx.globalAlpha = p.life !== undefined ? Math.max(0, p.life) : .25 + pulse * .25;
        ctx.fillStyle = '#57edff'; ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    ctx.globalAlpha = 1;
    // Fragments are coloured by the recovered pattern; the colour that is next wears a bright ring.
    const target = currentTarget(), palette = rushColors();
    energyOrbs.forEach(orb => {
        if (orb.collected) return;
        const glow = 1 + Math.sin(timestamp * .006 + orb.phase) * .18, color = palette[orb.color];
        ctx.save(); ctx.translate(orb.x, orb.y); ctx.scale(glow, glow);
        ctx.fillStyle = color + '33'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
        if (orb.color === 2 && worldArt.star.complete && worldArt.star.naturalWidth) ctx.drawImage(worldArt.star, -18, -14, 36, 28);
        else {
            ctx.fillStyle = color; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath();
            if (orb.color === 0) ctx.arc(0, 0, 10, 0, Math.PI * 2);
            else if (orb.color === 1) { ctx.moveTo(0, -12); ctx.lineTo(11, 0); ctx.lineTo(0, 12); ctx.lineTo(-11, 0); ctx.closePath(); }
            else if (orb.color === 3) { ctx.moveTo(0, -12); ctx.lineTo(12, 10); ctx.lineTo(-12, 10); ctx.closePath(); }
            else ctx.rect(-9, -9, 18, 18);
            ctx.fill(); ctx.stroke();
        }
        if (target && orb.color === target.color) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.globalAlpha = .6 + Math.sin(timestamp * .01) * .3; ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.stroke(); }
        ctx.restore();
    });
    // Character shadow and sprite.
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(player.x, player.y + 32, 25, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (playerImage.complete && playerImage.naturalWidth) ctx.drawImage(playerImage, player.x - player.width / 2, player.y - player.height / 2, player.width, player.height);
    else { ctx.fillStyle = '#57edff'; ctx.fillRect(player.x - 12, player.y - 15, 24, 30); }
    floaters.forEach(f => { ctx.globalAlpha = Math.min(1, f.life); ctx.fillStyle = f.color; ctx.font = '18px "NM Rainy Hearts", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(f.text, f.x, f.y); });
    ctx.globalAlpha = 1;
    // Signal warning as the timer gets critical.
    if (glitchLevel >= 2 && !(window.WBSettings && window.WBSettings.noFlash) && Math.floor(timestamp / 170) % 2 === 0) {
        ctx.fillStyle = `rgba(255,88,216,${glitchLevel === 3 ? .09 : .035})`;
        ctx.fillRect(0, Math.random() * 540, 960, 3 + glitchLevel);
    }
    if (gamePaused) {
        ctx.fillStyle = 'rgba(5,5,20,.78)'; ctx.fillRect(0, 0, 960, 540);
        ctx.textAlign = 'center'; ctx.fillStyle = '#57edff'; ctx.font = '42px \"NM Chaos\", monospace'; ctx.fillText('SIGNAL ON HOLD', 480, 260);
        ctx.fillStyle = '#ff58d8'; ctx.font = '18px \"NM Rainy Hearts\", sans-serif'; ctx.fillText("Resume when you're ready.", 480, 305);
    }
}

function gameLoop(timestamp) {
    if (!gameRunning) return;
    const delta = lastGameFrame ? Math.min((timestamp - lastGameFrame) / 1000, 0.05) : 0;
    lastGameFrame = timestamp;
    if (!gamePaused) updateGame(delta);
    drawGame(timestamp);
    gameAnimationFrame = requestAnimationFrame(gameLoop);
}

function removeRushResults() {
    if (autoReturnTimer) clearTimeout(autoReturnTimer);
    autoReturnTimer = null;
    if (resultOverlay) resultOverlay.remove();
    resultOverlay = null;
}

function getRushRank() {
    if (collectedCount === TOTAL_FRAGMENTS && score >= 4500) return ['S', 'SIGNAL LEGEND', 'Every fragment clicked into place. The signal is steady, and it sounds like a voice.'];
    if (score >= 3000) return ['A', 'GLOW RUNNER', 'You steadied most of the signal. Only a few notes are still out of tune.'];
    if (score >= 1600) return ['B', 'BRIGHT SPARK', 'Part of the message is clear. There is more beneath the static.'];
    return ['C', 'STATIC SURVIVOR', 'You caught a faint trace. The signal is still scattered.'];
}

function showRushResults(reason) {
    const [rank, title, message] = getRushRank();
    const completed = reason === 'complete';
    resultOverlay = document.createElement('div');
    resultOverlay.className = 'rush-results-overlay nm-completion-lobby nm-completion-glow';
    resultOverlay.innerHTML = `
      <div class="rush-results-card nm-completion-card">
        <div class="rush-results-kicker">WONDERBYTE - Chapter 04</div>
        <div class="rush-results-stamp">${completed ? 'SIGNAL STABILISED' : 'RUN ENDED'}</div>
        <div class="nm-glow-hero"><img src="${previewImage.getAttribute('src')}" alt="${previewName.textContent} celebrating"><div><div class="rush-results-rank">${rank}</div>
        <h2>${completed ? 'Glow Rush complete' : 'One more run'}</h2></div></div>
        <p class="rush-results-message">${message}</p>
        <div class="rush-results-numbers">
          <div><small>Final score</small><strong>${score.toLocaleString()}</strong></div>
          <div><small>Fragments</small><strong>${collectedCount} / ${TOTAL_FRAGMENTS}</strong></div>
          <div><small>Best combo</small><strong>x${Math.max(1, Math.min(bestCombo, 5))}</strong></div>
        </div>
        <div class="rush-memory">${completed ? `Fragments gathered in pattern order: ${seqHits} / ${TOTAL_FRAGMENTS}. The scattered signal knits itself back together.` : 'The fragments are still out there. Your progress is safe.'}</div>
        ${completed ? '<div class="nm-glow-reward"><img src="assets/neon-misfits/sprites/energy_and_health_pickups/experience_star.png" alt="Star badge"><div><small>Badge earned</small><strong>Signal Seeker</strong></div></div>' : ''}
        <p class="nm-completion-story">${completed ? 'For the first time the signal holds still, and a voice says a single sentence. Listen to it.' : 'The Null Signal is patient. Take a breath, then try again.'}</p>
        <div class="nm-result-actions">
          ${completed ? '<button class="rush-next-now wb-primary" type="button">Hear the final message →</button>' : ''}
          <button class="rush-return-now" type="button">Return to Nova</button>
          <button class="rush-retry-now" type="button">Run again</button>
        </div>
      </div>`;
    gameScreen.appendChild(resultOverlay);
    resultOverlay.querySelector('.rush-return-now').addEventListener('click', () => {
        removeRushResults(); transitionBackToCity();
    });
    resultOverlay.querySelector('.rush-retry-now').addEventListener('click', () => {
        removeRushResults(); startGame();
    });
    const nextButton = resultOverlay.querySelector('.rush-next-now');
    if (nextButton) {
        let advanced = false;
        const advance = () => {
            if (advanced) return; advanced = true;
            removeRushResults();
            if (window.NeonExpansion) window.NeonExpansion.showFinale();
        };
        nextButton.addEventListener('click', advance);
        // The result screen hands over to the ending by itself, so the player is never left waiting.
        autoReturnTimer = setTimeout(advance, 20000);
    }
    if (window.WBAudio) window.WBAudio.sfx(completed ? 'success' : 'reject');
}

function transitionBackToCity() {
    gameScreen.classList.add('city-transition-out');
    setTimeout(() => {
        gameScreen.classList.remove('city-transition-out');
        returnToCity();
        worldScreen.classList.add('city-transition-in');
        setTimeout(() => worldScreen.classList.remove('city-transition-in'), 900);
    }, 650);
}

function stopGame() {
    gameRunning = false; gamePaused = false; lastGameFrame = 0;
    if (gameAnimationFrame !== null) cancelAnimationFrame(gameAnimationFrame);
    gameAnimationFrame = null;
    clearInterval(timerInterval); timerInterval = null;
    Object.keys(gameKeys).forEach(key => { gameKeys[key] = false; });
}

function endGame(reason = 'timeout') {
    if (!gameRunning || resultShown) return;
    resultShown = true;
    gameRunning = false;
    clearInterval(timerInterval); timerInterval = null;
    if (gameAnimationFrame !== null) cancelAnimationFrame(gameAnimationFrame);
    gameAnimationFrame = null;
    drawGame(performance.now());
    pauseButton.hidden = true;
    returnWorldButton.hidden = true;
    retryButton.hidden = true;
    const stats = document.getElementById('rushLiveStats');
    if (stats) stats.hidden = true;
    showRushResults(reason);
    if (window.NeonExpansion) window.NeonExpansion.completeGlow(Number((scoreValue.textContent || '0').replace(/[^0-9]/g, '')) || 0, reason === 'complete');
}

pauseButton.addEventListener('click', () => {
    if (!gameRunning) return;
    gamePaused = !gamePaused;
    pauseButton.textContent = gamePaused ? 'Resume' : 'Pause';
});
retryButton.addEventListener('click', startGame);

document.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (gameScreen.style.display !== 'flex' || !gameRunning) return;
    if (key.startsWith('arrow') || key === ' ') event.preventDefault();
    gameKeys[key] = true;
});
document.addEventListener('keyup', event => { gameKeys[event.key.toLowerCase()] = false; });
window.addEventListener('blur', () => Object.keys(gameKeys).forEach(key => { gameKeys[key] = false; }));

/* ---------- INITIALIZE ---------- */
createCharacterCards();
selectCharacter(0);
evidenceValue.textContent = '0 / 4';
showScreen(showcaseScreen || lobby);
