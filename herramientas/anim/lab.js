// "The Lab" — personajes y escenas en Canvas 2D. render(t) dibuja el fotograma del segundo t.
// W x H = 1080 x 1920 (Shorts 9:16). Lo carga herramientas/anim/render.js.
const W = 1080, H = 1920;
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
let TL = null;
window.setTimeline = (tl) => { TL = tl; };

// ---------- utilidades ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const C = { ink: '#1d1b26', yellow: '#ffcc1f', yellowD: '#e0a800', coat: '#f4f4f6', skin: '#f1c7a3',
  hair: '#f7f7fb', purple: '#6c4fd8', bolt: '#7fa7c9', boltD: '#4c6f8f', rust: '#8a4b2a', snow: '#eef4fa' };

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(x, y, r, fill, stroke, lw = 8) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function limb(x1, y1, x2, y2, w, col) {
  ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = w + 12;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function eyes(x, y, s, mood, look = [0, 0]) {
  const r = 26 * s;
  for (const dx of [-1, 1]) {
    const ex = x + dx * 34 * s;
    if (mood === 'happy') {
      ctx.lineWidth = 9 * s; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ex, y + 6 * s, r * .7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); continue;
    }
    const rr2 = mood === 'scared' ? r * 1.25 : r;
    circle(ex, y, rr2, '#fff', C.ink, 7 * s);
    const pr = mood === 'scared' ? 7 * s : 12 * s;
    circle(ex + look[0] * 8 * s, y + look[1] * 8 * s, pr, C.ink);
    if (mood === 'squint') { ctx.fillStyle = C.yellow; ctx.fillRect(ex - rr2 - 4, y - rr2 - 4, rr2 * 2 + 8, rr2 * .9); }
  }
}

// ---------- DUMMY ----------
// x,y = pies. o: {s, tilt, armL, armR (ángulos rad desde abajo), legL, legR, mood, mouth, glow, sweat, t, look, squash}
function dummy(x, y, o = {}) {
  const s = o.s || 1, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
  const sq = o.squash || 0; ctx.scale(1 + sq * .35, 1 - sq * .35);
  const body = o.glow ? mixCol(C.yellow, '#ff4a1c', o.glow) : C.yellow;
  const joint = o.glow ? mixCol(C.yellowD, '#c22a0a', o.glow) : C.yellowD;
  const hipY = -190 * s, shY = -400 * s;
  // piernas
  const lL = o.legL ?? 0.12, lR = o.legR ?? -0.12;
  limb(-30 * s, hipY, -30 * s + Math.sin(lL) * 190 * s, hipY + Math.cos(lL) * 190 * s, 46 * s, body);
  limb(30 * s, hipY, 30 * s + Math.sin(lR) * 190 * s, hipY + Math.cos(lR) * 190 * s, 46 * s, body);
  // torso
  ctx.fillStyle = C.ink; rr(-92 * s, shY - 16 * s, 184 * s, 250 * s, 60 * s); ctx.fill();
  ctx.fillStyle = body; rr(-80 * s, shY - 4 * s, 160 * s, 226 * s, 52 * s); ctx.fill();
  target(0, shY + 100 * s, 34 * s);
  ctx.fillStyle = joint; rr(-80 * s, hipY - 34 * s, 160 * s, 30 * s, 12 * s); ctx.fill();
  // brazos
  const aL = o.armL ?? 0.25, aR = o.armR ?? -0.25;
  limb(-86 * s, shY + 24 * s, -86 * s - Math.sin(aL) * 180 * s, shY + 24 * s + Math.cos(aL) * 180 * s, 40 * s, body);
  limb(86 * s, shY + 24 * s, 86 * s - Math.sin(aR) * 180 * s, shY + 24 * s + Math.cos(aR) * 180 * s, 40 * s, body);
  if (o.thumb) { const hx = 86 * s - Math.sin(aR) * 180 * s, hy = shY + 24 * s + Math.cos(aR) * 180 * s;
    ctx.fillStyle = body; ctx.strokeStyle = C.ink; ctx.lineWidth = 8; rr(hx - 10, hy - 52 * s, 20 * s, 44 * s, 10); ctx.fill(); ctx.stroke(); }
  // cabeza
  const hy = shY - 110 * s;
  circle(0, hy, 112 * s, body, C.ink, 12 * s);
  ctx.save(); ctx.beginPath(); ctx.arc(0, hy, 106 * s, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = C.ink; ctx.fillRect(-120 * s, hy - 120 * s, 120 * s, 50 * s);
  ctx.restore();
  target(70 * s, hy - 62 * s, 22 * s);
  eyes(0, hy + 4 * s, s, o.mood || 'normal', o.look);
  // boca
  ctx.strokeStyle = C.ink; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath();
  const m = o.mouth || 'smile', my = hy + 58 * s;
  if (m === 'smile') ctx.arc(0, my - 14 * s, 26 * s, .2 * Math.PI, .8 * Math.PI);
  else if (m === 'o') { ctx.ellipse(0, my, 14 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill(); }
  else if (m === 'wobbly') { ctx.moveTo(-28 * s, my); for (let i = 0; i <= 8; i++) ctx.lineTo(-28 * s + i * 7 * s, my + (i % 2 ? -6 : 6) * s); }
  else ctx.moveTo(-22 * s, my), ctx.lineTo(22 * s, my);
  ctx.stroke();
  // sudor
  if (o.sweat) for (let i = 0; i < 3; i++) {
    const k = (t * 1.3 + i / 3) % 1; if (k > o.sweat) continue;
    const sx = (i - 1) * 90 * s + 20, sy = hy - 60 * s + k * 160 * s;
    ctx.fillStyle = '#7fd3ff'; ctx.beginPath(); ctx.moveTo(sx, sy - 18 * s);
    ctx.quadraticCurveTo(sx + 12 * s, sy, sx, sy + 8 * s); ctx.quadraticCurveTo(sx - 12 * s, sy, sx, sy - 18 * s); ctx.fill();
  }
  ctx.restore();
}
function target(x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
  ctx.fillStyle = C.ink; ctx.fillRect(x - r, y - r, r, r); ctx.fillRect(x, y, r, r); ctx.restore();
  circle(x, y, r, null, C.ink, 5);
}
function mixCol(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`;
}

// ---------- PROF. HAZEL ----------
// o: {s, armR (empujar 0..1), facepalm 0..1, clipboard, mood, look, write, tilt, point}
function hazel(x, y, o = {}) {
  const s = o.s || 1, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
  // piernas
  limb(-24 * s, -110 * s, -28 * s, 0, 22 * s, '#3a3550'); limb(24 * s, -110 * s, 28 * s, 0, 22 * s, '#3a3550');
  ctx.fillStyle = C.ink; rr(-56 * s, -16 * s, 50 * s, 24 * s, 10); ctx.fill(); rr(6 * s, -16 * s, 50 * s, 24 * s, 10); ctx.fill();
  // bata
  ctx.beginPath(); ctx.moveTo(-70 * s, -300 * s); ctx.lineTo(70 * s, -300 * s); ctx.lineTo(100 * s, -90 * s); ctx.lineTo(-100 * s, -90 * s); ctx.closePath();
  ctx.fillStyle = C.coat; ctx.fill(); ctx.lineWidth = 10 * s; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.purple; ctx.fillRect(-14 * s, -296 * s, 28 * s, 120 * s);
  // brazo izquierdo (portapapeles)
  limb(-70 * s, -280 * s, -96 * s, -190 * s, 26 * s, C.coat);
  if (o.clipboard !== false) {
    ctx.save(); ctx.translate(-110 * s, -200 * s); ctx.rotate(-.25);
    ctx.fillStyle = '#b07a46'; rr(-40 * s, -56 * s, 80 * s, 110 * s, 8); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillRect(-30 * s, -40 * s, 60 * s, 86 * s);
    ctx.strokeStyle = '#9aa'; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-22 * s, (-26 + i * 18) * s); ctx.lineTo((o.write ? -22 + 44 * clamp(o.write * 4 - i) : 22) * s, (-26 + i * 18) * s); ctx.stroke(); }
    ctx.restore();
  }
  // brazo derecho: empujar / señalar / facepalm
  const push = o.armR || 0, fp = o.facepalm || 0, pt = o.point || 0;
  let hx = lerp(96 * s, 210 * s, push), hy2 = lerp(-190 * s, -270 * s, push);
  hx = lerp(hx, 180 * s, pt); hy2 = lerp(hy2, -380 * s, pt);
  hx = lerp(hx, 16 * s, fp); hy2 = lerp(hy2, -400 * s, fp);
  limb(70 * s, -280 * s, hx, hy2, 26 * s, C.coat); circle(hx, hy2, 18 * s, C.skin, C.ink, 6);
  // cabeza
  const hyH = -390 * s;
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.05 + i * .15); circle(Math.cos(a) * 88 * s, hyH + Math.sin(a) * 70 * s + 10 * s, 42 * s, C.hair, C.ink, 6); }
  circle(0, hyH, 80 * s, C.skin, C.ink, 10 * s);
  for (const dx of [-1, 1]) { circle(dx * 36 * s, hyH - 4 * s, 34 * s, 'rgba(200,230,255,.6)', C.ink, 9 * s); }
  const lk = o.look || [0, 0], md = o.mood || 'normal';
  for (const dx of [-1, 1]) circle(dx * 36 * s + lk[0] * 8 * s, hyH - 4 * s + lk[1] * 8 * s, md === 'excited' ? 13 * s : 9 * s, C.ink);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; ctx.beginPath();
  if (md === 'excited') { ctx.arc(0, hyH + 34 * s, 24 * s, 0, Math.PI); ctx.fillStyle = '#7a2230'; ctx.fill(); }
  else if (md === 'annoyed') { ctx.moveTo(-18 * s, hyH + 44 * s); ctx.lineTo(18 * s, hyH + 40 * s); }
  else ctx.arc(0, hyH + 26 * s, 20 * s, .15 * Math.PI, .85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}

// ---------- BOLT ----------
// o: {s, t, fog 0..1, look, scared, tape (cm de cinta extendida), crack}
function bolt(x, y, o = {}) {
  const s = o.s || 1, t = o.t || 0;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 5) * 10 * s); ctx.rotate(Math.sin(t * 3.1) * .06);
  // hélices
  for (const dx of [-1, 1]) {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8 * s; ctx.beginPath(); ctx.moveTo(dx * 40 * s, -70 * s); ctx.lineTo(dx * 60 * s, -100 * s); ctx.stroke();
    const w = Math.abs(Math.sin(t * 40 + dx)) * 60 * s + 10;
    ctx.fillStyle = 'rgba(40,40,60,.35)'; ctx.beginPath(); ctx.ellipse(dx * 60 * s, -104 * s, w, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  circle(0, 0, 82 * s, C.bolt, C.ink, 10 * s);
  ctx.fillStyle = C.boltD; ctx.beginPath(); ctx.arc(0, 0, 82 * s, .15 * Math.PI, .85 * Math.PI); ctx.fill();
  circle(0, 0, 82 * s, null, C.ink, 10 * s);
  const lk = o.look || [0, 0];
  circle(lk[0] * 10 * s, lk[1] * 10 * s - 6 * s, 44 * s, '#1b2740', C.ink, 8 * s);
  circle(lk[0] * 16 * s, lk[1] * 16 * s - 6 * s, o.scared ? 12 * s : 22 * s, '#58e1ff');
  circle(lk[0] * 16 * s + 10 * s, lk[1] * 16 * s - 18 * s, 7 * s, '#fff');
  if (o.fog) { circle(lk[0] * 10 * s, lk[1] * 10 * s - 6 * s, 42 * s, `rgba(255,255,255,${.75 * o.fog})`); }
  if (o.crack) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20 * s, -30 * s); ctx.lineTo(0, -6 * s); ctx.lineTo(-8 * s, 10 * s); ctx.lineTo(14 * s, 26 * s); ctx.stroke(); }
  if (o.tape) { // cinta métrica que sale del dron hacia la derecha-abajo
    const L = o.tape;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.fillStyle = '#ffd23f';
    ctx.save(); ctx.translate(60 * s, 60 * s); ctx.rotate(o.tapeAng || .9);
    ctx.fillRect(0, -14, L, 28); ctx.strokeRect(0, -14, L, 28);
    ctx.fillStyle = C.ink; for (let i = 10; i < L; i += 20) ctx.fillRect(i, -14, 3, i % 100 < 20 ? 16 : 8);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- escenario ----------
function sky(top, bot) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function tundra(t) {
  sky('#9fb7cf', '#dfe9f2');
  ctx.fillStyle = '#c6d4e2'; ctx.beginPath(); ctx.moveTo(0, 1050);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, 1000 - Math.sin(x * .006) * 70 - rnd(x) * 30); ctx.lineTo(W, 1300); ctx.lineTo(0, 1300); ctx.fill();
  // ruinas de la estación (fondo)
  ctx.fillStyle = '#8c96a6'; ctx.fillRect(700, 850, 260, 210); ctx.fillStyle = '#6f7887';
  for (let i = 0; i < 4; i++) ctx.fillRect(724 + i * 60, 890, 34, 50);
  ctx.fillStyle = C.snow; ctx.fillRect(0, 1180, W, H - 1180);
  ctx.fillStyle = '#dbe6f1'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(rnd(i) * W, 1250 + rnd(i + 9) * 600, 160, 26, 0, 0, Math.PI * 2); ctx.fill(); }
  snowfall(t, .8);
}
function snowfall(t, a = 1) {
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  for (let i = 0; i < 70; i++) { const x = (rnd(i) * W + Math.sin(t + i) * 30) % W, y = (rnd(i + 70) * H + t * (60 + rnd(i) * 80)) % H; ctx.beginPath(); ctx.arc(x, y, 3 + rnd(i * 3) * 5, 0, 7); ctx.fill(); }
}
function cap(x, y, r = 70, open = false) {
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 12, r * 1.35, r * .5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = C.rust; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * .38, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = open ? '#120d0a' : '#a35f37'; ctx.beginPath(); ctx.ellipse(x, y - 4, r * .55, r * .2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5b2f18'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; circle(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .3, 6); }
}
function cloth(x, y, k) { // k 0 = tapando, 1 = arrancada
  ctx.save(); const e = easeOut(k);
  ctx.translate(lerp(x, x + 420, e), lerp(y - 30, y - 700, e)); ctx.rotate(lerp(0, 1.4, e));
  ctx.fillStyle = '#d6303f'; ctx.strokeStyle = C.ink; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-130, 30); ctx.quadraticCurveTo(-110, -70, 0, -90); ctx.quadraticCurveTo(110, -70, 130, 30);
  ctx.quadraticCurveTo(0, 60 + Math.sin(k * 20) * 10, -130, 30); ctx.fill(); ctx.stroke(); ctx.restore();
}
function bubble(x, y, text, a = 1, size = 64) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.font = `900 ${size}px Inter`;
  const w = ctx.measureText(text).width + 70, h = size + 50;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 9;
  rr(x - w / 2, y - h, w, h, 36); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 20, y - 4); ctx.lineTo(x - 50, y + 46); ctx.lineTo(x + 18, y - 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 24, y - 14, 46, 16);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y - h / 2); ctx.restore();
}
function bigText(text, x, y, size, col = '#fff', a = 1, rot = 0, sc = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * .2; ctx.strokeStyle = C.ink; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = col; ctx.fillText(text, 0, 0); ctx.restore();
}

// ---------- corte transversal (caída) ----------
function shaft(t, depth, heat, label = true) { // depth en km (0..12), heat 0..1
  const scroll = depth * 900;
  const top = mixCol('#7a5a44', '#c2401c', heat), bot = mixCol('#4d3628', '#ff6a1a', heat);
  sky(top, bot);
  for (let i = -2; i < 14; i++) { // estratos
    const y = ((i * 260 - scroll) % (H + 520) + H + 520) % (H + 520) - 260;
    ctx.fillStyle = `rgba(0,0,0,${.08 + rnd(i) * .1})`; ctx.beginPath(); ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 90) ctx.lineTo(x, y + Math.sin(x * .01 + i) * 30); ctx.lineTo(W, y + 120); ctx.lineTo(0, y + 120); ctx.fill();
  }
  for (let i = 0; i < 40; i++) { // piedras
    const y = ((rnd(i) * 3000 - scroll * 1.0) % H + H) % H, x = rnd(i + 40) * W;
    ctx.fillStyle = `rgba(0,0,0,${.15})`; ctx.beginPath(); ctx.ellipse(x, y, 20 + rnd(i) * 40, 12 + rnd(i + 1) * 20, rnd(i) * 3, 0, 7); ctx.fill();
  }
  // pozo
  ctx.fillStyle = 'rgba(10,6,4,.85)'; ctx.fillRect(W / 2 - 230, 0, 460, H);
  ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(W / 2 - 230, 0); ctx.lineTo(W / 2 - 230, H); ctx.moveTo(W / 2 + 230, 0); ctx.lineTo(W / 2 + 230, H); ctx.stroke();
  if (heat > .3) { // ondas de calor
    ctx.strokeStyle = `rgba(255,220,120,${(heat - .3) * .5})`; ctx.lineWidth = 6;
    for (let i = 0; i < 8; i++) { const y = (H - ((t * 260 + i * 240) % H)); ctx.beginPath(); for (let x = W / 2 - 200; x < W / 2 + 200; x += 20) ctx.lineTo(x, y + Math.sin(x * .05 + t * 8) * 14); ctx.stroke(); }
  }
  // etiqueta de profundidad (dato, no medidor)
  if (label) bigText(`-${depth.toFixed(1)} KM`, W - 170, 330, 62, '#fff', .95);
}
function fossil(x, y, s, t, i, wink) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * .5 + i);
  ctx.shadowColor = '#9ff7ff'; ctx.shadowBlur = 30; ctx.strokeStyle = '#c9fbff'; ctx.lineWidth = 7;
  ctx.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * 4 * s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.stroke();
  ctx.shadowBlur = 0; ctx.restore();
  if (wink) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 12, y - 8); ctx.lineTo(x + 12, y - 8); ctx.stroke(); }
}

// ---------- capas fijas ----------
let livesShown = 0;
function lives(val, pop, rewinding) {
  ctx.save(); ctx.translate(40, 120);
  ctx.fillStyle = 'rgba(20,18,30,.82)'; rr(0, 0, 330, 120, 26); ctx.fill();
  ctx.fillStyle = C.yellow; ctx.font = '800 30px Inter'; ctx.textBaseline = 'top'; ctx.fillText('LIVES USED', 26, 18);
  target(290, 34, 18);
  const sc = 1 + pop * .5; ctx.save(); ctx.translate(26, 56); ctx.scale(sc, sc);
  ctx.font = '900 54px Inter'; ctx.fillStyle = rewinding ? '#7fd3ff' : '#fff'; ctx.fillText(String(val), 0, 0); ctx.restore();
  if (rewinding) { ctx.font = '900 40px Inter'; ctx.fillStyle = '#7fd3ff'; ctx.fillText('⏪', 110, 66); }
  ctx.restore();
}
function captions(line, t, capY = 1660) {
  if (!line) return;
  const words = line.texto.split(' '), lt = (t - line.inicio) / Math.max(.1, line.fin - line.inicio);
  if (lt < 0 || lt > 1.15) return;
  const lens = words.map(w => w.length + 2), tot = lens.reduce((a, b) => a + b, 0);
  let acc = 0, cur = 0; for (let i = 0; i < words.length; i++) { if (lt * tot >= acc) cur = i; acc += lens[i]; }
  ctx.save(); ctx.font = '900 80px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  // trozos de hasta 3 palabras que quepan en 940 px
  const chunks = []; let c = [], w = 0;
  words.forEach((wd, i) => { const ww = ctx.measureText(wd.toUpperCase() + ' ').width;
    if (c.length && (c.length >= 3 || w + ww > 940)) { chunks.push(c); c = []; w = 0; } c.push(i); w += ww; });
  if (c.length) chunks.push(c);
  const shown = chunks.find(ch => ch.includes(cur)) || chunks[0];
  const widths = shown.map(i => ctx.measureText(words[i].toUpperCase() + ' ').width), total = widths.reduce((a, b) => a + b, 0);
  let x = W / 2 - total / 2 + 10;
  shown.forEach((i, k) => {
    const txt = words[i].toUpperCase();
    ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.strokeText(txt, x, capY);
    ctx.fillStyle = i === cur ? C.yellow : '#fff'; ctx.fillText(txt, x, capY); x += widths[k];
  });
  ctx.restore();
}

// ---------- escenas ----------
// Cada escena recibe lt (segundos desde que empieza) y d (duración hasta la siguiente).
const SCENES = {
  reveal(lt, d, t) { // Hazel destapa el agujero
    camera(1 + lt * .015, () => {
      tundra(t); cap(540, 1290, 70, true); cloth(540, 1290, clamp((lt - .25) / .7));
      hazel(330, 1330, { t, armR: clamp(1 - (lt - .25) / .5), mood: 'excited', look: [1, .5] });
      dummy(760, 1340, { t, s: .82, tilt: -.12 + Math.sin(t * 2) * .02, mood: 'normal', look: [-1, 1], mouth: lt > .6 ? 'o' : 'smile' });
      bolt(560, 760, { t, s: .9, look: [0, 1] });
    });
    bigText('12 KM DEEP', W / 2, 330, 120, C.yellow, clamp(lt * 4), -.04, back(lt * 2.5));
  },
  drill(lt, d, t) { // la perforadora soviética, años contando
    camera(1.02 + lt * .01, () => {
      sky('#8ea3b8', '#d5e0ea');
      ctx.fillStyle = C.snow; ctx.fillRect(0, 1240, W, H);
      // torre
      ctx.strokeStyle = '#3b4250'; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(420, 1250); ctx.lineTo(540, 420); ctx.lineTo(660, 1250); ctx.stroke();
      for (let y = 500; y < 1240; y += 90) { const k = (y - 420) / 830; ctx.beginPath(); ctx.moveTo(540 - 120 * k, y); ctx.lineTo(540 + 120 * k, y + 90); ctx.stroke(); }
      ctx.fillStyle = '#c83a2b'; ctx.fillRect(500, 400, 80, 40);
      // broca girando
      ctx.save(); ctx.beginPath(); ctx.rect(520, 1000, 40, 260); ctx.clip();
      ctx.fillStyle = '#9aa3b0'; ctx.fillRect(520, 1000, 40, 260); ctx.fillStyle = '#4b5361';
      for (let i = -2; i < 10; i++) ctx.fillRect(520, 1000 + ((i * 40 + t * 400) % 360), 40, 14); ctx.restore();
      snowfall(t, .7);
      hazel(220, 1520, { t, s: .9, point: easeOut(lt * 2), look: [1, -1], mood: 'excited' });
      dummy(850, 1540, { t, s: .7, look: [-1, -1], mood: 'normal', mouth: 'o', armL: .1 + Math.sin(t * 6) * .05 });
      bolt(820, 820, { t, s: .7, look: [-1, 0] });
    });
    const yr = Math.round(lerp(1970, 1989, ease(lt / Math.max(1, d - .6))));
    bigText(String(yr), W / 2, 300, 150, '#fff', clamp(lt * 4));
  },
  push(lt, d, t) { // Hazel empuja a Dummy, él se resiste y cae
    const k = clamp(lt / (d - .5));
    camera(1.05, () => {
      tundra(t); cap(560, 1290, 70, true);
      const fall = clamp((lt - (d - .7)) / .5);
      const dx = lerp(300, 520, ease(k)), dy = 1340 + fall * 500;
      if (fall < 1) dummy(dx, dy, { t, s: .82 * (1 - fall * .7), tilt: lerp(-.35, .3, k) + fall * 2, mood: 'scared', mouth: 'wobbly', armL: 2.4 + Math.sin(t * 12) * .4, armR: -2.4 - Math.sin(t * 12) * .4, legL: .5 * Math.sin(t * 10), legR: -.5 * Math.sin(t * 10) });
      cap(560, 1290, 70, true);
      hazel(dx - 250, 1340, { t, armR: 1, mood: 'excited', tilt: .12, look: [1, 0] });
      bolt(820, 900, { t, s: .75, scared: true, look: [-1, 1] });
    });
    bubble(420, 760, 'WHY ME?!', clamp((lt - .3) * 4) * clamp((d - .6 - lt) * 4));
    bigText('WHAT IF...?', W / 2, 330, 96, '#fff', clamp(lt * 3));
  },
  fossils(lt, d, t) {
    const depth = lerp(1, 6.4, easeOut(lt / d));
    shaft(t, depth, 0);
    for (let i = 0; i < 6; i++) { const y = ((i * 420 + 300 - lt * 380) % (H + 400) + H + 400) % (H + 400) - 200; fossil(i % 2 ? 220 : 860, y, 1.2, t, i, i === 2 && lt > 3); }
    dummy(540, 1150 + Math.sin(t * 2) * 30, { t, s: .62, tilt: Math.sin(t * 1.2) * .5, mood: 'normal', mouth: lt > 2.8 ? 'smile' : 'o', armL: 2.6, armR: lt > 2.8 ? -2.2 + Math.sin(t * 10) * .4 : -2.6, look: [1, 0] });
    bolt(560, 560, { t, s: .65, look: [0, 1] });
    ctx.fillStyle = 'rgba(160,240,255,.12)'; ctx.beginPath(); ctx.moveTo(530, 600); ctx.lineTo(380, 1350); ctx.lineTo(700, 1350); ctx.fill();
  },
  heat(lt, d, t) {
    const k = lt / d, depth = lerp(6.4, 11, k);
    shaft(t, depth, k * .7);
    dummy(540, 1200 + Math.sin(t * 2) * 30, { t, s: .62, tilt: Math.sin(t * 1.5) * .4, mood: 'squint', mouth: 'wobbly', glow: k * .35, sweat: clamp(k * 1.5), armL: 2.5, armR: -2.5 });
    bolt(560, 560, { t, s: .65, fog: clamp(k * 1.3), look: [0, 1] });
    bigText(`${Math.round(lerp(120, 170, k))}°C`, 200, 330, 70, '#ffd0a0', 1);
  },
  bottom(lt, d, t) { // aterriza, 180 °C, pastel que sube
    shaft(t, 12.3, 1, false);
    ctx.fillStyle = '#2a1208'; ctx.fillRect(310, 1500, 460, 420);
    const land = clamp((lt - .2) / .2), sq = land < 1 ? 0 : Math.max(0, .5 - (lt - .4) * 2) * Math.cos((lt - .4) * 25);
    const y = lerp(700, 1500, easeOut(land));
    dummy(540, y, { t, s: .62, squash: sq, mood: lt > 2.4 ? 'scared' : 'squint', mouth: lt > 2.4 ? 'o' : 'wobbly', glow: .75, sweat: 1, armL: .6, armR: -.6 });
    for (let i = 0; i < 8; i++) { const k = (t * .8 + i / 8) % 1; ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - k)})`; circle(450 + i * 25, y - 300 - k * 500, 30 + k * 40, `rgba(255,255,255,${.4 * (1 - k)})`); }
    // pastel horneándose
    const ck = clamp((lt - 1.4) / 1.2);
    if (ck > 0) { const cx = 720, cy = 1500; ctx.fillStyle = '#c98b4a'; rr(cx - 60, cy - 40 - 50 * ck, 120, 40 + 50 * ck, 16); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
      ctx.fillStyle = '#fff'; rr(cx - 60, cy - 50 - 50 * ck, 120, 22, 12); ctx.fill(); circle(cx, cy - 62 - 50 * ck, 12, '#d6303f'); }
    bolt(560, 520, { t, s: .65, fog: 1, crack: lt > 1, look: [0, 1] });
    bigText('180°C', W / 2, 360, 170, '#ffe1b0', clamp(lt * 3), Math.sin(t * 30) * .01, back(lt * 2));
  },
  stuck(lt, d, t) { // giro: no cabía. Bolt mide 23 cm, Hazel se lleva la mano a la cara
    camera(1.08, () => {
      tundra(t); cap(560, 1300, 70, true);
      dummy(470, 1300, { t, s: .82, tilt: -.05, legR: .9, mood: 'normal', mouth: 'flat', look: [1, 1], armL: .4, armR: -.6 });
      hazel(230, 1330, { t, s: .9, facepalm: easeOut((lt - .6) * 2), mood: 'annoyed' });
      bolt(780, 1060, { t, s: .7, look: [-1, 1], tape: 160 * easeOut((lt - .3) * 1.5), tapeAng: 2.3 });
    });
    if (lt < .25) { ctx.fillStyle = `rgba(255,255,255,${1 - lt * 4})`; ctx.fillRect(0, 0, W, H); }
    bigText('23 CM', 800, 860, 110, C.yellow, clamp((lt - 1.2) * 4), .05, back((lt - 1.2) * 2));
    bigText('ONLY', 800, 760, 64, '#fff', clamp((lt - 1.2) * 4));
  },
  proof(lt, d, t) { // REAL PROOF: polaroid ilustrada del tapón soldado
    sky('#1d1b26', '#2d2a3d');
    const a = easeOut(lt * 2.5);
    ctx.save(); ctx.translate(W / 2, 860 + (1 - a) * 200); ctx.rotate(-.05 * a); ctx.globalAlpha = a;
    ctx.fillStyle = '#fbfbf7'; ctx.fillRect(-380, -420, 760, 900);
    ctx.fillStyle = '#5c6470'; ctx.fillRect(-340, -380, 680, 680);
    ctx.fillStyle = '#7d8591'; ctx.fillRect(-340, 120, 680, 180);
    ctx.fillStyle = '#4a515c'; for (let i = 0; i < 5; i++) ctx.fillRect(-300 + i * 140, -340, 60, 160);
    ctx.save(); ctx.translate(0, 130); ctx.fillStyle = '#6b3a20'; ctx.strokeStyle = '#2b160a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(0, 0, 200, 70, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8a4b2a'; ctx.beginPath(); ctx.ellipse(0, -10, 120, 40, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a1d0d'; for (let i = 0; i < 10; i++) { const an = i / 10 * 7; circle(Math.cos(an) * 160, Math.sin(an) * 52, 9, '#3a1d0d'); }
    ctx.restore();
    ctx.fillStyle = C.ink; ctx.font = '800 40px Inter'; ctx.textAlign = 'center';
    ctx.fillText('Kola Superdeep Borehole', 0, 370); ctx.font = '600 32px Inter'; ctx.fillText('Russia · 12,262 m · welded shut', 0, 425);
    ctx.restore();
    bigText('REAL PROOF', W / 2, 300, 110, '#5dff9a', clamp(lt * 3), -.03, back(lt * 2));
    hazel(170, 1880, { t, s: .7, write: lt / d, look: [1, -1] });
    dummy(900, 1880, { t, s: .6, thumb: true, armR: -2.6, mood: 'happy' });
    bolt(760, 1450, { t, s: .5, look: [-1, -1] });
  },
  loop(lt, d, t) { // Hazel encuentra un agujero más grande → vuelve al plano inicial
    const k = clamp(lt / d);
    camera(1 + (1 - k) * .03, () => {
      tundra(t);
      cap(540, 1290, 70, true); cloth(540, 1290, 1 - easeOut(k * 1.6));
      hazel(lerp(120, 330, easeOut(k * 1.5)), 1330, { t, armR: easeOut(k * 1.4), mood: 'excited', look: [1, .5] });
      dummy(lerp(960, 760, easeOut(k * 1.5)), 1340, { t, s: .82, tilt: -.12 * k, look: [-1, 1], mood: 'normal', mouth: 'smile', legL: Math.sin(t * 10) * .3 * (1 - k), legR: -Math.sin(t * 10) * .3 * (1 - k) });
      bolt(560, 760, { t, s: .9, look: [0, 1] });
    });
  },
};
function camera(z, fn) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); fn(); ctx.restore(); }

window.render = function (t) {
  const L = TL.lineas; let i = 0;
  for (let j = 0; j < L.length; j++) if (t >= L[j].inicio - (L[j].pausa_antes || 0) - .05) i = j;
  const line = L[i], start = line.inicio - (line.pausa_antes || 0) - (i === 0 ? line.inicio : .05);
  const next = i + 1 < L.length ? L[i + 1].inicio - (L[i + 1].pausa_antes || 0) - .05 : TL.total;
  const lt = t - start, d = next - start;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  (SCENES[line.escena] || SCENES.reveal)(lt, d, t);
  // transición: destello corto al cambiar de escena
  if (i > 0 && lt < .12 && line.escena !== 'stuck') { ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - lt / .12)})`; ctx.fillRect(0, 0, W, H); }
  // contador de vidas
  const sB = L.find(x => x.escena === 'bottom'), sS = L.find(x => x.escena === 'stuck');
  let val = 0, pop = 0, rew = false;
  if (sB && t >= sB.inicio + 2.5) { val = 1; pop = Math.max(0, 1 - (t - sB.inicio - 2.5) * 3); }
  if (sS && t >= sS.inicio + 1.5) { val = 0; rew = t < sS.inicio + 2.6; pop = rew ? .2 : 0; }
  lives(val, pop, rew);
  if (sS && t >= sS.inicio + 1.6 && t < sS.inicio + 5) bigText("(HE DIDN'T FIT)", 205, 300, 34, '#7fd3ff', 1);
  captions(t >= line.inicio - .05 ? line : null, t, line.escena === 'proof' ? 1460 : 1660);
};
