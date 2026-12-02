// INSERTOS: biblioteca de planos que se intercalan dentro de cada frase (ver PLANOS en nucleo.js).
// Cada uno tiene su propio decorado y cambia de colores, objetos, ángulo y texto con la "semilla" del plano (gid),
// así un largo de 8 min tiene ~150 planos distintos en vez de repetir siempre los mismos.
//   texto: true → enseña la cifra/palabra clave de la frase (claveDe en nucleo.js)
//   tono: emociones del guion para las que encaja mejor
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, WHITE, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, walk, HORIZ, INSERTOS } from './nucleo.js';
import { LAB, setMonitor, casco } from './entornos.js';

// ---------- utilidades ----------
const PAL = [ // fondo arriba, fondo abajo, acento, acento 2
  ['#ff8a5c', '#5a1f3a', '#ffcc1f', '#58e1ff'], ['#58e1ff', '#1a2a6b', '#ffcc1f', '#ff5d8f'], ['#7a5cf0', '#1d1240', '#5dff9a', '#ffcc1f'],
  ['#5dff9a', '#0f3a3a', '#ff5d8f', '#ffffff'], ['#ffcc1f', '#8a2a12', '#1d1b26', '#58e1ff'], ['#ff5d8f', '#2a0f3a', '#58e1ff', '#ffcc1f'],
  ['#9fd8ff', '#2f4f8f', '#ff8a5c', '#ffffff'], ['#c9f26b', '#2a4a12', '#7a5cf0', '#ffcc1f'], ['#ffb36b', '#3a2210', '#5dff9a', '#58e1ff'],
  ['#e8e4ff', '#4a4466', '#ff5d5d', '#ffcc1f'],
];
const pal = gid => PAL[Math.floor(rnd(gid * 3.3 + .7) * PAL.length) % PAL.length];
const R = (gid, k) => rnd(gid * 13.7 + k * 1.91);
const cm = (p, look, fh, fv) => camAt(p, look, HORIZ ? fh : fv);
const dist = v => HORIZ ? v : v * 1.45; // en vertical hay que alejarse para que quepa lo mismo
function gradTex(top, bot, w = 512, h = 512) { return canvasTex(w, h, (g) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${.025 * rnd(i)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); } }); }
const GRADS = PAL.map(p => gradTex(p[0], p[1]));
const gradDe = gid => GRADS[PAL.indexOf(pal(gid))];
// textura de lienzo que se redibuja solo cuando cambia la clave
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { c, g: c.getContext('2d'), t, key: null, upd(key, draw) { if (this.key === key) return; this.key = key; draw(this.g, w, h); t.needsUpdate = true; } }; }
function T(g, s, x, y, size, col = '#fff', align = 'center', font = 'Inter', weight = 900) { g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); }
function fit(g, s, maxW, size, weight = 900) { g.font = `${weight} ${size}px Inter`; const w = g.measureText(s).width; return w > maxW ? size * maxW / w : size; }
const MOOD = { // emoción del guion → cara y brazos de Dummy
  sorpresa: { mood: 'scared', mouth: 'o', armL: 1.1, armR: 1.1, elL: 1.9, elR: 1.9, fwdL: .6, fwdR: .6 },
  miedo: { mood: 'scared', mouth: 'wobbly', armL: 2.4, armR: 2.4, elL: 2.2, elR: 2.2, sweat: 1 },
  tension: { mood: 'squint', mouth: 'wobbly', armL: .4, armR: .4, sweat: .6 },
  humor: { mood: 'happy', mouth: 'open', armR: 2.6, elR: .3, thumb: true },
  emocion: { mood: 'happy', mouth: 'open', armL: 2.7, armR: 2.7, elL: .3, elR: .3 },
  revelacion: { mood: 'scared', mouth: 'o', armL: .3, armR: .3, nod: -.15 },
  misterio: { mood: 'squint', mouth: 'flat', armR: 1.2, fwdR: 1.3, elR: 2.3, headRoll: .15 },
  normal: { mood: 'normal', mouth: 'smile', armL: .2, armR: .2 },
};
const caraDe = line => MOOD[line.emo] || MOOD.normal;
function luces(sc, amb = .7) { sc.add(new THREE.HemisphereLight('#f0ecff', '#3a3550', amb)); const k = new THREE.DirectionalLight('#fff4e6', 2.2); k.position.set(3, 6, 5); k.castShadow = true; k.shadow.mapSize.set(2048, 2048);
  Object.assign(k.shadow.camera, { left: -6, right: 6, top: 6, bottom: -3, near: .5, far: 25 }); k.shadow.bias = -.0005; sc.add(k); return k; }
function suelo(sc, col = '#3a3550', size = 40) { return mesh(new THREE.PlaneGeometry(size, size), std(col, { r: .8 }), V(0, 0, 0), sc, { rot: [-Math.PI / 2, 0, 0], cast: false }); }
function marca2d(fn) { window.despues(() => { ctx.save(); fn(); ctx.restore(); }); }

// ---------- 1. REACCIÓN: primer plano de Dummy con fondo de color y formas flotando ----------
const REA = new THREE.Scene(); const rea = {};
{ rea.bg = mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ map: GRADS[0], side: THREE.BackSide, toneMapped: false }), V(0, 0, 0), REA, { cast: false });
  luces(REA, 1.0); const rim = new THREE.DirectionalLight('#ffffff', 2.5); rim.position.set(-3, 3, -4); REA.add(rim);
  const geos = [new THREE.IcosahedronGeometry(.25), new THREE.TorusGeometry(.22, .07, 10, 24), new THREE.BoxGeometry(.32, .32, .32), new THREE.OctahedronGeometry(.26), new THREE.ConeGeometry(.2, .4, 5)];
  rea.mats = [std('#ffcc1f', { r: .4 }), std('#58e1ff', { r: .4 })];
  rea.shapes = []; for (let i = 0; i < 26; i++) rea.shapes.push(mesh(geos[i % geos.length], rea.mats[i % 2], V(0, 0, 0), REA, { cast: false })); }
INSERTOS.reaccion = { tono: ['sorpresa', 'miedo', 'humor', 'tension', 'revelacion'], fn(lt, d, t, line, i, gid) {
  put(REA, { hazel: false, bolt: false }); const P = pal(gid); rea.bg.material.map = gradDe(gid);
  rea.mats[0].color.set(P[2]); rea.mats[1].color.set(P[3]);
  rea.shapes.forEach((s, j) => { const a = R(gid, j) * 6.28, r = 2.5 + R(gid, j + 50) * 4; s.position.set(Math.cos(a) * r, .4 + R(gid, j + 9) * 3.6 + Math.sin(t * .8 + j) * .15, -2 - R(gid, j + 3) * 6 + Math.sin(a) * 1.5); s.rotation.set(t * .4 + j, t * .3 + j * 2, 0); });
  const c = caraDe(line), shake = line.emo === 'miedo' || line.emo === 'tension' ? Math.sin(t * 40) * .01 : 0;
  poseDummy(dummy, { t, pos: [shake, 0, 0], yaw: (R(gid, 1) - .5) * .5, look: [(R(gid, 2) - .5) * .6, .1], ...c, headRoll: (c.headRoll || 0) + Math.sin(t * 2) * .05 });
  const side = R(gid, 4) > .5 ? 1 : -1, k = lt / d, low = R(gid, 5) > .6;
  cm([side * (.5 + R(gid, 6) * .5), low ? 1.4 : 1.9, dist(lerp(2.3, 1.9, k))], [0, low ? 1.75 : 1.68, 0], 34, 40);
} };

// ---------- 2. PIZARRA: el profesor escribe la cifra en la pizarra ----------
const PIZ = new THREE.Scene(); const piz = { lz: lienzo(1024, 512) };
{ PIZ.background = new THREE.Color('#2a2638');
  const wall = canvasTex(512, 512, (g, w, h) => { noise(g, w, h, '#6d6390', 2500, .05, 2); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); }, [6, 2]);
  piz.wallM = new THREE.MeshStandardMaterial({ map: wall, roughness: .9 });
  mesh(new THREE.PlaneGeometry(20, 7), piz.wallM, V(0, 3.5, -1.2), PIZ, { cast: false }); suelo(PIZ, '#4a3a30');
  luces(PIZ, .8);
  mesh(new THREE.BoxGeometry(4.3, 2.3, .1), std('#7a5434', { r: .8 }), V(0, 2.25, -1.12), PIZ);
  mesh(new THREE.PlaneGeometry(4.0, 2.0), new THREE.MeshStandardMaterial({ map: piz.lz.t, roughness: .95 }), V(0, 2.25, -1.06), PIZ, { cast: false });
  mesh(new THREE.BoxGeometry(4.0, .06, .18), std('#7a5434'), V(0, 1.15, -1.0), PIZ);
  for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.015, .015, .12, 8), WHITE, V(-1.2 + k * .15, 1.2, -.98), PIZ, { rot: [0, 0, Math.PI / 2] });
  piz.posters = []; for (let k = 0; k < 4; k++) piz.posters.push(mesh(new THREE.PlaneGeometry(.7, .95), std('#ffffff'), V(k < 2 ? -3.3 - k * .9 : 3.3 + (k - 2) * .9, 2.4, -1.15), PIZ, { cast: false }));
  piz.desk = group(V(2.6, 0, .6), PIZ); mesh(new THREE.BoxGeometry(1.4, .08, .7), std('#6a4b35'), V(0, .8, 0), piz.desk);
  for (const x of [-.6, .6]) mesh(new THREE.BoxGeometry(.06, .8, .6), std('#3e3a52'), V(x, .4, 0), piz.desk);
  piz.books = []; for (let k = 0; k < 5; k++) piz.books.push(mesh(new THREE.BoxGeometry(.12, .3, .22), std('#c23b2b'), V(-.4 + k * .14, .99, 0), piz.desk));
  mesh(new THREE.SphereGeometry(.16, 20, 14), std('#3f7fd6'), V(.45, 1.05, 0), piz.desk); }
const DOODLE = [
  (g, w, h, k) => { g.beginPath(); g.moveTo(140, 400); g.lineTo(140 + 740 * k, 400); g.stroke(); },
  (g, w, h, k) => { g.beginPath(); g.ellipse(w / 2, 230, 400, 150, 0, 0, 6.28 * k); g.stroke(); },
  (g, w, h, k) => { for (let j = 0; j < 5; j++) if (k > j / 5) { const hh = 40 + j * 45; g.strokeRect(160 + j * 150, 470 - hh, 90, hh); } },
  (g, w, h, k) => { g.beginPath(); for (let x = 0; x < 760 * k; x += 6) { const y = 430 + Math.sin(x * .03) * 30; x ? g.lineTo(130 + x, y) : g.moveTo(130, y); } g.stroke(); },
  (g, w, h, k) => { g.beginPath(); g.arc(880, 120, 70, 0, 6.28 * k); g.stroke(); g.beginPath(); g.moveTo(820, 200); g.lineTo(820 - 100 * k, 300); g.stroke(); },
  (g, w, h, k) => { T(g, '= ?', 870, 390, 90 * Math.min(1, k * 2), '#f4f4f4', 'center', 'Inter', 700); },
];
INSERTOS.pizarra = { texto: true, tono: ['normal', 'revelacion', 'misterio'], fn(lt, d, t, line, i, gid, clave) {
  put(PIZ); const P = pal(gid), k = clamp(lt / (d * .7)), dood = Math.floor(R(gid, 1) * DOODLE.length);
  piz.wallM.color.set(P[0]).lerp(new THREE.Color('#8a84a0'), .55);
  piz.posters.forEach((p, j) => p.material.color.set(PAL[(gid + j) % PAL.length][j % 2 ? 2 : 0]));
  piz.books.forEach((b, j) => { b.material.color.set(PAL[(gid * 3 + j) % PAL.length][2]); b.scale.y = .7 + R(gid, j + 20) * .5; });
  const lz = piz.lz, s = String(clave || '?'), q = Math.floor(k * 24);
  lz.upd(gid + ':' + q, (g, w, h) => { g.fillStyle = '#1f3d33'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 400; j++) { g.fillStyle = `rgba(255,255,255,${.04 * rnd(j)})`; g.fillRect(rnd(j + 1) * w, rnd(j + 2) * h, 40 * rnd(j + 3), 3); }
    const n = Math.ceil(s.length * clamp(k * 1.4)), size = fit(g, s, 820, 170, 700);
    g.save(); g.translate(w / 2, 230); g.rotate(-.03); T(g, s.slice(0, n), 0, 0, size, '#f4f4f4', 'center', 'Inter', 700); g.restore();
    g.strokeStyle = 'rgba(244,244,244,.9)'; g.lineWidth = 7; g.lineCap = 'round'; DOODLE[dood](g, w, h, clamp(k * 1.4 - .3)); });
  const writing = k < 1, hx = lerp(-1.3, 1.1, clamp(k * 1.4));
  poseHazel(hazel, { pos: [writing ? hx - .45 : -1.5, 0, -.45], yaw: writing ? Math.PI - .3 : .6, armR: writing ? 2.3 + Math.sin(t * 14) * .1 : .3, fwdR: writing ? .4 : 1.2, elR: .2, look: [0, .3], mood: writing ? 'normal' : 'excited', write: 0 });
  const c = caraDe(line);
  poseDummy(dummy, { t, pos: [1.6, 0, 1.0], yaw: -.6, s: .85, mood: c.mood, mouth: c.mouth, look: [-.6, .4], nod: Math.sin(t * 5) * .05 - .1, armL: .2, armR: .2 });
  poseBolt(bolt, { t, pos: [-2.2, 2.6, .6], yaw: .5, pitch: .2, s: .8 });
  const v = Math.floor(R(gid, 2) * 3);
  if (v === 0) cm([lerp(-.4, .2, lt / d), 1.9, dist(5.4)], [0, 1.8, -1], 40, 52);
  else if (v === 1) cm([2.4, 1.6, dist(3.4)], [-.2, 2.0, -1], 42, 55);
  else cm([-1.8, 1.5, dist(2.6)], [.6, 2.2, -1.1], 46, 58);
} };

// ---------- 3. VISOR: lo que graba Bolt (cámara en mano, REC, marcos) ----------
INSERTOS.visor = { tono: ['humor', 'normal', 'emocion'], fn(lt, d, t, line, i, gid) {
  put(LAB); setMonitor(null, t); const spot = Math.floor(R(gid, 1) * 4);
  const spots = [[-3.1, -1.4], [3.6, -1.4], [.9, -1.8], [-1.5, .6]], [x, z] = spots[spot], c = caraDe(line);
  const act = Math.floor(R(gid, 2) * 4);
  const o = act === 0 ? { armR: 2.6 + Math.sin(t * 10) * .4, elR: .4, mood: 'happy', mouth: 'open' } : act === 1 ? { thumb: true, armR: 2.6, elR: .3, mood: 'happy', mouth: 'smile' }
    : act === 2 ? { ...c, lean: .1 } : { mood: 'squint', mouth: 'flat', armL: .9, armR: .9, fwdL: 1.2, fwdR: 1.2, elL: 2.2, elR: 2.2 };
  poseDummy(dummy, { t, pos: [x, 0, z + .8], yaw: (R(gid, 3) - .5) * .6, look: [0, .1], ...o });
  poseHazel(hazel, { pos: [x + (R(gid, 4) > .5 ? 1.3 : -1.3), 0, z + .2], yaw: R(gid, 5) * 2 - 1, write: (t * .3) % 1, look: [.2, -.5], nod: .3 });
  bolt.root.visible = false;
  const hx = Math.sin(t * 7.1) * .02 + Math.sin(t * 2.3) * .03, hy = Math.sin(t * 6.3) * .02;
  cm([x + .3 + hx, 1.8 + hy, z + dist(3.6)], [x, 1.35, z + .8], 44, 56);
  const rec = Math.floor(t * 2) % 2 === 0;
  marca2d(() => { const m = HORIZ ? 50 : 70, L = 90; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
    for (const [px, py, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { ctx.beginPath(); ctx.moveTo(px, py + sy * L); ctx.lineTo(px, py); ctx.lineTo(px + sx * L, py); ctx.stroke(); }
    if (rec) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(m + 50, m + 50, 16, 0, 7); ctx.fill(); }
    ctx.font = '800 38px Inter'; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText('REC', m + 80, m + 52);
    const s = Math.floor(t), tc = `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}:${String(Math.floor(t * 30) % 30).padStart(2, '0')}`;
    ctx.textAlign = 'right'; ctx.fillText(tc, W - m - 20, m + 52); ctx.fillText('BOLT CAM ' + (1 + gid % 4), W - m - 20, HORIZ ? H - m - 50 : H - m - 330);
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; ctx.strokeRect(W / 2 - 40, H / 2 - 40, 80, 80); });
} };

// ---------- 4. TARJETA: la cifra en un panel gigante sobre un escenario con focos ----------
const TAR = new THREE.Scene(); const tar = { lz: lienzo(1024, 512) };
{ tar.bg = mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.MeshBasicMaterial({ map: GRADS[1], side: THREE.BackSide, toneMapped: false }), V(0, 0, 0), TAR, { cast: false });
  tar.floor = mesh(new THREE.CircleGeometry(12, 64), std('#1d1b26', { r: .25, m: .4 }), V(0, 0, 0), TAR, { rot: [-Math.PI / 2, 0, 0], cast: false });
  tar.ring = mesh(new THREE.TorusGeometry(2.6, .05, 8, 80), std('#ffcc1f', { x: { emissive: '#ffcc1f', emissiveIntensity: 1.5 } }), V(0, .02, 0), TAR, { rot: [Math.PI / 2, 0, 0], cast: false });
  luces(TAR, .6);
  tar.spots = [0, 1].map(k => { const s = new THREE.SpotLight('#ffffff', 60, 18, .45, .5, 1.2); s.position.set(k ? 3 : -3, 6, 3); TAR.add(s); TAR.add(s.target); s.target.position.set(0, 1.5, 0); return s; });
  tar.panel = group(V(0, 2.4, -.6), TAR);
  mesh(new THREE.BoxGeometry(3.6, 1.8, .12), INK, V(0, 0, 0), tar.panel);
  mesh(new THREE.PlaneGeometry(3.45, 1.65), new THREE.MeshBasicMaterial({ map: tar.lz.t, toneMapped: false }), V(0, 0, .065), tar.panel, { cast: false });
  tar.dots = []; for (let k = 0; k < 30; k++) tar.dots.push(mesh(new THREE.SphereGeometry(.03, 8, 6), std('#fff', { x: { emissive: '#ffffff', emissiveIntensity: 1 } }), V(0, 0, 0), TAR, { cast: false })); }
INSERTOS.tarjeta = { texto: true, tono: ['sorpresa', 'revelacion', 'emocion'], fn(lt, d, t, line, i, gid, clave) {
  put(TAR); const P = pal(gid); tar.bg.material.map = gradDe(gid);
  tar.ring.material.color.set(P[2]); tar.ring.material.emissive.set(P[2]); tar.spots[0].color.set(P[3]); tar.spots[1].color.set(P[2]);
  const s = String(clave || '?');
  tar.lz.upd(gid + s, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, P[1]); gr.addColorStop(1, '#0c0a14'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = P[2]; g.lineWidth = 14; g.strokeRect(20, 20, w - 40, h - 40);
    for (let j = 0; j < 14; j++) { g.fillStyle = `rgba(255,255,255,.05)`; g.fillRect(0, j * 40, w, 2); }
    const size = fit(g, s, 880, 230); g.lineJoin = 'round'; g.font = `900 ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = size * .14; g.strokeStyle = '#1d1b26'; g.strokeText(s, w / 2, h / 2 + 8);
    T(g, s, w / 2, h / 2 + 8, size, P[2]); });
  const k = easeOut(clamp(lt * 2.2)); tar.panel.position.y = lerp(4.5, 2.4, k); tar.panel.rotation.set(0, Math.sin(t * .7) * .12 + (1 - k) * 1.5, 0); tar.panel.scale.setScalar(lerp(.4, 1, k));
  tar.dots.forEach((o, j) => o.position.set((R(gid, j) - .5) * 8, ((R(gid, j + 40) * 6 + t * .4) % 6), -1 - R(gid, j + 80) * 4));
  const side = R(gid, 1) > .5 ? 1 : -1, c = caraDe(line);
  poseDummy(dummy, { t, pos: [side * 1.9, 0, .6], yaw: -side * .5, armR: side > 0 ? 2.3 : .2, armL: side < 0 ? 2.3 : .2, fwdR: .5, fwdL: .5, elR: .2, elL: .2, mood: c.mood, mouth: c.mouth, look: [-side * .5, .6] });
  poseBolt(bolt, { t, pos: [-side * 2.3, 2.0, 1.2], yaw: side * .6, pitch: -.1 });
  const a = (R(gid, 2) - .5) * .9 + Math.sin(t * .2) * .05;
  cm([Math.sin(a) * dist(7.2), 1.5 + R(gid, 3) * 1.2, Math.cos(a) * dist(7.2)], [0, 1.8, 0], 40, 52);
} };

// ---------- 5. ESCALA: columnas que crecen hasta la cifra, Dummy diminuto mirando arriba ----------
const ESC = new THREE.Scene(); const esc = { cols: [], lz: lienzo(1024, 256) };
{ esc.bg = mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.MeshBasicMaterial({ map: GRADS[2], side: THREE.BackSide, toneMapped: false }), V(0, 0, 0), ESC, { cast: false });
  esc.floor = suelo(ESC, '#2a2738', 80); luces(ESC, .9);
  const grid = canvasTex(256, 256, (g, w) => { g.fillStyle = '#2a2738'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3; g.strokeRect(0, 0, w, w); }, [40, 40]); esc.floor.material.map = grid;
  for (let k = 0; k < 7; k++) esc.cols.push(mesh(new THREE.BoxGeometry(1, 1, 1), std('#ffcc1f', { r: .4 }), V(0, 0, 0), ESC));
  esc.label = mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: esc.lz.t, transparent: true, toneMapped: false }), V(0, 0, 0), ESC, { cast: false }); }
INSERTOS.escala = { texto: true, tono: ['sorpresa', 'tension', 'emocion'], fn(lt, d, t, line, i, gid, clave) {
  put(ESC, { hazel: false }); const P = pal(gid); esc.bg.material.map = gradDe(gid);
  const n = 3 + Math.floor(R(gid, 1) * 5), k = easeOut(clamp(lt / (d * .8))), top = 3 + R(gid, 2) * 4;
  esc.cols.forEach((c, j) => { c.visible = j < n; const hgt = Math.max(.01, (top * (j + 1) / n) * k); c.scale.set(.8, hgt, .8); c.position.set(-n * .55 + j * 1.1 + 1.2, hgt / 2, -1.2);
    c.material.color.set(j === n - 1 ? P[2] : '#8a84a0'); });
  const s = String(clave || '?');
  esc.lz.upd(gid + s, (g, w, h) => { g.clearRect(0, 0, w, h); const size = fit(g, s, 980, 170); g.lineJoin = 'round'; g.font = `900 ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = size * .18; g.strokeStyle = '#1d1b26'; g.strokeText(s, w / 2, h / 2); T(g, s, w / 2, h / 2, size, '#fff'); });
  const last = esc.cols[n - 1]; esc.label.position.set(last.position.x, top * k + .8, -1.2); esc.label.scale.setScalar(HORIZ ? 1 : .8);
  const c = caraDe(line);
  poseDummy(dummy, { t, pos: [-n * .55 - .2, 0, .4], yaw: .5, s: .55, mood: c.mood === 'normal' ? 'scared' : c.mood, mouth: 'o', look: [.6, 1], nod: -.5, armL: .3, armR: .3 });
  poseBolt(bolt, { t, pos: [-n * .55 + .6, .9 + k * top * .6, .4], yaw: -.3, pitch: -.4, s: .6, scared: k > .9 });
  cm([-n * .55 - 2.2 + R(gid, 3), .5, dist(4.6)], [0, top * .45, -1.2], 50, 62);
} };

// ---------- 6. CUADERNO: la mesa del profesor vista desde arriba, el lápiz escribe la cifra ----------
const CUA = new THREE.Scene(); const cua = { lz: lienzo(1024, 768), notes: [] };
{ CUA.background = new THREE.Color('#1d1b26');
  const wood = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8a5a34'; g.fillRect(0, 0, w, h); for (let j = 0; j < 90; j++) { g.strokeStyle = `rgba(${rnd(j) > .5 ? '60,30,10' : '170,110,60'},.35)`; g.lineWidth = 2 + rnd(j) * 4; g.beginPath(); const y = rnd(j + 1) * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .02 + j) * 6); g.stroke(); } }, [2, 2]);
  cua.desk = mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshStandardMaterial({ map: wood, roughness: .7 }), V(0, 0, 0), CUA, { rot: [-Math.PI / 2, 0, 0], cast: false });
  luces(CUA, .9); const lamp = new THREE.PointLight('#ffd9a0', 8, 8); lamp.position.set(-1.5, 2.5, -1); CUA.add(lamp);
  mesh(new THREE.BoxGeometry(2.7, .04, 1.9), WHITE, V(0, .02, 0), CUA);
  mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ map: cua.lz.t, roughness: .9 }), V(0, .045, 0), CUA, { rot: [-Math.PI / 2, 0, 0], cast: false });
  cua.pencil = group(V(0, 0, 0), CUA); mesh(new THREE.CylinderGeometry(.035, .035, .9, 6), std('#ffcc1f'), V(0, .45, 0), cua.pencil); mesh(new THREE.ConeGeometry(.035, .12, 6), std('#f1c2a0'), V(0, -.06, 0), cua.pencil, { rot: [Math.PI, 0, 0] });
  mesh(new THREE.CylinderGeometry(.036, .036, .1, 6), std('#ff8fa8'), V(0, .93, 0), cua.pencil);
  cua.mug = group(V(1.9, 0, -.7), CUA); mesh(new THREE.CylinderGeometry(.28, .25, .55, 24), std('#c23b2b'), V(0, .28, 0), cua.mug); mesh(new THREE.TorusGeometry(.13, .04, 8, 16), std('#c23b2b'), V(.3, .3, 0), cua.mug, { rot: [0, 0, 0] });
  mesh(new THREE.CircleGeometry(.24, 24), std('#3a1d0d'), V(0, .5, 0), cua.mug, { rot: [-Math.PI / 2, 0, 0] });
  cua.ruler = mesh(new THREE.BoxGeometry(1.8, .02, .2), std('#e8e2d0'), V(-.3, .03, 1.25), CUA, { rot: [0, .1, 0] });
  for (let k = 0; k < 4; k++) cua.notes.push(mesh(new THREE.BoxGeometry(.5, .01, .5), std('#ffcc1f'), V(0, .01, 0), CUA));
  cua.gears = []; for (let k = 0; k < 3; k++) cua.gears.push(mesh(new THREE.TorusGeometry(.13 + k * .03, .05, 6, 10), std('#9aa3b0', { m: .8, r: .3 }), V(0, .04, 0), CUA, { rot: [Math.PI / 2, 0, 0] })); }
INSERTOS.cuaderno = { texto: true, tono: ['normal', 'misterio', 'humor'], fn(lt, d, t, line, i, gid, clave) {
  put(CUA, { dummy: false, hazel: false }); const P = pal(gid), s = String(clave || '?'), k = clamp(lt / (d * .75)), q = Math.floor(k * 30);
  cua.lz.upd(gid + ':' + q, (g, w, h) => { g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.fillStyle = '#e04050'; g.fillRect(90, 0, 3, h);
    g.strokeStyle = 'rgba(80,120,200,.35)'; g.lineWidth = 2; for (let y = 70; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.fillStyle = 'rgba(40,40,60,.55)'; for (let j = 0; j < 6; j++) for (let x = 120; x < 120 + 300 * rnd(gid + j); x += 22) g.fillRect(x, 90 + j * 48, 16, 6);
    const n = Math.ceil(s.length * clamp(k * 1.5)), size = fit(g, s, 760, 150, 700);
    g.save(); g.translate(w / 2 + 40, 470); g.rotate(-.05); T(g, s.slice(0, n), 0, 0, size, '#23306a', 'center', 'Inter', 700); g.restore();
    if (k > .7) { g.strokeStyle = '#e04050'; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2 + 40, 470, 420, 110, -.05, 0, 6.28 * clamp((k - .7) * 3.5)); g.stroke(); }
    g.save(); g.translate(860, 150); g.fillStyle = '#ffc61a'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); g.fillStyle = '#1d1b26'; g.fillRect(-50, -50, 50, 50); g.fillRect(0, 0, 50, 50); g.restore(); });
  const wx = lerp(-.8, .8, clamp(k * 1.5)) + Math.sin(t * 25) * .03, wz = .15 + Math.sin(t * 18) * .04;
  cua.pencil.position.set(wx + .25, .06 + (k >= 1 ? .3 : 0), wz - .1); cua.pencil.rotation.set(-.5, 0, -.5);
  cua.notes.forEach((nn, j) => { nn.material.color.set(PAL[(gid + j) % PAL.length][j % 2 ? 0 : 2]); nn.position.set((R(gid, j) > .5 ? 1 : -1) * (1.6 + R(gid, j + 5) * .6), .012 + j * .002, -1 + R(gid, j + 9) * 2.2); nn.rotation.y = R(gid, j + 12) - .5; });
  cua.gears.forEach((gg, j) => gg.position.set(-1.9 + R(gid, j + 30) * .5, .04, -.6 + j * .35));
  cua.mug.position.set((R(gid, 40) > .5 ? 1 : -1) * 1.9, 0, -.7 + R(gid, 41) * .4); cua.mug.children[0].material.color.set(P[2] === '#1d1b26' ? '#c23b2b' : P[2]);
  bolt.root.visible = R(gid, 50) > .5; poseBolt(bolt, { t, pos: [1.3, 1.1, .7], yaw: -.6, pitch: .8, s: .6 });
  const a = (R(gid, 2) - .5) * .8;
  cm([Math.sin(a) * 1.6, HORIZ ? 3.3 : 4.6, Math.cos(a) * 1.6 + .6], [0, 0, .1], 40, 46);
} };

// ---------- 7. PANTALLA: primer plano de un monitor del laboratorio analizando la cifra ----------
const PAN = new THREE.Scene(); const pan = { lz: lienzo(1280, 720) };
{ PAN.background = new THREE.Color('#0d0c14'); luces(PAN, .5);
  mesh(new THREE.BoxGeometry(3.4, 2.05, .2), INK, V(0, 1.6, 0), PAN); pan.scr = mesh(new THREE.PlaneGeometry(3.2, 1.8), new THREE.MeshBasicMaterial({ map: pan.lz.t, toneMapped: false }), V(0, 1.6, .105), PAN, { cast: false });
  mesh(new THREE.BoxGeometry(.3, .5, .2), INK, V(0, .4, -.1), PAN); suelo(PAN, '#2a2738');
  pan.kb = group(V(0, .62, 1.1), PAN); mesh(new THREE.BoxGeometry(2.2, .08, .7), std('#2b2f3a'), V(0, 0, 0), pan.kb);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) mesh(new THREE.BoxGeometry(.12, .05, .12), std('#4a4f5c'), V(-.95 + c * .145, .06, -.24 + r * .155), pan.kb, { cast: false });
  mesh(new THREE.BoxGeometry(4, .08, 1.6), std('#3e3a52'), V(0, .55, .9), PAN);
  pan.glow = new THREE.PointLight('#58e1ff', 6, 6); pan.glow.position.set(0, 1.6, 1.2); PAN.add(pan.glow); }
INSERTOS.pantalla = { texto: true, tono: ['revelacion', 'misterio', 'normal'], fn(lt, d, t, line, i, gid, clave) {
  put(PAN, { dummy: false, hazel: false }); const th = ['#5dff9a', '#58e1ff', '#ffb84a', '#ff5d8f'][Math.floor(R(gid, 1) * 4)], s = String(clave || '?');
  pan.glow.color.set(th); const q = Math.floor(lt * 15), k = clamp(lt / (d * .6)), chart = Math.floor(R(gid, 2) * 3);
  pan.lz.upd(gid + ':' + q, (g, w, h) => { g.fillStyle = '#071018'; g.fillRect(0, 0, w, h);
    g.strokeStyle = th + '22'; g.lineWidth = 2; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    T(g, ['ANALYSIS', 'SCANNING', 'DATA', 'RESULT'][gid % 4] + (q % 2 ? ' _' : ''), 60, 60, 44, th, 'left');
    T(g, 'LAB-' + (100 + gid) + ' / ' + (line.id || ''), w - 60, 60, 30, th + 'aa', 'right', 'Inter', 600);
    const n = Math.ceil(s.length * k), size = fit(g, s, 1000, 200);
    T(g, s.slice(0, n) + (k < 1 && q % 2 ? '▌' : ''), w / 2, 300, size, '#ffffff');
    g.strokeStyle = th; g.fillStyle = th; g.lineWidth = 5;
    if (chart === 0) for (let j = 0; j < 12; j++) { const hh = (40 + rnd(gid + j) * 180) * clamp(k * 1.5 - j * .05); g.fillRect(100 + j * 90, 680 - hh, 60, hh); }
    else if (chart === 1) { g.beginPath(); for (let x = 0; x < 1100 * k; x += 5) { const y = 560 + Math.sin(x * .02 + lt * 4) * 60 * Math.sin(x * .004); x ? g.lineTo(90 + x, y) : g.moveTo(90, y); } g.stroke(); }
    else { for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(w / 2, 560, 60 + j * 50, -Math.PI / 2, -Math.PI / 2 + 6.28 * clamp(k * 1.3 - j * .2)); g.stroke(); } }
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = (lt * 200) % 8; y < h; y += 8) g.fillRect(0, y, w, 2); });
  poseBolt(bolt, { t, pos: [R(gid, 3) > .5 ? 1.9 : -1.9, 2.3, 1.2], yaw: R(gid, 3) > .5 ? -.6 : .6, pitch: .2, s: .7 });
  const a = (R(gid, 4) - .5) * .7, z = HORIZ ? 3.6 : 5.2;
  cm([Math.sin(a) * z + Math.sin(t * .3) * .05, 1.55 + R(gid, 5) * .3, Math.cos(a) * z], [0, 1.5, 0], 38, 46);
} };

// ---------- 8. SILUETA: Dummy a contraluz, focos de color y humo ----------
const SIL = new THREE.Scene(); const sil = { lz: lienzo(1024, 512) };
{ SIL.background = new THREE.Color('#06050a'); SIL.fog = new THREE.FogExp2('#06050a', .06);
  suelo(SIL, '#0d0c14'); SIL.add(new THREE.AmbientLight('#ffffff', .25));
  sil.l1 = new THREE.SpotLight('#ff5d8f', 140, 20, .5, .6, 1.2); sil.l1.position.set(-3, 4, -4); SIL.add(sil.l1); SIL.add(sil.l1.target); sil.l1.target.position.set(0, 1, 0);
  sil.l2 = new THREE.SpotLight('#58e1ff', 140, 20, .5, .6, 1.2); sil.l2.position.set(3, 4, -4); SIL.add(sil.l2); SIL.add(sil.l2.target); sil.l2.target.position.set(0, 1, 0);
  sil.word = mesh(new THREE.PlaneGeometry(10, 5), new THREE.MeshBasicMaterial({ map: sil.lz.t, transparent: true, toneMapped: false, depthWrite: false }), V(0, 2.6, -5), SIL, { cast: false });
  sil.smoke = []; const sm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .05, depthWrite: false });
  for (let k = 0; k < 18; k++) sil.smoke.push(mesh(new THREE.SphereGeometry(.8 + rnd(k) * .8, 12, 8), sm, V(0, 0, 0), SIL, { cast: false })); }
INSERTOS.silueta = { tono: ['tension', 'misterio', 'miedo', 'revelacion'], fn(lt, d, t, line, i, gid, clave) {
  put(SIL, { hazel: false, bolt: false }); const P = pal(gid); sil.l1.color.set(P[0]); sil.l2.color.set(P[3]);
  const s = clave ? String(clave) : '';
  sil.lz.upd(gid + s, (g, w, h) => { g.clearRect(0, 0, w, h); if (!s) return; const size = fit(g, s, 980, 260); T(g, s, w / 2, h / 2, size, P[2]); });
  sil.word.material.opacity = clamp(lt * 1.5) * .9; sil.word.scale.setScalar(HORIZ ? 1 : .7);
  sil.smoke.forEach((m, j) => m.position.set((R(gid, j) - .5) * 9 + Math.sin(t * .2 + j) * .5, .3 + R(gid, j + 20) * 1.2, -1 - R(gid, j + 40) * 4));
  const c = caraDe(line);
  poseDummy(dummy, { t, pos: [0, 0, 0], yaw: Math.PI + lerp(-.4, .4, lt / d) * (R(gid, 1) > .5 ? 1 : -1), mood: c.mood, mouth: c.mouth, armL: .25, armR: .25 });
  const low = R(gid, 2) > .4;
  cm([(R(gid, 3) - .5) * 1.5, low ? .5 : 1.4, dist(lerp(5.2, 4.6, lt / d))], [0, low ? 1.6 : 1.3, -2], 42, 52);
} };

// ---------- 9. PASILLO: el profesor y Dummy caminan por los pasillos del laboratorio ----------
const PAS = new THREE.Scene(); const pas = { doors: [], signs: [], lights: [] };
const SIGNS = ['LAB 1', 'LAB 2', 'LAB 3', 'DANGER', 'STORAGE', 'DO NOT ENTER', 'TEST ROOM', 'DUMMY PARTS', 'RADIATION?', 'KITCHEN', 'ARCHIVE', 'BOLT DOCK', 'LAVA LAB', 'COLD ROOM'];
const signTex = SIGNS.map((s, k) => canvasTex(256, 96, (g, w, h) => { g.fillStyle = ['#ffcc1f', '#e8e4ff', '#ff5d5d', '#5dff9a'][k % 4]; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d1b26'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  g.font = `900 ${s.length > 9 ? 30 : 40}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1d1b26'; g.fillText(s, w / 2, h / 2 + 2); }));
{ PAS.background = new THREE.Color('#1d1b26'); PAS.fog = new THREE.Fog('#1d1b26', 10, 34);
  const tiles = canvasTex(256, 256, (g, w) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#d9d6e4' : '#a9a4bf'; g.fillRect(x * 64, y * 64, 64, 64); } }, [3, 30]);
  mesh(new THREE.PlaneGeometry(4, 60), new THREE.MeshStandardMaterial({ map: tiles, roughness: .35 }), V(0, 0, -20), PAS, { rot: [-Math.PI / 2, 0, 0], cast: false });
  pas.wallM = std('#6d6390', { r: .85 });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(60, 3.4), pas.wallM, V(s * 2, 1.7, -20), PAS, { rot: [0, -s * Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(4, 60), std('#3e3a52'), V(0, 3.4, -20), PAS, { rot: [Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.05, .2, 60), std('#ffcc1f'), V(s * 1.97, .1, -20), PAS);
  PAS.add(new THREE.HemisphereLight('#e8e4ff', '#4a4466', .7));
  for (let k = 0; k < 8; k++) { pas.lights.push(mesh(new THREE.BoxGeometry(1.2, .05, .35), std('#fff', { x: { emissive: '#fff4e0', emissiveIntensity: 2 } }), V(0, 3.37, 6 - k * 6), PAS, { cast: false }));
    if (k < 4) { const l = new THREE.PointLight('#fff4e0', 10, 9); l.position.set(0, 3.1, 4 - k * 6); PAS.add(l); } }
  for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, z = 5 - Math.floor(k / 2) * 5.5 - (s > 0 ? 2 : 0);
    const dm = std('#c23b2b', { r: .5 }); const door = mesh(new THREE.BoxGeometry(.08, 2.3, 1.2), dm, V(s * 1.96, 1.15, z), PAS);
    mesh(new THREE.SphereGeometry(.05, 8, 6), std('#e2b33c', { m: .7, r: .3 }), V(s * 1.9, 1.1, z + .45), PAS);
    const sign = mesh(new THREE.PlaneGeometry(.9, .34), new THREE.MeshBasicMaterial({ map: signTex[k % SIGNS.length] }), V(s * 1.94, 2.6, z), PAS, { rot: [0, -s * Math.PI / 2, 0], cast: false });
    pas.doors.push(door); pas.signs.push(sign); }
  pas.boxes = []; for (let k = 0; k < 6; k++) pas.boxes.push(mesh(new THREE.BoxGeometry(.5, .4, .5), std('#a8743f'), V(0, .2, 0), PAS)); }
INSERTOS.pasillo = { tono: ['normal', 'humor', 'emocion'], fn(lt, d, t, line, i, gid) {
  put(PAS); const P = pal(gid); pas.wallM.color.set(P[0]).lerp(new THREE.Color('#6d6390'), .6);
  pas.doors.forEach((dd, j) => dd.material.color.set(PAL[(gid + j * 3) % PAL.length][j % 3 === 0 ? 2 : 0]));
  pas.signs.forEach((sg, j) => sg.material.map = signTex[(j + gid * 5) % SIGNS.length]);
  pas.boxes.forEach((b, j) => { const s = R(gid, j) > .5 ? 1 : -1; b.position.set(s * 1.6, .2 + (j % 2) * .4 * (R(gid, j + 7) > .6 ? 1 : 0), 2 - R(gid, j + 3) * 16); b.rotation.y = R(gid, j + 5); });
  const z = -lt * 1.3 + 1, c = caraDe(line), chat = Math.sin(t * 3) > 0;
  poseHazel(hazel, { pos: [-.45, 0, z], yaw: Math.PI, legL: walk(t, .8), legR: -walk(t, .8), armR: .3, fwdR: Math.sin(t * 4.5) * .3, write: 1, look: [.4, .1], headYaw: chat ? .5 : 0, mood: 'excited' });
  poseDummy(dummy, { t, pos: [.5, 0, z + .2], yaw: Math.PI, legL: walk(t, .8), legR: -walk(t, .8), fwdL: -Math.sin(t * 4.5) * .3, fwdR: Math.sin(t * 4.5) * .3, mood: c.mood, mouth: c.mouth, headYaw: chat ? 0 : -.5, look: [-.4, 0] });
  poseBolt(bolt, { t, pos: [.1, 2.4, z + 1.2], yaw: Math.PI, pitch: .2, s: .8 });
  const v = Math.floor(R(gid, 9) * 3);
  if (v === 0) cm([.2, 1.5, z - dist(3.4)], [0, 1.2, z], 50, 62); // de frente, retrocediendo
  else if (v === 1) cm([1.3, 2.4, z + 3.2], [0, 1.1, z - 1], 50, 62); // por detrás
  else cm([-1.5, .5, z - 2.2], [.3, 1.4, z], 55, 66); // bajo, de lado
} };

// ---------- 10. TALLER: mesa de trabajo con herramientas y piezas de repuesto de Dummy ----------
const TAL = new THREE.Scene(); const tal = { items: [] };
{ TAL.background = new THREE.Color('#2b2740'); luces(TAL, .8); suelo(TAL, '#4a4458');
  const peg = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#b48a5a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,20,5,.6)'; for (let y = 12; y < h; y += 24) for (let x = 12; x < w; x += 24) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }, [3, 2]);
  mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshStandardMaterial({ map: peg, roughness: .9 }), V(0, 2.4, -.9), TAL, { cast: false });
  mesh(new THREE.BoxGeometry(6, .12, 1.4), std('#6a4b35', { r: .7 }), V(0, 1.0, -.2), TAL);
  for (const x of [-2.8, 2.8]) mesh(new THREE.BoxGeometry(.12, 1, 1.2), std('#3e3a52'), V(x, .5, -.2), TAL);
  const lamp = new THREE.SpotLight('#ffe2b0', 50, 8, .6, .5, 1.2); lamp.position.set(0, 3.6, .6); lamp.castShadow = true; TAL.add(lamp); TAL.add(lamp.target); lamp.target.position.set(0, 1, -.2);
  const Y = std('#ffc61a', { r: .42 }), Yd = std('#d99a00', { r: .5 }), M = std('#9aa3b0', { m: .8, r: .3 }), Rr = std('#c23b2b', { r: .5 });
  const add = (f) => { const g = group(V(0, 0, 0), TAL); f(g); tal.items.push(g); };
  add(g => { mesh(new THREE.CapsuleGeometry(.065, .45, 6, 12), Y, V(0, 0, 0), g, { rot: [0, 0, Math.PI / 2] }); mesh(new THREE.SphereGeometry(.07, 12, 10), Y, V(.32, 0, 0), g); }); // brazo de Dummy
  add(g => { mesh(new THREE.CapsuleGeometry(.085, .55, 6, 12), Y, V(0, 0, 0), g, { rot: [0, 0, Math.PI / 2] }); mesh(new THREE.CapsuleGeometry(.07, .12, 4, 10), INK, V(.4, 0, .05), g, { rot: [Math.PI / 2, 0, 0] }); }); // pierna
  add(g => { mesh(new THREE.SphereGeometry(.2, 24, 16), Y, V(0, .1, 0), g); mesh(new THREE.SphereGeometry(.05, 10, 8), WHITE, V(-.07, .14, .17), g); mesh(new THREE.SphereGeometry(.05, 10, 8), WHITE, V(.07, .14, .17), g); }); // cabeza de repuesto
  add(g => { mesh(new THREE.BoxGeometry(.6, .05, .08), M, V(0, 0, 0), g); mesh(new THREE.TorusGeometry(.08, .03, 6, 12, 4.5), M, V(.33, 0, 0), g, { rot: [Math.PI / 2, 0, 0] }); }); // llave inglesa
  add(g => { mesh(new THREE.CylinderGeometry(.025, .025, .45, 8), std('#6a4b35'), V(0, 0, 0), g, { rot: [0, 0, Math.PI / 2] }); mesh(new THREE.BoxGeometry(.1, .14, .08), M, V(.24, 0, 0), g); }); // martillo
  for (let k = 0; k < 3; k++) add(g => mesh(new THREE.TorusGeometry(.12 + k * .03, .045, 6, 10), M, V(0, 0, 0), g, { rot: [Math.PI / 2, 0, 0] })); // engranajes
  add(g => { mesh(new THREE.BoxGeometry(.4, .25, .3), Rr, V(0, .12, 0), g); mesh(new THREE.BoxGeometry(.2, .06, .05), INK, V(0, .27, 0), g); }); // caja de herramientas
  add(g => mesh(new THREE.CylinderGeometry(.1, .1, .3, 16), Yd, V(0, .15, 0), g)); // bote
  add(g => { mesh(new THREE.CircleGeometry(.085, 24), new THREE.MeshStandardMaterial({ color: '#fff' }), V(0, .01, 0), g, { rot: [-Math.PI / 2, 0, 0] }); }); // pegatina
  for (let k = 0; k < 6; k++) add(g => { mesh(new THREE.BoxGeometry(.04 + rnd(k) * .3, .8 + rnd(k + 1) * .4, .03), M, V(0, 0, 0), g); }); // herramientas colgadas
}
INSERTOS.taller = { tono: ['humor', 'normal', 'tension'], fn(lt, d, t, line, i, gid) {
  put(TAL, { dummy: R(gid, 60) > .5 }); const n = tal.items.length;
  tal.items.forEach((it, j) => { if (j >= n - 6) { it.position.set(-2.5 + (j - (n - 6)) * .9 + R(gid, j) * .3, 2.6 + R(gid, j + 3) * .4, -.85); it.rotation.set(0, 0, (R(gid, j + 7) - .5) * .3); return; }
    it.visible = R(gid, j + 11) > .2; it.position.set(-2.4 + R(gid, j) * 4.8, 1.1, -.7 + R(gid, j + 1) * .9); it.rotation.set(0, R(gid, j + 2) * 6.28, 0); });
  poseHazel(hazel, { pos: [(R(gid, 1) - .5) * 2, 0, .8], yaw: Math.PI, armR: .4, fwdR: 1.5, elR: .6 + Math.sin(t * 8) * .3, armL: .4, fwdL: 1.3, elL: .8, nod: .4, look: [0, -.6], write: 0 });
  if (dummy.root.visible) { const c = caraDe(line); poseDummy(dummy, { t, pos: [2.0, 0, 1.0], yaw: -.8, s: .9, mood: c.mood, mouth: c.mouth, look: [-.6, -.3], armL: .3, armR: .3 }); }
  const sx = Math.sin(t * .9) * 1.5; poseBolt(bolt, { t, pos: [sx, 2.0, .2], yaw: 0, pitch: .9, s: .75 });
  const v = Math.floor(R(gid, 2) * 3), k = lt / d;
  if (v === 0) cm([lerp(-1.5, 1.5, k), 2.2, dist(3.2)], [lerp(-1, 1, k), 1.2, -.3], 45, 58);
  else if (v === 1) cm([-2.8, 1.5, 2.4], [0, 1.2, -.3], 48, 60);
  else cm([0, 3.4, 1.6], [0, 1.0, -.2], 50, 60);
} };

// ---------- 11. RETRATO: primer plano del profesor (despacho con libros desenfocados) ----------
const RET = new THREE.Scene(); const ret = { books: [] };
{ RET.background = new THREE.Color('#2a2030'); luces(RET, .8); suelo(RET, '#3a2a24');
  for (let y = 0; y < 4; y++) { mesh(new THREE.BoxGeometry(6, .06, .5), std('#5a3a24'), V(0, .6 + y * .7, -2.2), RET);
    for (let k = 0; k < 18; k++) ret.books.push(mesh(new THREE.BoxGeometry(.18 + rnd(k + y * 20) * .1, .4 + rnd(k * 3 + y) * .2, .35), std('#c23b2b', { r: .7 }), V(-2.8 + k * .32, .6 + y * .7 + .25, -2.2), RET)); }
  ret.lamp = new THREE.PointLight('#ffcf8a', 12, 6); ret.lamp.position.set(1.5, 2.2, -1); RET.add(ret.lamp);
  ret.globe = mesh(new THREE.SphereGeometry(.25, 20, 14), std('#3f7fd6'), V(1.6, 1.5, -1.2), RET); }
INSERTOS.retrato = { tono: ['normal', 'revelacion', 'emocion', 'humor'], fn(lt, d, t, line, i, gid) {
  put(RET, { dummy: false, bolt: R(gid, 7) > .5 });
  ret.books.forEach((b, j) => b.material.color.set(PAL[(j + gid * 7) % PAL.length][j % 4]));
  const mood = ['sorpresa', 'revelacion'].includes(line.emo) ? 'excited' : line.emo === 'humor' ? 'annoyed' : line.emo === 'emocion' ? 'excited' : 'normal';
  poseHazel(hazel, { pos: [0, 0, 0], yaw: (R(gid, 1) - .5) * .6, mood, look: [(R(gid, 2) - .5) * .5, .2], nod: Math.sin(t * 4) * .04, armR: 1.2 + Math.sin(t * 3) * .3, fwdR: 1.1, elR: 1.4, headRoll: Math.sin(t * 1.5) * .05 });
  poseBolt(bolt, { t, pos: [.8, 1.75, -.6], yaw: -.4, s: .6 });
  ret.lamp.color.set(pal(gid)[0]).lerp(new THREE.Color('#ffcf8a'), .5);
  const side = R(gid, 3) > .5 ? 1 : -1;
  cm([side * .55, 1.45, dist(lerp(1.75, 1.5, lt / d))], [0, 1.4, 0], 34, 40);
} };

// ---------- 12. BOLT: el dron reacciona en primer plano (luces desenfocadas detrás) ----------
const BOL = new THREE.Scene(); const bol = { bok: [] };
{ BOL.background = new THREE.Color('#14121e'); luces(BOL, 1.0);
  for (let k = 0; k < 40; k++) bol.bok.push(mesh(new THREE.CircleGeometry(.2 + rnd(k) * .35, 24), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .35, toneMapped: false, depthWrite: false }), V(0, 0, 0), BOL, { cast: false })); }
INSERTOS.bolt = { tono: ['miedo', 'tension', 'humor', 'sorpresa'], fn(lt, d, t, line, i, gid) {
  put(BOL, { dummy: false, hazel: false }); const P = pal(gid);
  bol.bok.forEach((b, j) => { b.material.color.set(P[j % 4]); b.position.set((R(gid, j) - .5) * 10, (R(gid, j + 40) - .2) * 6, -4 - R(gid, j + 80) * 3); });
  const scared = ['miedo', 'tension', 'sorpresa'].includes(line.emo), hide = scared && R(gid, 1) > .5;
  poseBolt(bolt, { t, pos: [hide ? lerp(0, -.5, clamp(lt * 2)) : 0, 1.5, 0], yaw: hide ? .6 : Math.sin(t * 1.3) * .3, pitch: scared ? -.15 : .1, scared });
  cm([(R(gid, 2) - .5) * .8, 1.55, dist(1.5)], [0, 1.5, 0], 36, 44);
} };

// todos los insertos empiezan sin el casco espacial
for (const I of Object.values(INSERTOS)) { const f = I.fn; I.fn = (...a) => { casco(false); f(...a); }; }
