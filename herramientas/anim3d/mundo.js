// "The Lab" en 3D (Three.js). Personajes articulados + escenarios detallados + coreografía por escena.
import * as THREE from 'three';

const gl = document.getElementById('g'), out = document.getElementById('o');
ctx = out.getContext('2d'); out.width = W; out.height = H;
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true });
R.setPixelRatio(1); R.setSize(W, H, false);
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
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
const YEL = std('#ffc61a', { r: .42 }), YELD = std('#d99a00', { r: .5 }), INK = std('#1d1b26', { r: .4 }), WHITE = std('#ffffff', { r: .3 });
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

function makeDummy() {
  const root = group(), body = group(V(0, 0, 0), root), hips = group(V(0, .95, 0), body);
  mesh(new THREE.SphereGeometry(.2, 20, 14), YELD, V(0, 0, 0), hips, { scale: [1.1, .6, .8] });
  const legL = limb(hips, V(-.12, -.02, 0), .085, .32, .075, .3, YEL, YELD);
  const legR = limb(hips, V(.12, -.02, 0), .085, .32, .075, .3, YEL, YELD);
  for (const L of [legL, legR]) mesh(new THREE.CapsuleGeometry(.07, .12, 4, 10), INK, V(0, -.02, .06), L.hand, { rot: [Math.PI / 2, 0, 0] });
  const torso = group(V(0, .05, 0), hips);
  mesh(new THREE.CapsuleGeometry(.2, .32, 8, 20), YEL, V(0, .3, 0), torso, { scale: [1.15, 1, .8] });
  mesh(new THREE.CircleGeometry(.085, 32), new THREE.MeshStandardMaterial({ map: TX.target, roughness: .4 }), V(0, .36, .165), torso, { cast: false });
  mesh(new THREE.BoxGeometry(.46, .05, .3), INK, V(0, .06, 0), torso);
  const armL = limb(torso, V(-.29, .5, 0), .065, .24, .06, .22, YEL, YELD, YEL, .07);
  const armR = limb(torso, V(.29, .5, 0), .065, .24, .06, .22, YEL, YELD, YEL, .07);
  const thumb = mesh(new THREE.CapsuleGeometry(.025, .07, 4, 8), YEL, V(0, .06, .04), armR.hand); thumb.visible = false;
  mesh(new THREE.CylinderGeometry(.06, .07, .12, 12), YELD, V(0, .66, 0), torso);
  const head = group(V(0, .72, 0), torso);
  mesh(new THREE.SphereGeometry(.21, 32, 24), YEL, V(0, .17, 0), head);
  const capM = new THREE.MeshStandardMaterial({ map: TX.target, roughness: .4 });
  for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(.07, 32), capM, V(s * .205, .2, 0), head, { rot: [0, s * Math.PI / 2, 0], cast: false });
  mesh(new THREE.SphereGeometry(.212, 32, 24, Math.PI * .5, Math.PI * .5, 0, Math.PI * .3), INK, V(0, .17, 0), head);
  const eyes = makeEyes(head, .2, .165, .08, .06);
  const mouth = makeMouth(head, V(0, .08, .195));
  const glowMats = [YEL, YELD];
  const sweat = []; const sm = std('#7fd3ff', { r: .1, x: { transparent: true, opacity: .9 } });
  for (let i = 0; i < 4; i++) sweat.push(mesh(new THREE.SphereGeometry(.022, 10, 8), sm, V(0, 0, 0), head, { scale: [1, 1.5, 1], cast: false }));
  return { root, body, hips, torso, head, legL, legR, armL, armR, thumb, eyes, mouth, glowMats, sweat };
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
  const g = o.glow || 0; d.glowMats[0].color.set('#ffc61a').lerp(new THREE.Color('#ff3c12'), g); d.glowMats[0].emissive.set('#ff2a00').multiplyScalar(g * .6);
  d.glowMats[1].color.set('#d99a00').lerp(new THREE.Color('#b51d05'), g); d.glowMats[1].emissive.set('#ff2a00').multiplyScalar(g * .4);
  d.sweat.forEach((s, i) => { const k = (t * 1.2 + i / 4) % 1; s.visible = (o.sweat || 0) > k; s.position.set((i - 1.5) * .12, .32 - k * .35, .12 + Math.abs(i - 1.5) * .02); });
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
  const mouth = makeMouth(head, V(0, .05, .185), .9);
  return { root, body, torso, head, legL, legR, armL, armR, clip, lines, eyes, mouth };
}
function poseHazel(h, o = {}) {
  h.root.position.set(...(o.pos || [0, 0, 0])); h.root.rotation.set(0, o.yaw || 0, 0); h.root.scale.setScalar(o.s || 1);
  h.torso.rotation.set(o.lean || 0, o.twist || 0, o.roll || 0); h.head.rotation.set(o.nod || 0, o.headYaw || 0, o.headRoll || 0);
  h.armL.sh.rotation.set(-(o.fwdL ?? .9), 0, -(o.armL ?? .25)); h.armL.el.rotation.set(-(o.elL ?? 1.1), 0, 0);
  h.armR.sh.rotation.set(-(o.fwdR || 0), 0, o.armR ?? .2); h.armR.el.rotation.set(-(o.elR ?? .2), 0, 0);
  h.legL.sh.rotation.set(-(o.legL || 0), 0, -.03); h.legR.sh.rotation.set(-(o.legR || 0), 0, .03);
  h.legL.el.rotation.set(o.kneeL || 0, 0, 0); h.legR.el.rotation.set(o.kneeR || 0, 0, 0);
  h.clip.rotation.set(.3, .6, .2);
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
  const tape = group(V(.14, -.08, .05), b);
  const tapeM = mesh(new THREE.BoxGeometry(1, .03, .004), new THREE.MeshStandardMaterial({ map: TX.tape, roughness: .5 }), V(.5, 0, 0), tape); tape.visible = false;
  return { root, b, iris, fog, crack, rotors, tape, tapeM };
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

// ---------- EXTERIOR ----------
const EXT = new THREE.Scene();
{
  const skyGeo = new THREE.SphereGeometry(300, 32, 16);
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color('#7f9fc2') }, hor: { value: new THREE.Color('#e4ecf3') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(normalize(p).y*2.2,0.,1.); gl_FragColor = vec4(mix(hor, top, h),1.); }' });
  EXT.add(new THREE.Mesh(skyGeo, skyMat));
  EXT.fog = new THREE.Fog('#dde6ee', 30, 150);
  EXT.add(new THREE.HemisphereLight('#d4e4f5', '#8c919c', 1.1));
  const sun = new THREE.DirectionalLight('#fff3e2', 2.4); sun.position.set(6, 12, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); sun.shadow.bias = -.0005; sun.shadow.radius = 4;
  EXT.add(sun); EXT.add(sun.target);
  // suelo de nieve ondulado
  const gg = new THREE.PlaneGeometry(320, 320, 200, 200); gg.rotateX(-Math.PI / 2);
  const pa = gg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), r = Math.hypot(x, z); const f = clamp((r - 5) / 20);
    pa.setY(i, f * (Math.sin(x * .09) * Math.cos(z * .07) * 1.6 + Math.sin(x * .23 + z * .17) * .5) + Math.sin(x * 1.3) * Math.cos(z * 1.1) * .03); }
  gg.computeVertexNormals();
  mesh(gg, new THREE.MeshStandardMaterial({ color: '#f3f7fb', map: TX.snow, roughness: .92 }), V(0, 0, 0), EXT, { cast: false });
  // montañas
  for (let i = 0; i < 18; i++) { const a = -Math.PI * .95 + i / 17 * Math.PI * .9, r = 110 + rnd(i) * 50, h = 18 + rnd(i + 5) * 28, w = 22 + rnd(i + 2) * 20;
    const p = V(Math.cos(a) * r, 0, Math.sin(a) * r);
    mesh(new THREE.ConeGeometry(w, h, 7), std('#8796a8', { r: .9 }), p.clone().setY(h / 2 - 2), EXT, { cast: false, rot: [0, rnd(i) * 3, 0] });
    mesh(new THREE.ConeGeometry(w * .42, h * .42, 7), std('#f4f7fa', { r: .9 }), p.clone().setY(h - 2 - h * .21 + .2), EXT, { cast: false, rot: [0, rnd(i) * 3, 0] }); }
  // plataforma + tapa del pozo
  mesh(new THREE.BoxGeometry(3.2, .12, 3.2), new THREE.MeshStandardMaterial({ map: TX.concrete, roughness: .9 }), V(0, .02, 0), EXT);
  const rustM = new THREE.MeshStandardMaterial({ map: TX.rust, roughness: .8, metalness: .3 });
  mesh(new THREE.CylinderGeometry(.24, .26, .1, 32), rustM, V(0, .13, 0), EXT);
  mesh(new THREE.CylinderGeometry(.115, .115, .02, 32), std('#0b0806', { r: 1 }), V(0, .18, 0), EXT);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(new THREE.CylinderGeometry(.018, .018, .03, 6), std('#4a2614', { m: .5 }), V(Math.cos(a) * .2, .19, Math.sin(a) * .2), EXT); }
  // cartel
  mesh(new THREE.CylinderGeometry(.04, .04, 1.6, 8), rustM, V(-2.2, .8, -1.6), EXT); mesh(new THREE.CylinderGeometry(.04, .04, 1.6, 8), rustM, V(-1.3, .8, -1.6), EXT);
  mesh(new THREE.BoxGeometry(1.2, .6, .04), new THREE.MeshStandardMaterial({ map: TX.sign, roughness: .8 }), V(-1.75, 1.35, -1.58), EXT, { rot: [0, .15, .04] });
  // edificios de la estación (ruina)
  const conc = new THREE.MeshStandardMaterial({ map: TX.concrete, roughness: .9 }), winM = std('#2c333d', { r: .4 }), winB = std('#151a20', { r: .9 });
  function building(x, z, w, h, d, ry, broken) {
    const g = group(V(x, 0, z), EXT); g.rotation.y = ry;
    mesh(new THREE.BoxGeometry(w, h, d), conc, V(0, h / 2, 0), g);
    mesh(new THREE.BoxGeometry(w + .3, .3, d + .3), std('#7d848c', { r: .9 }), V(0, h, 0), g);
    mesh(new THREE.BoxGeometry(w + .2, .25, d + .2), std('#f4f7fa', { r: .9 }), V(0, h + .25, 0), g, { cast: false });
    for (let fy = 1.4; fy < h - .6; fy += 2.2) for (let fx = -w / 2 + 1; fx < w / 2 - .5; fx += 1.6) { const k = rnd(fx * 7 + fy * 13 + x);
      mesh(new THREE.BoxGeometry(.9, 1.2, .1), k > .8 ? winB : winM, V(fx, fy, d / 2 + .01), g, { cast: false }); }
    if (broken) for (let i = 0; i < 14; i++) mesh(new THREE.BoxGeometry(.3 + rnd(i) * .7, .2 + rnd(i + 1) * .5, .3 + rnd(i + 2) * .6), conc, V(-w / 2 + rnd(i + 3) * w, .15, d / 2 + .4 + rnd(i + 4) * 1.6), g, { rot: [rnd(i) * 2, rnd(i + 1) * 2, 0] });
    return g;
  }
  building(7, -16, 14, 7.5, 8, -.25, true); building(-8, -20, 5, 13, 5, .2, false); building(-17, -12, 9, 4.5, 6, .55, true); building(18, -28, 10, 9, 7, -.4, false);
  mesh(new THREE.CylinderGeometry(.6, .8, 22, 20), new THREE.MeshStandardMaterial({ map: TX.stripes, roughness: .8 }), V(14, 11, -27), EXT);
  // tuberías sobre soportes
  for (const [z, y] of [[-6.5, .9], [-7.2, 1.4]]) { mesh(new THREE.CylinderGeometry(.18, .18, 40, 14), rustM, V(0, y, z), EXT, { rot: [0, 0, Math.PI / 2] });
    for (let x = -18; x <= 18; x += 4) mesh(new THREE.BoxGeometry(.12, y, .12), rustM, V(x, y / 2, z), EXT); }
  // valla con postes inclinados
  const postM = std('#5d4a3a', { r: .9 }), wireM = std('#3a3a40', { m: .6, r: .4 });
  let prev = null; for (let x = -16; x <= 16; x += 2) { const lean = (rnd(x) - .5) * .25, top = V(x + Math.sin(lean) * 1.4, 1.4, -4.6);
    mesh(new THREE.CylinderGeometry(.05, .06, 1.5, 6), postM, V(x, .75, -4.6), EXT, { rot: [0, 0, -lean] });
    if (prev) for (const h of [.5, .9, 1.3]) between(prev.clone().setY(h), top.clone().setY(h).setX(lerp(x, top.x, h / 1.4)), .008, wireM, EXT); prev = V(x, 0, -4.6); }
  // bidones, cajas, rocas, ventisqueros
  for (let i = 0; i < 9; i++) { const tip = rnd(i + 20) > .7; mesh(new THREE.CylinderGeometry(.3, .3, .88, 18), new THREE.MeshStandardMaterial({ map: TX.rust, color: rnd(i) > .5 ? '#ffffff' : '#7aa0c8', roughness: .7, metalness: .3 }),
    V(3 + rnd(i) * 2.2 + (tip ? .3 : 0), tip ? .3 : .44, -3 + rnd(i + 1) * 1.6), EXT, { rot: tip ? [Math.PI / 2, rnd(i) * 3, 0] : [0, rnd(i) * 3, 0] }); }
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(.7, .55, .7), std('#8a6a44', { r: .9 }), V(-4.5 + rnd(i) * 2, .27 + (i > 3 ? .55 : 0), -2.6 + rnd(i + 2)), EXT, { rot: [0, rnd(i) * 1.5, 0] });
  for (let i = 0; i < 40; i++) { const a = rnd(i) * Math.PI * 2, r = 4 + rnd(i + 1) * 30; mesh(new THREE.DodecahedronGeometry(.2 + rnd(i + 2) * .6, 0), std('#6f7680', { r: .95 }), V(Math.cos(a) * r, .1, Math.sin(a) * r), EXT, { rot: [rnd(i) * 3, rnd(i + 1) * 3, 0] }); }
  for (let i = 0; i < 26; i++) { const a = rnd(i + 50) * Math.PI * 2, r = 3.5 + rnd(i + 51) * 25; mesh(new THREE.SphereGeometry(1, 16, 10), std('#f6f9fc', { r: .95 }), V(Math.cos(a) * r, -.2, Math.sin(a) * r), EXT, { scale: [1 + rnd(i) * 2, .45, 1 + rnd(i + 1)], cast: false }); }
  // postes eléctricos con cables
  let pp = null; for (let i = 0; i < 7; i++) { const p = V(-22 + i * 9, 0, -10 - i * 6); mesh(new THREE.CylinderGeometry(.12, .15, 8, 8), postM, p.clone().setY(4), EXT); mesh(new THREE.BoxGeometry(1.8, .12, .12), postM, p.clone().setY(7.5), EXT);
    if (pp) for (const s of [-.8, .8]) between(pp.clone().add(V(s, 7.45, 0)), p.clone().add(V(s, 7.45, 0)), .015, wireM, EXT); pp = p; }
  // torre de perforación (derrick)
  const D = group(V(-7, 0, -11), EXT), steel = std('#3d4452', { m: .6, r: .45 });
  const base = [V(-1.6, 0, -1.6), V(1.6, 0, -1.6), V(1.6, 0, 1.6), V(-1.6, 0, 1.6)], topY = 24, tp = base.map(b => V(b.x * .25, topY, b.z * .25));
  for (let k = 0; k < 4; k++) between(base[k], tp[k], .12, steel, D);
  for (let y = 0; y < topY - 1; y += 2.4) { const a = y / topY, b = (y + 2.4) / topY; for (let k = 0; k < 4; k++) { const p0 = base[k].clone().lerp(tp[k], a), p1 = base[(k + 1) % 4].clone().lerp(tp[(k + 1) % 4], a), q0 = base[k].clone().lerp(tp[k], b), q1 = base[(k + 1) % 4].clone().lerp(tp[(k + 1) % 4], b);
    between(p0, p1, .05, steel, D); between(p0, q1, .04, steel, D); between(p1, q0, .04, steel, D); } }
  mesh(new THREE.BoxGeometry(1.6, 1.2, 1.6), std('#c23b2b', { r: .6 }), V(0, topY + .6, 0), D);
  window.__beacon = mesh(new THREE.SphereGeometry(.18, 12, 10), std('#ff3030', { x: { emissive: '#ff0000', emissiveIntensity: 2 } }), V(0, topY + 1.4, 0), D);
  window.__drill = mesh(new THREE.CylinderGeometry(.22, .22, 9, 20), new THREE.MeshStandardMaterial({ map: TX.pipe, metalness: .5, roughness: .4 }), V(0, 4.5, 0), D);
  const cab = group(V(3.2, 0, 1.5), D); mesh(new THREE.BoxGeometry(3.4, 2.6, 2.4), std('#5f7d5a', { r: .8 }), V(0, 1.3, 0), cab);
  for (const x of [-.9, .2, 1.2]) mesh(new THREE.BoxGeometry(.6, .5, .05), std('#ffd890', { x: { emissive: '#ffb84a', emissiveIntensity: 1.4 } }), V(x, 1.7, 1.21), cab, { cast: false });
  mesh(new THREE.BoxGeometry(3.6, .2, 2.6), std('#f4f7fa', { r: .9 }), V(0, 2.7, 0), cab, { cast: false });
  EXT.userData.sun = sun;
}
// tela roja
const clothM = std('#d42f3f', { r: .75, x: { side: THREE.DoubleSide } });
const cloth = mesh(new THREE.SphereGeometry(.42, 28, 14, 0, Math.PI * 2, 0, Math.PI * .5), clothM, V(0, .1, 0), EXT, { scale: [1, .55, 1] });
// nieve que cae
function snowPoints(n, size, col, sc) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: .9, depthWrite: false })); pts.frustumCulled = false; sc.add(pts); return pts;
}
const snow = snowPoints(2500, .05, '#ffffff', EXT);
function updSnow(t, center) {
  const p = snow.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = (rnd(i) - .5) * 30 + Math.sin(t * .7 + i) * .3, z = (rnd(i + 9e3) - .5) * 30, y = 12 - ((rnd(i + 5e3) * 12 + t * (.8 + rnd(i) * .6)) % 12);
    p.setXYZ(i, center.x + x, y, center.z + z); }
  p.needsUpdate = true;
}

// ---------- POZO ----------
const POZO = new THREE.Scene();
const rockM = new THREE.MeshStandardMaterial({ map: TX.rock, roughness: .95, side: THREE.BackSide, color: '#ffffff' });
{
  POZO.background = new THREE.Color('#120a06'); POZO.fog = new THREE.Fog('#120a06', 6, 22);
  mesh(new THREE.CylinderGeometry(3.4, 3.4, 60, 48, 30, true), rockM, V(0, 0, 0), POZO, { cast: false });
  POZO.userData.amb = new THREE.AmbientLight('#ffffff', .25); POZO.add(POZO.userData.amb);
  POZO.userData.heat = new THREE.PointLight('#ff5a1a', 0, 30, 1.5); POZO.userData.heat.position.set(0, -6, 0); POZO.add(POZO.userData.heat);
  const spot = new THREE.SpotLight('#d8f6ff', 40, 14, .55, .5, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); POZO.add(spot); POZO.add(spot.target); POZO.userData.spot = spot;
  const fill = new THREE.PointLight('#ffcfa0', 6, 10); fill.position.set(0, 1.5, 2); POZO.add(fill);
  // salientes de roca (anillos) y fósiles
  POZO.userData.rings = []; for (let i = 0; i < 12; i++) POZO.userData.rings.push(mesh(new THREE.TorusGeometry(3.35, .16 + rnd(i) * .12, 6, 48), new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 1 }), V(0, 0, 0), POZO, { rot: [Math.PI / 2, 0, rnd(i)], cast: false }));
  const fosM = std('#bff8ff', { x: { emissive: '#62e6ff', emissiveIntensity: 1.6 } });
  POZO.userData.fossils = []; for (let i = 0; i < 14; i++) { const pts = []; for (let a = 0; a < 11; a += .25) pts.push(V(Math.cos(a) * a * .012, Math.sin(a) * a * .012, 0));
    const f = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .012, 6), fosM, V(0, 0, 0), POZO, { cast: false }); const a = rnd(i) * Math.PI * 2;
    f.userData = { a, base: rnd(i + 7) * 30 }; POZO.userData.fossils.push(f); }
  POZO.userData.embers = snowPoints(600, .05, '#ffb35a', POZO);
  const floor = mesh(new THREE.CircleGeometry(3.4, 40), std('#3a1608', { r: .9, x: { emissive: '#ff3a00', emissiveIntensity: .0 } }), V(0, -30, 0), POZO, { rot: [-Math.PI / 2, 0, 0] });
  POZO.userData.floor = floor;
  const cake = group(V(.6, 0, .3), POZO); mesh(new THREE.CylinderGeometry(.16, .16, .14, 28), std('#c98b4a', { r: .7 }), V(0, .07, 0), cake);
  mesh(new THREE.CylinderGeometry(.165, .165, .04, 28), std('#fff6ee', { r: .5 }), V(0, .15, 0), cake); mesh(new THREE.SphereGeometry(.035, 12, 10), std('#d6303f', { r: .3 }), V(0, .19, 0), cake);
  POZO.userData.cake = cake;
  POZO.userData.steam = []; const stM = std('#ffffff', { r: 1, x: { transparent: true, opacity: .3, depthWrite: false } });
  for (let i = 0; i < 10; i++) POZO.userData.steam.push(mesh(new THREE.SphereGeometry(.18, 12, 10), stM.clone(), V(0, 0, 0), POZO, { cast: false }));
}
function updPozo(t, depth, heat, floorY) {
  const U = POZO.userData;
  TX.rock.offset.y = depth * .35;
  rockM.color.set('#ffffff').lerp(new THREE.Color('#ff7a3a'), heat); rockM.emissive = new THREE.Color('#ff3300').multiplyScalar(heat * .35);
  U.heat.intensity = heat * 60; POZO.fog.color.set('#120a06').lerp(new THREE.Color('#4a1504'), heat); POZO.background = POZO.fog.color;
  U.rings.forEach((r, i) => { r.position.y = ((i * 2.6 - depth * 3.1) % 31 + 31) % 31 - 15; if (floorY !== null && r.position.y < floorY) r.position.y += 31; });
  U.fossils.forEach((f, i) => { const y = ((f.userData.base - depth * 3.1) % 30 + 30) % 30 - 15; const a = f.userData.a;
    f.position.set(Math.cos(a) * 3.3, y, Math.sin(a) * 3.3); f.lookAt(0, y, 0); f.rotation.z += t * .3; f.scale.setScalar(3.2); f.visible = heat < .5; });
  const e = U.embers.geometry.attributes.position; U.embers.material.opacity = heat;
  for (let i = 0; i < e.count; i++) { const a = rnd(i) * 6.28, r = rnd(i + 3) * 3; e.setXYZ(i, Math.cos(a) * r, -8 + ((rnd(i + 7) * 16 + t * (1 + rnd(i) * 2)) % 16), Math.sin(a) * r); }
  e.needsUpdate = true;
  U.floor.visible = floorY !== null; if (floorY !== null) { U.floor.position.y = floorY; U.floor.material.emissiveIntensity = heat * .8; }
}

// ---------- ESTUDIO (prueba real) ----------
const EST = new THREE.Scene();
{
  EST.background = new THREE.Color('#1d1b26'); EST.fog = new THREE.Fog('#1d1b26', 6, 16);
  mesh(new THREE.PlaneGeometry(30, 30), std('#2a2738', { r: .9 }), V(0, 0, 0), EST, { rot: [-Math.PI / 2, 0, 0], cast: false });
  EST.add(new THREE.HemisphereLight('#bfc8ff', '#2a2738', .6));
  const sp = new THREE.SpotLight('#fff2dd', 80, 20, .5, .4, 1.2); sp.position.set(1.5, 6, 4); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); EST.add(sp); sp.target.position.set(0, 1.6, 0); EST.add(sp.target);
  const pol = group(V(0, 2.1, -.3), EST); mesh(new THREE.BoxGeometry(1.5, 1.76, .03), std('#fbfbf7', { r: .6 }), V(0, 0, 0), pol);
  mesh(new THREE.PlaneGeometry(1.5, 1.76), new THREE.MeshStandardMaterial({ map: TX.photo, roughness: .6 }), V(0, 0, .016), pol, { cast: false });
  mesh(new THREE.CylinderGeometry(.03, .03, .02, 12), std('#d6303f'), V(0, .82, .03), pol, { rot: [Math.PI / 2, 0, 0] });
  EST.userData.pol = pol;
}

// ---------- coreografía ----------
let sceneNow = EXT;
function put(sc) { sceneNow = sc; for (const c of [dummy.root, hazel.root, bolt.root]) sc.add(c); hazel.root.visible = sc !== POZO; POZO.userData.cake.visible = false; POZO.userData.steam.forEach(s => s.visible = false); }
function camAt(p, look, fov = 40) { cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...look); }
function screen(obj, off = [0, 0, 0]) { const v = new THREE.Vector3(); obj.getWorldPosition(v); v.add(V(...off)).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const walk = (t, k) => Math.sin(t * 9) * .5 * k;

const SCENES = {
  reveal(lt, d, t) {
    put(EXT); const pull = easeOut((lt - .25) / .7);
    cloth.visible = pull < 1; cloth.position.set(lerp(0, 2.2, pull), lerp(.1, 3.2, pull), lerp(0, -.5, pull)); cloth.rotation.set(pull * 2, pull * 3, pull * 1.5);
    poseHazel(hazel, { pos: [-.8, 0, .25], yaw: .9, armR: lerp(.4, 1.9, pull), fwdR: lerp(1.2, .3, pull), mood: 'excited', look: [.6, -.4], nod: .2 });
    poseDummy(dummy, { t, pos: [.7, 0, .1], yaw: -.8, lean: .25, nod: .35, mood: 'normal', look: [0, -.6], mouth: lt > .6 ? 'o' : 'smile', armL: .2, armR: .2 });
    poseBolt(bolt, { t, pos: [.1, 2.15, .4], pitch: .5 });
    camAt([lerp(.3, .2, lt / d), lerp(1.6, 1.5, lt / d), lerp(7.4, 6.6, lt / d)], [0, 1.05, 0]);
    bigText('12 KM DEEP', W / 2, 330, 120, C.yellow, clamp(lt * 4), -.04, back(lt * 2.5));
  },
  drill(lt, d, t) {
    put(EXT); cloth.visible = false;
    window.__drill.rotation.y = t * 6; window.__beacon.material.emissiveIntensity = Math.sin(t * 6) > 0 ? 3 : .3;
    poseHazel(hazel, { pos: [-1.0, 0, 3.0], yaw: -2.75, armR: lerp(.2, 2.6, easeOut(lt * 2)), fwdR: .3, mood: 'excited', look: [0, .6], nod: -.3, headYaw: .5 });
    poseDummy(dummy, { t, pos: [.15, 0, 3.2], yaw: -2.6, nod: -.45, headYaw: -.6, mood: 'normal', mouth: 'o', look: [0, .7], armL: .15, armR: .15 });
    poseBolt(bolt, { t, pos: [-.4, 2.5, 3.0], yaw: -2.7, pitch: -.3 });
    const k = lt / d; camAt([lerp(1.0, .7, k), lerp(1.2, 1.5, k), lerp(7.6, 7.0, k)], [-4.5, lerp(5.5, 7.5, k), -11], 48);
    const yr = Math.round(lerp(1970, 1989, ease(lt / Math.max(1, d - .6)))); bigText(String(yr), W / 2, 300, 150, '#fff', clamp(lt * 4));
  },
  push(lt, d, t) {
    put(EXT); cloth.visible = false;
    const k = clamp(lt / (d - .5)), fall = clamp((lt - (d - .7)) / .5);
    const x = lerp(-1.1, -.05, ease(k));
    poseDummy(dummy, { t, pos: [x, -fall * 1.2, .05], s: 1 - fall * .85, yaw: lerp(-.3, 0, k), lean: lerp(-.25, -.1, k) + fall * 1.2, mood: 'scared', mouth: 'wobbly', look: [-.6, 0],
      armL: 2.5 + Math.sin(t * 14) * .4, armR: 2.5 - Math.sin(t * 14) * .4, legL: Math.sin(t * 11) * .5, legR: -Math.sin(t * 11) * .5, headYaw: -.5 });
    poseHazel(hazel, { pos: [x - .65, 0, .05], yaw: 1.35, lean: .25, armR: .3, fwdR: 1.45, elR: .1, mood: 'excited', look: [.7, 0], legL: walk(t, .6), legR: -walk(t, .6) });
    poseBolt(bolt, { t, pos: [1.0, 1.9, .5], yaw: -.7, scared: true });
    camAt([.3, 1.5, 7.2], [-.35, 1.05, 0]);
    const [bx, by] = screen(dummy.head, [0, .55, 0]); bubble(Math.min(Math.max(bx, 220), 860), by, 'WHY ME?!', clamp((lt - .3) * 4) * clamp((d - .6 - lt) * 4));
    bigText('WHAT IF...?', W / 2, 330, 96, '#fff', clamp(lt * 3));
  },
  fossils(lt, d, t) {
    put(POZO); const depth = lerp(1, 6.4, easeOut(lt / d)); updPozo(t, depth, 0, null);
    poseDummy(dummy, { t, pos: [0, Math.sin(t * 2) * .1, 0], yaw: t * .4, roll: Math.sin(t * 1.3) * .4, mood: 'normal', mouth: lt > 2.8 ? 'smile' : 'o', look: [.5, 0], armL: 2.7, armR: lt > 2.8 ? 2.2 + Math.sin(t * 10) * .3 : 2.7, legL: .3, legR: -.2 });
    poseBolt(bolt, { t, pos: [-.95, 2.1, -.5], pitch: .7, yaw: .9 });
    const sp = POZO.userData.spot; sp.position.set(-.9, 2.1, -.4); sp.target.position.set(0, .8, 0);
    camAt([1.3, 3.0, 2.2], [0, .7, 0], 62);
    bigText(`-${depth.toFixed(1)} KM`, W - 170, 330, 62, '#fff', .95);
  },
  heat(lt, d, t) {
    put(POZO); const k = lt / d, depth = lerp(6.4, 11, k); updPozo(t, depth, k * .7, null);
    poseDummy(dummy, { t, pos: [0, Math.sin(t * 2) * .1, 0], yaw: t * .5, roll: Math.sin(t * 1.5) * .3, mood: 'squint', mouth: 'wobbly', glow: k * .35, sweat: clamp(k * 1.5), armL: 2.6, armR: 2.6, legL: .2, legR: -.3 });
    poseBolt(bolt, { t, pos: [.95, 2.1, -.5], pitch: .7, yaw: -.9, fog: clamp(k * 1.3) });
    POZO.userData.spot.position.set(.9, 2.1, -.4); POZO.userData.spot.target.position.set(0, .8, 0);
    camAt([-1.3, 2.9, 2.2], [0, .75, 0], 62);
    bigText(`${Math.round(lerp(120, 170, k))}°C`, 210, 330, 70, '#ffd0a0', 1); bigText(`-${depth.toFixed(1)} KM`, W - 170, 330, 62, '#fff', .95);
  },
  bottom(lt, d, t) {
    put(POZO); updPozo(t, 12.3, 1, 0);
    const land = clamp((lt - .2) / .2), sq = land < 1 ? 0 : Math.max(0, .5 - (lt - .4) * 2) * Math.cos((lt - .4) * 25);
    poseDummy(dummy, { t, pos: [0, lerp(3, 0, easeOut(land)), 0], squash: sq, mood: lt > 2.4 ? 'scared' : 'squint', mouth: lt > 2.4 ? 'o' : 'wobbly', glow: .8, sweat: 1, armL: .6, armR: .6, look: [.6, -.3], headYaw: lt > 1.6 ? .6 : 0 });
    const ck = clamp((lt - 1.4) / 1.2); POZO.userData.cake.scale.set(1, Math.max(.01, ck), 1); POZO.userData.cake.visible = ck > 0;
    POZO.userData.steam.forEach((s, i) => { s.visible = true; const k = (t * .7 + i / 10) % 1; s.position.set(Math.sin(i * 2) * .3, 1.6 + k * 2.5, Math.cos(i * 2) * .3); s.scale.setScalar(.6 + k * 1.6); s.material.opacity = .35 * (1 - k); });
    poseBolt(bolt, { t, pos: [-.9, 2.3, -.6], pitch: .7, yaw: .9, fog: 1, crack: lt > 1 });
    POZO.userData.spot.position.set(-.9, 2.3, -.5); POZO.userData.spot.target.position.set(0, 0, 0);
    camAt([1.3, 1.7, 2.3], [.25, .65, 0], 58);
    bigText('180°C', W / 2, 360, 170, '#ffe1b0', clamp(lt * 3), Math.sin(t * 30) * .01, back(lt * 2));
  },
  stuck(lt, d, t) {
    put(EXT); cloth.visible = false; POZO.userData.cake.visible = false;
    poseDummy(dummy, { t, pos: [-.32, 0, .02], yaw: .25, legR: .55, kneeR: .5, mood: 'normal', mouth: 'flat', look: [.4, -.6], nod: .3, armL: .3, armR: .5, lean: -.05 });
    const fp = easeOut((lt - .6) * 2);
    poseHazel(hazel, { pos: [-1.25, 0, .3], yaw: .5, armR: lerp(.2, .35, fp), fwdR: lerp(.1, 2.7, fp), elR: lerp(.2, 1.9, fp), nod: .25 * fp, mood: 'annoyed', look: [0, -.5] });
    poseBolt(bolt, { t, pos: [.6, .55, .35], yaw: -.9, pitch: .2, tape: .5 * easeOut((lt - .3) * 1.5), tapeAng: -.15 });
    camAt([.3, 1.35, 6.0], [-.45, .85, 0]);
    if (lt < .25) { ctx.fillStyle = `rgba(255,255,255,${1 - lt * 4})`; ctx.fillRect(0, 0, W, H); }
    bigText('ONLY', 800, 760, 64, '#fff', clamp((lt - 1.2) * 4)); bigText('23 CM', 800, 860, 110, C.yellow, clamp((lt - 1.2) * 4), .05, back((lt - 1.2) * 2));
  },
  proof(lt, d, t) {
    put(EST); const a = easeOut(lt * 2.5);
    EST.userData.pol.position.y = lerp(1.2, 2.1, a); EST.userData.pol.rotation.set(0, Math.sin(t * .8) * .12, -.05 * a);
    poseHazel(hazel, { pos: [-.85, 0, .9], yaw: .5, write: lt / d, look: [.3, -.4], nod: .2 });
    poseDummy(dummy, { t, pos: [.85, 0, .9], yaw: -.5, s: .85, thumb: true, armR: 2.6, elR: .3, mood: 'happy', mouth: 'smile' });
    poseBolt(bolt, { t, pos: [.75, 3.0, .5], yaw: -.4, s: .8 });
    camAt([0, 1.9, 8.4], [0, 1.55, 0], 40);
    bigText('REAL PROOF', W / 2, 300, 110, '#5dff9a', clamp(lt * 3), -.03, back(lt * 2));
  },
  loop(lt, d, t) {
    put(EXT); const k = clamp(lt / d), back1 = easeOut(k * 1.6);
    cloth.visible = true; cloth.position.set(lerp(2.2, 0, back1), lerp(3.2, .1, back1), lerp(-.5, 0, back1)); cloth.rotation.set((1 - back1) * 2, (1 - back1) * 3, (1 - back1) * 1.5);
    const w1 = easeOut(k * 1.5);
    poseHazel(hazel, { pos: [lerp(-2.6, -.8, w1), 0, .25], yaw: lerp(1.5, .9, w1), armR: .4, fwdR: 1.2, mood: 'excited', look: [.6, -.4], nod: .2, legL: walk(t, 1 - w1), legR: -walk(t, 1 - w1) });
    poseDummy(dummy, { t, pos: [lerp(2.6, .7, w1), 0, .1], yaw: lerp(-1.5, -.8, w1), lean: .25 * w1, nod: .35 * w1, mood: 'normal', look: [0, -.6 * w1], legL: walk(t, 1 - w1), legR: -walk(t, 1 - w1), armL: .2, armR: .2 });
    poseBolt(bolt, { t, pos: [.1, 2.15, .4], pitch: .5 });
    camAt([.2, 1.5, 6.6].map((v, i) => lerp(v, [.3, 1.6, 7.4][i], k)), [0, 1.05, 0]);
  },
};

window.render = function (t) {
  const L = TL.lineas; let i = 0;
  for (let j = 0; j < L.length; j++) if (t >= L[j].inicio - (L[j].pausa_antes || 0) - .05) i = j;
  const line = L[i], start = i === 0 ? 0 : line.inicio - (line.pausa_antes || 0) - .05;
  const next = i + 1 < L.length ? L[i + 1].inicio - (L[i + 1].pausa_antes || 0) - .05 : TL.total;
  const lt = t - start, d = next - start;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  // la escena dibuja su texto en ctx: primero calculamos poses (sin texto), luego 3D, luego 2D
  const draw = SCENES[line.escena] || SCENES.reveal;
  const fns = []; const real = { bigText, bubble }; window.bigText = (...a) => fns.push(() => real.bigText(...a)); window.bubble = (...a) => fns.push(() => real.bubble(...a));
  const fillRect = ctx.fillRect.bind(ctx); const flashes = []; ctx.fillRect = (...a) => flashes.push([ctx.fillStyle, a]);
  draw(lt, d, t);
  ctx.fillRect = fillRect; window.bigText = real.bigText; window.bubble = real.bubble;
  if (sceneNow === EXT) { updSnow(t, cam.position); const s = EXT.userData.sun; s.target.position.set(dummy.root.position.x * .5, 0, 0); s.position.set(s.target.position.x + 6, 12, 8); }
  R.render(sceneNow, cam);
  ctx.drawImage(gl, 0, 0, W, H);
  flashes.forEach(([st, a]) => { ctx.fillStyle = st; fillRect(...a); });
  if (i > 0 && lt < .12 && line.escena !== 'stuck') { ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - lt / .12)})`; ctx.fillRect(0, 0, W, H); }
  fns.forEach(f => f());
  const sB = L.find(x => x.escena === 'bottom'), sS = L.find(x => x.escena === 'stuck');
  let val = 0, pop = 0, rew = false;
  if (sB && t >= sB.inicio + 2.5) { val = 1; pop = Math.max(0, 1 - (t - sB.inicio - 2.5) * 3); }
  if (sS && t >= sS.inicio + 1.5) { val = 0; rew = t < sS.inicio + 2.6; pop = rew ? .2 : 0; }
  lives(val, pop, rew);
  if (sS && t >= sS.inicio + 1.6 && t < sS.inicio + 5) bigText("(HE DIDN'T FIT)", 205, 300, 34, '#7fd3ff', 1);
  captions(t >= line.inicio - .05 ? line : null, t, 1660);
};
let TL = null; window.setTimeline = tl => { TL = tl; };
window.__ready = true;

// ---------- MARCA: foto de perfil y banner ----------
const MARCA = new THREE.Scene();
{
  MARCA.background = canvasTex(1024, 1024, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h * .45, 50, w / 2, h / 2, w * .75); gr.addColorStop(0, '#7a5cf0'); gr.addColorStop(1, '#241a4f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = .08; for (let r = 80; r < w; r += 90) { g.lineWidth = 34; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h * .45, r, 0, 7); g.stroke(); }
  });
  MARCA.add(new THREE.HemisphereLight('#e6e0ff', '#3a2f6b', 1.3));
  const key = new THREE.DirectionalLight('#fff4e0', 2.6); key.position.set(3, 5, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); MARCA.add(key);
  const rim = new THREE.DirectionalLight('#9fd8ff', 2.0); rim.position.set(-4, 3, -4); MARCA.add(rim);
  const floor = mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity: .35 }), V(0, 0, 0), MARCA, { rot: [-Math.PI / 2, 0, 0], cast: false });
  MARCA.userData.floor = floor;
  const capG = group(V(0, 0, 0), MARCA); MARCA.userData.cap = capG;
  mesh(new THREE.CylinderGeometry(.24, .26, .1, 32), new THREE.MeshStandardMaterial({ map: TX.rust, roughness: .8, metalness: .3 }), V(0, .05, 0), capG);
  mesh(new THREE.CylinderGeometry(.115, .115, .02, 32), std('#0b0806', { r: 1 }), V(0, .1, 0), capG);
}
window.renderStill = function (kind) {
  const [w, h] = kind === 'avatar' ? [1024, 1024] : [2560, 1440];
  R.setSize(w, h, false); gl.width = w; gl.height = h; out.width = w; out.height = h;
  cam.aspect = w / h; cam.updateProjectionMatrix();
  for (const c of [dummy.root, hazel.root, bolt.root]) MARCA.add(c); hazel.root.visible = true;
  const t = 1.3;
  if (kind === 'avatar') {
    MARCA.userData.cap.visible = false;
    poseDummy(dummy, { t, pos: [0, 0, 0], yaw: -.15, mood: 'normal', mouth: 'open', look: [.1, .1], armR: 2.4, elR: .4, armL: .3, headRoll: .08 });
    poseHazel(hazel, { pos: [-.62, 0, -.45], yaw: .55, mood: 'excited', look: [.6, .3], armR: 1.2, fwdR: .5, s: 1.08 });
    poseBolt(bolt, { t: .2, pos: [.55, 1.95, .25], yaw: -.5, pitch: .1, s: 1.05 });
    camAt([.05, 1.55, 3.7], [0, 1.5, 0], 36);
  } else {
    MARCA.userData.cap.visible = true; MARCA.userData.cap.position.set(-1.35, 0, .7);
    poseHazel(hazel, { pos: [-3.35, 0, .2], yaw: .7, mood: 'excited', look: [.7, .2], armR: 1.7, fwdR: .9, elR: .1 });
    poseDummy(dummy, { t, pos: [-2.3, 0, .35], yaw: .2, mood: 'normal', mouth: 'open', look: [.4, 0], thumb: true, armR: 2.6, elR: .3, armL: .25 });
    poseBolt(bolt, { t: .2, pos: [-1.4, 1.75, .3], yaw: -.4, s: 1.05 });
    camAt([0, 1.3, 14], [0, 1.3, 0], 30);
  }
  R.render(MARCA, cam);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.drawImage(gl, 0, 0, w, h);
  if (kind === 'banner') {
    const tx = w / 2 + 330;
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '900 150px Inter'; ctx.lineWidth = 30; ctx.strokeStyle = '#1d1b26'; ctx.strokeText('DUMMY', tx, h / 2 - 105); ctx.fillStyle = '#ffcc1f'; ctx.fillText('DUMMY', tx, h / 2 - 105);
    ctx.font = '900 112px Inter'; ctx.strokeText('TRIES IT', tx, h / 2 + 15); ctx.fillStyle = '#ffffff'; ctx.fillText('TRIES IT', tx, h / 2 + 15);
    ctx.font = '700 44px Inter'; ctx.lineWidth = 12; ctx.strokeText("He tries it so you don't have to.", tx, h / 2 + 118); ctx.fillStyle = '#d9d0ff'; ctx.fillText("He tries it so you don't have to.", tx, h / 2 + 118);
    ctx.restore();
  }
  return out.toDataURL('image/png');
};
