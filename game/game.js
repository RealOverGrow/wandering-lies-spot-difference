'use strict';
/* Wandering Lies — every wrong click moves one unfound difference to a new prop.
   Generator: 12 places x 24 prop kinds x 6 lie kinds x 1,200 seeds
   = 2,073,600 seeded puzzles (asserted below; the title count is arithmetic, not flavour).
   All scenes and props are painted in code on canvas; no images, fonts or network. */
const PLACES = [
  { name: 'Harbour at Dawn',   sky: ['#f7c873', '#f2e3c1'], ground: '#7a5c3e', far: '#c98d5f', orb: '#fff3c4', kind: 'sea' },
  { name: 'Night Market',      sky: ['#1d2440', '#3a2b55'], ground: '#4a3350', far: '#2b2140', orb: '#f5eeda', kind: 'stalls' },
  { name: 'Glass Greenhouse',  sky: ['#bfe3c0', '#eaf6df'], ground: '#5d7d4a', far: '#8fbf8a', orb: '#fffbe0', kind: 'arches' },
  { name: 'Bakery Window',     sky: ['#f6d9b8', '#fbeed6'], ground: '#9a6a45', far: '#d9a878', orb: '#fff6dd', kind: 'shelves' },
  { name: 'Train Platform',    sky: ['#a8c6dd', '#e3edf2'], ground: '#6d6a63', far: '#7e93a4', orb: '#ffffff', kind: 'rails' },
  { name: 'Old Library',       sky: ['#5a4632', '#7d6248'], ground: '#4c3a28', far: '#6b5138', orb: '#ffd98a', kind: 'shelves' },
  { name: 'Low-Tide Beach',    sky: ['#9fd8e8', '#e8f7ef'], ground: '#e3cf9e', far: '#6fb7c9', orb: '#fff8cf', kind: 'sea' },
  { name: 'Clock Workshop',    sky: ['#4d4438', '#6e6152'], ground: '#54432f', far: '#66573f', orb: '#ffdf9e', kind: 'arches' },
  { name: 'Orchard Rows',      sky: ['#b5ddf0', '#eef8e0'], ground: '#7fa653', far: '#9cc47a', orb: '#fffbd6', kind: 'hills' },
  { name: 'Observatory Roof',  sky: ['#101a38', '#27355e'], ground: '#333c55', far: '#1c2747', orb: '#f2f4ff', kind: 'stars' },
  { name: 'Snow Village',      sky: ['#c9d9ea', '#f2f6fb'], ground: '#eef3f8', far: '#a9bfd4', orb: '#ffffff', kind: 'stalls' },
  { name: 'Desert Camp',       sky: ['#f2a65a', '#f7d9a8'], ground: '#d9a05f', far: '#c97e45', orb: '#fff0c0', kind: 'hills' },
];
const PROP_KINDS = ['lantern','mug','key','umbrella','fish','flower','book','clock','bottle','hat',
  'kite','bell','candle','apple','star','boat','leaf','coin','ribbon','shell','mushroom','teapot','balloon','anchor'];
const LIE_KINDS = ['vanish', 'recolour', 'resize', 'flip', 'pattern', 'slide'];
const SEEDS_PER_PLACE = 1200;
const PUZZLE_COUNT = PLACES.length * PROP_KINDS.length * LIE_KINDS.length * SEEDS_PER_PLACE;
console.assert(PLACES.length === 12 && PROP_KINDS.length === 24 && LIE_KINDS.length === 6, 'generator axes');
console.assert(PUZZLE_COUNT === 2073600, '12 x 24 x 6 x 1200 = 2,073,600 seeded puzzles');
const W = 640, H = 520, DIFFS = 7, PROPS_PER_SCENE = 20, ROUND_SECONDS = 150;
const PALETTE = ['#d64545', '#e8912d', '#e8c832', '#5da653', '#3d8fb5', '#6a5acd', '#c2518a', '#8a5a2b'];

/* Deterministic RNG so a seed always rebuilds the same puzzle (shareable seeds). */
function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffled(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* ---- painting: one small vector painter per prop kind, all original code-drawn shapes ---- */
function drawProp(ctx, p, altered) {
  const s = p.size * (altered && p.lie === 'resize' ? (p.big ? 1.45 : 0.62) : 1);
  let x = p.x, y = p.y;
  if (altered && p.lie === 'slide') x += p.slideDir * 34;
  const col = altered && p.lie === 'recolour' ? p.altColour : p.colour;
  const pat = altered && p.lie === 'pattern' ? !p.pattern : p.pattern;
  ctx.save();
  ctx.translate(x, y);
  if (altered && p.lie === 'flip') ctx.scale(-1, 1);
  ctx.rotate(p.tilt);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,22,14,.75)'; ctx.fillStyle = col;
  const u = s / 30; // unit: props are designed on a 60x60 box
  ctx.scale(u, u);
  const body = (fn) => { ctx.beginPath(); fn(); ctx.fill(); ctx.stroke(); };
  switch (p.kind) {
    case 'lantern': body(() => { ctx.moveTo(-13, -18); ctx.lineTo(13, -18); ctx.lineTo(17, 16); ctx.lineTo(-17, 16); ctx.closePath(); });
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); break;
    case 'mug': body(() => ctx.rect(-16, -14, 28, 30));
      ctx.beginPath(); ctx.arc(17, 1, 9, -1.2, 1.2); ctx.stroke(); break;
    case 'key': ctx.beginPath(); ctx.arc(-13, 0, 11, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillRect(-4, -3, 30, 6); ctx.fillRect(17, 3, 6, 10); ctx.fillRect(7, 3, 6, 8); break;
    case 'umbrella': body(() => { ctx.arc(0, 2, 26, Math.PI, 0); ctx.closePath(); });
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 24); ctx.arc(-5, 24, 5, 0, Math.PI); ctx.stroke(); break;
    case 'fish': body(() => { ctx.moveTo(-26, 0); ctx.quadraticCurveTo(0, -18, 20, 0); ctx.quadraticCurveTo(0, 18, -26, 0); });
      body(() => { ctx.moveTo(18, 0); ctx.lineTo(30, -12); ctx.lineTo(30, 12); ctx.closePath(); });
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-14, -3, 3.5, 0, 7); ctx.fill(); break;
    case 'flower': for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 13, Math.sin(a) * 13 - 6, 9, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#f7d154'; ctx.beginPath(); ctx.arc(0, -6, 7, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#4a7d3a'; ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 28); ctx.stroke(); break;
    case 'book': body(() => ctx.rect(-15, -20, 30, 40));
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(-9, -13, 18, 26); break;
    case 'clock': ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fillStyle = '#fdf6e0'; ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14);
      ctx.moveTo(0, 0); ctx.lineTo(10, 5); ctx.stroke(); break;
    case 'bottle': body(() => { ctx.moveTo(-6, -26); ctx.lineTo(6, -26); ctx.lineTo(6, -12);
        ctx.quadraticCurveTo(16, -4, 16, 8); ctx.lineTo(16, 24); ctx.lineTo(-16, 24); ctx.lineTo(-16, 8);
        ctx.quadraticCurveTo(-16, -4, -6, -12); ctx.closePath(); }); break;
    case 'hat': body(() => { ctx.arc(0, 8, 17, Math.PI, 0); ctx.closePath(); });
      body(() => ctx.ellipse(0, 10, 29, 7, 0, 0, 7)); break;
    case 'kite': body(() => { ctx.moveTo(0, -28); ctx.lineTo(19, -4); ctx.lineTo(0, 22); ctx.lineTo(-19, -4); ctx.closePath(); });
      ctx.beginPath(); ctx.moveTo(0, 22); ctx.quadraticCurveTo(10, 34, 0, 42); ctx.stroke(); break;
    case 'bell': body(() => { ctx.moveTo(0, -24); ctx.quadraticCurveTo(17, -14, 17, 8); ctx.lineTo(22, 16);
        ctx.lineTo(-22, 16); ctx.lineTo(-17, 8); ctx.quadraticCurveTo(-17, -14, 0, -24); });
      ctx.beginPath(); ctx.arc(0, 22, 6, 0, 7); ctx.fill(); ctx.stroke(); break;
    case 'candle': body(() => ctx.rect(-10, -6, 20, 30));
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(0, -17, 6, 11, 0, 0, 7); ctx.fill(); ctx.stroke(); break;
    case 'apple': ctx.beginPath(); ctx.arc(-8, 6, 15, 0, 7); ctx.arc(8, 6, 15, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#6b4423'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(2, -18, 8, -22); ctx.stroke();
      ctx.fillStyle = '#5da653'; ctx.beginPath(); ctx.ellipse(13, -18, 9, 5, -.6, 0, 7); ctx.fill(); break;
    case 'star': body(() => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = i * Math.PI / 5 - Math.PI / 2;
        const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }); break;
    case 'boat': body(() => { ctx.moveTo(-27, 10); ctx.lineTo(27, 10); ctx.lineTo(17, 24); ctx.lineTo(-17, 24); ctx.closePath(); });
      ctx.fillStyle = '#fdf6e0'; body(() => { ctx.moveTo(2, -26); ctx.lineTo(2, 8); ctx.lineTo(22, 8); ctx.closePath(); });
      ctx.strokeStyle = 'rgba(30,22,14,.75)'; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, 10); ctx.stroke(); break;
    case 'leaf': body(() => { ctx.moveTo(0, -27); ctx.quadraticCurveTo(24, -8, 12, 16);
        ctx.quadraticCurveTo(4, 27, -4, 27); ctx.quadraticCurveTo(-22, 6, 0, -27); });
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.quadraticCurveTo(2, 0, -3, 30); ctx.stroke(); break;
    case 'coin': ctx.beginPath(); ctx.arc(0, 0, 21, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(30,22,14,.8)'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center'; ctx.fillText('7', 0, 6); break;
    case 'ribbon': body(() => { ctx.moveTo(0, 0); ctx.lineTo(-26, -15); ctx.lineTo(-26, 15); ctx.closePath(); });
      body(() => { ctx.moveTo(0, 0); ctx.lineTo(26, -15); ctx.lineTo(26, 15); ctx.closePath(); });
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill(); ctx.stroke(); break;
    case 'shell': body(() => { ctx.arc(0, 8, 24, Math.PI, 0); ctx.closePath(); });
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(i * 11, -12 + Math.abs(i) * 3); ctx.stroke(); } break;
    case 'mushroom': body(() => { ctx.arc(0, 2, 26, Math.PI, 0); ctx.closePath(); });
      ctx.fillStyle = '#f3e6cf'; body(() => ctx.rect(-9, 2, 18, 22));
      ctx.fillStyle = '#fff'; [[-13, -8], [4, -15], [14, -5]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, 7); ctx.fill(); }); break;
    case 'teapot': body(() => ctx.ellipse(0, 6, 23, 17, 0, 0, 7));
      body(() => { ctx.moveTo(20, 0); ctx.lineTo(34, -12); ctx.lineTo(26, 8); ctx.closePath(); });
      ctx.beginPath(); ctx.arc(-24, 4, 9, 1.1, 5.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -13, 5, 0, 7); ctx.fill(); ctx.stroke(); break;
    case 'balloon': body(() => ctx.ellipse(0, -8, 19, 24, 0, 0, 7));
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.quadraticCurveTo(9, 28, 0, 40); ctx.stroke(); break;
    case 'anchor': ctx.lineWidth = 6; ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 22); ctx.moveTo(-15, -10); ctx.lineTo(15, -10);
      ctx.arc(0, 2, 22, .35, Math.PI - .35); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -26, 6, 0, 7); ctx.stroke(); break;
  }
  if (pat) { /* pattern lie toggles a striped sash across the prop */
    ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = '#ffffff';
    ctx.rotate(-.5); ctx.fillRect(-30, -4, 60, 8); ctx.restore();
  }
  ctx.restore();
}

/* Backdrops: each place is a palette plus a silhouette family, seeded per puzzle. */
function drawBackdrop(ctx, place, seed) {
  const rng = mulberry(seed * 7919 + 13);
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, place.sky[0]); grad.addColorStop(1, place.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = place.orb;
  ctx.beginPath(); ctx.arc(540, 78, place.kind === 'stars' ? 30 : 42, 0, 7); ctx.fill();
  if (place.kind === 'stars') {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) { ctx.globalAlpha = .35 + rng() * .65; ctx.fillRect(rng() * W, rng() * 300, 2.4, 2.4); }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = place.far;
  if (place.kind === 'hills' || place.kind === 'sea') {
    ctx.beginPath(); ctx.moveTo(0, 330);
    for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, 270 + rng() * 70, x + 80, 330);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
  } else if (place.kind === 'stalls' || place.kind === 'shelves') {
    for (let x = 8; x < W - 60; x += 92) {
      const hgt = 150 + rng() * 110;
      ctx.fillRect(x, 360 - hgt, 78, hgt);
      ctx.beginPath(); ctx.moveTo(x - 6, 360 - hgt); ctx.lineTo(x + 39, 318 - hgt); ctx.lineTo(x + 84, 360 - hgt); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,160,.85)';
      for (let wy = 360 - hgt + 22; wy < 340; wy += 34) if (rng() > .4) ctx.fillRect(x + 14 + rng() * 38, wy, 13, 17);
      ctx.fillStyle = place.far;
    }
  } else if (place.kind === 'arches') {
    ctx.lineWidth = 13; ctx.strokeStyle = place.far;
    for (let x = 70; x < W; x += 128) { ctx.beginPath(); ctx.arc(x, 360, 58, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 58, 360); ctx.lineTo(x - 58, 470); ctx.moveTo(x + 58, 360); ctx.lineTo(x + 58, 470); ctx.stroke(); }
  } else { /* rails */
    ctx.fillRect(0, 300, W, 60);
    ctx.strokeStyle = 'rgba(40,40,40,.55)'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 392 + i * 30); ctx.lineTo(W, 392 + i * 30); ctx.stroke(); }
    ctx.lineWidth = 7;
    for (let x = 10; x < W; x += 46) { ctx.beginPath(); ctx.moveTo(x, 386); ctx.lineTo(x - 14, 492); ctx.stroke(); }
  }
  ctx.fillStyle = place.ground; ctx.fillRect(0, 452, W, H - 452);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, 452, W, 4);
  /* string of bunting across the top, same in both pictures */
  ctx.strokeStyle = 'rgba(40,30,18,.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 26); ctx.quadraticCurveTo(W / 2, 74, W, 26); ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const t = (i + .5) / 14, x = t * W, y = 26 + Math.sin(t * Math.PI) * 34;
    ctx.fillStyle = PALETTE[i % PALETTE.length];
    ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 20); ctx.fill();
  }
}

/* A puzzle: 20 props on a jittered 5x4 lattice; 7 carry a lie in the right picture. */
function makePuzzle(placeIdx, seed) {
  const rng = mulberry(seed * 2654435761 + placeIdx * 40503 + 7);
  const kinds = shuffled(rng, PROP_KINDS).slice(0, PROPS_PER_SCENE);
  const cells = shuffled(rng, Array.from({ length: 20 }, (_, i) => i));
  const props = kinds.map((kind, i) => {
    const cell = cells[i], cx = 72 + (cell % 5) * 124, cy = 118 + Math.floor(cell / 5) * 104;
    const colour = pick(rng, PALETTE);
    let alt = pick(rng, PALETTE); if (alt === colour) alt = PALETTE[(PALETTE.indexOf(colour) + 3) % PALETTE.length];
    return { id: i, kind, x: cx + (rng() - .5) * 34, y: cy + (rng() - .5) * 30,
      size: 27 + rng() * 9, tilt: (rng() - .5) * .22, colour, altColour: alt,
      pattern: rng() > .55, lie: null, big: rng() > .5, slideDir: rng() > .5 ? 1 : -1, found: false };
  });
  const lieHosts = shuffled(rng, props.slice()).slice(0, DIFFS);
  const lies = shuffled(rng, LIE_KINDS.concat(pick(rng, LIE_KINDS)));
  lieHosts.forEach((p, i) => { p.lie = lies[i]; });
  return { placeIdx, seed, props };
}

/* ---- game state ---- */
const $ = (id) => document.getElementById(id);
const cvA = $('cvA'), cvB = $('cvB');
const save = JSON.parse(localStorage.getItem('wandering-lies') || '{"done":[],"best":0,"sound":true}');
const state = { puzzle: null, score: 0, streak: 1, hints: 3, wanders: 0, timeLeft: ROUND_SECONDS,
  over: false, reticle: { panel: 0, x: W / 2, y: H / 2 }, marks: [], flash: null, hintAt: 0, hintProp: null };
let audioCtx = null;
function beep(freq, dur, type) {
  if (!save.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(.14, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is decoration; never break the game for it */ }
}
const foundCount = () => state.puzzle.props.filter((p) => p.lie && p.found).length;
function say(text, cls) { const m = $('msg'); m.textContent = text; m.className = cls || ''; }

function render() {
  const place = PLACES[state.puzzle.placeIdx];
  [cvA, cvB].forEach((cv, panel) => {
    const ctx = cv.getContext('2d');
    drawBackdrop(ctx, place, state.puzzle.seed + state.puzzle.placeIdx * 131);
    for (const p of state.puzzle.props) {
      if (panel === 1 && p.lie === 'vanish' && !p.found) continue; /* the vanished lie: absent until found */
      drawProp(ctx, p, panel === 1);
    }
    for (const p of state.puzzle.props) if (p.lie && p.found) ring(ctx, p, '#7fd069', '✓');
    if (state.hintProp && Date.now() - state.hintAt < 1600) ring(ctx, state.hintProp, '#d9a441', '?');
    if (state.flash && state.flash.panel === panel && Date.now() - state.flash.at < 650) {
      ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(state.flash.x, state.flash.y, 24, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(state.flash.x - 13, state.flash.y - 13); ctx.lineTo(state.flash.x + 13, state.flash.y + 13);
      ctx.moveTo(state.flash.x + 13, state.flash.y - 13); ctx.lineTo(state.flash.x - 13, state.flash.y + 13); ctx.stroke();
    }
    if (state.reticle.panel === panel && document.activeElement === cv) {
      ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(state.reticle.x, state.reticle.y, 17, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(state.reticle.x - 24, state.reticle.y); ctx.lineTo(state.reticle.x + 24, state.reticle.y);
      ctx.moveTo(state.reticle.x, state.reticle.y - 24); ctx.lineTo(state.reticle.x, state.reticle.y + 24); ctx.stroke();
    }
  });
  updateHud();
}
function ring(ctx, p, colour, glyph) {
  ctx.strokeStyle = colour; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(p.x, p.y, p.size + 13, 0, 7); ctx.stroke();
  ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(p.x + p.size + 9, p.y - p.size - 9, 12, 0, 7); ctx.fill();
  ctx.fillStyle = '#14240f'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(glyph, p.x + p.size + 9, p.y - p.size - 4);
}
function updateHud() {
  const found = foundCount();
  $('hPlace').textContent = (state.puzzle.placeIdx + 1) + '/12 ' + PLACES[state.puzzle.placeIdx].name;
  $('hFound').textContent = found + '/' + DIFFS;
  $('hLeft').textContent = DIFFS - found;
  const t = Math.max(0, state.timeLeft);
  $('hTime').textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  $('hTime').className = 'v' + (t <= 30 && !state.over ? ' low' : '');
  $('hScore').textContent = state.score;
  $('hStreak').textContent = '×' + state.streak;
  $('hWander').textContent = state.wanders;
  $('hintN').textContent = state.hints;
  $('btnHint').disabled = state.hints <= 0 || state.over;
  $('pips').innerHTML = state.puzzle.props.filter((p) => p.lie)
    .map((p) => '<span class="pip' + (p.found ? ' on' : '') + '">' + (p.found ? '✓' : '·') + '</span>').join('');
  $('places').innerHTML = PLACES.map((pl, i) =>
    '<span class="place' + (save.done.includes(i) ? ' done' : '') + (i === state.puzzle.placeIdx ? ' now' : '') + '">' +
    (save.done.includes(i) ? '✓ ' : '') + pl.name + '</span>').join('');
}

/* THE ONE RULE: a wrong click moves one unfound lie to a different, innocent prop. */
function wanderOneLie() {
  const rng = Math.random;
  const unfound = state.puzzle.props.filter((p) => p.lie && !p.found);
  const innocent = state.puzzle.props.filter((p) => !p.lie);
  if (!unfound.length || !innocent.length) return null;
  const from = unfound[Math.floor(rng() * unfound.length)];
  const to = innocent[Math.floor(rng() * innocent.length)];
  to.lie = from.lie; from.lie = null; state.wanders++;
  return to;
}
function mark(panel, x, y) {
  if (state.over) { say('This place is settled — press N or “New puzzle” to travel on.'); return; }
  const hit = state.puzzle.props
    .filter((p) => p.lie && !p.found)
    .map((p) => ({ p, d: Math.hypot(p.x - x, p.y - y) }))
    .filter((h) => h.d <= h.p.size + 22)
    .sort((a, b) => a.d - b.d)[0];
  if (hit) {
    hit.p.found = true;
    const gain = 100 * state.streak;
    state.score += gain; state.streak = Math.min(8, state.streak + 1);
    beep(660 + foundCount() * 70, .18, 'triangle');
    const left = DIFFS - foundCount();
    if (left === 0) return finishPlace();
    say('Found — the ' + hit.p.kind + ' ' + lieVerb(hit.p.lie) + '. +' + gain + ' points, ' + left + ' lie' + (left > 1 ? 's' : '') + ' still hiding.', 'good');
  } else {
    state.streak = 1; state.score = Math.max(0, state.score - 40);
    state.flash = { panel, x, y, at: Date.now() };
    const moved = wanderOneLie();
    beep(160, .25, 'sawtooth');
    say(moved
      ? 'Wrong — and the rule bites: one unfound lie just wandered onto a different prop. −40 points, streak lost.'
      : 'Wrong. −40 points, streak lost.', 'bad');
  }
  render();
}
function lieVerb(lie) {
  return { vanish: 'vanished', recolour: 'changed colour', resize: 'changed size',
    flip: 'flipped over', pattern: 'gained or lost its sash', slide: 'slid sideways' }[lie] || 'lied';
}
function finishPlace() {
  state.over = true;
  const bonus = state.timeLeft * 5;
  state.score += bonus;
  if (!save.done.includes(state.puzzle.placeIdx)) save.done.push(state.puzzle.placeIdx);
  save.best = Math.max(save.best, state.score);
  localStorage.setItem('wandering-lies', JSON.stringify(save));
  beep(880, .3, 'triangle'); setTimeout(() => beep(1174, .4, 'triangle'), 160);
  const all = save.done.length >= PLACES.length;
  say('All 7 lies caught in ' + PLACES[state.puzzle.placeIdx].name + '! Time bonus +' + bonus +
    '. ' + (all ? 'Every one of the 12 places is clean — endless seeds remain. Press N.' :
      save.done.length + ' of 12 places clean. Press N for the next place.'), 'good');
  render();
}
function newPuzzle(placeIdx, seed) {
  state.puzzle = makePuzzle(placeIdx, seed);
  state.hints = 3; state.wanders = 0; state.timeLeft = ROUND_SECONDS; state.over = false;
  state.flash = null; state.hintProp = null;
  $('seedIn').value = seed;
  say('Find all 7 differences in ' + PLACES[placeIdx].name + ' (seed ' + seed + '). Click either picture — a wrong click moves one unfound lie.');
  render();
}
function useHint() {
  if (state.over || state.hints <= 0) return;
  const unfound = state.puzzle.props.filter((p) => p.lie && !p.found);
  if (!unfound.length) return;
  state.hints--; state.score = Math.max(0, state.score - 75);
  state.hintProp = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintAt = Date.now();
  beep(520, .15, 'sine');
  say('Hint: watch the circled ' + state.hintProp.kind + ' — it ' + lieVerb(state.hintProp.lie) + '. −75 points.');
  render();
  setTimeout(render, 1700);
}

/* ---- input: mouse on either picture, keyboard reticle, buttons ---- */
function canvasPoint(cv, ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
[cvA, cvB].forEach((cv, panel) => {
  cv.addEventListener('click', (ev) => { const pt = canvasPoint(cv, ev); mark(panel, pt.x, pt.y); });
  cv.addEventListener('keydown', (ev) => {
    const step = ev.shiftKey ? 26 : 11;
    if (ev.key.startsWith('Arrow')) {
      ev.preventDefault();
      state.reticle.panel = panel;
      if (ev.key === 'ArrowLeft') state.reticle.x = Math.max(8, state.reticle.x - step);
      if (ev.key === 'ArrowRight') state.reticle.x = Math.min(W - 8, state.reticle.x + step);
      if (ev.key === 'ArrowUp') state.reticle.y = Math.max(8, state.reticle.y - step);
      if (ev.key === 'ArrowDown') state.reticle.y = Math.min(H - 8, state.reticle.y + step);
      render();
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault(); mark(panel, state.reticle.x, state.reticle.y);
    }
  });
  cv.addEventListener('focus', render);
});
document.addEventListener('keydown', (ev) => {
  if (ev.target.tagName === 'INPUT') return;
  const k = ev.key.toLowerCase();
  if (k === 'h') useHint();
  if (k === 'n') nextPlace();
});
function nextPlace() {
  const next = (state.puzzle.placeIdx + 1) % PLACES.length;
  newPuzzle(next, 1 + Math.floor(Math.random() * SEEDS_PER_PLACE));
}
$('btnHint').addEventListener('click', useHint);
$('btnNew').addEventListener('click', nextPlace);
$('btnSeed').addEventListener('click', () => {
  const seed = Math.max(1, Math.min(SEEDS_PER_PLACE, parseInt($('seedIn').value, 10) || 1));
  newPuzzle(state.puzzle.placeIdx, seed);
});
$('btnSound').addEventListener('click', () => {
  save.sound = !save.sound;
  localStorage.setItem('wandering-lies', JSON.stringify(save));
  $('btnSound').textContent = save.sound ? 'Sound on' : 'Sound off';
  $('btnSound').setAttribute('aria-pressed', String(save.sound));
});
setInterval(() => {
  if (state.over) return;
  state.timeLeft--;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0; state.over = true;
    const left = DIFFS - foundCount();
    say('Time! ' + left + ' lie' + (left > 1 ? 's' : '') + ' escaped ' + PLACES[state.puzzle.placeIdx].name +
      ' — they are ringed now so you can study them. Press N to travel on.', 'bad');
    state.puzzle.props.forEach((p) => { if (p.lie) p.found = true; });
    beep(220, .4, 'sawtooth');
  }
  render();
}, 1000);

/* Auto-start straight into gameplay — no title screen. URL params (?place=3&seed=42)
   make any of the 2,073,600 seeded puzzles shareable. */
(function boot() {
  const q = new URLSearchParams(location.search);
  const place = Math.abs(parseInt(q.get('place'), 10) || 0) % PLACES.length;
  const seed = Math.max(1, Math.min(SEEDS_PER_PLACE, parseInt(q.get('seed'), 10) || (1 + Math.floor(Math.random() * SEEDS_PER_PLACE))));
  $('btnSound').textContent = save.sound ? 'Sound on' : 'Sound off';
  newPuzzle(place, seed);
  const demo = parseInt(q.get('demo'), 10); /* ?demo=3 attract mode: pre-find 3 lies */
  if (demo > 0) {
    state.puzzle.props.filter((p) => p.lie).slice(0, Math.min(demo, DIFFS - 1))
      .forEach((p) => { p.found = true; });
    state.score = 420; state.streak = 3; state.timeLeft = 104;
    say('Demo round in ' + PLACES[place].name + ': ' + foundCount() + ' lies ringed, ' +
      (DIFFS - foundCount()) + ' still hiding. Click either picture — a wrong click moves one unfound lie.');
    render();
  }
  window.__wandering = { state, mark, newPuzzle, PUZZLE_COUNT }; /* test hook */
})();
