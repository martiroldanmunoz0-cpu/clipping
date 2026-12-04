// Escenarios compartidos entre episodios: LABORATORIO (con pantalla), ESTUDIO (prueba real), OCÉANO, CASCO espacial.
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, TX, INK, WHITE, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, screen, walk, HORIZ, pick } from './nucleo.js';

// ---------- utilidades 2D para pantallas y fotos ----------
export function txt(g, s, x, y, size, col = '#fff', align = 'center', weight = 900) {
  g.font = `${weight} ${size}px Inter`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y);
}
export function circ(g, x, y, r, col, stroke) { g.beginPath(); g.arc(x, y, r, 0, 7); if (col) { g.fillStyle = col; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 6; g.stroke(); } }
export const PLANET_COL = { mercurio: '#9a9590', venus: '#e3c27a', tierra: '#3f7fd6', marte: '#c8582f', jupiter: '#d8b48a', saturno: '#e6cf8f', urano: '#8fd8e0', neptuno: '#3f63d8', pluton: '#cdb8a0' };
export const PLANET_EN = { mercurio: 'MERCURY', venus: 'VENUS', tierra: 'EARTH', marte: 'MARS', jupiter: 'JUPITER', saturno: 'SATURN', urano: 'URANUS', neptuno: 'NEPTUNE', pluton: 'PLUTO' };

// ---------- LABORATORIO ----------
export const LAB = new THREE.Scene();
const scrCanvas = document.createElement('canvas'); scrCanvas.width = 1024; scrCanvas.height = 576;
const scrTex = new THREE.CanvasTexture(scrCanvas); scrTex.colorSpace = THREE.SRGBColorSpace;
const lab = {};
{
  LAB.background = new THREE.Color('#2b2740'); LAB.fog = new THREE.Fog('#2b2740', 12, 26);
  const tiles = canvasTex(512, 512, (g, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#d9d6e4' : '#bdb8cf'; g.fillRect(x * 64, y * 64, 64, 64); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(0,0,0,${.06 * rnd(i)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 3, 3); } }, [6, 6]);
  mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: tiles, roughness: .5 }), V(0, 0, 0), LAB, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const wallT = canvasTex(512, 512, (g, w, h) => { noise(g, w, h, '#5b5480', 3000, .05, 2); g.fillStyle = 'rgba(0,0,0,.18)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 4, h); g.fillRect(0, h * .3, w, 6); }, [4, 1]);
  const wallM = new THREE.MeshStandardMaterial({ map: wallT, roughness: .85 });
  mesh(new THREE.PlaneGeometry(24, 7), wallM, V(0, 3.5, -3.2), LAB, { cast: false });
  mesh(new THREE.PlaneGeometry(12, 7), wallM, V(-6, 3.5, 2.5), LAB, { rot: [0, Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(12, 7), wallM, V(6.5, 3.5, 2.5), LAB, { rot: [0, -Math.PI / 2, 0], cast: false });
  mesh(new THREE.BoxGeometry(24, .25, .1), std('#ffcc1f'), V(0, .12, -3.15), LAB); // zócalo
  LAB.add(new THREE.HemisphereLight('#e8e4ff', '#4a4466', .9));
  const key = new THREE.DirectionalLight('#fff4e6', 2.2); key.position.set(3, 7, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 1, far: 25 }); key.shadow.bias = -.0005; LAB.add(key);
  const fill = new THREE.PointLight('#8fd8ff', 6, 12); fill.position.set(.8, 2.4, -1.6); LAB.add(fill);
  // pantalla grande
  mesh(new THREE.BoxGeometry(3.3, 1.95, .12), INK, V(.9, 2.35, -3.1), LAB);
  mesh(new THREE.PlaneGeometry(3.1, 1.75), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }), V(.9, 2.35, -3.03), LAB, { cast: false });
  // logo del lab
  const logo = canvasTex(512, 128, (g, w, h) => { txt(g, 'THE LAB', w / 2, h / 2, 96, '#ffcc1f'); });
  mesh(new THREE.PlaneGeometry(1.6, .4), new THREE.MeshBasicMaterial({ map: logo, transparent: true }), V(-2.8, 3.9, -3.15), LAB, { cast: false });
  // póster de seguridad
  const poster = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#fff6d8'; g.fillRect(0, 0, w, h); txt(g, 'SAFETY', w / 2, 60, 44, '#a3261b'); txt(g, 'FIRST?', w / 2, 110, 44, '#a3261b');
    g.fillStyle = '#ffc61a'; g.beginPath(); g.arc(w / 2, 230, 70, 0, 7); g.fill(); g.fillStyle = '#1d1b26'; g.fillRect(w / 2 - 70, 160, 70, 70); g.fillRect(w / 2, 230, 70, 70);
    g.strokeStyle = '#a3261b'; g.lineWidth = 12; g.beginPath(); g.moveTo(40, 140); g.lineTo(w - 40, 320); g.stroke(); });
  mesh(new THREE.PlaneGeometry(.8, 1.12), new THREE.MeshStandardMaterial({ map: poster }), V(-4.2, 2.3, -3.15), LAB, { cast: false });
  // mesa con matraces
  const desk = group(V(-3.1, 0, -2.3), LAB);
  mesh(new THREE.BoxGeometry(2.6, .1, 1), std('#6a4b35', { r: .7 }), V(0, .95, 0), desk);
  for (const x of [-1.2, 1.2]) mesh(new THREE.BoxGeometry(.08, .95, .9), std('#3e3a52'), V(x, .47, 0), desk);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#dff4ff', transparent: true, opacity: .35, roughness: .05 });
  [['#5dff9a', -.8], ['#ff5d8f', -.3], ['#58e1ff', .3], ['#ffcc1f', .85]].forEach(([c, x], k) => {
    mesh(new THREE.CylinderGeometry(.09, .13, .35, 16), glass, V(x, 1.18, rnd(k) * .3 - .15), desk);
    mesh(new THREE.CylinderGeometry(.11, .12, .18, 16), std(c, { x: { emissive: c, emissiveIntensity: .7 } }), V(x, 1.1, rnd(k) * .3 - .15), desk, { cast: false }); });
  lab.globo = group(V(.0, 1.25, .1), desk); mesh(new THREE.CylinderGeometry(.08, .12, .12, 16), INK, V(0, -.25, 0), lab.globo);
  // estanterías
  const shelf = group(V(4.4, 0, -2.8), LAB);
  for (let y = 0; y < 4; y++) { mesh(new THREE.BoxGeometry(2.2, .06, .6), std('#3e3a52'), V(0, .5 + y * .75, 0), shelf);
    for (let k = 0; k < 5; k++) if (rnd(y * 9 + k) > .3) mesh(new THREE.BoxGeometry(.25 + rnd(k + y) * .2, .3 + rnd(k * 3 + y) * .3, .35), std(['#c23b2b', '#ffcc1f', '#58e1ff', '#7a5cf0', '#f4f4fa'][(k + y) % 5], { r: .7 }), V(-.85 + k * .42, .5 + y * .75 + .2, 0), shelf); }
  for (const x of [-1.1, 1.1]) mesh(new THREE.BoxGeometry(.06, 3.2, .6), std('#3e3a52'), V(x, 1.6, 0), shelf);
  // trampilla en el suelo
  lab.hatch = group(V(1.7, 0, .9), LAB);
  mesh(new THREE.CylinderGeometry(.62, .62, .03, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#1d1b26' : '#ffcc1f'; g.beginPath(); g.moveTo(w / 2, w / 2); g.arc(w / 2, w / 2, w / 2, i / 16 * 7, (i + 1) / 16 * 7 + .01); g.fill(); } }) }), V(0, .012, 0), lab.hatch, { cast: false });
  mesh(new THREE.CylinderGeometry(.48, .48, .035, 40), std('#050408', { r: 1 }), V(0, .02, 0), lab.hatch, { cast: false });
  // taladro gigante
  lab.drill = group(V(4.2, 0, .2), LAB);
  mesh(new THREE.CylinderGeometry(.6, .7, 1.6, 24), std('#c23b2b', { r: .45, m: .3 }), V(0, 2.4, 0), lab.drill);
  mesh(new THREE.BoxGeometry(1.5, .25, 1.5), std('#3d4452', { m: .6 }), V(0, 3.3, 0), lab.drill);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.12, 3.4, .12), std('#3d4452', { m: .6 }), V(s * .65, 1.7, .65), lab.drill), mesh(new THREE.BoxGeometry(.12, 3.4, .12), std('#3d4452', { m: .6 }), V(s * .65, 1.7, -.65), lab.drill);
  lab.bit = group(V(0, 1.45, 0), lab.drill);
  mesh(new THREE.ConeGeometry(.45, 1.3, 6), std('#c9ccd4', { m: .8, r: .25 }), V(0, -.2, 0), lab.bit, { rot: [Math.PI, 0, 0] });
  for (let k = 0; k < 6; k++) mesh(new THREE.TorusGeometry(.36 - k * .05, .03, 6, 20), std('#8a8f9c', { m: .8 }), V(0, .3 - k * .16, 0), lab.bit, { rot: [Math.PI / 2, 0, k * .4] });
  lab.drill.visible = false;
  // ancla
  lab.anchor = group(V(0, 0, 0), LAB); const am = std('#3d4452', { m: .7, r: .35 });
  mesh(new THREE.CylinderGeometry(.04, .04, .7, 10), am, V(0, .35, 0), lab.anchor); mesh(new THREE.TorusGeometry(.08, .025, 8, 16), am, V(0, .75, 0), lab.anchor);
  mesh(new THREE.TorusGeometry(.3, .045, 8, 24, Math.PI), am, V(0, .1, 0), lab.anchor, { rot: [0, 0, Math.PI] }); lab.anchor.visible = false;
  // lámparas de techo (visibles en planos abiertos)
  for (const x of [-3, 0, 3]) { mesh(new THREE.CylinderGeometry(.5, .6, .12, 24), std('#f4f4fa', { x: { emissive: '#fff4e0', emissiveIntensity: 1.5 } }), V(x, 5.2, -.5), LAB, { cast: false }); }
}
export const MON = {
  kola(g, w, h, t) { g.fillStyle = '#7b5a44'; g.fillRect(380, 80, 260, 440); g.fillStyle = '#05040a'; g.fillRect(500, 80, 20, 440); txt(g, '12 KM', 760, 200, 64, '#ffcc1f'); txt(g, '23 CM WIDE', 760, 300, 44); txt(g, 'TOO SMALL', 760, 400, 52, '#ff5d5d'); },
  ondas(g, w, h, t) { [[180, '#8a6a4a'], [260, '#d9632b'], [340, '#a8331f']].forEach(([y, c]) => { g.fillStyle = c; g.fillRect(0, y, w, 90); });
    g.strokeStyle = '#58e1ff'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < w; x += 6) { const y = 120 + x * .35 + Math.sin(x * .05 - t * 8) * 14; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); txt(g, 'EARTHQUAKE WAVES', w / 2, 70, 56); },
  vida(g, w, h, t) { circ(g, w / 2, 260, 120, '#ffcc1f'); g.fillStyle = '#1d1b26'; g.fillRect(w / 2 - 120, 140, 120, 120); g.fillRect(w / 2, 260, 120, 120); txt(g, 'REPAIRED ✓', w / 2, 470, 64, Math.sin(t * 8) > 0 ? '#5dff9a' : '#fff'); },
  tunel(g, w, h, t) { g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 2; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    circ(g, w / 2, h / 2 + 20, 220, null, '#fff'); g.fillStyle = '#58e1ff'; g.fillRect(w / 2 - 10, h / 2 - 210, 20, 460); txt(g, 'PERFECT TUNNEL v2', w / 2, 40, 44, '#ffcc1f'); txt(g, 'NO AIR • NO MELTING', w / 2, h - 30, 34); },
  polos(g, w, h, t) { circ(g, w / 2, h / 2, 200, '#3f7fd6'); g.strokeStyle = '#ffcc1f'; g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2, h / 2 - 260); g.lineTo(w / 2, h / 2 + 260); g.stroke(); txt(g, 'N', w / 2 + 50, 50, 50); txt(g, 'S', w / 2 + 50, h - 40, 50); txt(g, 'POLE TO POLE', 220, h / 2, 46, '#ffcc1f'); },
  comentarios(g, w, h, t) { txt(g, 'COMMENTS', w / 2, 200, 110, '#ffcc1f'); txt(g, '↓', w / 2, 360 + Math.sin(t * 6) * 20, 140); },
  planetas(g, w, h, t) { const P = ['mercurio', 'venus', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno']; P.forEach((p, k) => { const x = 80 + k * 145, r = [18, 30, 24, 62, 54, 40, 40][k]; circ(g, x, 280, r, PLANET_COL[p]); txt(g, PLANET_EN[p], x, 400, 22); txt(g, '☐', x, 460, 40); }); txt(g, 'MISSION: STAND ON EVERY PLANET', w / 2, 80, 42, '#ffcc1f'); },
  calculo(g, w, h, t) { txt(g, 'F = G·m₁·m₂ / r²', w / 2, 140, 70, '#fff', 'center', 700); circ(g, 260, 380, 50, PLANET_COL.urano); circ(g, 760, 360, 40, Math.sin(t * 5) > 0 ? PLANET_COL.neptuno : 'rgba(63,99,216,.3)'); txt(g, '?', 760, 360, 60); txt(g, '1846', w / 2, 500, 60, '#ffcc1f'); },
  resultado(g, w, h, t) { const P = ['mercurio', 'venus', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno']; P.forEach((p, k) => { const y = 60 + k * 70; circ(g, 220, y, 24, PLANET_COL[p]); txt(g, PLANET_EN[p], 270, y, 40, '#fff', 'left'); txt(g, p === 'marte' ? '✓ (SUIT)' : '✗', 760, y, 46, p === 'marte' ? '#5dff9a' : '#ff5d5d', 'left'); }); },
  pluton(g, w, h, t) { circ(g, w / 2, 260, 90, PLANET_COL.pluton); txt(g, 'PLANET?', w / 2, 450, 90, '#ffcc1f'); },
};
function planetMon(p) { return (g, w, h, t) => { circ(g, 300, h / 2, 170, PLANET_COL[p]); txt(g, PLANET_EN[p], 690, 200, 76, '#ffcc1f'); txt(g, '☑ CHECKED', 690, 330, 50, '#5dff9a'); txt(g, 'Dummy: ' + (p === 'marte' ? 'OK-ish' : 'NOT OK'), 690, 430, 40); }; }
for (const p of ['mercurio', 'venus', 'marte', 'urano']) MON[p] = MON[p] || planetMon(p);
export function setMonitor(key, t) {
  const g = scrCanvas.getContext('2d'), w = 1024, h = 576;
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#13213a'); bg.addColorStop(1, '#0a1020'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  (MON[key] || ((g, w, h) => txt(g, 'DUMMY TRIES IT', w / 2, h / 2, 84, '#ffcc1f')))(g, w, h, t);
  g.fillStyle = 'rgba(255,255,255,.04)'; for (let y = (t * 120) % 6; y < h; y += 6) g.fillRect(0, y, w, 2);
  scrTex.needsUpdate = true;
}
export function labCam(i, lt, d, kind) {
  const k = lt / d;
  if (kind === 'screen') return HORIZ ? camAt([lerp(-.6, -.2, k), 1.9, 3.6], [.6, 1.9, -2], 40) : camAt([-.2, 1.7, 4.6], [.5, 1.6, -1], 52);
  const opts = HORIZ ? [[[0, 1.7, 6.8], [.3, 1.35, 0]], [[-2.4, 1.5, 5.6], [.4, 1.2, 0]], [[2.6, 1.9, 5.8], [-.2, 1.3, 0]]] : [[[0, 1.5, 6.6], [.2, 1.25, 0]], [[-1.2, 1.4, 6.2], [.4, 1.2, 0]]];
  const [p, l] = pick(i, opts); camAt([p[0] + lerp(-.25, .25, k), p[1], p[2] - k * .4], l, HORIZ ? 38 : 50);
}
// escena del laboratorio con los gestos de Hazel
export function sceneLab(lt, d, t, line, i) {
  put(LAB); casco(false); const g = line.gesto || 'presenta', k = clamp(lt / d);
  setMonitor(line.monitor, t);
  lab.drill.visible = g === 'taladro'; lab.anchor.visible = false; lab.globo.visible = true;
  let dpos = [.7, 0, .3], dopt = { mood: 'normal', look: [-.3, 0], mouth: 'smile', armL: .2, armR: .2 }, hopt = { pos: [-.6, 0, .3], yaw: .4, mood: 'excited', look: [.4, .2] };
  if (g === 'presenta' || g === 'pizarra' || g === 'plano') {
    hopt = { pos: [-.5, 0, .1], yaw: g === 'presenta' ? .55 : -.4, armR: 1.6 + Math.sin(t * 3) * .15, fwdR: .9, elR: .1, mood: 'excited', look: [.5, .3], nod: -.1 };
    dopt = { mood: 'normal', look: [-.2, .5], mouth: 'o', headYaw: -.3, nod: -.15, armL: .2, armR: .2 }; dpos = [.9, 0, .5];
  } else if (g === 'escribe' || g === 'final') {
    hopt = { pos: [-.55, 0, .3], yaw: .35, write: k * 1.1, look: [.3, -.5], nod: .3, mood: 'normal' };
    const vida = line.monitor === 'vida';
    dopt = vida ? { mood: 'squint', mouth: 'wobbly', headRoll: Math.sin(t * 3) * .2, roll: Math.sin(t * 2.5) * .06, armL: .5, armR: .5 }
      : { mood: 'happy', mouth: 'smile', thumb: true, armR: 2.6, elR: .3, look: [0, 0] };
    if (g === 'final') dopt = { mood: 'happy', mouth: 'open', armR: 2.5 + Math.sin(t * 10) * .4, elR: .5, look: [.6, .3], headYaw: .4 };
  } else if (g === 'taladro') {
    const up = easeOut(lt / 1.4); lab.drill.position.set(lerp(6.5, 3.3, up), 0, .2); lab.bit.rotation.y = t * 14;
    hopt = { pos: [-.4, 0, .4], yaw: .9, armR: 2.7, fwdR: .3, mood: 'excited', look: [.8, .3], headYaw: .4 };
    dopt = { mood: 'scared', mouth: 'wobbly', look: [.9, .2], headYaw: .7, armL: .6, armR: .6, lean: -.1 }; dpos = [1.1, 0, .6];
  } else if (g === 'empuja') {
    const kk = clamp(lt / Math.max(.8, d - .6)), fall = clamp((lt - (d - .7)) / .5), x = lerp(.2, 1.7, ease(kk));
    dpos = [x, -fall * 1.6, .9]; dopt = { s: 1 - fall * .5, yaw: -1.2, lean: fall * 1.2, mood: 'scared', mouth: 'wobbly', look: [-.6, 0], armL: 2.5 + Math.sin(t * 14) * .4, armR: 2.5 - Math.sin(t * 14) * .4, legL: Math.sin(t * 11) * .5, legR: -Math.sin(t * 11) * .5 };
    hopt = { pos: [x - .65, 0, .9], yaw: 1.45, lean: .25, armR: .3, fwdR: 1.45, elR: .1, mood: 'excited', look: [.7, 0], legL: walk(t, .6), legR: -walk(t, .6) };
  } else if (g === 'ancla') {
    lab.anchor.visible = true; const fall = clamp((lt - .8) / .6);
    lab.anchor.position.set(1.7, lerp(1.0, -1.5, fall * fall), .9); lab.anchor.rotation.z = Math.sin(t * 6) * .2 * (1 - fall);
    hopt = { pos: [1.0, 0, .9], yaw: 1.2, armR: lerp(1.2, .3, fall), fwdR: 1.2, mood: 'excited', look: [.5, -.5], nod: .3 };
    dpos = [-.6, 0, .2]; dopt = { mood: 'squint', mouth: 'flat', look: [.6, -.3], armL: .3, armR: .3 };
  }
  poseHazel(hazel, hopt);
  poseDummy(dummy, { t, pos: dpos, yaw: dopt.yaw ?? -.3, ...dopt });
  poseBolt(bolt, { t, pos: [1.6, 2.2 + Math.sin(t) * .1, -.2], yaw: -.5, pitch: .1 });
  if ((g === 'pizarra' || g === 'plano') && lt < d) labCam(i, lt, d, 'screen');
  else if (g === 'empuja' || g === 'ancla') camAt(HORIZ ? [.6, 1.7, 6.4] : [.8, 1.6, 6.8], [.9, .9, .4], HORIZ ? 38 : 50);
  else if (g === 'taladro') camAt(HORIZ ? [1.2, 1.9, 7.6] : [1.4, 2.0, 8.6], [1.6, 1.6, 0], HORIZ ? 40 : 52);
  else labCam(i, lt, d);
}

// ---------- ESTUDIO: "REAL PROOF" con fotos ilustradas ----------
export const EST = new THREE.Scene();
const photoCanvas = document.createElement('canvas'); photoCanvas.width = 768; photoCanvas.height = 900;
const photoTex = new THREE.CanvasTexture(photoCanvas); photoTex.colorSpace = THREE.SRGBColorSpace;
{
  EST.background = new THREE.Color('#1d1b26'); EST.fog = new THREE.Fog('#1d1b26', 6, 16);
  mesh(new THREE.PlaneGeometry(30, 30), std('#2a2738', { r: .9 }), V(0, 0, 0), EST, { rot: [-Math.PI / 2, 0, 0], cast: false });
  EST.add(new THREE.HemisphereLight('#bfc8ff', '#2a2738', .6));
  const sp = new THREE.SpotLight('#fff2dd', 80, 20, .5, .4, 1.2); sp.position.set(1.5, 6, 4); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); EST.add(sp); sp.target.position.set(0, 1.6, 0); EST.add(sp.target);
  const pol = group(V(0, 2.1, -.3), EST); mesh(new THREE.BoxGeometry(1.5, 1.76, .03), std('#fbfbf7', { r: .6 }), V(0, 0, 0), pol);
  mesh(new THREE.PlaneGeometry(1.5, 1.76), new THREE.MeshStandardMaterial({ map: photoTex, roughness: .6 }), V(0, 0, .016), pol, { cast: false });
  mesh(new THREE.CylinderGeometry(.03, .03, .02, 12), std('#d6303f'), V(0, .82, .03), pol, { rot: [Math.PI / 2, 0, 0] });
  EST.userData.pol = pol;
}
export const FOTOS = {}; // clave: (g, w, h) dibuja la ilustración en el área 40..728 x 40..700, devuelve [título, subtítulo]
let fotoActual = null;
function setFoto(k) {
  if (fotoActual === k) return; fotoActual = k;
  const g = photoCanvas.getContext('2d'), w = 768, h = 900;
  g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(40, 40, w - 80, 660); g.clip();
  const [a, b] = (FOTOS[k] || (() => ['', '']))(g, w, h);
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(0,0,0,${.08 * rnd(i)})`; g.fillRect(40 + rnd(i + 1) * (w - 80), 40 + rnd(i + 2) * 660, 3, 3); }
  g.restore(); txt(g, a, w / 2, 775, 42, '#1d1b26', 'center', 800); txt(g, b, w / 2, 835, 30, '#1d1b26', 'center', 600);
  photoTex.needsUpdate = true;
}
export function sceneEstudio(lt, d, t, line) {
  put(EST); casco(false); setFoto(line.foto); const a = easeOut(lt * 2.5);
  EST.userData.pol.position.y = lerp(1.2, 2.1, a); EST.userData.pol.rotation.set(0, Math.sin(t * .8) * .12, -.05 * a);
  poseHazel(hazel, { pos: [HORIZ ? -1.3 : -.85, 0, .9], yaw: .5, write: lt / d, look: [.3, -.4], nod: .2 });
  poseDummy(dummy, { t, pos: [HORIZ ? 1.3 : .85, 0, .9], yaw: -.5, s: .85, thumb: true, armR: 2.6, elR: .3, mood: 'happy', mouth: 'smile' });
  poseBolt(bolt, { t, pos: [HORIZ ? 1.4 : .75, HORIZ ? 2.5 : 3.0, .5], yaw: -.4, s: .8 });
  camAt(HORIZ ? [lerp(-.2, .2, lt / d), 1.85, 5.6] : [0, 1.9, 8.4], [0, 1.6, 0], 40);
  bigText('REAL PROOF', HORIZ ? 300 : W / 2, HORIZ ? 150 : 300, HORIZ ? 80 : 110, '#5dff9a', clamp(lt * 3), -.03, back(lt * 2));
}

// ---------- OCÉANO (superficie) ----------
export const OCEANO = new THREE.Scene();
const waterGeo = new THREE.PlaneGeometry(200, 200, 140, 140); waterGeo.rotateX(-Math.PI / 2);
const waterBase = Float32Array.from(waterGeo.attributes.position.array);
{
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color('#4f8fd8') }, hor: { value: new THREE.Color('#dff0ff') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(normalize(p).y*2.5,0.,1.); gl_FragColor = vec4(mix(hor, top, h),1.); }' });
  OCEANO.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyMat));
  OCEANO.fog = new THREE.Fog('#cfe6fb', 40, 160);
  OCEANO.add(new THREE.HemisphereLight('#dff0ff', '#1f5f8f', 1.1));
  const sun = new THREE.DirectionalLight('#fff3e2', 2.4); sun.position.set(8, 14, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); OCEANO.add(sun);
  OCEANO.userData.water = mesh(waterGeo, new THREE.MeshStandardMaterial({ color: '#1f6fae', roughness: .25, metalness: .1, flatShading: true }), V(0, 0, 0), OCEANO, { cast: false });
  // islas / colinas al fondo
  for (let i = 0; i < 7; i++) { const x = -40 + i * 14 + rnd(i) * 6, r = 6 + rnd(i + 3) * 8;
    mesh(new THREE.SphereGeometry(r, 20, 12), std(i % 2 ? '#4f8a3c' : '#5f9a48', { r: .9 }), V(x, -r * .55, -70 - rnd(i + 1) * 20), OCEANO, { scale: [1.6, 1, 1], cast: false }); }
  // nubes
  for (let i = 0; i < 12; i++) { const c = group(V(-80 + rnd(i) * 160, 25 + rnd(i + 2) * 12, -60 - rnd(i + 4) * 60), OCEANO);
    for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(3 + rnd(i * 5 + k) * 3, 14, 10), std('#ffffff', { r: 1 }), V(k * 3 - 6, rnd(k + i) * 2, 0), c, { cast: false }); }
  // salpicaduras
  OCEANO.userData.splash = []; const spM = std('#e8f6ff', { r: .3, x: { transparent: true, opacity: .85 } });
  for (let i = 0; i < 26; i++) OCEANO.userData.splash.push(mesh(new THREE.SphereGeometry(.06 + rnd(i) * .07, 8, 6), spM, V(0, -5, 0), OCEANO, { cast: false }));
}
export function updOcean(t, amp = 1) {
  const p = waterGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = waterBase[i * 3], z = waterBase[i * 3 + 2];
    p.setY(i, amp * (Math.sin(x * .35 + t * 1.6) * .12 + Math.sin(z * .5 + t * 1.2 + x * .2) * .1 + Math.sin((x + z) * 1.3 + t * 3) * .03)); }
  p.needsUpdate = true; waterGeo.computeVertexNormals();
}
export function splash(t0, t, at) {
  OCEANO.userData.splash.forEach((s, i) => { const k = t - t0; const a = rnd(i) * 6.28, v = 1.5 + rnd(i + 1) * 2.5;
    if (k < 0 || k > 1.4) { s.visible = false; return; } s.visible = true;
    s.position.set(at[0] + Math.cos(a) * v * k * .6, at[1] + v * 2 * k - 4.9 * k * k, at[2] + Math.sin(a) * v * k * .6); });
}

// ---------- CASCO espacial para Dummy ----------
const helmet = group(V(0, .17, 0), dummy.head);
mesh(new THREE.SphereGeometry(.33, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#e6f6ff', transparent: true, opacity: .22, roughness: .05, metalness: 0 }), V(0, 0, 0), helmet, { cast: false });
mesh(new THREE.TorusGeometry(.24, .04, 10, 32), std('#e8e8ee', { m: .4, r: .3 }), V(0, -.24, 0), helmet, { rot: [Math.PI / 2, 0, 0] });
const pack = mesh(new THREE.BoxGeometry(.36, .42, .18), std('#e8e8ee', { m: .3, r: .4 }), V(0, .3, -.24), dummy.torso);
const wings = group(V(0, 0, 0), dummy.root);
for (const s of [-1, 1]) { const wg = s < 0 ? dummy.armL.el : dummy.armR.el;
  mesh(new THREE.BoxGeometry(.04, .55, .3), std('#f4f4fa', { r: .7, x: { side: THREE.DoubleSide } }), V(s * .12, -.2, -.05), wg, { scale: [1, 1, 1] }).userData.wing = true; }
export function casco(on, alas = false) {
  helmet.visible = on; pack.visible = on;
  dummy.armL.el.children.concat(dummy.armR.el.children).forEach(c => { if (c.userData.wing) c.visible = alas; });
}
casco(false);
