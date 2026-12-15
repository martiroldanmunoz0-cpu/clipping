// Núcleo del motor 3D "The Lab" (Three.js): render, utilidades, texturas, personajes y bucle de render genérico.
// Cada episodio vive en ep/<motor>.js, importa de aquí lo que necesita y llama a registrar({ SCENES, ... }).
import * as THREE from 'three';
import { RoundedBoxGeometry } from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from './node_modules/three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from './node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from './node_modules/three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from './node_modules/three/examples/jsm/postprocessing/OutputPass.js';
import { UnrealBloomPass } from './node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from './node_modules/three/examples/jsm/postprocessing/ShaderPass.js';

const gl = document.getElementById('g'), out = document.getElementById('o');
ctx = out.getContext('2d'); out.width = Math.round(W * K); out.height = Math.round(H * K);
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true, alpha: true });
R.setPixelRatio(1); R.setSize(Math.round(W * K), Math.round(H * K), false);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.outputColorSpace = THREE.SRGBColorSpace;
const cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 400);

// ---------- utilidades ----------
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: o.r ?? .55, metalness: o.m ?? 0, ...o.x });
function mesh(geo, mat, pos, parent, o = {}) {
  const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos);
  if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...o.scale);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; if (parent) parent.add(m); return m;
}
function group(pos, parent) { const g = new THREE.Group(); if (pos) g.position.copy(pos); if (parent) parent.add(g); return g; }
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
function noise(g, w, h, base, n, a, sz = 3) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '0,0,0' : '255,255,255'},${a * rnd(i + 3)})`; const s = sz * (1 + rnd(i + 7) * 3); g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, s, s); }
}
const between = (a, b, r, mat, parent) => { // cilindro entre dos puntos
  const d = new THREE.Vector3().subVectors(b, a), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), mat, a.clone().add(b).multiplyScalar(.5), parent);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
};

// ---------- texturas ----------
const TX = {
  target: canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w / 2, w / 2); g.fillRect(w / 2, w / 2, w / 2, w / 2); }),
  rock: canvasTex(512, 1024, (g, w, h) => { noise(g, w, h, '#7b5a44', 9000, .25, 3);
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '40,24,14' : '170,130,100'},.35)`; const y = i * 40 + rnd(i) * 20; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .02 + i) * 8); g.lineTo(w, y + 14); g.lineTo(0, y + 14); g.fill(); }
    for (let i = 0; i < 140; i++) { g.strokeStyle = 'rgba(20,10,5,.45)'; g.lineWidth = 2; g.beginPath(); let x = rnd(i) * w, y = rnd(i + 9) * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd(i * 5 + k) - .5) * 40; y += rnd(i * 3 + k) * 30; g.lineTo(x, y); } g.stroke(); } }, [3, 6]),
  snow: canvasTex(512, 512, (g, w, h) => noise(g, w, h, '#f4f8fc', 6000, .05, 2), [40, 40]),
  concrete: canvasTex(512, 512, (g, w, h) => { noise(g, w, h, '#9ea4aa', 7000, .12, 2);
    for (let i = 0; i < 18; i++) { const x = rnd(i) * w, gr = g.createLinearGradient(x, 0, x, h); gr.addColorStop(0, 'rgba(110,60,30,.45)'); gr.addColorStop(1, 'rgba(110,60,30,0)'); g.fillStyle = gr; g.fillRect(x, rnd(i + 4) * h * .5, 6 + rnd(i) * 14, h * .6); } }, [2, 1]),
  rust: canvasTex(256, 256, (g, w, h) => { noise(g, w, h, '#8a4b2a', 4000, .3, 2); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,25,10,${.3 * rnd(i)})`; g.beginPath(); g.arc(rnd(i) * w, rnd(i + 1) * h, 4 + rnd(i + 2) * 18, 0, 7); g.fill(); } }),
  stripes: canvasTex(64, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f2f2f2' : '#c23b2b'; g.fillRect(0, i * h / 8, w, h / 8); } }),
  pipe: canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#9aa3b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#3e4652'; for (let i = 0; i < 8; i++) g.fillRect(0, i * 32, w, 9); }, [1, 4]),
  sign: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#e8e2d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a3261b'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#a3261b'; g.font = '900 92px Inter'; g.textAlign = 'center'; g.fillText('СГ-3', w / 2, 110); g.fillStyle = '#1d1b26'; g.font = '800 34px Inter'; g.fillText('KOLA SUPERDEEP', w / 2, 170); g.fillText('BOREHOLE', w / 2, 212);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,70,30,${.25 * rnd(i)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 5, 5); } }),
  tape: canvasTex(512, 32, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; for (let i = 0; i < w; i += 16) g.fillRect(i, 0, 2, i % 80 ? 10 : 20); g.font = '700 14px Inter'; for (let i = 80; i < w; i += 80) g.fillText(String(i / 80 * 5), i + 3, 28); }),
  photo: canvasTex(768, 900, (g, w, h) => { g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, w, h);
    const p = g.createLinearGradient(0, 40, 0, 700); p.addColorStop(0, '#59616c'); p.addColorStop(1, '#7c838c'); g.fillStyle = p; g.fillRect(40, 40, w - 80, 660);
    g.fillStyle = '#454c56'; for (let i = 0; i < 5; i++) g.fillRect(70 + i * 135, 70, 70, 200); g.fillStyle = '#8f969e'; g.fillRect(40, 500, w - 80, 200);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${.15 * rnd(i)})`; g.fillRect(40 + rnd(i + 1) * (w - 80), 40 + rnd(i + 2) * 660, 3, 3); }
    g.save(); g.translate(w / 2, 560); g.fillStyle = '#6b3a20'; g.strokeStyle = '#2b160a'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 190, 64, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#8a4b2a'; g.beginPath(); g.ellipse(0, -8, 112, 38, 0, 0, 7); g.fill(); for (let i = 0; i < 10; i++) { const a = i / 10 * 7; g.fillStyle = '#3a1d0d'; g.beginPath(); g.arc(Math.cos(a) * 152, Math.sin(a) * 48, 9, 0, 7); g.fill(); } g.restore();
    g.fillStyle = '#1d1b26'; g.font = '800 44px Inter'; g.textAlign = 'center'; g.fillText('Kola Superdeep Borehole', w / 2, 785); g.font = '600 32px Inter'; g.fillText('Russia · 12,262 m · welded shut', w / 2, 840); }),
};

// ---------- personajes ----------
const YEL0 = std('#ffc61a', { r: .42 }), YELD0 = std('#d99a00', { r: .5 }), YEL = YEL0, YELD = YELD0, INK = std('#1d1b26', { r: .4 }), WHITE = std('#ffffff', { r: .3 });
const eyeMat = std('#ffffff', { r: .15 }), pupilMat = std('#111018', { r: .1 });
function makeEyes(head, y, z, sep, r) {
  const e = {};
  for (const s of [-1, 1]) {
    const g = group(V(s * sep, y, z), head);
    const w = mesh(new THREE.SphereGeometry(r, 24, 16), eyeMat, V(0, 0, 0), g, { scale: [1, 1, .55] });
    const p = mesh(new THREE.SphereGeometry(r * .5, 16, 12), pupilMat, V(0, 0, r * .45), g);
    const hl = mesh(new THREE.SphereGeometry(r * .14, 8, 8), WHITE, V(r * .18, r * .18, r * .62), g, { cast: false });
    e[s < 0 ? 'L' : 'R'] = { g, w, p, hl, r };
  }
  return e;
}
function setEyes(e, mood, look = [0, 0]) {
  if (e.face) { e.face.mood = mood; e.face.look = look; return; }
  for (const k of ['L', 'R']) {
    const { g, w, p, hl, r } = e[k];
    const big = mood === 'scared' ? 1.25 : 1, sq = mood === 'squint' ? .35 : mood === 'happy' ? .2 : 1;
    g.scale.set(big, big * sq, big);
    p.scale.setScalar(mood === 'scared' ? .55 : 1);
    p.position.set(look[0] * r * .35, look[1] * r * .35, r * .45); hl.position.set(look[0] * r * .35 + r * .18, look[1] * r * .35 + r * .18, r * .62);
  }
}
function makeMouth(parent, pos, scale = 1) {
  const g = group(pos, parent), m = std('#3a1420', { r: .4 });
  const smile = mesh(new THREE.TorusGeometry(.045 * scale, .011 * scale, 8, 20, Math.PI), INK, V(0, .02 * scale, 0), g, { rot: [0, 0, Math.PI] });
  const frown = mesh(new THREE.TorusGeometry(.04 * scale, .011 * scale, 8, 20, Math.PI), INK, V(0, -.02 * scale, 0), g);
  const o = mesh(new THREE.SphereGeometry(.03 * scale, 16, 12), m, V(0, 0, 0), g, { scale: [1, 1.3, .4] });
  const open = mesh(new THREE.SphereGeometry(.05 * scale, 16, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m, V(0, .01 * scale, 0), g, { scale: [1, .9, .4] });
  const flat = mesh(new THREE.BoxGeometry(.07 * scale, .014 * scale, .01), INK, V(0, 0, 0), g);
  return { set(k) { smile.visible = k === 'smile'; frown.visible = k === 'wobbly'; o.visible = k === 'o'; open.visible = k === 'open'; flat.visible = k === 'flat'; } };
}
function limb(parent, at, r1, l1, r2, l2, mat, jointMat, handMat, handR) {
  const sh = group(at, parent);
  mesh(new THREE.SphereGeometry(r1 * 1.15, 16, 12), jointMat, V(0, 0, 0), sh);
  mesh(new THREE.CapsuleGeometry(r1, l1, 6, 14), mat, V(0, -l1 / 2 - r1 * .3, 0), sh);
  const el = group(V(0, -l1 - r1 * .6, 0), sh);
  mesh(new THREE.SphereGeometry(r2 * 1.2, 14, 10), jointMat, V(0, 0, 0), el);
  mesh(new THREE.CapsuleGeometry(r2, l2, 6, 14), mat, V(0, -l2 / 2, 0), el);
  const hand = group(V(0, -l2 - r2, 0), el);
  if (handMat) mesh(new THREE.SphereGeometry(handR, 16, 12), handMat, V(0, 0, 0), hand);
  return { sh, el, hand };
}

// ---------- personajes de BLOQUES (5 dic. 2026: el usuario mandó un vídeo de referencia y los quiere así) ----------
// Piernas, torso y brazos de caja redondeada, cabeza cilíndrica con la cara DIBUJADA (textura que cambia con la
// expresión y la boca), pelo/gorra como accesorio y la ropa como textura (rayas, cuadros, chaqueta…).
// Mismo esqueleto y API que antes (root, hips, torso, head, legL/R y armL/R con sh/el/hand, eyes, mouth): las poses valen.
const RB = (w, h, d, r = .035) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001));
const FACES = [], FACETEX = new Map();
function dibujaCara(f) {
  const lx = Math.round((f.look[0] || 0) * 2) / 2, ly = Math.round((f.look[1] || 0) * 2) / 2;
  const key = [f.mood, f.mouthK, lx, ly, f.ceja, Math.round(f.rubor * 4), f.estilo].join('|');
  let t = FACETEX.get(key); if (t) return t;
  t = canvasTex(512, 384, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round';
    const ex = 78, ey = 160, X = 256 + lx * 16, Y = ey - ly * 12, ink = '#1b1412';
    if (f.rubor > 0) { g.fillStyle = `rgba(255,105,140,${.5 * f.rubor})`; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 120, 232, 44, 22, 0, 0, 7); g.fill(); } }
    for (const s of [-1, 1]) {
      const x = 256 + s * ex;
      if (f.mood === 'happy') { g.strokeStyle = ink; g.lineWidth = 15; g.beginPath(); g.arc(x, ey + 14, 30, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); }
      else if (f.mood === 'squint') { g.strokeStyle = ink; g.lineWidth = 14; g.beginPath(); g.moveTo(x - 30, ey); g.lineTo(x + 30, ey); g.stroke(); }
      else if (f.mood === 'scared') { g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.ellipse(x, ey, 36, 42, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.ellipse(x + lx * 14, Y, 11, 13, 0, 0, 7); g.fill(); }
      else { g.fillStyle = ink; g.beginPath(); g.ellipse(X + s * ex, Y, 23, 35, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(X + s * ex + 7, Y - 13, 8, 11, 0, 0, 7); g.fill(); }
      if (f.estilo === 'chica' && f.mood !== 'squint') { g.strokeStyle = ink; g.lineWidth = 7; const oy = f.mood === 'happy' ? ey - 2 : ey - 28;
        for (const k of [0, 1]) { g.beginPath(); g.moveTo(x + s * (18 + k * 9), oy + k * 6); g.lineTo(x + s * (34 + k * 9), oy - 12 + k * 6); g.stroke(); } }
      // cejas
      const B = { normal: [0, 0], arriba: [-18, 0], triste: [-6, .38], enfado: [8, -.42], duda: [s > 0 ? -16 : 0, 0] }[f.ceja] || [0, 0];
      g.save(); g.translate(x, 86 + B[0] + (f.mood === 'scared' ? -12 : 0)); g.rotate(s * B[1]); g.strokeStyle = ink; g.lineWidth = 13; g.beginPath(); g.moveTo(-30, 2); g.quadraticCurveTo(0, -8, 30, 2); g.stroke(); g.restore();
    }
    // boca
    const my = 290, red = '#7a1420';
    g.strokeStyle = ink; g.lineWidth = 12;
    if (f.mouthK === 'smile') { g.beginPath(); g.arc(256, my - 34, 50, Math.PI * .2, Math.PI * .8); g.stroke(); }
    else if (f.mouthK === 'wobbly') { g.beginPath(); g.moveTo(206, my + 6); for (let k = 1; k <= 6; k++) g.lineTo(206 + k * 17, my + (k % 2 ? -8 : 8)); g.stroke(); }
    else if (f.mouthK === 'flat') { g.beginPath(); g.moveTo(222, my); g.lineTo(290, my); g.stroke(); }
    else if (f.mouthK === 'o') { g.fillStyle = red; g.beginPath(); g.ellipse(256, my, 20, 26, 0, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); }
    else if (f.mouthK === 'open') { g.fillStyle = red; g.beginPath(); g.moveTo(206, my - 22); g.lineTo(306, my - 22); g.quadraticCurveTo(306, my + 44, 256, my + 44); g.quadraticCurveTo(206, my + 44, 206, my - 22); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(214, my - 22, 84, 14); g.fillStyle = '#e0506a'; g.beginPath(); g.ellipse(256, my + 30, 28, 12, 0, 0, 7); g.fill();
      g.lineWidth = 7; g.strokeStyle = ink; g.beginPath(); g.moveTo(206, my - 22); g.lineTo(306, my - 22); g.quadraticCurveTo(306, my + 44, 256, my + 44); g.quadraticCurveTo(206, my + 44, 206, my - 22); g.stroke(); }
  });
  t.anisotropy = 4; FACETEX.set(key, t); return t;
}
function actualizaCaras() { for (const f of FACES) { const t = dibujaCara(f); if (f.mat.map !== t) { f.mat.map = t; f.mat.needsUpdate = true; } } }

// textura de ropa: liso | rayas | cuadros | chaqueta (frontal) ; con trama de tela, costuras y sombras de pliegues
const ROPATEX = new Map();
function telaTex(base, patron = 'liso', b = '#1d1b26', frente = false) {
  const key = [base, patron, b, frente].join('|'); if (ROPATEX.has(key)) return ROPATEX.get(key);
  const t = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    if (patron === 'rayas') { g.fillStyle = b; for (let y = 0; y < h; y += 42) g.fillRect(0, y, w, 21); }
    if (patron === 'cuadros') { g.globalAlpha = .55; g.fillStyle = b; for (let k = 0; k < w; k += 64) { g.fillRect(k, 0, 26, h); g.fillRect(0, k, w, 26); } g.globalAlpha = .25; g.fillStyle = '#ffffff';
      for (let k = 40; k < w; k += 64) { g.fillRect(k, 0, 5, h); g.fillRect(0, k, w, 5); } g.globalAlpha = 1; }
    if (patron === 'vaquero') { for (let k = 0; k < 1800; k++) { g.fillStyle = `rgba(255,255,255,${rnd(k) * .07})`; g.fillRect(rnd(k + 3) * w, rnd(k + 5) * h, 6, 1); } }
    if (frente && patron === 'chaqueta') { g.fillStyle = '#f4f4f6'; g.beginPath(); g.moveTo(w * .32, 0); g.lineTo(w * .68, 0); g.lineTo(w * .58, h); g.lineTo(w * .42, h); g.fill();
      g.fillStyle = b; g.beginPath(); g.moveTo(w * .47, 18); g.lineTo(w * .53, 18); g.lineTo(w * .55, h * .62); g.lineTo(w * .5, h * .7); g.lineTo(w * .45, h * .62); g.fill(); g.fillRect(w * .45, 4, w * .1, 18);
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * .32, 0); g.lineTo(w * .42, h); g.moveTo(w * .68, 0); g.lineTo(w * .58, h); g.stroke(); }
    if (frente && patron === 'sudadera') { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; g.strokeRect(w * .22, h * .58, w * .56, h * .3); g.beginPath(); g.moveTo(w * .4, 0); g.lineTo(w * .42, h * .35); g.moveTo(w * .6, 0); g.lineTo(w * .58, h * .35); g.stroke(); }
    for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(0,0,0,${rnd(k * 1.3) * .07})`; g.fillRect(rnd(k + 1) * w, rnd(k + 2) * h, 2, 2); }   // trama
    const sh = g.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(255,255,255,.06)'); sh.addColorStop(.85, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(w * (.2 + k * .2), h * .55); g.quadraticCurveTo(w * (.24 + k * .2), h * .8, w * (.18 + k * .2), h); g.stroke(); } // pliegues
  });
  ROPATEX.set(key, t); return t;
}
const tela = (c, p, b, frente) => new THREE.MeshStandardMaterial({ map: telaTex(c, p, b, frente), roughness: .86 });
function limbBox(parent, at, w, d, l1, l2, mUp, mLo, mEnd, lEnd, endZ = 0) {
  const sh = group(at, parent);
  const up = mesh(RB(w, l1 + .03, d), mUp, V(0, -l1 / 2 + .015, 0), sh);
  const el = group(V(0, -l1, 0), sh);
  const lo = mesh(RB(w * .985, l2 - lEnd + .02, d * .985), mLo, V(0, -(l2 - lEnd) / 2 + .01, 0), el);
  const end = mesh(RB(w * .99, lEnd, d * .99 + endZ, .03), mEnd, V(0, -(l2 - lEnd / 2), endZ / 2), el);
  const hand = group(V(0, -l2 + lEnd * .5, 0), el);
  return { sh, el, hand, up, lo, end };
}

// makeDummy(op): op.col/dark = piel; ropa: camiseta, patron (liso|rayas|cuadros|chaqueta|sudadera), rayas (2º color), largas,
// pantalon (o vaquero), falda, zapas, logo; estilo ('chica' = pestañas). Sin ropa = Dummy clásico (todo amarillo con dianas).
function makeDummy(op = {}) {
  const YEL = op.col ? std(op.col, { r: .5 }) : YEL0, YELD = op.dark ? std(op.dark, { r: .55 }) : YELD0;
  const root = group(), body = group(V(0, 0, 0), root), hips = group(V(0, .95, 0), body);
  const legL = limbBox(hips, V(-.106, 0, 0), .205, .215, .45, .5, YEL, YEL, INK, .1, .05);
  const legR = limbBox(hips, V(.106, 0, 0), .205, .215, .45, .5, YEL, YEL, INK, .1, .05);
  const torso = group(V(0, 0, 0), hips);
  const torsoM = mesh(RB(.44, .8, .22, .04), YEL, V(0, .4, 0), torso);
  if (op.target !== false) mesh(new THREE.CircleGeometry(.075, 32), new THREE.MeshStandardMaterial({ map: TX.target, roughness: .4 }), V(0, .52, .112), torso, { cast: false });
  const armL = limbBox(torso, V(-.325, .72, 0), .2, .21, .36, .44, YEL, YEL, YEL, .1);
  const armR = limbBox(torso, V(.325, .72, 0), .2, .21, .36, .44, YEL, YEL, YEL, .1);
  for (const a of [armL, armR]) a.up.position.y += .05;
  const thumb = mesh(RB(.06, .09, .06, .02), YEL, V(0, .08, .1), armR.hand); thumb.visible = false;
  const head = group(V(0, .795, 0), torso);
  const prof = [[0, -.175], [.15, -.175], [.19, -.15], [.205, -.1], [.205, .1], [.19, .15], [.15, .175], [0, .175]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40), 40), YEL, V(0, .2, 0), head);
  if (op.target !== false) for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(.06, 32), new THREE.MeshStandardMaterial({ map: TX.target, roughness: .4 }), V(s * .207, .2, 0), head, { rot: [0, s * Math.PI / 2, 0], cast: false });
  if (op.cap !== false) { const cp = [[0, .425], [.12, .42], [.19, .395], [.222, .35], [.226, .3], [.226, .29]].map(([x, y]) => new THREE.Vector2(x, y));
    mesh(new THREE.LatheGeometry(cp, 40), std('#1d1b26', { r: .55, x: { side: THREE.DoubleSide } }), V(0, 0, 0), head);
    mesh(new THREE.CylinderGeometry(.17, .17, .022, 24, 1, false, -Math.PI / 2, Math.PI), INK, V(0, .3, .16), head, { rot: [-.12, 0, 0], scale: [1, 1, .85] }); }
  const fmat = new THREE.MeshStandardMaterial({ transparent: true, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 });
  const face = { mat: fmat, mood: 'normal', mouthK: 'smile', look: [0, 0], ceja: 'normal', rubor: 0, estilo: op.estilo || 'chico' };
  mesh(new THREE.CylinderGeometry(.2065, .2065, .27, 40, 1, true, -.95, 1.9), fmat, V(0, .19, 0), head, { cast: false });
  FACES.push(face);
  const eyes = { face }, mouth = { set(k) { face.mouthK = k; } };
  const glowMats = [YEL, YELD];
  const sweat = []; const sm = std('#7fd3ff', { r: .1, x: { transparent: true, opacity: .9 } });
  for (let i = 0; i < 4; i++) sweat.push(mesh(new THREE.SphereGeometry(.022, 10, 8), sm, V(0, 0, 0), head, { scale: [1, 1.5, 1], cast: false }));
  const c = { root, body, hips, torso, torsoM, head, legL, legR, armL, armR, thumb, eyes, mouth, face, glowMats, sweat, base: [op.col || '#ffc61a', op.dark || '#d99a00'] };
  if (op.camiseta) vestir(c, op);
  return c;
}
// ropa como textura: camiseta (patron liso|rayas|cuadros|chaqueta|sudadera, rayas = 2º color), largas, pantalon, vaquero, falda, zapas, logo
function vestir(c, op) {
  const piel = c.glowMats[0], frontal = op.patron === 'chaqueta' || op.patron === 'sudadera';
  const camis = tela(op.camiseta, frontal ? 'liso' : op.patron || 'liso', op.rayas), frente = tela(op.camiseta, op.patron || 'liso', op.rayas || '#1d1b26', true);
  const panta = tela(op.pantalon || '#2c3e66', op.vaquero || !op.pantalon ? 'vaquero' : 'liso'), zap = std(op.zapas || '#f4f4f4', { r: .45 });
  c.torsoM.material = [camis, camis, camis, camis, frente, camis];
  for (const L of [c.legL, c.legR]) { L.up.material = panta; L.lo.material = panta; L.end.material = zap; }
  for (const A of [c.armL, c.armR]) { A.up.material = op.patron === 'chaqueta' ? tela(op.camiseta) : camis; A.lo.material = op.largas ? A.up.material : piel; }
  if (op.logo) mesh(new THREE.CircleGeometry(.055, 24), std(op.logo, { r: .5 }), V(.1, .6, .112), c.torso, { cast: false });
  if (op.falda) { const ft = canvasTex(256, 64, (g, w, h) => { g.fillStyle = op.falda; g.fillRect(0, 0, w, h); for (let k = 0; k < 24; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.08)'; g.fillRect(k * w / 24, 0, w / 24, h); } });
    mesh(new THREE.CylinderGeometry(.25, .32, .26, 24, 1, true), new THREE.MeshStandardMaterial({ map: ft, roughness: .8, side: THREE.DoubleSide }), V(0, -.06, 0), c.hips, { scale: [1, 1, .72] }); }
}
function poseDummy(d, o = {}) {
  const t = o.t || 0;
  d.root.position.set(...(o.pos || [0, 0, 0])); d.root.rotation.set(0, o.yaw || 0, o.roll || 0);
  d.root.scale.setScalar(o.s || 1);
  const sq = o.squash || 0; d.body.scale.set(1 + sq * .3, 1 - sq * .35, 1 + sq * .3);
  d.hips.rotation.set(o.lean || 0, 0, 0); d.torso.rotation.set(o.bend || 0, o.twist || 0, 0);
  d.head.rotation.set(o.nod || 0, o.headYaw || 0, o.headRoll || 0);
  const A = (L, side, a = 0, f = 0, e = 0) => { L.sh.rotation.set(-f, 0, side * a); L.el.rotation.set(-e, 0, 0); };
  A(d.armL, -1, o.armL ?? .15, o.fwdL || 0, o.elL || .15); A(d.armR, 1, o.armR ?? .15, o.fwdR || 0, o.elR || .15);
  d.legL.sh.rotation.set(-(o.legL || 0), 0, -(o.spread || .04)); d.legL.el.rotation.set(o.kneeL || 0, 0, 0);
  d.legR.sh.rotation.set(-(o.legR || 0), 0, o.spread || .04); d.legR.el.rotation.set(o.kneeR || 0, 0, 0);
  d.thumb.visible = !!o.thumb;
  setEyes(d.eyes, o.mood || 'normal', o.look); d.mouth.set(o.mouth || 'smile');
  const g = o.glow || 0; d.glowMats[0].color.set(d.base[0]).lerp(new THREE.Color('#ff3c12'), g); d.glowMats[0].emissive.set('#ff2a00').multiplyScalar(g * .6);
  d.glowMats[1].color.set(d.base[1]).lerp(new THREE.Color('#b51d05'), g); d.glowMats[1].emissive.set('#ff2a00').multiplyScalar(g * .4);
  d.sweat.forEach((s, i) => { const k = (t * 1.2 + i / 4) % 1; s.visible = (o.sweat || 0) > k; s.position.set((i - 1.5) * .12, .36 - k * .3, .21 + Math.abs(i - 1.5) * .01); });
}

const COAT = std('#f6f6f8', { r: .7, x: { side: THREE.DoubleSide } }), SKIN = std('#f1c2a0', { r: .6 }), HAIR = std('#f4f4fa', { r: .85 }), PANTS = std('#3a3550', { r: .7 });
function makeHazel() {
  const root = group(), body = group(V(0, 0, 0), root);
  const legL = limb(body, V(-.08, .48, 0), .055, .2, .05, .18, PANTS, PANTS, INK, .06);
  const legR = limb(body, V(.08, .48, 0), .055, .2, .05, .18, PANTS, PANTS, INK, .06);
  const torso = group(V(0, .48, 0), body);
  const prof = [V(.0, .72, 0), V(.13, .72, 0), V(.19, .66, 0), V(.22, .45, 0), V(.27, .12, 0), V(.3, -.02, 0)].map(v => new THREE.Vector2(v.x, v.y));
  mesh(new THREE.LatheGeometry(prof, 40), COAT, V(0, 0, 0), torso);
  mesh(new THREE.BoxGeometry(.07, .3, .02), std('#6c4fd8'), V(0, .5, .19), torso, { rot: [-.15, 0, 0] });
  mesh(new THREE.BoxGeometry(.05, .03, .03), std('#e2b33c', { m: .6, r: .3 }), V(.12, .55, .17), torso);
  const armL = limb(torso, V(-.18, .66, 0), .05, .2, .045, .2, COAT, COAT, SKIN, .055);
  const armR = limb(torso, V(.18, .66, 0), .05, .2, .045, .2, COAT, COAT, SKIN, .055);
  const clip = group(V(0, -.02, .06), armL.hand);
  mesh(new THREE.BoxGeometry(.2, .26, .015), std('#a8743f'), V(0, 0, 0), clip);
  const paper = mesh(new THREE.BoxGeometry(.17, .21, .005), WHITE, V(0, -.01, .011), clip);
  const lines = []; for (let i = 0; i < 4; i++) lines.push(mesh(new THREE.BoxGeometry(.13, .008, .003), std('#8d98a8'), V(0, .06 - i * .04, .015), clip, { cast: false }));
  const head = group(V(0, .78, 0), torso);
  mesh(new THREE.SphereGeometry(.2, 32, 24), SKIN, V(0, .14, 0), head);
  mesh(new THREE.SphereGeometry(.035, 12, 10), std('#e8a88a'), V(0, .12, .2), head);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, el = .35 + rnd(i) * .5; mesh(new THREE.SphereGeometry(.08 + rnd(i + 3) * .04, 12, 10), HAIR, V(Math.cos(a) * .17, .24 + Math.sin(el) * .07 + (Math.sin(a) < 0 ? 0 : .02), Math.sin(a) * .15 - .04), head); }
  const glassM = std('#2a2533', { r: .3, m: .4 }), lensM = new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', transparent: true, opacity: .25, roughness: .05 });
  for (const s of [-1, 1]) { mesh(new THREE.TorusGeometry(.068, .012, 10, 28), glassM, V(s * .078, .16, .19), head); mesh(new THREE.CircleGeometry(.066, 24), lensM, V(s * .078, .16, .192), head, { cast: false }); }
  mesh(new THREE.BoxGeometry(.04, .012, .012), glassM, V(0, .17, .2), head);
  const eyes = makeEyes(head, .16, .16, .078, .032);
  // es un señor: barba poblada, bigote y cejas gruesas (mismo blanco que el pelo)
  const BEARD = std('#e9e9f0', { r: .9 }), jaw = group(V(0, 0, 0), head); // la barba es la mandíbula: baja al hablar
  mesh(new THREE.SphereGeometry(.06, 16, 12), std('#3a1420', { r: .5 }), V(0, .045, .16), head, { scale: [1, .55, .5] }); // hueco oscuro de la boca
  for (let i = 0; i < 22; i++) { const a = -1.25 + (i % 11) / 10 * 2.5, row = Math.floor(i / 11), r = .155 + row * .02;
    mesh(new THREE.SphereGeometry(.05 + rnd(i + 40) * .025, 12, 10), BEARD, V(Math.sin(a) * r, .045 - row * .06 - Math.cos(a) * .04, .1 + Math.cos(a) * .08), jaw); }
  mesh(new THREE.SphereGeometry(.075, 16, 12), BEARD, V(0, -.06, .15), jaw, { scale: [1.1, 1.3, .8] });
  for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(.022, .07, 4, 10), BEARD, V(s * .045, .085, .2), head, { rot: [0, 0, s * 1.25] });
  for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(.016, .07, 4, 10), BEARD, V(s * .08, .245, .19), head, { rot: [0, 0, s * 1.45 + s * .2] });
  const mouth = makeMouth(jaw, V(0, .05, .2), .9);
  return { root, body, torso, head, legL, legR, armL, armR, clip, lines, eyes, mouth, jaw };
}
function poseHazel(h, o = {}) {
  h.root.position.set(...(o.pos || [0, 0, 0])); h.root.rotation.set(0, o.yaw || 0, 0); h.root.scale.setScalar(o.s || 1);
  h.torso.rotation.set(o.lean || 0, o.twist || 0, o.roll || 0); h.head.rotation.set(o.nod || 0, o.headYaw || 0, o.headRoll || 0);
  h.armL.sh.rotation.set(-(o.fwdL ?? .9), 0, -(o.armL ?? .25)); h.armL.el.rotation.set(-(o.elL ?? 1.1), 0, 0);
  h.armR.sh.rotation.set(-(o.fwdR || 0), 0, o.armR ?? .2); h.armR.el.rotation.set(-(o.elR ?? .2), 0, 0);
  h.legL.sh.rotation.set(-(o.legL || 0), 0, -.03); h.legR.sh.rotation.set(-(o.legR || 0), 0, .03);
  h.legL.el.rotation.set(o.kneeL || 0, 0, 0); h.legR.el.rotation.set(o.kneeR || 0, 0, 0);
  h.clip.rotation.set(.3, .6, .2); h.jaw.position.set(0, 0, 0); h.jaw.rotation.set(0, 0, 0);
  const w = o.write ?? 1; h.lines.forEach((l, i) => { const k = clamp(w * 4 - i); l.scale.x = Math.max(.001, k); l.position.x = -.065 * (1 - k); });
  setEyes(h.eyes, o.mood === 'excited' ? 'normal' : (o.mood || 'normal'), o.look); h.mouth.set(o.mood === 'excited' ? 'open' : o.mood === 'annoyed' ? 'flat' : 'smile');
}

const BOLTM = std('#86b3d9', { r: .25, m: .5 }), BOLTD = std('#4a6d8c', { r: .35, m: .5 });
function makeBolt() {
  const root = group(), b = group(V(0, 0, 0), root);
  mesh(new THREE.SphereGeometry(.2, 32, 24), BOLTM, V(0, 0, 0), b);
  mesh(new THREE.SphereGeometry(.202, 32, 16, 0, Math.PI * 2, Math.PI * .58, Math.PI * .42), BOLTD, V(0, 0, 0), b);
  mesh(new THREE.CylinderGeometry(.115, .125, .07, 32), INK, V(0, .01, .18), b, { rot: [Math.PI / 2, 0, 0] });
  const iris = mesh(new THREE.SphereGeometry(.06, 24, 16), std('#58e1ff', { r: .1, x: { emissive: '#1fb8ff', emissiveIntensity: 1.2 } }), V(0, .01, .2), b, { scale: [1, 1, .4] });
  mesh(new THREE.SphereGeometry(.018, 8, 8), WHITE, V(.03, .04, .225), b, { cast: false });
  const fog = mesh(new THREE.CircleGeometry(.11, 28), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0, roughness: 1 }), V(0, .01, .218), b, { cast: false });
  const crack = group(V(0, .01, .222), b); for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(.09, .006, .002), WHITE, V((i - 1) * .02, (i - 1) * .025, 0), crack, { rot: [0, 0, .9 - i * .7], cast: false }); crack.visible = false;
  const rotors = [];
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.012, .012, .2, 8), INK, V(s * .16, .19, 0), b, { rot: [0, 0, -s * .7] });
    const hub = group(V(s * .23, .27, 0), b); mesh(new THREE.CylinderGeometry(.025, .025, .04, 12), INK, V(0, 0, 0), hub);
    const bl = group(V(0, .025, 0), hub); for (let k = 0; k < 2; k++) mesh(new THREE.BoxGeometry(.28, .006, .035), std('#2b2f3a', { x: { transparent: true, opacity: .75 } }), V(0, 0, 0), bl, { rot: [0, k * Math.PI / 2, 0] });
    rotors.push(bl);
  }
  mesh(new THREE.CylinderGeometry(.006, .006, .12, 6), INK, V(.05, .24, -.05), b); mesh(new THREE.SphereGeometry(.018, 8, 8), std('#ff3b3b', { x: { emissive: '#ff0000', emissiveIntensity: 1 } }), V(.05, .3, -.05), b);
  const talk = mesh(new THREE.TorusGeometry(.138, .012, 10, 40), new THREE.MeshBasicMaterial({ color: '#7ff0ff', transparent: true, opacity: 0, toneMapped: false }), V(0, .01, .186), b, { cast: false });
  const led = mesh(new THREE.SphereGeometry(.018, 8, 8), new THREE.MeshBasicMaterial({ color: '#7ff0ff', transparent: true, opacity: 0, toneMapped: false }), V(.05, .3, -.05), b, { scale: [1.25, 1.25, 1.25], cast: false });
  const tape = group(V(.14, -.08, .05), b);
  const tapeM = mesh(new THREE.BoxGeometry(1, .03, .004), new THREE.MeshStandardMaterial({ map: TX.tape, roughness: .5 }), V(.5, 0, 0), tape); tape.visible = false;
  return { root, b, iris, fog, crack, rotors, tape, tapeM, talk, led };
}
function poseBolt(b, o = {}) {
  const t = o.t || 0;
  b.root.position.set(...(o.pos || [0, 2, 0])); b.root.scale.setScalar(o.s || 1);
  b.b.position.y = Math.sin(t * 4.5) * .04; b.b.rotation.set(o.pitch || 0, o.yaw || 0, Math.sin(t * 3) * .05);
  b.rotors.forEach((r, i) => r.rotation.y = t * 55 * (i ? 1 : -1));
  b.iris.scale.set(o.scared ? .55 : 1, o.scared ? .55 : 1, .4);
  b.fog.material.opacity = (o.fog || 0) * .85; b.crack.visible = !!o.crack;
  b.tape.visible = (o.tape || 0) > .01; b.tape.scale.x = Math.max(.001, o.tape || 0); b.tape.rotation.set(0, 0, o.tapeAng || -.6);
}

const dummy = makeDummy(), hazel = makeHazel(), bolt = makeBolt();

// ---------- utilidades de escena ----------
export const S = { scene: null };
export function snowPoints(n, size, col, sc) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: .9, depthWrite: false })); pts.frustumCulled = false; sc.add(pts); return pts;
}
export function put(sc, o = {}) {
  S.scene = sc; for (const c of [dummy.root, hazel.root, bolt.root]) sc.add(c);
  dummy.root.visible = o.dummy ?? true; hazel.root.visible = o.hazel ?? true; bolt.root.visible = o.bolt ?? true;
}
export function camAt(p, look, fov = 40) { cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...look); S.look = V(...look); }
export function screen(obj, off = [0, 0, 0]) { const v = new THREE.Vector3(); obj.getWorldPosition(v); v.add(V(...off)).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
export const walk = (t, k) => Math.sin(t * 9) * .5 * k;
export const HORIZ = W > H;
// cámara que cambia de ángulo según la línea (para que escenas repetidas no se vean iguales)
// (usa también el plano actual: cada corte dentro de una frase elige otro ángulo)
export function pick(i, arr) { return arr[Math.floor(rnd(i * 7.13 + CUR.gid * 3.71 + 1.7) * arr.length) % arr.length]; }

// ---------- PLANOS: cada frase se parte en cortes de ~3 s (largos) / ~2,4 s (Shorts) ----------
// Plano 0 = la escena principal; los impares = un INSERTO distinto (biblioteca insertos.js, nunca el mismo dos veces
// seguidas y repartidos para que no se repitan); los pares > 0 = la escena principal desde otro ángulo.
export const CUR = { gid: 0, k: 0, kind: 'main', n: 1 };
export const INSERTOS = {}; // nombre → { fn(lt, d, t, line, i, gid), texto: usa la cifra/palabra clave, tono: [emociones preferidas] }
let PLAN = [];
const SHOT = W > H ? 3.0 : 2.3;
const NUMS = { zero: 0, a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
  fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const MULT = { hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12 };
const UNIT = { kilometers: 'KM', kilometres: 'KM', km: 'KM', meters: 'M', metres: 'M', miles: 'MILES', degrees: '°C', percent: '%', years: 'YEARS', times: '×', hours: 'HOURS',
  days: 'DAYS', minutes: 'MIN', seconds: 'SEC', tons: 'TONS', tonnes: 'TONS', atmospheres: 'ATM', bars: 'BAR', feet: 'FT', kilograms: 'KG', g: 'G', moons: 'MOONS', planets: 'PLANETS' };
const STOP = new Set(['Dummy', 'Bolt', 'Professor', 'The', 'And', 'But', 'So', 'Then', 'Which', 'That', 'This', 'It', 'He', 'She', 'We', 'You', 'I', 'If', 'In', 'On', 'At', 'Tell', 'Life', 'One', 'Earth', 'Sun']);
function numero(words, j) { // lee un número escrito en palabras desde words[j]; devuelve [valor, siguiente] o null
  let tot = 0, cur = 0, k = j, any = false;
  for (; k < words.length; k++) { const w = words[k].toLowerCase().replace(/[^a-z0-9.,-]/g, '');
    if (/^\d[\d,]*(\.\d+)?$/.test(w)) { cur += parseFloat(w.replace(/,/g, '')); any = true; continue; }
    const parts = w.split('-'); if (parts.every(x => x in NUMS) && (w !== 'a' || (words[k + 1] || '').toLowerCase() in MULT)) { cur += parts.reduce((a, x) => a + NUMS[x], 0); any = true; continue; }
    if (w in MULT && any) { if (MULT[w] === 100) cur *= 100; else { tot += cur * MULT[w]; cur = 0; } continue; }
    if (w === 'and' && any && (words[k + 1] || '').toLowerCase() in NUMS) continue;
    break; }
  return any ? [tot + cur, k] : null;
}
export function claveDe(line) { // cifra o palabra clave que enseñan los insertos (se puede fijar con "clave" en el guion)
  if (line.clave !== undefined) return line.clave;
  if (line.pantalla) return line.pantalla;
  const words = line.texto.split(/\s+/);
  for (let j = 0; j < words.length; j++) { const r = numero(words, j); if (!r) continue; const [v, k] = r;
    const u = UNIT[(words[k] || '').toLowerCase().replace(/[^a-z]/g, '')]; if (v < 2 && !u) { j = k; continue; }
    return v.toLocaleString('en-US') + (u ? (u === '%' || u === '°C' || u === '×' ? u : ' ' + u) : ''); }
  for (let j = 1; j < words.length; j++) { const w = words[j].replace(/[^A-Za-zÀ-ÿ'-]/g, '');
    if (/^[A-Z][a-zà-ÿ]{2,}/.test(w) && !STOP.has(w) && !/[.!?]$/.test(words[j - 1])) return w.replace(/'s$/, '').toUpperCase(); }
  return null;
}
function planificar(L, total) {
  const uso = {}, ult = []; let gid = 0;
  const kinds = Object.keys(INSERTOS);
  PLAN = L.map((l, i) => {
    const s = i === 0 ? 0 : l.inicio - (l.pausa_antes || 0) - .05, e = i + 1 < L.length ? L[i + 1].inicio - (L[i + 1].pausa_antes || 0) - .05 : total, d = e - s;
    const lista = Array.isArray(l.planos) ? l.planos : null;
    const n = lista ? lista.length : Math.max(1, Math.round(d / SHOT)), cl = claveDe(l), shots = [];
    if (l.habla && !lista) { // frase de un personaje: primer plano CORTO de su cara al empezar y luego la escena (otros ángulos)
      const cu = Math.min(d * .45, HORIZ ? 1.3 : 1.1), m = Math.max(1, Math.round((d - cu) / SHOT));
      shots.push({ a: 0, b: cu, kind: 'voz', gid: gid++, k: 0, n: m + 1, clave: cl });
      for (let k = 0; k < m; k++) shots.push({ a: cu + (d - cu) * k / m, b: cu + (d - cu) * (k + 1) / m, kind: 'main', gid: gid++, k: k + 1, n: m + 1, clave: cl });
      return shots;
    }
    for (let k = 0; k < n; k++) {
      let kind = lista ? lista[k] : (k % 2 === 1 && kinds.length && l.insertos !== false && EPI.insertos !== false) ? null : 'main';
      if (kind === null || kind === 'inserto') {
        const sc = kinds.filter(x => !ult.includes(x)).map(x => { const I = INSERTOS[x];
          let v = (uso[x] || 0) + rnd(gid * 1.31 + x.length) * .9;
          if (I.texto && !cl) v += 50; if (I.texto && cl) v -= .6; if (I.tono && I.tono.includes(l.emo)) v -= .8; return [v, x]; }).sort((a, b) => a[0] - b[0]);
        kind = sc.length ? sc[0][1] : kinds[0];
      }
      if (kind !== 'main' && kind !== 'voz') { uso[kind] = (uso[kind] || 0) + 1; ult.push(kind); if (ult.length > Math.min(4, kinds.length - 1)) ult.shift(); }
      shots.push({ a: d * k / n, b: d * (k + 1) / n, kind, gid: gid++, k, n, clave: cl });
    }
    return shots;
  });
  window.__planos = gid;
  window.__planMid = PLAN.flatMap((sh, i) => { const l = L[i], s0 = i === 0 ? 0 : l.inicio - (l.pausa_antes || 0) - .05; return sh.map(x => ({ t: s0 + (x.a + x.b) / 2, kind: x.kind, linea: l.id, clave: x.clave })); });
}
// otro ángulo de la escena principal: gira la cámara alrededor de lo que mira y se acerca
function otroAngulo(gid) {
  if (!S.look) return; const off = cam.position.clone().sub(S.look);
  let a = (rnd(gid * 2.17 + .3) - .5) * 1.1; if (Math.abs(a) < .22) a = a < 0 ? -.3 : .3;
  off.applyAxisAngle(V(0, 1, 0), a).multiplyScalar(.62 + rnd(gid * 5.3) * .3); off.y += (rnd(gid * 9.1) - .4) * .25 * off.length() * .3;
  cam.position.copy(S.look).add(off); cam.fov = cam.fov * (.9 + rnd(gid * 1.9) * .15); cam.updateProjectionMatrix(); cam.lookAt(S.look);
}

// ---------- QUIÉN HABLA ----------
// Una línea con "habla": "bolt" | "otto" | "dummy" la dice ese personaje (con su voz, ver herramientas/tono.py VOCES).
// Para que se entienda sin rótulos: (1) el plano empieza en primer plano del que habla, (2) su boca (o el anillo de
// luz y la lente de Bolt) se mueve al ritmo exacto de su voz ("env" del timeline), (3) la cabeza acompaña,
// (4) los subtítulos toman su color. Si el personaje no está en el decorado, se usa su plano propio.
const CH = { dummy: { o: () => dummy, head: () => dummy.head, off: .17, dist: 1.4, ins: 'reaccion' },
  otto: { o: () => hazel, head: () => hazel.head, off: .1, dist: 1.4, ins: 'retrato' },
  bolt: { o: () => bolt, head: () => bolt.b, off: 0, dist: 1.25, ins: 'bolt' } };
function volumen(line, t) {
  if (!line || !line.habla || t < line.inicio || t > line.fin) return 0;
  const e = line.env; if (e && e.length) { const f = (t - line.inicio) * 30, j = Math.floor(f), a = e[Math.min(j, e.length - 1)] || 0, b = e[Math.min(j + 1, e.length - 1)] || 0; return a + (b - a) * (f - j); }
  return clamp(.45 + .45 * Math.sin(t * 23) * Math.sin(t * 7.3 + 1)); // sin envolvente: sílabas aproximadas
}
function hablar(line, t) {
  bolt.talk.material.opacity = 0; bolt.led.material.opacity = 0; bolt.iris.material.emissiveIntensity = 1.2;
  const v = volumen(line, t); if (!line || !line.habla || v <= 0) return;
  if (line.habla === 'bolt') {
    bolt.talk.material.opacity = .25 + v * .75; bolt.talk.scale.setScalar(1 + v * .08);
    bolt.iris.material.emissiveIntensity = 1.2 + v * 3.5; bolt.iris.scale.x = bolt.iris.scale.y = bolt.iris.scale.x * (1 + v * .18);
    bolt.led.material.opacity = v > .3 ? 1 : 0; bolt.b.rotation.x += v * .07;
  } else {
    const c = (CH[line.habla] || CH.dummy).o();
    c.mouth.set(v > .5 ? 'open' : v > .18 ? 'o' : 'flat');
    if (c.jaw) { c.jaw.position.y = -v * .04; c.jaw.position.z = v * .006; c.jaw.rotation.x = v * .12; } c.head.rotation.x += (v - .3) * .07; c.head.rotation.z += Math.sin(t * 2.1) * .025;
  }
}
const RAY = new THREE.Raycaster();
const visto = o => { for (let x = o.root; x; x = x.parent) { if (!x.visible) return false; if (x === S.scene) return true; } return false; };
function primerPlano(line, lt, d, t, i, sh) { // devuelve false si ha tenido que usar el plano propio del personaje
  const c = CH[line.habla]; if (!c) return true;
  const o = c.o(), hd = c.head();
  if (!visto(o)) { if (EPI.reset) EPI.reset(); const I = INSERTOS[c.ins]; if (I) { I.fn(lt - sh.a, sh.b - sh.a, t, line, i, sh.gid, sh.clave); return false; } return true; }
  o.root.updateWorldMatrix(true, true);
  const h = hd.localToWorld(V(0, c.off, 0)), q = new THREE.Quaternion(); hd.getWorldQuaternion(q);
  const ws = new THREE.Vector3(); o.root.getWorldScale(ws);
  const f = V(0, 0, 1).applyQuaternion(q); f.y = clamp(f.y, -.35, .35); f.normalize();
  const k = (lt - sh.a) / Math.max(.1, sh.b - sh.a), s0 = rnd(sh.gid * 4.1) > .5 ? 1 : -1;
  const d0 = c.dist * ws.x * (HORIZ ? 1 : 1.45), r = V(0, 1, 0).cross(f).normalize();
  // elige un ángulo desde el que NADA tape la cara (otro personaje, una máquina…): prueba lados, giros y distancias
  const mio = new Set(); o.root.traverse(x => mio.add(x));
  const tapa = p => { const pts = [h, h.clone().add(V(0, .12 * ws.x, 0)), h.clone().addScaledVector(r, .12 * ws.x), h.clone().addScaledVector(r, -.12 * ws.x)];
    let n = 0; for (const q of pts) { const dir = q.clone().sub(p), L = dir.length(); RAY.set(p, dir.normalize()); RAY.far = L - .05 * ws.x;
      if (RAY.intersectObject(S.scene, true).some(x => x.object.visible && !mio.has(x.object) && !x.object.isPoints && !x.object.isSprite)) n++; } return n; };
  let best = null;
  for (const [sd, rot, dk] of [[s0, 0, 1], [-s0, 0, 1], [s0, .5, 1], [-s0, .5, 1], [0, 0, .8], [s0, .9, .85], [-s0, .9, .85], [0, 0, .6]]) {
    const ff = f.clone().applyAxisAngle(V(0, 1, 0), -sd * rot), rr = V(0, 1, 0).cross(ff).normalize(), dd = d0 * dk;
    const p = h.clone().addScaledVector(ff, dd).addScaledVector(rr, sd * dd * .32).add(V(0, dd * .08, 0)), n = tapa(p);
    if (!best || n < best.n) best = { n, ff, rr, sd, dk }; if (n === 0) break; }
  const dd = d0 * best.dk * (1.08 - .14 * k), p = h.clone().addScaledVector(best.ff, dd).addScaledVector(best.rr, best.sd * dd * .32).add(V(0, dd * .08, 0));
  camAt([p.x, p.y, p.z], [h.x, h.y - dd * .04, h.z], HORIZ ? 32 : 40);
  return true;
}

// ---------- PLANO GANCHO (13 dic. 2026, docs/jaula-1000.md §7) ----------
// Datos reales: solo el 40-60 % de los que ven el primer fotograma de un Short se queda (YouTube pide ≥ 70 % para
// enseñarlo a más gente). En el fotograma 0 Dummy salía pequeño y lejos y el peligro no se leía. El único Short
// que abría con Dummy en grande (014) es el que más gente retuvo. Así que en los Shorts, los primeros GANCHO_T s:
// la cámara se pone CERCA de Dummy en la MISMA dirección en que la escena lo mira (el peligro que la escena encuadra
// sigue detrás de él), entra empujando y a 1,2 s corta al plano de la escena (segundo cambio visual).
// Se apaga con "gancho_cerca": false en la línea 01 del guion.
const GANCHO_T = 1.2; let GANCHO_CEJA = null;  // ceja que había antes del gancho (se devuelve en el fotograma siguiente)
function planoGancho(line, lt) {
  if (!visto(dummy)) return false;
  dummy.root.updateWorldMatrix(true, true);
  const ws = new THREE.Vector3(); dummy.root.getWorldScale(ws); const s = Math.abs(ws.y) || 1;
  const h = dummy.head.localToWorld(V(0, .17, 0)), tg = h.clone().add(V(0, -.42 * s, 0));  // centro: pecho/cara
  const p = h.clone().project(cam); if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) return false;  // la escena no lo enseña
  const up = V(0, 1, 0).applyQuaternion(dummy.root.getWorldQuaternion(new THREE.Quaternion()));
  if (up.y < .7) return false;                   // tumbado o boca abajo (p. ej. espagueti del 024): el encuadre de pie no vale
  const dir = cam.position.clone().sub(tg), dist0 = dir.length(); if (dist0 < 1e-3) return false; dir.normalize();
  const q = new THREE.Quaternion(); dummy.root.getWorldQuaternion(q);
  const fr = V(0, 0, 1).applyQuaternion(q); fr.y = 0; const dh = dir.clone(); dh.y = 0;
  if (fr.lengthSq() > 1e-6 && dh.lengthSq() > 1e-6 && fr.normalize().dot(dh.normalize()) < -.15) return false;  // la escena lo mira de espaldas
  if (Math.abs(dir.y) > .5) return false;        // cámara muy desde arriba/abajo (caídas): se deja el plano de la escena
  const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), k = easeOut(clamp(lt / GANCHO_T));
  const alto = (3.4 - .6 * k) * s;               // alto de cuadro: Dummy ocupa ~40-50 % y entra empujando
  const D = alto / (2 * tan); if (D >= dist0 * .8) return false;   // ya estaba cerca: se deja el plano de la escena
  cam.position.copy(tg).addScaledVector(dir, D);
  cam.lookAt(tg.x, tg.y + alto * .2, tg.z);      // Dummy en la mitad de abajo; arriba, el peligro que encuadra la escena
  cam.rotateZ((lt * .05) - .03);                 // ligera inclinación que se mueve: el fotograma 0 nunca está quieto
  // cara que cuadra con el peligro (antes sonreía huyendo de un volcán): miedo si la frase es de tensión
  if (['tension', 'miedo', 'panico', 'alarma', 'urgente', 'suspense'].includes(line.emo)) { setEyes(dummy.eyes, 'scared'); dummy.mouth.set('o'); if (dummy.face) { GANCHO_CEJA = dummy.face.ceja; dummy.face.ceja = 'triste'; } }
  return true;
}

// ---------- REALISMO (5 dic. 2026, vídeo de referencia del usuario): texturas tipo foto, reflejos y fondo desenfocado ----------
// TXR.marmol / madera / ladrillo / yeso / panel / alfombra: texturas procedurales detalladas (1024 px, repetibles).
// ambiente(scene, k): luz y reflejos de una habitación (RoomEnvironment) → suelos que brillan, metal y cristal creíbles.
// registrar({ dof: { apertura, max } }): desenfoque del fondo (BokehPass) con el foco donde mira la cámara.
const R2 = (k, a = 0) => rnd(k * 1.37 + a * 9.1);
function vetas(g, w, h, n, col, seed, ancho = 1.4) {
  g.save(); g.strokeStyle = col; g.lineCap = 'round';
  for (let v = 0; v < n; v++) { let x = R2(v, seed) * w, y = R2(v + 50, seed) * h, a = R2(v + 90, seed) * 6.3; g.lineWidth = ancho * (.5 + R2(v + 7, seed) * 1.5); g.globalAlpha = .25 + R2(v + 3, seed) * .45;
    g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 60; s++) { a += (R2(v * 60 + s, seed + 1) - .5) * .7; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }
  g.restore();
}
const TXR = {
  marmol(base = '#e9e6e1', vena = '#8d8a88', n = 2, rep = [6, 6], junta = '#b9b4ad') { return canvasTex(1024, 1024, (g, w, h) => {
    const s = w / n; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { g.save(); g.beginPath(); g.rect(a * s, b * s, s, s); g.clip();
      g.fillStyle = base; g.fillRect(a * s, b * s, s, s); g.fillStyle = `rgba(${R2(a * 7 + b) > .5 ? '0,0,0' : '255,255,255'},${R2(a + b * 5) * .06})`; g.fillRect(a * s, b * s, s, s);
      g.filter = 'blur(6px)'; vetas(g, w, h, 10, vena, a * 3 + b, 6); g.filter = 'blur(1px)'; vetas(g, w, h, 16, vena, a * 5 + b + 20, 1.3); g.filter = 'none';
      for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${R2(k, a + b) * .05})`; g.fillRect(a * s + R2(k + 1, a) * s, b * s + R2(k + 2, b) * s, 3, 3); } g.restore(); }
    g.strokeStyle = junta; g.lineWidth = 5; for (let k = 0; k <= n; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, h); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(w, k * s); g.stroke(); }
  }, rep); },
  madera(base = '#9a6a42', tablas = 6, rep = [3, 3], oscuro = 'rgba(60,30,10,.35)') { return canvasTex(1024, 1024, (g, w, h) => {
    const s = w / tablas; for (let k = 0; k < tablas; k++) { g.fillStyle = base; g.fillRect(k * s, 0, s, h); g.fillStyle = `rgba(${R2(k) > .5 ? '0,0,0' : '255,255,255'},${.04 + R2(k + 3) * .08})`; g.fillRect(k * s, 0, s, h);
      g.strokeStyle = oscuro; for (let l = 0; l < 34; l++) { g.lineWidth = .6 + R2(l, k) * 2.2; g.globalAlpha = .3 + R2(l + 5, k) * .5; const x0 = k * s + R2(l + 9, k) * s, f = 1 + R2(l + 1, k) * 3;
        g.beginPath(); for (let y = 0; y <= h; y += 16) g.lineTo(x0 + Math.sin(y / h * Math.PI * f + l) * 6, y); g.stroke(); } g.globalAlpha = 1;
      if (R2(k + 40) > .5) { g.fillStyle = oscuro; g.beginPath(); g.ellipse(k * s + s * .5, R2(k + 41) * h, 7, 16, 0, 0, 7); g.fill(); } // nudo
      const off = R2(k + 70) * h; g.fillStyle = 'rgba(30,15,5,.6)'; g.fillRect(k * s, off, s, 3); }
    g.fillStyle = 'rgba(30,15,5,.65)'; for (let k = 0; k <= tablas; k++) g.fillRect(k * s - 2, 0, 4, h);
  }, rep); },
  ladrillo(base = '#a6553a', junta = '#cfc6b8', rep = [4, 4]) { return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = junta; g.fillRect(0, 0, w, h); for (let k = 0; k < 6000; k++) { g.fillStyle = `rgba(0,0,0,${R2(k) * .12})`; g.fillRect(R2(k + 1) * w, R2(k + 2) * h, 2, 2); }
    const bh = 64, bw = 200; for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2) * bw / 2 + 5, y = r * bh + 5, q = R2(r * 31 + c);
      const col = new THREE.Color(base).offsetHSL((q - .5) * .03, (R2(q * 9) - .5) * .15, (R2(q * 13) - .5) * .14); g.fillStyle = '#' + col.getHexString(); g.fillRect(x, y, bw - 10, bh - 10);
      for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(${R2(k, q) > .5 ? '0,0,0' : '255,255,255'},${R2(k + 4, q) * .14})`; g.fillRect(x + R2(k + 1, q) * (bw - 12), y + R2(k + 2, q) * (bh - 12), 3, 3); }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + bh - 16, bw - 10, 6); }
  }, rep); },
  yeso(base = '#efe8dc', rep = [3, 3], manchas = .05) { return canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); g.filter = 'blur(30px)'; for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${R2(k) > .5 ? '0,0,0' : '255,255,255'},${manchas})`; g.beginPath(); g.arc(R2(k + 1) * w, R2(k + 2) * h, 60 + R2(k + 3) * 140, 0, 7); g.fill(); }
    g.filter = 'none'; for (let k = 0; k < 14000; k++) { g.fillStyle = `rgba(${R2(k) > .5 ? '0,0,0' : '255,255,255'},${R2(k + 9) * .05})`; g.fillRect(R2(k + 1) * w, R2(k + 2) * h, 2, 2); }
  }, rep); },
  panel(base = '#5a3a2a', rep = [4, 1]) { return canvasTex(1024, 512, (g, w, h) => { // friso de madera con molduras
    const m = TXR._m || (TXR._m = TXR.madera(base, 8, [1, 1]).image); g.drawImage(m, 0, 0, w, h);
    for (let k = 0; k < 4; k++) { const x = k * w / 4 + 22, y = 40; g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 8; g.strokeRect(x, y, w / 4 - 44, h - 80); g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, w / 4 - 56, h - 92); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, w, 10);
  }, rep); },
  alfombra(base = '#c9b8a6', rep = [2, 2]) { return canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 30000; k++) { g.fillStyle = `rgba(${R2(k) > .5 ? '0,0,0' : '255,255,255'},${R2(k + 3) * .1})`; g.fillRect(R2(k + 1) * w, R2(k + 2) * h, 1.5, 3); } }, rep); },
};
let ENV = null;
function ambiente(sc, k = .6) { if (!ENV) { const pm = new THREE.PMREMGenerator(R); ENV = pm.fromScene(new RoomEnvironment(), .04).texture; } sc.environment = ENV; sc.environmentIntensity = k; }
let COMP = null, RPASS = null, BOKEH = null, BLOOM = null, GRADE = null;
// etalonaje de cine (referencias del usuario): viñeta, contraste suave y un tinte por escena (window.__tinte = [r,g,b])
const GradeShader = { uniforms: { tDiffuse: { value: null }, vig: { value: .45 }, tinte: { value: new THREE.Vector3(1, 1, 1) }, sat: { value: 1.12 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig; uniform vec3 tinte; uniform float sat; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114)); c.rgb = mix(vec3(l), c.rgb, sat) * tinte;
      c.rgb = (c.rgb - .5) * 1.06 + .5; vec2 d = vUv - .5; d.x *= .75; c.rgb *= 1.0 - vig * smoothstep(.25, .75, length(d)); gl_FragColor = c; }` };
function renderFinal() {
  const D = EPI.dof;
  if (!D || window.__sinDof) { R.render(S.scene, cam); return; }
  if (!COMP) { const rt = new THREE.WebGLRenderTarget(gl.width, gl.height, { type: THREE.HalfFloatType, samples: 4 });
    COMP = new EffectComposer(R, rt); RPASS = new RenderPass(S.scene, cam); BOKEH = new BokehPass(S.scene, cam, { focus: 3, aperture: .002, maxblur: .006 });
    BLOOM = new UnrealBloomPass(new THREE.Vector2(gl.width, gl.height), .2, .35, .97); GRADE = new ShaderPass(GradeShader);
    COMP.addPass(RPASS); COMP.addPass(BOKEH); COMP.addPass(BLOOM); COMP.addPass(new OutputPass()); COMP.addPass(GRADE); }
  BLOOM.enabled = D.brillo !== 0; BLOOM.strength = window.__brillo ?? D.brillo ?? .45; window.__brillo = undefined;
  GRADE.uniforms.tinte.value.set(...(window.__tinte || [1, 1, 1])); window.__tinte = undefined; GRADE.uniforms.vig.value = D.vineta ?? .45;
  RPASS.scene = BOKEH.scene = S.scene;
  const foco = window.__foco ?? (S.look ? cam.position.distanceTo(S.look) : 3); window.__foco = undefined;
  BOKEH.uniforms.focus.value = foco; BOKEH.uniforms.aperture.value = (D.apertura ?? .0022) * (window.__dofK ?? 1); BOKEH.uniforms.maxblur.value = D.max ?? .007;
  BOKEH.uniforms.nearClip.value = cam.near; BOKEH.uniforms.farClip.value = cam.far; BOKEH.uniforms.aspect.value = cam.aspect;
  COMP.render();
}

// ---------- bucle de render ----------
const EPI = { SCENES: {}, hud: null, post: null, auto: true, flash: null };
export function registrar(o) { Object.assign(EPI, o); if (o.hablantes) Object.assign(CH, o.hablantes); window.__ready = true; }

function chapterCard(text, lt) {
  const a = clamp(lt * 5) * clamp((2.8 - lt) * 4); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${HORIZ ? 40 : 46}px Inter`;
  const label = text.toUpperCase(), w = ctx.measureText(label).width + 60, h = HORIZ ? 70 : 80;
  const x = HORIZ ? W - w - 40 + (1 - easeOut(lt * 3)) * 80 : W / 2 - w / 2, y = HORIZ ? 40 : 290;
  ctx.fillStyle = C.yellow; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; rr(x, y, w, h, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + w / 2, y + h / 2 + 2); ctx.restore();
}

// etiqueta de la serie de Shorts («TEST: NEW KID · PART 1», campo "etiqueta" del guion): arriba, pequeña, siempre igual
function etiquetaSerie(txt, t) {
  ctx.save(); ctx.globalAlpha = clamp((t - .9) * 3); ctx.font = `900 ${HORIZ ? 30 : 40}px Inter`;
  const label = txt.toUpperCase(), w = ctx.measureText(label).width + 44, h = HORIZ ? 52 : 62, x = HORIZ ? 36 : W / 2 - w / 2, y = HORIZ ? 30 : 150;
  ctx.fillStyle = C.ink; rr(x, y, w, h, 16); ctx.fill(); ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(x + 26, y + h / 2, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + 42, y + h / 2 + 2); ctx.restore();
}

window.render = function (t) {
  const L = TL.lineas; let i = 0;
  for (let j = 0; j < L.length; j++) if (t >= L[j].inicio - (L[j].pausa_antes || 0) - .05) i = j;
  const line = L[i], start = i === 0 ? 0 : line.inicio - (line.pausa_antes || 0) - .05;
  const next = i + 1 < L.length ? L[i + 1].inicio - (L[i + 1].pausa_antes || 0) - .05 : TL.total;
  const lt = t - start, d = next - start;
  ctx.setTransform(K, 0, 0, K, 0, 0); ctx.clearRect(0, 0, W, H);
  // plano actual dentro de la frase
  const shots = PLAN[i] || [{ a: 0, b: d, kind: 'main', gid: i, k: 0, n: 1 }];
  const sh = shots.find(x => lt < x.b) || shots[shots.length - 1];
  Object.assign(CUR, sh); let main = sh.kind === 'main' || sh.kind === 'voz' || !INSERTOS[sh.kind] || !!window.__thumb;
  // la escena dibuja su texto en ctx: primero calculamos poses (sin texto), luego 3D, luego 2D
  const draw = EPI.SCENES[line.escena] || Object.values(EPI.SCENES)[0];
  const fns = []; const real = { bigText, bubble }; window.bigText = (...a) => fns.push(() => real.bigText(...a)); window.bubble = (...a) => fns.push(() => real.bubble(...a));
  window.despues = f => fns.push(f); // dibujo 2D que va encima del 3D
  const fillRect = ctx.fillRect.bind(ctx); const flashes = []; ctx.fillRect = (...a) => flashes.push([ctx.fillStyle, a]);
  if (GANCHO_CEJA !== null && dummy.face) { dummy.face.ceja = GANCHO_CEJA; GANCHO_CEJA = null; }
  if (main) { draw(lt, d, t, line, i);
    if (window.__thumb) {} else if (!HORIZ && i === 0 && sh.k === 0 && lt < Math.min(GANCHO_T, sh.b) && line.gancho_cerca !== false && planoGancho(line, lt)) {}
    else if (sh.kind === 'voz') main = primerPlano(line, lt, d, t, i, sh); else if (sh.k > 0 && !EPI.planos) otroAngulo(sh.gid); } // EPI.planos: la escena elige sus propios planos con CUR (k, gid)
  else { if (EPI.reset) EPI.reset(); INSERTOS[sh.kind].fn(lt - sh.a, sh.b - sh.a, t, line, i, sh.gid, sh.clave); }
  if (window.__thumb && window.__thumbCam) { const c = window.__thumbCam; camAt(c.pos, c.look, c.fov || 40); }
  hablar(window.__thumb ? null : line, t);
  if (window.__sinPersonajes) { dummy.root.visible = false; hazel.root.visible = false; bolt.root.visible = false; }
  ctx.fillRect = fillRect; window.bigText = real.bigText; window.bubble = real.bubble;
  if (EPI.post && main) EPI.post(t, line);
  actualizaCaras(); renderFinal();
  // Shorts: la primera frase entra con un zoom que se abre (1,14 → 1 en 0,9 s): el fotograma 0 nunca está quieto (docs/plan-monetizar.md)
  const zi = !HORIZ && !window.__thumb && i === 0 ? 1 + .14 * (1 - easeOut(clamp(t / .9))) : 1;
  if (zi > 1.0005) ctx.drawImage(gl, -W * (zi - 1) / 2, -H * (zi - 1) / 2, W * zi, H * zi); else ctx.drawImage(gl, 0, 0, W, H);
  flashes.forEach(([st, a]) => { ctx.fillStyle = st; fillRect(...a); });
  const flash = EPI.flash ? EPI.flash(line, i) : (i > 0 && L[i - 1].escena !== line.escena);
  if (i > 0 && flash && lt < .12) { ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - lt / .12)})`; ctx.fillRect(0, 0, W, H); }
  if (window.__thumb) return;
  fns.forEach(f => f());
  if (EPI.auto) {
    if (line.pantalla && (main || !INSERTOS[sh.kind].texto)) bigText(line.pantalla, W / 2, HORIZ ? 170 : (line.pantalla_y || 330), HORIZ ? 104 : 112, line.color || C.yellow, (i === 0 && !HORIZ ? 1 : clamp(lt * 4)) * clamp((d - lt) * 4), -.03, i === 0 && !HORIZ ? 1 : back(lt * 2.5));  // Short: el texto del gancho ya está en el fotograma 0
    if (line.bocadillo && main) { const [bx, by] = screen(dummy.head, [0, .55, 0]); bubble(clamp(bx, 260, W - 260), clamp(by, 220, H - 300), line.bocadillo, clamp((lt - .4) * 4) * clamp((d - .3 - lt) * 4), HORIZ ? 56 : 64); }
    if (line.capitulo && i > 0) chapterCard(line.capitulo, lt);
  }
  if (EPI.hud) EPI.hud(t, L, line);
  if (TL.etiqueta && line.escena !== 'eleccion') etiquetaSerie(TL.etiqueta, t);
  captions(t >= line.inicio - .05 ? line : null, t, HORIZ ? H - 110 : 1660);
};
let TL = null; window.setTimeline = tl => { TL = tl; window.__TL = tl; planificar(tl.lineas, tl.total); };
window.lineAt = (name, k = .5) => { const x = TL.lineas.find(l => l.id === name); return x ? x.inicio + (x.fin - x.inicio) * k : 1; };

export { THREE, R, cam, gl, out, rnd, V, std, mesh, group, canvasTex, noise, between, TX, YEL, YELD, INK, WHITE, makeEyes, setEyes, makeMouth,
  dummy, hazel, bolt, makeDummy, vestir, TXR, ambiente, poseDummy, poseHazel, poseBolt, COAT, SKIN };
