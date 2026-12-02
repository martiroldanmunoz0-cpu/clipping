// Episodio 004 — "What if you sank to the bottom of the Mariana Trench?" (Short vertical)
// Escenas: vaso, barco, hundir, everest, fondo, estudio, bucle.
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, screen, snowPoints, registrar, walk } from '../nucleo.js';
import { LAB, sceneEstudio, FOTOS, txt, circ, OCEANO, updOcean, casco } from '../entornos.js';

// vaso de corcho blanco (con la cara de Dummy dibujada)
const cupTex = canvasTex(256, 128, (g, w, h) => { noise(g, w, h, '#f6f6f0', 2500, .06, 2); circ(g, w * .5, h * .5, 26, '#ffc61a'); g.fillStyle = '#1d1b26'; g.fillRect(w * .5 - 26, h * .5 - 26, 26, 26); g.fillRect(w * .5, h * .5, 26, 26); txt(g, 'DUMMY', w * .5, h * .88, 18, '#1d1b26'); });
function makeCup(parent) {
  const g = group(V(0, 0, 0), parent);
  mesh(new THREE.CylinderGeometry(.16, .11, .32, 32, 1, true), new THREE.MeshStandardMaterial({ map: cupTex, roughness: .9, side: THREE.DoubleSide }), V(0, .16, 0), g);
  mesh(new THREE.TorusGeometry(.16, .012, 8, 32), std('#f6f6f0', { r: .9 }), V(0, .32, 0), g, { rot: [Math.PI / 2, 0, 0] });
  mesh(new THREE.CircleGeometry(.11, 32), std('#e8e8e0'), V(0, .002, 0), g, { rot: [-Math.PI / 2, 0, 0] });
  return g;
}
const cupBig = makeCup(LAB), cupSmall = makeCup(LAB); cupBig.visible = cupSmall.visible = false;

// ---------- barco en la superficie ----------
const ship = group(V(0, 0, 0), OCEANO); ship.visible = false;
{
  const hullM = std('#c23b2b', { r: .6 }), deckM = std('#e8e2d0', { r: .8 });
  mesh(new THREE.BoxGeometry(9, 1.4, 3.4), hullM, V(-2, -.2, -2.6), ship); mesh(new THREE.BoxGeometry(9, .12, 3.4), deckM, V(-2, .56, -2.6), ship);
  mesh(new THREE.BoxGeometry(2.6, 1.8, 2.4), std('#f4f4fa'), V(-4.5, 1.5, -2.6), ship);
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(.4, .3, .05), std('#2c333d'), V(-5.4 + k * .6, 1.9, -1.38), ship, { cast: false });
  // grúa en A
  const am = std('#ffcc1f', { m: .3, r: .5 });
  for (const z of [-1.4, -3.8]) { mesh(new THREE.BoxGeometry(.15, 3.2, .15), am, V(.6, 2.1, z), ship, { rot: [0, 0, -.45] }); }
  mesh(new THREE.BoxGeometry(.18, .18, 2.6), am, V(1.3, 3.55, -2.6), ship);
}
const cable = mesh(new THREE.CylinderGeometry(.012, .012, 1, 6), INK, V(0, 0, 0), OCEANO, { cast: false }); cable.visible = false;

// ---------- bajo el agua ----------
const SEA = new THREE.Scene(); const sea = {};
{
  SEA.background = new THREE.Color('#0a3a6a'); SEA.fog = new THREE.FogExp2('#0a3a6a', .06);
  sea.amb = new THREE.AmbientLight('#7fb8ff', 1.2); SEA.add(sea.amb);
  sea.top = new THREE.DirectionalLight('#bfe8ff', 1.5); sea.top.position.set(2, 10, 3); SEA.add(sea.top);
  sea.lamp = new THREE.SpotLight('#ffffff', 60, 14, .55, .5, 1.2); sea.lamp.castShadow = true; SEA.add(sea.lamp); SEA.add(sea.lamp.target);
  sea.fill = new THREE.PointLight('#bfe8ff', 4, 6); sea.fill.position.set(.5, 2.5, 2.5); SEA.add(sea.fill);
  sea.snow = snowPoints(1500, .05, '#e8f4ff', SEA);
  sea.cable = mesh(new THREE.CylinderGeometry(.012, .012, 30, 6), INK, V(0, 17, 0), SEA, { cast: false });
  sea.cup = makeCup(SEA);
  // animales luminosos
  sea.glow = []; for (let i = 0; i < 14; i++) { const c = ['#58e1ff', '#5dff9a', '#ff5dcf'][i % 3];
    const g = group(V(0, 0, 0), SEA); mesh(new THREE.SphereGeometry(.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(c, { x: { emissive: c, emissiveIntensity: 2, transparent: true, opacity: .8 } }), V(0, 0, 0), g, { cast: false });
    for (let k = 0; k < 5; k++) mesh(new THREE.CylinderGeometry(.006, .004, .35, 4), std(c, { x: { emissive: c, emissiveIntensity: 1.5 } }), V(Math.cos(k * 1.3) * .07, -.17, Math.sin(k * 1.3) * .07), g, { cast: false });
    sea.glow.push(g); }
  // pez linterna
  sea.angler = group(V(0, 0, 0), SEA); mesh(new THREE.SphereGeometry(.35, 20, 14), std('#2a2230', { r: .6 }), V(0, 0, 0), sea.angler, { scale: [1.3, 1, .9] });
  for (let k = 0; k < 6; k++) mesh(new THREE.ConeGeometry(.025, .12, 6), std('#f4f4fa'), V(.38, -.05 + (k % 2) * .08, -.15 + k * .06), sea.angler, { rot: [0, 0, k % 2 ? 0 : Math.PI] });
  mesh(new THREE.CylinderGeometry(.01, .01, .5, 6), std('#2a2230'), V(.2, .45, 0), sea.angler, { rot: [0, 0, -.6] });
  mesh(new THREE.SphereGeometry(.06, 12, 10), std('#bfffd0', { x: { emissive: '#5dff9a', emissiveIntensity: 3 } }), V(.45, .62, 0), sea.angler, { cast: false });
  mesh(new THREE.SphereGeometry(.05, 10, 8), std('#ffffff', { x: { emissive: '#ffffff', emissiveIntensity: .5 } }), V(.25, .12, .25), sea.angler);
  // fondo marino
  sea.floor = mesh(new THREE.PlaneGeometry(40, 40, 60, 60), new THREE.MeshStandardMaterial({ color: '#6a6458', roughness: 1, map: canvasTex(512, 512, (g, w, h) => noise(g, w, h, '#ffffff', 6000, .15, 3), [6, 6]) }), V(0, 0, 0), SEA, { rot: [-Math.PI / 2, 0, 0], cast: false });
  { const pa = sea.floor.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * .7) * Math.cos(pa.getY(i) * .5) * .25); sea.floor.geometry.computeVertexNormals(); }
  sea.amph = []; for (let i = 0; i < 18; i++) { const g = group(V(0, 0, 0), SEA); for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(.05 - k * .006, 8, 6), std('#f0e8dc', { r: .4, x: { transparent: true, opacity: .85 } }), V(k * .06, Math.sin(k) * .01, 0), g, { cast: false }); sea.amph.push(g); }
  // bolsa de plástico
  const bg = new THREE.SphereGeometry(.5, 24, 16); const pb = bg.attributes.position;
  for (let i = 0; i < pb.count; i++) { const y = pb.getY(i); pb.setXYZ(i, pb.getX(i) * (1 + Math.sin(y * 9) * .12), y * 1.3, pb.getZ(i) * .6 * (1 + Math.cos(pb.getX(i) * 11) * .1)); } bg.computeVertexNormals();
  sea.bag = mesh(bg, new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .55, roughness: .3, side: THREE.DoubleSide }), V(0, 0, 0), SEA, { cast: false });
  sea.handles = [-1, 1].map(s => mesh(new THREE.TorusGeometry(.12, .02, 6, 16, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .55 }), V(0, 0, 0), SEA, { cast: false }));
  sea.rocks = []; for (let i = 0; i < 20; i++) sea.rocks.push(mesh(new THREE.DodecahedronGeometry(.2 + rnd(i) * .5, 0), std('#4a463e', { r: 1 }), V((rnd(i) - .5) * 14, 0, -rnd(i + 1) * 10 + 1), SEA, { rot: [rnd(i), rnd(i + 2), 0] }));
}
function depthCol(m) { const k = clamp(Math.log10(Math.max(1, m)) / 3.2); return new THREE.Color('#2a8ad8').lerp(new THREE.Color('#010208'), k); }

function sceneHundir(lt, d, t, line, i) {
  put(SEA, { hazel: false }); casco(true);
  const m0 = line.prof || 200, k = clamp(lt / d), m = m0 * (.75 + .25 * k), col = depthCol(m);
  SEA.background = col; SEA.fog.color.copy(col); SEA.fog.density = .05 + (m > 500 ? .05 : 0);
  sea.amb.intensity = m > 500 ? .12 : 1.2; sea.top.intensity = m > 500 ? 0 : 1.5 * (1 - m / 400);
  sea.lamp.intensity = m > 500 ? 70 : 0; sea.fill.intensity = m > 500 ? 2 : 4;
  sea.floor.visible = false; sea.bag.visible = false; sea.handles.forEach(h => h.visible = false); sea.rocks.forEach(r => r.visible = false); sea.amph.forEach(a => a.visible = false);
  const P = sea.snow.geometry.attributes.position; for (let j = 0; j < P.count; j++) P.setXYZ(j, (rnd(j) - .5) * 10, ((rnd(j + 1) * 14 + t * 1.5) % 14) - 5, (rnd(j + 2) - .5) * 8); P.needsUpdate = true;
  sea.glow.forEach((g, j) => { g.visible = m >= 800; g.position.set(Math.sin(j * 2 + t * .3) * (1.5 + j % 4), 1 + Math.cos(j + t * .4) * 2 + (j % 3), -1.5 - (j % 5)); g.scale.setScalar(1 + Math.sin(t * 3 + j) * .1); });
  sea.angler.visible = m >= 800 && m < 5000; sea.angler.position.set(lerp(-3.5, -1.2, k), 1.4, -.6); sea.angler.rotation.y = 0;
  const sq = line.accion === 'aplastar' ? easeOut(clamp((lt - 1) / 2.5)) : 0;
  poseDummy(dummy, { t, pos: [0, .3 + Math.sin(t * 1.5) * .05, 0], yaw: .3 + Math.sin(t * .4) * .2, squash: sq * .6, mood: m > 500 ? 'scared' : 'normal', mouth: sq > .2 ? 'wobbly' : 'o', look: [-.5, -.2], armL: .4, armR: 1.2, fwdR: 1.3, elR: .4 });
  sea.cable.position.set(0, 17 + 2.1, 0);
  sea.cup.visible = true; dummy.armR.hand.updateWorldMatrix(true, false); const hp = new THREE.Vector3(); dummy.armR.hand.getWorldPosition(hp); sea.cup.position.set(hp.x, hp.y - .1, hp.z + .05); sea.cup.scale.setScalar(1 - sq * .4);
  poseBolt(bolt, { t, pos: [1.1, 2.3, .4], yaw: -.5, pitch: .3, fog: 0 });
  sea.lamp.position.set(1.1, 2.4, .6); sea.lamp.target.position.set(0, 1, 0);
  camAt([lerp(.5, .2, k), 1.6, 5.2], [0, 1.25, 0], 52);
  bigText(`-${Math.round(m).toLocaleString('en')} M`, W / 2, 330, 120, m > 500 ? '#7fd8ff' : '#fff', clamp(lt * 3));
}

function sceneBarco(lt, d, t, line, i) {
  put(OCEANO); casco(true); updOcean(t, .8); ship.visible = true;
  const roll = Math.sin(t * .9) * .03; ship.rotation.set(roll, 0, roll * .5); ship.position.set(0, Math.sin(t * 1.1) * .08, 0);
  const lower = easeOut(clamp((lt - .6) / (d - .8)));
  const top = V(1.95, 3.5, -2.6), hang = V(1.95, lerp(2.4, -1.6, lower), -1.0);
  poseDummy(dummy, { t, pos: [hang.x, hang.y - 1.9, hang.z], yaw: -.4, mood: 'scared', mouth: 'wobbly', look: [-.3, .5], armL: 2.9, armR: 1.2, fwdR: 1.2, legL: Math.sin(t * 6) * .4, legR: -Math.sin(t * 6) * .4 });
  cupBig.visible = false; const hp = new THREE.Vector3(); dummy.armR.hand.updateWorldMatrix(true, false); dummy.armR.hand.getWorldPosition(hp);
  cable.visible = true; const tp = V(1.95, 3.6, -2.6), bt = V(hang.x, hang.y + .1, hang.z), dd = bt.clone().sub(tp);
  cable.scale.set(1, dd.length(), 1); cable.position.copy(tp.clone().add(bt).multiplyScalar(.5)); cable.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize());
  poseHazel(hazel, { pos: [-.6, .62, -2.2], yaw: .8, armR: .5, fwdR: 1.4, elR: .5, mood: 'excited', look: [.6, -.3], nod: .2 });
  poseBolt(bolt, { t, pos: [3.4, 2.6, .5], yaw: -.8, pitch: .2 });
  camAt([5.2, 2.4, 9.4], [.6, 1.2, -1.2], 52);
  bigText('MARIANA TRENCH', W / 2, 330, 96, '#fff', clamp(lt * 3));
}

// ---------- Everest dentro de la fosa ----------
const EVE = new THREE.Scene(); const eve = {};
{
  EVE.background = new THREE.Color('#bfe0ff');
  EVE.add(new THREE.HemisphereLight('#ffffff', '#3a5a7a', 1.2)); const l = new THREE.DirectionalLight('#fff4e6', 2); l.position.set(4, 8, 10); EVE.add(l);
  // corte: agua (caja azul), paredes de la fosa (escala: 1 unidad = 1 km)
  const sh = new THREE.Shape(); sh.moveTo(-8, 0); sh.lineTo(-2.2, 0); sh.lineTo(-.8, -11); sh.lineTo(.8, -11); sh.lineTo(2.2, 0); sh.lineTo(8, 0); sh.lineTo(8, -13); sh.lineTo(-8, -13);
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 2, bevelEnabled: false }), std('#5a4a3a', { r: 1 }), V(0, 0, -1), EVE);
  const wsh = new THREE.Shape(); wsh.moveTo(-8, 0); wsh.lineTo(-2.2, 0); wsh.lineTo(-.8, -11); wsh.lineTo(.8, -11); wsh.lineTo(2.2, 0); wsh.lineTo(8, 0); wsh.lineTo(8, 1.2); wsh.lineTo(-8, 1.2);
  // agua: rectángulo por encima del fondo, dibujado como plano translúcido
  eve.water = mesh(new THREE.PlaneGeometry(16, 12.2), std('#1f6fae', { x: { transparent: true, opacity: .55, depthWrite: false } }), V(0, -5.5, 1.05), EVE, { cast: false });
  eve.mt = group(V(0, 0, 0), EVE);
  mesh(new THREE.ConeGeometry(2.2, 8.85, 8), std('#6a5a4a', { r: 1 }), V(0, 4.425, 0), eve.mt, { cast: false });
  mesh(new THREE.ConeGeometry(.9, 3.6, 8), std('#f4f8fc', { r: .9 }), V(0, 8.85 - 1.8 + .02, 0), eve.mt, { cast: false });
}
function sceneEverest(lt, d, t, line, i) {
  put(EVE, { hazel: false, bolt: false, dummy: true }); casco(false);
  const drop = easeOut(clamp((lt - .4) / 1.6)); eve.mt.position.set(0, lerp(4, -11, drop), .2);
  poseDummy(dummy, { t, pos: [3.5, 0, .5], s: .9, yaw: -.6, mood: 'scared', mouth: 'o', look: [-.6, -.4], armL: .3, armR: 1.4, fwdR: 1.2 });
  camAt([0, -4.5, 22], [0, -4.5, 0], 50);
  const top = -11 + 8.85 * 1;
  const [, yTop] = (() => { const o = new THREE.Object3D(); o.position.set(0, lerp(4, -11, drop) + 8.85, 0); EVE.add(o); const r = screen(o); EVE.remove(o); return r; })();
  const [, ySea] = (() => { const o = new THREE.Object3D(); o.position.set(0, 0, 0); EVE.add(o); const r = screen(o); EVE.remove(o); return r; })();
  bigText('EVEREST 8,849 M', W / 2, 300, 72, '#fff', clamp(lt * 3));
  if (drop > .95) { ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.moveTo(W * .78, ySea); ctx.lineTo(W * .78, yTop); ctx.stroke(); ctx.restore();
    bigText('2 KM', W * .78 + 10, (ySea + yTop) / 2, 80, C.yellow, clamp((lt - 2) * 3), 0, back((lt - 2) * 2)); }
}

// ---------- el vaso encoge (fondo) y el fondo con la bolsa ----------
function bottomBase(t, lampOn = true) {
  put(SEA, { hazel: false }); casco(true);
  SEA.background = new THREE.Color('#010208'); SEA.fog.color.set('#010208'); SEA.fog.density = .09;
  sea.amb.intensity = .1; sea.top.intensity = 0; sea.lamp.intensity = lampOn ? 80 : 0; sea.fill.intensity = 2.5;
  sea.floor.visible = true; sea.rocks.forEach(r => r.visible = true); sea.glow.forEach((g, j) => { g.visible = j < 4; g.position.set(-3 + j * 2, 2.5 + Math.sin(t + j), -4); });
  sea.angler.visible = false; sea.cup.visible = false; sea.bag.visible = false; sea.handles.forEach(h => h.visible = false);
  sea.amph.forEach((a, j) => { a.visible = true; const ang = t * (.3 + rnd(j) * .4) + j; a.position.set(Math.cos(ang) * (1 + rnd(j) * 3), .15 + rnd(j + 1) * .4, Math.sin(ang) * (1 + rnd(j + 1) * 2) - 1.5); a.rotation.y = -ang; });
  const P = sea.snow.geometry.attributes.position; for (let j = 0; j < P.count; j++) P.setXYZ(j, (rnd(j) - .5) * 10, ((rnd(j + 1) * 8 - t * .3) % 8 + 8) % 8, (rnd(j + 2) - .5) * 8); P.needsUpdate = true;
  sea.cable.position.set(0, 17 + 2.1, 0);
  poseBolt(bolt, { t, pos: [1.2, 2.2, .6], yaw: -.5, pitch: .4 });
  sea.lamp.position.set(1.2, 2.4, .8); sea.lamp.target.position.set(0, .4, 0);
}
function sceneVaso(lt, d, t, line, i) {
  if (line.fase === 'encoge') {
    bottomBase(t); const k = easeOut(clamp((lt - .5) / (d - 1)));
    poseDummy(dummy, { t, pos: [-.5, 0, 0], yaw: .5, squash: .2 + k * .65, mood: 'scared', mouth: 'wobbly', look: [.7, -.4], armL: 1.2, armR: 1.2 });
    sea.cup.visible = true; sea.cup.position.set(.6, 0, .6); sea.cup.scale.set(1.6 - k * .95, 1.6 - k * 1.0, 1.6 - k * .95); sea.cup.rotation.y = t * .2;
    camAt([.4, 1.3, 3.6], [.1, .55, 0], 50);
    bigText('1,000+ ATM', W / 2, 330, 120, '#ff8a8a', clamp(lt * 3), -.03, back(lt * 2));
    return;
  }
  labCups(lt, d, t, true);
}
function labCups(lt, d, t, intro) {
  put(LAB); casco(false); cupBig.visible = cupSmall.visible = true;
  const hp = new THREE.Vector3();
  poseHazel(hazel, { pos: [-.35, 0, .6], yaw: .15, armR: .25, fwdR: 1.5, elR: .6, armL: .25, fwdL: 1.5, elL: .6, mood: 'excited', look: [0, -.4], nod: .25, write: 0 });
  hazel.clip.visible = false;
  hazel.armR.hand.updateWorldMatrix(true, false); hazel.armR.hand.getWorldPosition(hp); cupSmall.position.set(hp.x, hp.y - .02, hp.z + .05); cupSmall.scale.set(.45, .42, .45);
  hazel.armL.hand.updateWorldMatrix(true, false); hazel.armL.hand.getWorldPosition(hp); cupBig.position.set(hp.x, hp.y - .08, hp.z + .05); cupBig.scale.setScalar(1);
  poseDummy(dummy, { t, pos: [.85, 0, .5], yaw: -.6, mood: intro ? 'scared' : 'squint', mouth: intro ? 'o' : 'flat', look: [-.7, -.4], armL: .3, armR: .3, squash: intro ? 0 : .35 });
  poseBolt(bolt, { t, pos: [.9, 2.1, .2], yaw: -.4 });
  camAt([.2, 1.45, 4.8], [.2, 1.1, 0], 52);
  if (intro) bigText('BEFORE', W * .3, 1150, 60, '#fff', clamp(lt * 3)), bigText('AFTER', W * .62, 1150, 60, C.yellow, clamp(lt * 3));
}
function sceneFondo(lt, d, t, line, i) {
  bottomBase(t); const k = clamp(lt / d);
  sea.bag.visible = true; sea.bag.position.set(.9, .5 + Math.sin(t * .8) * .05, -.6); sea.bag.rotation.set(Math.sin(t * .5) * .1, t * .1, .2);
  sea.handles.forEach((h, s) => { h.visible = true; h.position.set(.9 + (s ? .15 : -.15), 1.15 + Math.sin(t * .8) * .05, -.6); });
  sea.lamp.target.position.set(lerp(-1, .9, easeOut(k * 2)), .4, -.6);
  poseDummy(dummy, { t, pos: [-.6, 0, .3], yaw: .7, mood: k > .5 ? 'scared' : 'normal', mouth: 'o', look: [.8, -.2], armR: 1.6, fwdR: 1.2, armL: .3, nod: .1 });
  camAt([-.2, 1.4, 4.2], [.3, .7, -.3], 50);
  if (k > .5) bigText('?!', W * .6, 520, 160, C.yellow, 1, .1, back((k - .5) * 6));
}
function sceneBucle(lt, d, t, line, i) { labCups(lt, d, t, false); }

Object.assign(FOTOS, {
  vasos(g, w, h) { g.fillStyle = '#3a4a5a'; g.fillRect(0, 0, w, h);
    const cup = (x, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 70 * s, 600 - 220 * s); g.lineTo(x + 70 * s, 600 - 220 * s); g.lineTo(x + 48 * s, 600); g.lineTo(x - 48 * s, 600); g.closePath(); g.fill(); g.strokeStyle = '#ccc'; g.lineWidth = 4; g.stroke(); };
    cup(220, 1.6, '#f6f6f0'); cup(470, .75, '#f6f6f0'); cup(620, .55, '#f0e8d8'); txt(g, 'BEFORE', 220, 120, 40); txt(g, 'AFTER', 545, 120, 40, '#ffcc1f');
    return ['Styrofoam cups sent to the deep sea', 'The pressure squeezes out the air']; },
});

registrar({ SCENES: { vaso: sceneVaso, barco: sceneBarco, hundir: sceneHundir, everest: sceneEverest, fondo: sceneFondo, estudio: sceneEstudio, bucle: sceneBucle },
  post: (t, line) => { ship.visible = line.escena === 'barco'; cable.visible = line.escena === 'barco'; if (line.escena !== 'vaso' && line.escena !== 'bucle') { cupBig.visible = cupSmall.visible = false; hazel.clip.visible = true; } } });
