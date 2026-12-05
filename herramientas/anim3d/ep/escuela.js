// Formato «historias» (docs/formato-historias.md): la vida de Dummy en el instituto. Sin profesor ni dron.
// Escenas: comedor (mesas, alumnos que miran), pasillo (taquillas; "recuerdo": true = flash atrás en sepia),
//          eleccion (pantalla final A/B: "a" y "b" en la línea).
// Parámetros de línea: accion (dummy: quieto | panico | carta | mirar), lily (sentada | levantarse | caminar | nota),
//          chad (mesa | leer | reir), mirar (dummy | lily | chad: a quién miran los alumnos), cam (general | cerca | lily | chad).
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, WHITE, dummy, makeDummy, poseDummy,
  put, camAt, cam, screen, registrar, pick, HORIZ, walk } from '../nucleo.js';

const FOV = f => HORIZ ? f : f * 1.3;

// ---------- personajes nuevos (mismo esqueleto que Dummy) ----------
function pelo(c, col, tipo) {
  const m = std(col, { r: .8 }), h = c.head;
  if (tipo === 'coleta') {
    mesh(new THREE.SphereGeometry(.225, 32, 20, 0, Math.PI * 2, 0, Math.PI * .55), m, V(0, .19, -.01), h);
    mesh(new THREE.SphereGeometry(.07, 16, 12), m, V(0, .3, -.2), h);
    mesh(new THREE.CapsuleGeometry(.065, .26, 6, 12), m, V(0, .12, -.27), h, { rot: [.35, 0, 0] });
    const lazo = std('#e0233f', { r: .4 }); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.06, .12, 12), lazo, V(s * .065, .33, -.2), h, { rot: [0, 0, s * Math.PI / 2] });
    mesh(new THREE.SphereGeometry(.03, 10, 8), lazo, V(0, .33, -.2), h);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(.008, .03, .004), INK, V(s * (.06 + k * .02), .27 - k * .006, .2), h, { rot: [0, 0, s * (.6 - k * .4)], cast: false });
  } else if (tipo === 'pincho') {
    mesh(new THREE.SphereGeometry(.218, 32, 20, 0, Math.PI * 2, 0, Math.PI * .4), m, V(0, .19, 0), h);
    for (let k = 0; k < 7; k++) mesh(new THREE.ConeGeometry(.05, .14, 8), m, V((k - 3) * .055, .37 - Math.abs(k - 3) * .015, .05 - Math.abs(k - 3) * .02), h, { rot: [-.5, 0, (k - 3) * .12] });
  } else if (tipo === 'gorra') {
    const g = std(col, { r: .6 }); mesh(new THREE.SphereGeometry(.222, 24, 16, 0, Math.PI * 2, 0, Math.PI * .42), g, V(0, .19, 0), h);
    mesh(new THREE.CylinderGeometry(.16, .16, .015, 20, 1, false, -Math.PI / 2, Math.PI), g, V(0, .3, .13), h);
  } else if (tipo === 'melena') {
    mesh(new THREE.SphereGeometry(.23, 32, 20, 0, Math.PI * 2, 0, Math.PI * .6), m, V(0, .19, -.02), h);
    mesh(new THREE.CapsuleGeometry(.17, .14, 6, 16), m, V(0, .06, -.1), h, { scale: [1.25, 1, .7] });
  }
}
function falda(c, col) { mesh(new THREE.CylinderGeometry(.21, .3, .26, 24, 1, true), std(col, { r: .6, x: { side: THREE.DoubleSide } }), V(0, -.06, 0), c.hips); }
function chaqueta(c, col, mangas) {
  const m = std(col, { r: .6 }); mesh(new THREE.CapsuleGeometry(.205, .3, 8, 20), m, V(0, .3, 0), c.torso, { scale: [1.18, 1, .84] });
  if (mangas) for (const a of [c.armL, c.armR]) mesh(new THREE.CapsuleGeometry(.07, .22, 6, 12), std(mangas, { r: .6 }), V(0, -.15, 0), a.sh);
}
const lily = makeDummy({ col: '#ffb3c9', dark: '#e17aa0', target: false, cap: false }); pelo(lily, '#5a3220', 'coleta'); falda(lily, '#6d4ad8');
const chad = makeDummy({ col: '#7fb2ff', dark: '#3d6fd0', target: false, cap: false }); pelo(chad, '#ffd65a', 'pincho'); chaqueta(chad, '#c0262e', '#f4f4f4');
const COLS = [['#9be27a', '#5fae43', 'melena', '#2b1d14'], ['#c9a4ff', '#8c63d6', 'gorra', '#1f6feb'], ['#ffd09a', '#d99a5a', 'pincho', '#3a2a1a'],
  ['#8fe3e0', '#4fb0ac', 'coleta', '#e8c060'], ['#ff9f80', '#d8664a', 'melena', '#1d1b26'], ['#bfc6d4', '#8d95a6', 'gorra', '#2ca05a'],
  ['#f2e27a', '#c9b23f', 'melena', '#8a3b1d'], ['#a3d0ff', '#5f93d6', 'pincho', '#1d1b26'], ['#ffc2f0', '#d47fbf', 'coleta', '#1d1b26'], ['#b7f0a8', '#73c063', 'gorra', '#d8342a']];
const extras = COLS.map(([c, d, p, pc]) => { const e = makeDummy({ col: c, dark: d, target: false, cap: false }); pelo(e, pc, p); return e; });

// ---------- texturas ----------
const T = {
  suelo: canvasTex(512, 512, (g, w) => { for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { g.fillStyle = (a + b) % 2 ? '#e9e4d8' : '#b9c4cc'; g.fillRect(a * w / 8, b * w / 8, w / 8, w / 8); } }, [6, 6]),
  pared: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f3e7c9'; g.fillRect(0, 0, w, h); g.fillStyle = '#4f8f6f'; g.fillRect(0, h * .72, w, h * .28); g.fillStyle = '#3c735a'; g.fillRect(0, h * .7, w, h * .03); }, [3, 1]),
  menu: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#20262e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffcc1f'; g.font = '900 48px Inter'; g.textAlign = 'center'; g.fillText("TODAY'S LUNCH", w / 2, 60);
    g.fillStyle = '#fff'; g.font = '700 30px Inter'; ['PIZZA  $3', 'TACOS  $3', 'MYSTERY STEW  $1'].forEach((s, i) => g.fillText(s, w / 2, 115 + i * 44)); }),
  cartel: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffe1f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0336f'; g.font = '900 56px Inter'; g.textAlign = 'center'; g.fillText('WINTER DANCE', w / 2, 100);
    g.fillStyle = '#6d4ad8'; g.font = '800 36px Inter'; g.fillText('FRIDAY 7 PM · GYM', w / 2, 170); for (let k = 0; k < 14; k++) { g.fillStyle = ['#ffcc1f', '#58e1ff', '#e0336f'][k % 3]; g.beginPath(); g.arc(rnd(k) * w, 210 + rnd(k + 3) * 40, 8, 0, 7); g.fill(); } }),
  carta: canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#fff6f8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b9c7'; g.lineWidth = 3; for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(14, k * 26); g.lineTo(w - 14, k * 26); g.stroke(); }
    g.fillStyle = '#e0233f'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('♥', w / 2, h / 2 + 22); }),
};

// ---------- COMEDOR ----------
const COM = new THREE.Scene(); const com = {};
{
  COM.background = new THREE.Color('#f3e7c9'); COM.fog = new THREE.Fog('#f3e7c9', 30, 70);
  COM.add(new THREE.HemisphereLight('#ffffff', '#b9a98a', 1.3)); const l = new THREE.DirectionalLight('#fff3dd', 2.2); l.position.set(5, 10, 8); l.castShadow = true;
  l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); COM.add(l);
  mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: T.suelo, roughness: .5 }), V(0, 0, 0), COM, { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.PlaneGeometry(40, 9), new THREE.MeshStandardMaterial({ map: T.pared, roughness: .8 }), V(0, 4.5, -10), COM, { cast: false });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(30, 9), new THREE.MeshStandardMaterial({ map: T.pared, roughness: .8 }), V(s * 12, 4.5, 3), COM, { rot: [0, -s * Math.PI / 2, 0], cast: false });
  for (const x of [-7, 0, 7]) { // ventanas con luz de fuera
    mesh(new THREE.BoxGeometry(4.2, 3.2, .2), std('#ffffff'), V(x, 5.2, -9.9), COM); mesh(new THREE.PlaneGeometry(3.8, 2.8), std('#bfe6ff', { x: { emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: .6 } }), V(x, 5.2, -9.75), COM, { cast: false });
    mesh(new THREE.BoxGeometry(.12, 2.8, .1), std('#ffffff'), V(x, 5.2, -9.7), COM); }
  mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardMaterial({ map: T.menu }), V(-11.85, 4.6, -3), COM, { rot: [0, Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(3.6, 1.8), new THREE.MeshStandardMaterial({ map: T.cartel }), V(11.85, 4.4, -2), COM, { rot: [0, -Math.PI / 2, 0], cast: false });
  // barra del comedor con bandejas
  mesh(new THREE.BoxGeometry(9, 1.1, 1.2), std('#9aa6b2', { m: .6, r: .3 }), V(-6, .55, -8.6), COM); mesh(new THREE.BoxGeometry(9, .1, 1.4), std('#d8dee4', { m: .7, r: .2 }), V(-6, 1.15, -8.6), COM);
  for (let k = 0; k < 5; k++) mesh(new THREE.CylinderGeometry(.45, .45, .25, 20), std(['#ff7a3a', '#ffd34a', '#7ad36a', '#c9573a', '#f0e2b0'][k]), V(-9.4 + k * 1.7, 1.3, -8.6), COM);
  const tabla = std('#e7eef2', { r: .35 }), pata = std('#7a8590', { m: .6 }), banco = std('#2f7fbf', { r: .5 }), band = std('#ff8f3a', { r: .5 });
  com.mesas = [];
  for (const [z, w] of [[-5.5, 13], [-2, 13]]) {
    const g = group(V(0, 0, z), COM); com.mesas.push(g);
    mesh(new THREE.BoxGeometry(w, .14, 1.6), tabla, V(0, .82, 0), g); for (const x of [-w / 2 + .5, w / 2 - .5]) mesh(new THREE.BoxGeometry(.12, .8, 1.2), pata, V(x, .4, 0), g);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(w, .1, .45), banco, V(0, .46, s * 1.15), g);
    for (let k = 0; k < Math.floor(w / 2); k++) { const x = -w / 2 + 1.2 + k * 2 + rnd(k + z) * .5; mesh(new THREE.BoxGeometry(.7, .04, .5), band, V(x, .91, rnd(k * 3 + z) > .5 ? .35 : -.35), g);
      mesh(new THREE.CylinderGeometry(.09, .08, .25, 12), std(['#ff5a5a', '#58c1ff', '#ffe066'][k % 3]), V(x + .3, 1.02, -.1), g); }
  }
  // carta de amor (en la mano de Chad) y nota de Lily
  com.carta = mesh(new THREE.PlaneGeometry(.42, .32), new THREE.MeshStandardMaterial({ map: T.carta, side: THREE.DoubleSide }), V(0, 0, 0), COM, { cast: false });
  com.nota = mesh(new THREE.BoxGeometry(.18, .02, .12), std('#ffe36b', { r: .6 }), V(0, 0, 0), COM);
}
// sitio de cada extra: [x, mesa z, lado (-1 = mira a cámara)]
const SITIO = [[-5, -5.5, -1], [-2.5, -5.5, -1], [2.2, -5.5, -1], [4.8, -5.5, -1], [-4.2, -2, -1], [-1.6, -2, 1], [3.6, -2, -1], [5.4, -2, 1], [-5.2, -2, 1], [1.6, -5.5, 1]];
const DUMMY_P = [-1.4, 0, 1.6], LILY_SIT = [3.2, -2, -1];
function yawTo(from, to) { return Math.atan2(to[0] - from[0], to[2] - from[2]); }
function sentado(c, pos, yaw, o = {}) {
  poseDummy(c, { pos: [pos[0], -.42, pos[2]], yaw, legL: 1.45, legR: 1.45, kneeL: -1.5, kneeR: -1.5, armL: .15, armR: .15, fwdL: .7, fwdR: .7, elL: .9, elR: .9, ...o });
}
function sceneComedor(lt, d, t, line, i) {
  put(COM, { hazel: false, bolt: false }); for (const c of [lily, chad, ...extras]) { COM.add(c.root); c.root.visible = true; }
  const ac = line.accion || 'quieto', lm = line.lily || 'sentada', cm = line.chad || (line.lily ? 'sentado' : 'mesa');
  // Chad: subido a la mesa del medio leyendo la carta en voz alta
  const chadP = cm === 'sentado' ? [3.6, 0, -2] : [.2, .89, -2];
  if (cm === 'sentado') sentado(chad, [3.6, 0, -2 - 1.15], 0, { mood: 'happy', mouth: 'open' });
  else { const r = cm === 'reir'; poseDummy(chad, { t, pos: chadP, yaw: -.25, armR: r ? .4 : .2, fwdR: r ? .4 : 1.7, elR: r ? .3 : .9, armL: r ? 2.6 : .3, fwdL: r ? .2 : 1.2, elL: .6,
      mood: r ? 'happy' : 'normal', mouth: (Math.sin(t * 11) > 0 || r) ? 'open' : 'o', nod: r ? -.25 + Math.sin(t * 14) * .08 : -.1, lean: r ? -.1 : 0 });
    chad.armR.hand.updateWorldMatrix(true, false); const hp = chad.armR.hand.getWorldPosition(V(0, 0, 0)); com.carta.visible = !r; com.carta.position.set(hp.x - .05, hp.y + .2, hp.z + .12); com.carta.rotation.set(-.1, -.25, 0); }
  if (cm === 'sentado') com.carta.visible = false;
  // Lily
  let lp = [LILY_SIT[0], 0, LILY_SIT[1] + LILY_SIT[2] * 1.15];
  const haciaD = yawTo(lp, DUMMY_P);
  com.nota.visible = false;
  if (lm === 'sentada') sentado(lily, lp, Math.PI, { mood: line.mirar === 'lily' ? 'scared' : 'normal', mouth: 'o', headYaw: .4, look: [.4, 0] });
  else if (lm === 'levantarse') { const k = clamp(lt / 1.2); poseDummy(lily, { pos: [lp[0], lerp(-.42, 0, k), lp[2] + k * .4], yaw: lerp(Math.PI, haciaD, k), legL: lerp(1.45, 0, k), legR: lerp(1.45, 0, k), kneeL: lerp(-1.5, 0, k), kneeR: lerp(-1.5, 0, k), mood: 'normal', mouth: 'flat' }); }
  else { const k = lm === 'caminar' ? easeOut(clamp(lt / Math.max(1.5, d * .8))) : 1; const fin = [DUMMY_P[0] + 1, 0, DUMMY_P[2] - .9];
    const p = [lerp(lp[0], fin[0], k), 0, lerp(lp[2] + .4, fin[2], k)]; const yaw = yawTo(p, DUMMY_P); const w = lm === 'caminar' && k < 1 ? walk(t, 1) : 0;
    const da = lm === 'nota' ? easeOut(clamp(lt / .8)) : 0;
    poseDummy(lily, { t, pos: p, yaw, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdL: -w * .5, fwdR: lm === 'nota' ? da * 1.4 : w * .5, elR: lm === 'nota' ? .3 : .15,
      mood: lm === 'nota' ? 'happy' : 'normal', mouth: lm === 'nota' ? 'smile' : 'flat', nod: lm === 'nota' ? -.12 : 0 });
    lp = p;
    if (lm === 'nota') { lily.armR.hand.updateWorldMatrix(true, false); const hp = lily.armR.hand.getWorldPosition(V(0, 0, 0)); com.nota.visible = true; com.nota.position.set(hp.x, hp.y, hp.z); com.nota.rotation.set(0, yaw, .2); } }
  // Dummy
  const dyaw = yawTo(DUMMY_P, lm === 'sentada' || lm === 'levantarse' ? (cm === 'sentado' ? lp : chadP) : lp);
  const pan = ac === 'panico';
  poseDummy(dummy, { t, pos: DUMMY_P, yaw: dyaw, mood: pan ? 'scared' : ac === 'mirar' ? 'normal' : 'scared', mouth: pan ? 'wobbly' : 'o', sweat: pan ? 1 : .4,
    armL: pan ? 1.2 + Math.sin(t * 9) * .2 : .2, armR: pan ? 1.2 - Math.sin(t * 9) * .2 : .2, fwdL: pan ? 1.2 : 0, fwdR: pan ? 1.2 : 0, elL: pan ? 1.8 : .2, elR: pan ? 1.8 : .2,
    glow: pan ? .12 + .08 * Math.sin(t * 6) : 0, nod: pan ? .1 : 0 });
  if (pan) { dummy.glowMats[0].color.lerp(new THREE.Color('#ff6a5a'), .25); }
  // alumnos: todos giran la cabeza hacia quien toque (con un pequeño retraso cada uno)
  const quien = line.mirar === 'lily' ? lily.root.position.toArray() : line.mirar === 'chad' ? chadP : DUMMY_P;
  extras.forEach((e, k) => { const [x, z, s] = SITIO[k]; const p = [x, 0, z + s * 1.15]; const base = s < 0 ? 0 : Math.PI;
    const giro = clamp((lt - k * .06) * 3); let rel = yawTo(p, quien) - base; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
    const shock = k % 3 === 0 && line.mirar ? 1 : 0;
    sentado(e, p, base + rel * .5 * giro, { headYaw: rel * .5 * giro, mood: line.mirar ? (k % 2 ? 'scared' : 'normal') : 'normal', mouth: line.mirar ? (k % 3 ? 'o' : 'open') : 'smile',
      armL: shock ? .3 : .15, fwdL: shock ? 2.2 * giro : .7, elL: shock ? 2.3 * giro : .9, t, look: [0, .1] }); });
  // cámara
  const look = line.cam === 'lily' ? [lp[0], 1.4, lp[2]] : line.cam === 'chad' ? [chadP[0], chadP[1] + 1.5, chadP[2]] : line.cam === 'cerca' ? [DUMMY_P[0], 1.5, DUMMY_P[2]] : [0, 1.4, -1];
  if (line.cam === 'cerca') camAt([DUMMY_P[0] + 1.1, 1.85, DUMMY_P[2] + 2.6 - lt * .12], [DUMMY_P[0] + .4, 1.5, DUMMY_P[2] - .6], FOV(38));
  else if (line.cam === 'lily') camAt([lp[0] - 1.2, 1.7, lp[2] + 2.9 - lt * .15], [lp[0], 1.2, lp[2]], FOV(38));
  else if (line.cam === 'chad') camAt([chadP[0] - 1, 1.9, chadP[2] + 3.4 - lt * .15], [chadP[0], chadP[1] + 1.35, chadP[2]], FOV(40));
  else if (line.cam === 'frente') camAt([1.9 - lt * .05, 2.35, -3.3 + lt * .15], [-1.3, 1.45, 1.6], FOV(34)); // por encima del hombro de Chad: la carta delante, la cara de Dummy detrás
  else { const a = pick(i, [[1.7, 2.3, 6.6], [-2.8, 2.1, 6.3], [.4, 3.1, 7.2]]); camAt([a[0], a[1], a[2] - Math.min(lt, 4) * .25], [-.2, 1.45, -.8], FOV(42)); }
  if (line.dice) { lily.head.updateWorldMatrix(true, false); const [bx, by] = screen(lily.head, [0, .62, 0]); bubble(clamp(bx, 300, W - 300), clamp(by, 300, H - 340), line.dice, clamp(lt * 4) * clamp((d - lt) * 4), HORIZ ? 60 : 76); }
}

// ---------- PASILLO (taquillas) ----------
const PAS = new THREE.Scene(); const pas = {};
{
  PAS.background = new THREE.Color('#e9e1cf'); PAS.fog = new THREE.Fog('#e9e1cf', 14, 40);
  PAS.add(new THREE.HemisphereLight('#ffffff', '#a89c84', 1.4)); const l = new THREE.DirectionalLight('#fff', 1.6); l.position.set(3, 8, 6); l.castShadow = true; PAS.add(l);
  mesh(new THREE.PlaneGeometry(10, 60), new THREE.MeshStandardMaterial({ map: T.suelo, roughness: .45 }), V(0, 0, -10), PAS, { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.PlaneGeometry(60, 6), new THREE.MeshStandardMaterial({ map: T.pared }), V(0, 3, -1.2), PAS, { cast: false });
  const cols = ['#d8423a', '#2f7fbf'];
  pas.puertas = [];
  for (let k = -9; k <= 9; k++) { const x = k * .8, g = group(V(x, 0, -1), PAS), c = std(cols[(k + 20) % 2], { m: .5, r: .35 });
    mesh(new THREE.BoxGeometry(.76, 2.4, .5), c, V(0, 1.2 + .1, -.1), g);
    const pu = group(V(-.36, 0, .16), g); mesh(new THREE.BoxGeometry(.74, 2.3, .04), c, V(.37, 1.3, 0), pu);
    for (let r = 0; r < 4; r++) mesh(new THREE.BoxGeometry(.4, .03, .02), std('#1d1b26'), V(.37, 2.2 - r * .07, .03), pu);
    mesh(new THREE.BoxGeometry(.05, .2, .04), std('#c9ced6', { m: .9, r: .2 }), V(.66, 1.4, .04), pu);
    mesh(new THREE.PlaneGeometry(.2, .1), std('#f4f4f4'), V(.37, 1.75, .03), pu, { cast: false });
    pas.puertas.push(pu); }
  pas.carta = mesh(new THREE.PlaneGeometry(.3, .23), new THREE.MeshStandardMaterial({ map: T.carta, side: THREE.DoubleSide }), V(0, 0, 0), PAS, { cast: false });
  mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ map: T.cartel }), V(9.5, 3.6, -1.15), PAS, { cast: false });
}
function scenePasillo(lt, d, t, line, i) {
  put(PAS, { hazel: false, bolt: false }); PAS.add(chad.root); PAS.add(lily.root);
  const k = clamp(lt / Math.max(1.5, d * .7));
  // Dummy mete la carta por la rejilla de la taquilla de al lado (la de Chad); la de Lily es la azul de la izquierda
  const xL = -.8, xC = 0; poseDummy(dummy, { t, pos: [lerp(-2.6, xC + .1, easeOut(clamp(k * 1.6))), 0, .35], yaw: Math.PI + .25, fwdR: 1.6 * clamp(k * 2 - .4), elR: .4, armR: .1,
    mood: 'happy', mouth: 'smile', legL: walk(t, 1 - clamp(k * 1.6)), legR: -walk(t, 1 - clamp(k * 1.6)) });
  dummy.armR.hand.updateWorldMatrix(true, false); const hp = dummy.armR.hand.getWorldPosition(V(0, 0, 0));
  const dentro = clamp((k - .62) * 4); pas.carta.position.set(lerp(hp.x, xC + .37 - .36 + .0, dentro), lerp(hp.y + .08, 2.18, dentro), lerp(hp.z - .1, -.82, dentro)); pas.carta.rotation.set(0, 0, 0); pas.carta.scale.setScalar(1 - dentro * .7);
  chad.root.visible = false; lily.root.visible = false;
  camAt([-.8 + lt * .08, 1.7, 3.8], [-.3, 1.5, -.9], FOV(44));
  // etiquetas de las taquillas (la de Lily y la de Chad)
  despues(() => { for (const [x, txt, col] of [[xL, 'LILY', '#ff7aa8'], [xC, 'CHAD', '#7fb2ff']]) { const p = new THREE.Vector3(x + .01, 1.75, -.82).project(cam); const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
      ctx.save(); ctx.font = `900 ${HORIZ ? 44 : 58}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 11; ctx.strokeStyle = C.ink; ctx.strokeText(txt, sx, sy - 60); ctx.fillStyle = col; ctx.fillText(txt, sx, sy - 60); ctx.restore(); } });
  if (line.recuerdo) despues(() => { ctx.save(); ctx.fillStyle = 'rgba(120,80,30,.22)'; ctx.fillRect(0, 0, W, H); const gr = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .75);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,25,10,.55)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    ctx.font = `900 ${HORIZ ? 52 : 68}px Inter`; const w = ctx.measureText('THIS MORNING').width + 60; ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; rr(W / 2 - w / 2, HORIZ ? 40 : 250, w, HORIZ ? 84 : 104, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THIS MORNING', W / 2, (HORIZ ? 40 : 250) + (HORIZ ? 44 : 54)); ctx.restore(); });
}

// ---------- ELECCIÓN A/B (pantalla final de la parte 1) ----------
function sceneEleccion(lt, d, t, line, i) {
  sceneComedor(Math.min(lt, .9) + 2, d, 2 + Math.min(lt, .9), { ...line, lily: 'nota', chad: 'sentado', mirar: 'lily', cam: 'cerca', dice: null }, i);
  camAt([DUMMY_P[0] + .2, 1.9, DUMMY_P[2] + 2.6], [DUMMY_P[0] + .5, 1.55, DUMMY_P[2] - .4], FOV(36));
  const a = line.a || 'A', b = line.b || 'B';
  despues(() => { ctx.save(); ctx.fillStyle = `rgba(10,10,20,${.45 * clamp(lt * 3)})`; ctx.fillRect(0, 0, W, H);
    const card = (y, letra, txt, col, k) => { const e = back(clamp(k)); if (e <= 0) return; const w = W * .92, h = HORIZ ? 140 : 240; ctx.save(); ctx.translate(W / 2, y); ctx.scale(e, e);
      ctx.fillStyle = col; ctx.strokeStyle = C.ink; ctx.lineWidth = 10; rr(-w / 2, -h / 2, w, h, 34); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; rr(-w / 2 + 24, -h / 2 + 24, h - 48, h - 48, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.font = `900 ${HORIZ ? 84 : 130}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letra, -w / 2 + h / 2, 6);
      let fs = HORIZ ? 60 : 84; ctx.font = `900 ${fs}px Inter`; const maxw = w - h - 50; while (ctx.measureText(txt).width > maxw && fs > 30) { fs -= 2; ctx.font = `900 ${fs}px Inter`; }
      ctx.textAlign = 'left'; ctx.lineWidth = fs * .18; ctx.strokeStyle = C.ink; ctx.strokeText(txt, -w / 2 + h + 10, 6); ctx.fillStyle = '#fff'; ctx.fillText(txt, -w / 2 + h + 10, 6); ctx.restore(); };
    const y0 = HORIZ ? H * .34 : H * .3, sep = HORIZ ? 170 : 290;
    card(y0, 'A', a, '#ff4f7b', lt * 2.5 - .2); card(y0 + sep, 'B', b, '#3d8bff', lt * 2.5 - .6);
    const k = clamp(lt * 2 - 1.2); if (k > 0) { ctx.globalAlpha = k; ctx.font = `900 ${HORIZ ? 60 : 84}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 14; ctx.strokeStyle = C.ink;
      const s = 'COMMENT A OR B', y = y0 + sep * 2 + (HORIZ ? 10 : 40); ctx.strokeText(s, W / 2, y); ctx.fillStyle = C.yellow; ctx.fillText(s, W / 2, y);
      ctx.font = `800 ${HORIZ ? 44 : 60}px Inter`; ctx.lineWidth = 11; const s2 = 'MOST VOTES = PART 2'; ctx.strokeText(s2, W / 2, y + (HORIZ ? 70 : 100)); ctx.fillStyle = '#fff'; ctx.fillText(s2, W / 2, y + (HORIZ ? 70 : 100)); }
    ctx.restore(); });
}

registrar({ SCENES: { comedor: sceneComedor, pasillo: scenePasillo, eleccion: sceneEleccion }, insertos: false });
