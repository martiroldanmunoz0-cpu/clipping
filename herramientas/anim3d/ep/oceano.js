// Episodio 015 — "What If Dummy Sank to the Bottom of the Ocean?" (largo, 16:9)
// Escenas: lab (gesto, monitor), barco (colgar | bajar), hundir (prof en metros + accion), fondo (prof + accion),
//          everest, vaso (fase: encoge), estudio (foto).
// hundir.accion: crujir | mirar | rojo | buzo | peces | apagar | oscuro | brillo | rape | frio | ballena | barco (pecio) |
//                aplastar | nieve | borde | paredes | vaso | caracol | llegar | subir
// fondo.accion:  esqueleto | pepino | mirar | anfipodos | bolsa
// HUD: medidor de profundidad a la derecha en hundir/fondo (zonas del océano y marca de Dummy).
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, screen, snowPoints, registrar, HORIZ, walk, pick, CUR } from '../nucleo.js';
import { LAB, sceneLab, sceneEstudio, FOTOS, MON, txt, circ, OCEANO, updOcean, casco } from '../entornos.js';
import { persona } from './reparto.js';

const FOV = f => HORIZ ? f : f * 1.35;
const ZONAS = [[0, 'SUNLIGHT', '#2f9be0'], [200, 'TWILIGHT', '#1a4f9a'], [1000, 'MIDNIGHT', '#14204a'], [4000, 'ABYSS', '#0b1030'], [6000, 'HADAL', '#05060f']];
function depthCol(m) { const k = clamp(Math.log10(Math.max(1, m)) / 3.1); return new THREE.Color('#3aa0e8').lerp(new THREE.Color('#010208'), k); }

// banderita roja en el casco (a 10 m deja de verse roja)
const flagM = std('#e0233f', { r: .6 });
const flag = group(V(.12, .5, -.05), dummy.head); mesh(new THREE.CylinderGeometry(.008, .008, .32, 6), std('#d8d8d8', { m: .6 }), V(0, .16, 0), flag);
mesh(new THREE.BoxGeometry(.16, .1, .01), flagM, V(.08, .27, 0), flag); flag.visible = false;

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

// =====================================================================================
// BARCO en la superficie (grúa en A, cable)
// =====================================================================================
const ship = group(V(0, 0, 0), OCEANO); ship.visible = false;
{
  const hullM = std('#c23b2b', { r: .6 }), deckM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d8cfb8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,60,40,.35)'; g.lineWidth = 3; for (let y = 0; y < h; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, [4, 2]), roughness: .8 });
  mesh(new THREE.BoxGeometry(12, 1.6, 4.2), hullM, V(-3, -.25, -2.6), ship); mesh(new THREE.BoxGeometry(12, .12, 4.2), deckM, V(-3, .58, -2.6), ship);
  mesh(new THREE.BoxGeometry(12.1, .3, 4.3), std('#f4f4fa'), V(-3, .75, -2.6), ship, { scale: [1, 1, 1] }).visible = false;
  mesh(new THREE.BoxGeometry(3, 2.2, 3), std('#f4f4fa', { r: .5 }), V(-6.5, 1.7, -2.6), ship); mesh(new THREE.BoxGeometry(2.4, 1, 2.6), std('#f4f4fa', { r: .5 }), V(-6.6, 3.3, -2.6), ship);
  for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(.45, .35, .05), std('#2c333d', { m: .5, r: .2 }), V(-7.6 + k * .55, 2.0, -1.08), ship, { cast: false });
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(.4, .3, .05), std('#2c333d', { m: .5, r: .2 }), V(-7.5 + k * .6, 3.4, -1.28), ship, { cast: false });
  mesh(new THREE.CylinderGeometry(.06, .06, 1.6, 8), std('#e8e8ee', { m: .6 }), V(-6.6, 4.6, -2.6), ship); mesh(new THREE.SphereGeometry(.22, 14, 10), std('#ffffff'), V(-6.6, 5.4, -2.6), ship);
  const rail = std('#f4f4fa', { m: .4 }); for (let x = -8.8; x < 2.8; x += .6) mesh(new THREE.CylinderGeometry(.02, .02, .5, 6), rail, V(x, .9, -.55), ship, { cast: false });
  mesh(new THREE.BoxGeometry(11.6, .03, .03), rail, V(-3, 1.15, -.55), ship, { cast: false });
  // contenedores y carrete del cable
  [['#2f7fbf', -2.5], ['#ffb000', -1.0]].forEach(([c, x]) => mesh(new THREE.BoxGeometry(1.3, 1.1, 1.8), std(c, { r: .6 }), V(x, 1.2, -3.3), ship));
  mesh(new THREE.CylinderGeometry(.55, .55, .9, 24), std('#4a4f5a', { m: .6 }), V(-.2, 1.3, -1.6), ship, { rot: [Math.PI / 2, 0, 0] });
  const am = std('#ffcc1f', { m: .3, r: .5 });
  for (const z of [-1.4, -3.8]) mesh(new THREE.BoxGeometry(.18, 3.6, .18), am, V(.9, 2.3, z), ship, { rot: [0, 0, -.45] });
  mesh(new THREE.BoxGeometry(.2, .2, 2.7), am, V(1.75, 3.95, -2.6), ship);
}
const cable = mesh(new THREE.CylinderGeometry(.014, .014, 1, 6), INK, V(0, 0, 0), OCEANO, { cast: false }); cable.visible = false;

function sceneBarco(lt, d, t, line, i) {
  put(OCEANO); casco(true); flag.visible = true; flagM.color.set('#e0233f'); updOcean(t, .8); ship.visible = true;
  const roll = Math.sin(t * .9) * .025; ship.rotation.set(roll, 0, roll * .5); ship.position.set(0, Math.sin(t * 1.1) * .08, 0);
  const baja = line.accion === 'bajar', lower = baja ? easeOut(clamp((lt - .3) / (d - .5))) : 0;
  const hang = V(2.35, lerp(2.5, -2.2, lower), -1.0);
  poseDummy(dummy, { t, pos: [hang.x, hang.y - 1.9, hang.z], yaw: -.5 + Math.sin(t * .7) * .15, mood: 'scared', mouth: 'wobbly', look: [-.3, .5], armL: 2.9, armR: .3, fwdR: .4, legL: Math.sin(t * 6) * .4, legR: -Math.sin(t * 6) * .4 });
  cable.visible = true; const tp = V(2.35, 4.0, -1.2).add(ship.position), bt = V(hang.x, hang.y + .1, hang.z), dd = bt.clone().sub(tp);
  cable.scale.set(1, dd.length(), 1); cable.position.copy(tp.clone().add(bt).multiplyScalar(.5)); cable.quaternion.setFromUnitVectors(V(0, 1, 0), dd.normalize());
  poseHazel(hazel, { pos: [-.4, .65, -2.0], yaw: .9, armR: .5, fwdR: 1.4, elR: .5, mood: 'excited', look: [.6, -.3], nod: .2 });
  poseBolt(bolt, { t, pos: [3.9, 2.8, .4], yaw: -.8, pitch: .2 });
  if (lower > .7) { OCEANO.userData.splash.forEach((s, j) => { const k = (lower - .7) * 3; const a = rnd(j) * 6.28, v = 1 + rnd(j + 1) * 2; s.visible = k < 1.3; s.position.set(2.35 + Math.cos(a) * v * k * .5, v * 1.6 * k - 3 * k * k, -1 + Math.sin(a) * v * k * .5); }); }
  else OCEANO.userData.splash.forEach(s => s.visible = false);
  const u = clamp(lt / d);
  if ((CUR.k || 0) % 2) camAt([4.6, 1.2, 4.6 - u * .3], [2.2, lerp(.8, -.6, lower), -1], FOV(40));
  else camAt([lerp(8.5, 7.5, u), 2.6, 11], [0, 1.2, -1.6], FOV(44));
  if (i < 8) bigText('PACIFIC OCEAN', W / 2, HORIZ ? 120 : 330, HORIZ ? 70 : 96, '#fff', clamp(lt * 3) * clamp((d - lt) * 3));
}

// =====================================================================================
// BAJO EL AGUA
// =====================================================================================
const SEA = new THREE.Scene(); const sea = {};
const glowM = c => std(c, { x: { emissive: new THREE.Color(c), emissiveIntensity: 2.2, transparent: true, opacity: .85 } });
{
  SEA.background = new THREE.Color('#0a3a6a'); SEA.fog = new THREE.FogExp2('#0a3a6a', .06);
  sea.amb = new THREE.AmbientLight('#7fb8ff', 1.2); SEA.add(sea.amb);
  sea.hemi = new THREE.HemisphereLight('#bfe8ff', '#0a2a4a', .8); SEA.add(sea.hemi);
  sea.top = new THREE.DirectionalLight('#bfe8ff', 1.5); sea.top.position.set(2, 10, 3); SEA.add(sea.top);
  sea.lamp = new THREE.SpotLight('#ffffff', 60, 16, .55, .5, 1.2); sea.lamp.castShadow = true; SEA.add(sea.lamp); SEA.add(sea.lamp.target);
  sea.fill = new THREE.PointLight('#bfe8ff', 4, 9, 1.2); sea.fill.position.set(.8, 2.4, 3.2); SEA.add(sea.fill);
  sea.snow = snowPoints(1800, .05, '#e8f4ff', SEA);
  sea.cable = mesh(new THREE.CylinderGeometry(.014, .014, 40, 6), INK, V(0, 22, 0), SEA, { cast: false });
  sea.cup = makeCup(SEA);
  // rayos de sol (zona iluminada)
  const rayM = new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  sea.rays = []; for (let k = 0; k < 9; k++) { const r = mesh(new THREE.PlaneGeometry(.9 + rnd(k) * 1.2, 30), rayM, V(-8 + k * 2 + rnd(k) * 1.5, 10, -4 - rnd(k + 3) * 6), SEA, { rot: [0, rnd(k) * .6, .25], cast: false }); sea.rays.push(r); }
  // banco de peces (instanciado)
  const fishG = new THREE.BoxGeometry(.22, .08, .05); fishG.translate(0, 0, 0);
  sea.fish = new THREE.InstancedMesh(fishG, std('#b8d6ea', { m: .7, r: .25 }), 160); sea.fish.frustumCulled = false; SEA.add(sea.fish);
  // peces linterna: puntitos de luz
  sea.lantern = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 8, 6), glowM('#7fe8ff'), 120); sea.lantern.frustumCulled = false; SEA.add(sea.lantern);
  // medusas luminosas
  sea.glow = []; for (let j = 0; j < 16; j++) { const c = ['#58e1ff', '#5dff9a', '#ff5dcf', '#9a7bff'][j % 4];
    const g = group(V(0, 0, 0), SEA); mesh(new THREE.SphereGeometry(.16, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), glowM(c), V(0, 0, 0), g, { cast: false });
    for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(.006, .003, .45, 4), glowM(c), V(Math.cos(k * 1.1) * .09, -.23, Math.sin(k * 1.1) * .09), g, { cast: false });
    sea.glow.push(g); }
  // chispas de bioluminiscencia
  sea.chispas = new THREE.InstancedMesh(new THREE.SphereGeometry(.03, 6, 5), glowM('#6fd0ff'), 220); sea.chispas.frustumCulled = false; SEA.add(sea.chispas);
  // rape (pez abisal) con dientes de cristal y señuelo
  sea.angler = group(V(0, 0, 0), SEA); { const body = std('#2a2230', { r: .5 });
    mesh(new THREE.SphereGeometry(.55, 22, 16), body, V(0, 0, 0), sea.angler, { scale: [1.35, 1, .95] });
    mesh(new THREE.ConeGeometry(.35, .5, 4), body, V(-.85, 0, 0), sea.angler, { rot: [0, 0, Math.PI / 2] });
    mesh(new THREE.BoxGeometry(.5, .06, .5), std('#160f1a'), V(.55, -.12, 0), sea.angler);
    for (let k = 0; k < 9; k++) mesh(new THREE.ConeGeometry(.03, .2, 6), std('#e8f4ff', { x: { transparent: true, opacity: .8 } }), V(.6, (k % 2 ? -.05 : -.18), -.3 + k * .075), sea.angler, { rot: [0, 0, k % 2 ? Math.PI : 0] });
    const rod = mesh(new THREE.CylinderGeometry(.015, .015, .8, 6), body, V(.3, .7, 0), sea.angler, { rot: [0, 0, -.7] });
    sea.lure = mesh(new THREE.SphereGeometry(.09, 14, 10), glowM('#bfffd0'), V(.62, 1.0, 0), sea.angler, { cast: false });
    sea.lureL = new THREE.PointLight('#8fffb0', 3, 3); sea.lureL.position.set(.62, 1.0, 0); sea.angler.add(sea.lureL);
    for (const z of [-.3, .3]) mesh(new THREE.SphereGeometry(.07, 10, 8), std('#ffffff', { x: { emissive: '#ffffff', emissiveIntensity: .3 } }), V(.4, .2, z), sea.angler); }
  // cachalote (de bloques, enorme)
  sea.whale = group(V(0, 0, 0), SEA); { const wm = std('#5a6474', { r: .6 });
    mesh(new THREE.BoxGeometry(5, 2.2, 2), wm, V(0, 0, 0), sea.whale); mesh(new THREE.BoxGeometry(3.5, 1.6, 1.5), wm, V(-4, -.1, 0), sea.whale);
    mesh(new THREE.BoxGeometry(2.4, .9, .9), wm, V(-6.7, 0, 0), sea.whale); mesh(new THREE.BoxGeometry(.6, .18, 3), wm, V(-8.1, 0, 0), sea.whale);
    mesh(new THREE.BoxGeometry(3.6, .35, .6), std('#2a2f38'), V(1.2, -1.15, 0), sea.whale);
    for (const z of [-1.01, 1.01]) { mesh(new THREE.BoxGeometry(.12, .12, .02), std('#0d0f14'), V(1.4, .2, z), sea.whale); mesh(new THREE.BoxGeometry(1.1, .1, .5), wm, V(-.8, -.9, z * 1.1), sea.whale, { rot: [z > 0 ? .5 : -.5, 0, 0] }); } }
  sea.whaleL = new THREE.PointLight('#9fc8ff', 0, 14, 1.2); SEA.add(sea.whaleL);
  // buceador (escafandra moderna: neopreno, botella, aletas)
  sea.buzo = persona({ piel: '#e9b48e', piel2: '#c98d66', pelo: 'gorra', peloCol: '#1d1b26', camiseta: '#1d1b26', largas: true, pantalon: '#1d1b26', zapas: '#ffcc1f', seed: 7 });
  SEA.add(sea.buzo.root); { const tank = mesh(new THREE.CylinderGeometry(.13, .13, .62, 14), std('#ffcc1f', { m: .4, r: .3 }), V(0, .35, -.25), sea.buzo.torso);
    mesh(new THREE.BoxGeometry(.32, .12, .05), std('#58e1ff', { x: { transparent: true, opacity: .6 } }), V(0, .08, .2), sea.buzo.head); }
  // pez caracol (rosado, translúcido)
  sea.snail = group(V(0, 0, 0), SEA); { const sm = std('#f3c9cf', { r: .3, x: { transparent: true, opacity: .78 } });
    mesh(new THREE.SphereGeometry(.32, 20, 14), sm, V(0, 0, 0), sea.snail, { scale: [1.2, .9, .8] });
    mesh(new THREE.ConeGeometry(.24, 1.1, 14), sm, V(-.85, 0, 0), sea.snail, { rot: [0, 0, Math.PI / 2] });
    for (const z of [-.2, .2]) mesh(new THREE.SphereGeometry(.045, 8, 6), std('#1d1b26'), V(.28, .1, z), sea.snail);
    sea.snailFin = mesh(new THREE.BoxGeometry(.9, .02, .5), sm, V(-.3, -.22, 0), sea.snail); }
  // pecio (barco hundido de principios del siglo XX, genérico): proa con barandilla, ojos de buey, óxido
  sea.wreck = group(V(0, 0, 0), SEA); { const rust = new THREE.MeshStandardMaterial({ map: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3a2a22'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${150 + rnd(k) * 80},${60 + rnd(k + 1) * 40},20,${.15 + rnd(k + 2) * .35})`; g.fillRect(rnd(k + 3) * w, rnd(k + 4) * h, 2 + rnd(k) * 10, 6 + rnd(k + 5) * 40); } }, [3, 1]), roughness: .95 });
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(14, 0); sh.lineTo(16, 3.2); sh.lineTo(0, 3.2); sh.lineTo(0, 0);
    const hull = mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), rust, V(-8, 0, -1.5), sea.wreck);
    for (let k = 0; k < 12; k++) mesh(new THREE.CircleGeometry(.12, 12), std('#0d0d10'), V(-7 + k * 1.1, 2.3, 1.52), sea.wreck, { cast: false });
    const rail = std('#5a4030', { r: .9 }); for (let x = -7.8; x < 7.8; x += .5) mesh(new THREE.CylinderGeometry(.025, .025, .5, 5), rail, V(x, 3.45, 1.4), sea.wreck, { rot: [0, 0, (rnd(x) - .5) * .4] });
    mesh(new THREE.CylinderGeometry(.12, .16, 4, 8), rail, V(2, 5, 0), sea.wreck, { rot: [0, 0, .5] });
    for (let k = 0; k < 40; k++) mesh(new THREE.ConeGeometry(.04 + rnd(k) * .05, .3 + rnd(k + 1) * .6, 5), std('#8a5a3a', { r: 1 }), V(-7.5 + rnd(k + 2) * 15, 3.2 - rnd(k + 3) * .2, -1.4 + rnd(k + 4) * 2.9), sea.wreck, { rot: [Math.PI, 0, 0] }); // «rusticles» colgando
    sea.wreck.rotation.set(0, -.5, .08); }
  sea.wreckL = new THREE.PointLight('#ffe2c0', 0, 16, 1.1); SEA.add(sea.wreckL);
  // fondo marino
  const floorTex = canvasTex(512, 512, (g, w, h) => noise(g, w, h, '#ffffff', 7000, .16, 3), [8, 8]);
  sea.floor = mesh(new THREE.PlaneGeometry(60, 60, 80, 80), new THREE.MeshStandardMaterial({ color: '#7a7262', roughness: 1, map: floorTex }), V(0, 0, 0), SEA, { rot: [-Math.PI / 2, 0, 0], cast: false });
  { const pa = sea.floor.geometry.attributes.position; for (let j = 0; j < pa.count; j++) pa.setZ(j, Math.sin(pa.getX(j) * .7) * Math.cos(pa.getY(j) * .5) * .22 + Math.sin(pa.getX(j) * 2.3 + pa.getY(j)) * .05); sea.floor.geometry.computeVertexNormals(); }
  sea.floor.receiveShadow = true;
  sea.rocks = []; for (let j = 0; j < 26; j++) sea.rocks.push(mesh(new THREE.DodecahedronGeometry(.2 + rnd(j) * .6, 0), std('#4a463e', { r: 1 }), V((rnd(j) - .5) * 16, 0, -rnd(j + 1) * 12 + 1.5), SEA, { rot: [rnd(j), rnd(j + 2), 0] }));
  // borde de la fosa (el suelo se acaba) y paredes de la fosa
  sea.cliff = group(V(0, 0, 0), SEA); { const cm = std('#3d3830', { r: 1 }); mesh(new THREE.BoxGeometry(30, 40, 6), cm, V(0, -20.01, 2), sea.cliff); for (let k = 0; k < 18; k++) mesh(new THREE.DodecahedronGeometry(.3 + rnd(k) * .5, 0), cm, V(-8 + k, -.6 - rnd(k + 1) * 6, -1.05), sea.cliff); }
  sea.walls = group(V(0, 0, 0), SEA); { const wm = std('#2e2a26', { r: 1 });
    for (const s of [-1, 1]) for (let k = 0; k < 14; k++) mesh(new THREE.DodecahedronGeometry(2.4 + rnd(k + s) * 1.6, 0), wm, V(s * (5.5 + rnd(k) * 1.5), -6 + k * 2.4, -2 - rnd(k + 9) * 5), sea.walls, { rot: [rnd(k), rnd(k + 1), 0] }); }
  // anfípodos
  sea.amph = []; for (let j = 0; j < 30; j++) { const g = group(V(0, 0, 0), SEA); for (let k = 0; k < 5; k++) mesh(new THREE.SphereGeometry(.05 - k * .006, 8, 6), std('#f0e8dc', { r: .4, x: { transparent: true, opacity: .85 } }), V(k * .06, Math.sin(k) * .01, 0), g, { cast: false }); sea.amph.push(g); }
  // bolsa de plástico
  const bg = new THREE.SphereGeometry(.5, 24, 16); const pb = bg.attributes.position;
  for (let j = 0; j < pb.count; j++) { const y = pb.getY(j); pb.setXYZ(j, pb.getX(j) * (1 + Math.sin(y * 9) * .12), y * 1.3, pb.getZ(j) * .6 * (1 + Math.cos(pb.getX(j) * 11) * .1)); } bg.computeVertexNormals();
  sea.bag = mesh(bg, new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .55, roughness: .3, side: THREE.DoubleSide }), V(0, 0, 0), SEA, { cast: false });
  sea.handles = [-1, 1].map(() => mesh(new THREE.TorusGeometry(.12, .02, 6, 16, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .55 }), V(0, 0, 0), SEA, { cast: false }));
  // esqueleto de ballena con vida encima
  sea.skel = group(V(0, 0, 0), SEA); { const bone = std('#e8e0cc', { r: .6 });
    for (let k = 0; k < 22; k++) mesh(new THREE.BoxGeometry(.32, .26, .3), bone, V(-5 + k * .45, .25 + Math.sin(k * .3) * .05, 0), sea.skel);
    for (let k = 0; k < 11; k++) { const r = 1.1 - Math.abs(k - 4) * .07; mesh(new THREE.TorusGeometry(r, .06, 6, 18, Math.PI), bone, V(-3.2 + k * .55, .25, 0), sea.skel, { rot: [0, Math.PI / 2, 0] }); }
    mesh(new THREE.BoxGeometry(2.4, .7, 1.4), bone, V(5.6, .4, 0), sea.skel, { rot: [0, 0, -.1] }); mesh(new THREE.BoxGeometry(2.6, .2, .3), bone, V(5.4, .05, .6), sea.skel);
    const osedax = glowM('#ff6a8a'); osedax.emissiveIntensity = .4;
    for (let k = 0; k < 90; k++) mesh(new THREE.CylinderGeometry(.015, .02, .08 + rnd(k) * .1, 4), osedax, V(-5 + rnd(k + 1) * 11, .4 + rnd(k + 2) * .2, (rnd(k + 3) - .5) * .4), sea.skel, { cast: false });
    sea.crabs = []; for (let k = 0; k < 10; k++) { const c = group(V(0, 0, 0), sea.skel); mesh(new THREE.BoxGeometry(.22, .08, .16), std('#c8643a', { r: .6 }), V(0, .06, 0), c); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.12, .02, .03), std('#c8643a'), V(.12 * s, .05, .08), c); sea.crabs.push(c); } }
  // pepino de mar que «anda»
  sea.pepino = group(V(0, 0, 0), SEA); { const pm = std('#f0a8b8', { r: .3, x: { transparent: true, opacity: .8 } });
    mesh(new THREE.CapsuleGeometry(.18, .5, 8, 14), pm, V(0, .25, 0), sea.pepino, { rot: [0, 0, Math.PI / 2] });
    sea.pepPatas = []; for (let k = 0; k < 10; k++) sea.pepPatas.push(mesh(new THREE.CylinderGeometry(.025, .02, .18, 5), pm, V(-.3 + (k % 5) * .15, .08, k < 5 ? -.12 : .12), sea.pepino));
    for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.015, .01, .25, 5), pm, V(-.05 + k * .08, .5, 0), sea.pepino, { rot: [0, 0, -.4] }); }
}
const ALL = () => [sea.fish, sea.lantern, sea.chispas, sea.angler, sea.whale, sea.buzo.root, sea.snail, sea.wreck, sea.floor, sea.cliff, sea.walls, sea.bag, ...sea.handles, sea.skel, sea.pepino, sea.cup, ...sea.rocks, ...sea.amph, ...sea.glow, ...sea.rays];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);

function profDe(line, k) { // profundidad que enseña el medidor: de la frase anterior con «prof» a la de esta
  const L = (window.__TL || {}).lineas || []; const idx = L.findIndex(x => x.id === line.id); let prev = idx <= 0 ? (line.prof ?? 0) : 0; // la 1.ª frase ya empieza a su profundidad (gancho)
  for (let j = idx - 1; j >= 0; j--) if (L[j].prof != null) { prev = L[j].prof; break; }
  const p = line.prof ?? prev; return lerp(prev > p ? p : prev, p, line.accion === 'subir' ? 1 - k * .1 : easeOut(clamp(k * 1.4)));
}
function aguaBase(m, t, o = {}) {
  put(SEA, { hazel: false }); casco(true); flag.visible = true;
  const col = depthCol(m); SEA.background = col; SEA.fog.color.copy(col); SEA.fog.density = m < 200 ? .05 : m < 1000 ? .07 : .09;
  const luz = clamp(1 - Math.log10(Math.max(1, m)) / 3); // 1 en superficie → 0 a 1000 m
  sea.amb.intensity = .12 + luz * 1.1; sea.hemi.intensity = luz * .8; sea.top.intensity = luz * 1.6;
  sea.lamp.intensity = o.lampOff ? 0 : m > 150 ? 90 : 0; sea.fill.intensity = o.lampOff ? .12 : m > 150 ? 3.2 : 3.5; sea.fill.color.set(m > 150 ? '#fff2dc' : '#bfe8ff');
  // la bandera roja: a 10 m ya no hay rojo
  flagM.color.set('#e0233f').lerp(new THREE.Color('#2a1a22'), clamp((m - 3) / 8));
  window.__tinte = m < 400 ? [.92 - luz * .05, 1.0, 1.12] : [.95, .98, 1.08];
  ALL().forEach(o => { if (o) o.visible = false; }); sea.cable.visible = true; sea.whaleL.intensity = 0; sea.wreckL.intensity = 0; sea.floor.position.z = 0; sea.amph.forEach(a => a.scale.setScalar(1));
  sea.rays.forEach((r, j) => { r.visible = m < 220; r.material.opacity = .08 * luz; r.position.y = 10 + Math.sin(t * .3 + j) * .4; });
  const P = sea.snow.geometry.attributes.position, nieve = o.nieve ? 1 : .35; sea.snow.visible = m > 100 || o.nieve;
  for (let j = 0; j < P.count; j++) P.setXYZ(j, (rnd(j) - .5) * 12, ((rnd(j + 1) * 14 + t * (o.fondo ? -.25 : 1.4) * (o.nieve ? .6 : 1)) % 14 + 14) % 14 - 5, (rnd(j + 2) - .5) * 9);
  P.needsUpdate = true; sea.snow.material.size = o.nieve ? .07 : .045; sea.snow.material.opacity = nieve;
  poseBolt(bolt, { t, pos: [1.25, 2.35, .55], yaw: -.5, pitch: .35 }); sea.lamp.position.set(1.25, 2.45, .7); sea.lamp.target.position.set(0, 1, 0);
}
function peces(t, n, cx, cy, cz, r, col) {
  sea.fish.visible = true; sea.fish.count = n; sea.fish.material.color.set(col || '#b8d6ea');
  for (let j = 0; j < n; j++) { const a = t * (.35 + rnd(j) * .1) + rnd(j + 1) * 6.28, rr = r * (.6 + rnd(j + 2) * .5);
    _e.set(0, -a - Math.PI / 2, 0); _q.setFromEuler(_e); _m.compose(V(cx + Math.cos(a) * rr, cy + (rnd(j + 3) - .5) * 2.2 + Math.sin(t * 2 + j) * .05, cz + Math.sin(a) * rr * .6), _q, _s); sea.fish.setMatrixAt(j, _m); }
  sea.fish.instanceMatrix.needsUpdate = true;
}
function puntos(im, t, n, area, blink = 0) {
  im.visible = true; im.count = n;
  for (let j = 0; j < n; j++) { const on = blink ? (Math.sin(t * (2 + rnd(j) * 4) + j * 3) > 1 - blink * 2 ? 1 : .001) : 1;
    _m.compose(V((rnd(j) - .5) * area[0] + Math.sin(t * .2 + j) * .3, rnd(j + 1) * area[1] - 1, -1 - rnd(j + 2) * area[2]), _q.identity(), V(on, on, on)); im.setMatrixAt(j, _m); }
  im.instanceMatrix.needsUpdate = true;
}
function crack(k) { // el cristal del casco se agrieta (2D encima de la cabeza)
  if (k <= 0) return; const [x, y] = screen(dummy.head, [0, .17, .2]);
  despues(() => { ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${.85 * k})`; ctx.lineWidth = HORIZ ? 2.5 : 3.5; const R = (HORIZ ? 70 : 110) * k;
    for (let a = 0; a < 7; a++) { ctx.beginPath(); let px = x - 10, py = y - 15; ctx.moveTo(px, py); const ang = a * .9 + .3; for (let s = 1; s <= 4; s++) { px += Math.cos(ang + (rnd(a * 9 + s) - .5)) * R / 4; py += Math.sin(ang + (rnd(a * 7 + s) - .5)) * R / 4; ctx.lineTo(px, py); } ctx.stroke(); }
    ctx.restore(); });
}
function medidor(m) { // HUD: profundidad y zonas
  despues(() => { ctx.save(); const x = HORIZ ? W - 120 : W - 110, y0 = HORIZ ? 120 : 420, h = HORIZ ? H - 300 : 900, w = 26; const Y = d => y0 + h * Math.min(1, d / 11000);
    ZONAS.forEach(([d0, , col], j) => { const d1 = j + 1 < ZONAS.length ? ZONAS[j + 1][0] : 11000; ctx.fillStyle = col; ctx.fillRect(x, Y(d0), w, Y(d1) - Y(d0)); });
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.strokeRect(x, y0, w, h);
    ctx.font = `800 ${HORIZ ? 18 : 22}px Inter`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ZONAS.forEach(([d0, n], j) => { const d1 = j + 1 < ZONAS.length ? ZONAS[j + 1][0] : 11000; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText(n, x - 10, (Y(d0) + Y(d1)) / 2); });
    const yy = Y(m); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(x + w + 4, yy); ctx.lineTo(x + w + 24, yy - 12); ctx.lineTo(x + w + 24, yy + 12); ctx.fill();
    ctx.font = `900 ${HORIZ ? 30 : 36}px Inter`; ctx.textAlign = 'right'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; const s = `${Math.round(m).toLocaleString('en')} m`;
    ctx.strokeText(s, x - 10, yy - (HORIZ ? 28 : 34)); ctx.fillStyle = C.yellow; ctx.fillText(s, x - 10, yy - (HORIZ ? 28 : 34)); ctx.restore(); });
}

function sceneHundir(lt, d, t, line, i) {
  const k = clamp(lt / d), m = profDe(line, k), ac = line.accion || 'mirar';
  aguaBase(m, t, { lampOff: ac === 'oscuro' && (i === 0 && !HORIZ ? lt >= 1.1 : lt < d * .55), nieve: ac === 'nieve' });
  const sq = ac === 'aplastar' ? easeOut(clamp((lt - .6) / 2.5)) * .35 : ac === 'crujir' ? .08 + Math.sin(t * 30) * .02 * clamp(lt) : 0;
  const shake = ac === 'crujir' ? Math.sin(t * 47) * .015 : 0;
  let dpos = [0, .3 + Math.sin(t * 1.5) * .05, 0], dyaw = .3 + Math.sin(t * .4) * .2, dopt = { mood: m > 500 ? 'scared' : 'normal', mouth: 'o', look: [-.5, -.2], armL: .4, armR: 1.1, fwdR: 1.1, elR: .4 };
  // cosas de cada acción
  if (ac === 'mirar' || ac === 'frio' || ac === 'subir' || ac === 'llegar') { if (m < 900) peces(t, 90, -1, 1.2, -4, 5, m < 200 ? '#b8d6ea' : '#6a86a8'); if (m > 900) puntos(sea.chispas, t, 40, [12, 6, 8], .3); }
  if (ac === 'rojo') { peces(t, 60, -1, 1.5, -5, 6); dopt = { mood: 'scared', mouth: 'o', look: [.2, .8], headYaw: .3, armR: 2.4, fwdR: .4, elR: 1.5, armL: .3 }; }
  if (ac === 'buzo') { peces(t, 70, -1, 1.5, -5, 6); sea.buzo.root.visible = true; const bx = lerp(-3.5, -1.6, easeOut(k));
    poseDummy(sea.buzo, { t, pos: [bx, 1.0, -.8], yaw: Math.PI / 2, legL: Math.sin(t * 3) * .4, legR: -Math.sin(t * 3) * .4, armL: .2, armR: 2.6 + Math.sin(t * 2) * .1, elR: .3, mood: 'happy', mouth: 'flat' });
    sea.buzo.root.rotation.z = -1.2; dopt.look = [-.8, 0]; dyaw = -.6; }
  if (ac === 'peces') { peces(t, 150, 0, 1.3, -2.5, 3.2, m > 300 ? '#55708f' : '#b8d6ea'); if (m > 300) puntos(sea.lantern, t, 110, [10, 5, 7], .15); dopt = { mood: 'happy', mouth: 'smile', look: [-.6, 0], armR: 2.3 + Math.sin(t * 8) * .3, elR: .3, armL: .2 }; }
  if (ac === 'apagar' || ac === 'oscuro') { puntos(sea.chispas, t, ac === 'oscuro' ? (lt > d * .45 ? 6 : 0) : 30, [10, 5, 6], .25); dopt = { mood: 'scared', mouth: 'wobbly', look: [Math.sin(t * 1.4) * .8, 0], armL: .9, armR: .9, fwdL: .8, fwdR: .8 }; }
  if (ac === 'brillo') { puntos(sea.chispas, t, 220, [14, 7, 10], .45); sea.glow.forEach((g, j) => { g.visible = true; g.position.set(Math.sin(j * 2 + t * .3) * (1.6 + j % 5), .6 + Math.cos(j + t * .4) * 1.8 + (j % 3), -1.2 - (j % 6)); g.scale.setScalar(1 + Math.sin(t * 3 + j) * .1); });
    dopt = { mood: 'happy', mouth: 'o', look: [Math.sin(t * .8) * .7, .3], armL: .4, armR: .4 }; }
  if (ac === 'rape') { sea.angler.visible = true; const ax = lerp(-4.5, -1.35, easeOut(k)); sea.angler.position.set(ax, 1.3 + Math.sin(t) * .08, -.5); sea.angler.rotation.y = 0;
    sea.lureL.intensity = 3 + Math.sin(t * 5) * 1; puntos(sea.chispas, t, 30, [10, 5, 6], .3); dopt = { mood: 'scared', mouth: 'wobbly', look: [-.9, 0], lean: -.15, armL: 1.5, armR: 1.5, fwdL: 1.3, fwdR: 1.3, elL: 1.2, elR: 1.2 }; dyaw = -.4; dpos[0] = lerp(0, .5, k); }
  if (ac === 'frio') { dopt = { mood: 'scared', mouth: 'wobbly', armL: 1.3 + Math.sin(t * 30) * .05, armR: 1.3 - Math.sin(t * 30) * .05, fwdL: 1.6, fwdR: 1.6, elL: 2.2, elR: 2.2, look: [0, 0] }; dpos[0] += Math.sin(t * 40) * .01; }
  if (ac === 'ballena') { sea.whale.visible = true; sea.whale.position.set(lerp(9, -6, k), 2.4, -3.6); sea.whale.rotation.set(0, Math.PI, Math.sin(t) * .02); sea.whaleL.intensity = 14; sea.whaleL.position.set(sea.whale.position.x + 2, 4.5, -.5); puntos(sea.chispas, t, 40, [12, 6, 8], .3);
    dopt = { mood: 'scared', mouth: 'o', look: [-.6, .5], armL: .5, armR: .5 }; dyaw = .2; }
  if (ac === 'barco') { sea.wreck.visible = true; sea.wreck.position.set(-1.5, -.2 + (1 - k) * .3, -5); sea.wreckL.intensity = 22; sea.wreckL.position.set(1.5, 4, -1.5); sea.floor.visible = true; sea.floor.position.y = -.3; sea.rocks.forEach(r => r.visible = true); dpos = [1.5, 1.8 - k * .8, 1]; dyaw = -.9; dopt = { mood: 'normal', mouth: 'o', look: [-.8, -.3], armL: .3, armR: 1.4, fwdR: 1.2 }; }
  if (ac === 'aplastar') { puntos(sea.chispas, t, 30, [10, 5, 6], .3); dopt = { mood: 'scared', mouth: 'wobbly', look: [0, 0], armL: 1.2, armR: 1.2 }; }
  if (ac === 'nieve') { dopt = { mood: 'happy', mouth: 'o', look: [0, .8], armR: 1.6, fwdR: .9, elR: .3, armL: 1.6, fwdL: .9, elL: .3, nod: -.3 }; }
  if (ac === 'borde') { sea.floor.visible = true; sea.floor.position.y = 0; sea.rocks.forEach(r => r.visible = true); sea.cliff.visible = true; sea.cliff.position.set(0, 0, 0); sea.floor.position.z = 29; sea.rocks.forEach(r => r.visible = r.position.z > -.8); dpos = [0, 0, .2]; dyaw = Math.PI;
    dopt = { mood: 'scared', mouth: 'o', look: [0, -.8], nod: .35, lean: .2, armL: .3, armR: .3 }; }
  if (ac === 'paredes') { sea.walls.visible = true; sea.walls.position.y = (t * .8) % 2.4; puntos(sea.chispas, t, 12, [8, 5, 6], .2); dopt.look = [Math.sin(t * .9) * .9, 0]; }
  if (ac === 'vaso') { sea.cup.visible = true; dummy.armR.hand.updateWorldMatrix(true, false); const hp = new THREE.Vector3(); dummy.armR.hand.getWorldPosition(hp); sea.cup.position.set(hp.x, hp.y - .1, hp.z + .05); const kk = easeOut(clamp((lt - .8) / (d - 1))); sea.cup.scale.set(1 - kk * .45, 1 - kk * .5, 1 - kk * .45);
    dopt = { mood: 'scared', mouth: 'o', look: [.4, -.5], armR: 1.1, fwdR: 1.4, elR: .6, armL: .3 }; }
  if (ac === 'caracol') { sea.snail.visible = true; sea.snail.position.set(lerp(-3.8, -1.25, easeOut(k)), 1.2 + Math.sin(t * 1.2) * .08, -.3); sea.snail.rotation.set(0, 0, Math.sin(t * 2) * .05); sea.snailFin.scale.z = 1 + Math.sin(t * 6) * .2;
    sea.amph.forEach((a, j) => { if (j < 8) { a.visible = true; const an = t * .5 + j; a.position.set(Math.cos(an) * 2, .2 + rnd(j) * 2, -2 + Math.sin(an)); } }); dopt = { mood: 'happy', mouth: 'o', look: [-.8, 0], armL: .3, armR: 2.2, elR: .4 }; dyaw = -.3; }
  if (ac === 'crujir') { puntos(sea.chispas, t, 15, [8, 5, 6], .2); if (m > 9000) { sea.walls.visible = true; sea.walls.position.y = 0; } dopt = { mood: 'scared', mouth: 'wobbly', look: [0, .7], nod: -.3, armL: 2.2, armR: 2.2, fwdL: .3, fwdR: .3, elL: 1.8, elR: 1.8 }; }
  if (ac === 'llegar' || ac === 'subir') { sea.floor.visible = true; sea.floor.position.y = ac === 'llegar' ? lerp(-3, -.02, easeOut(k)) : lerp(-.02, -5, k); sea.rocks.forEach(r => r.visible = true); sea.walls.visible = true; sea.walls.position.y = 0;
    sea.amph.forEach((a, j) => { a.visible = j < 10; const an = t * .4 + j; a.position.set(Math.cos(an) * (1 + rnd(j) * 2), sea.floor.position.y + .12, Math.sin(an) - 1.2); a.rotation.y = -an; }); dpos = [0, ac === 'llegar' ? .25 : .3 + k * 1.5, 0]; }
  if (ac === 'subir') dopt = { mood: 'happy', mouth: 'smile', look: [0, .8], armL: 2.6, armR: .3, nod: -.2 };
  poseDummy(dummy, { t, pos: [dpos[0] + shake, dpos[1], dpos[2]], yaw: dyaw, squash: sq, ...dopt });
  sea.cable.position.set(dpos[0], 20 + dpos[1] + 1.9, dpos[2]);
  if (ac === 'crujir') crack(clamp(lt * .8));
  // cámara
  const u = lt - (CUR.a || 0), kk = CUR.k || 0;
  if (ac === 'rape' && kk % 2) camAt([-.3, 1.7, 3.9], [-.7, 1.35, -.3], FOV(44));
  else if (ac === 'rojo' && kk % 2 === 0) camAt([.9, 2.2, 2.4], [.15, 2.1, 0], FOV(34));
  else if (ac === 'ballena') camAt([2.5, 1.3, 6.5], [-1, 2, -3], FOV(50));
  else if (ac === 'barco') camAt([3.5 - u * .1, 1.8, 6.2], [-1, 1.2, -5], FOV(48));
  else if (ac === 'borde') camAt(kk % 2 ? [4.4, 1.7, .9] : [1.4, 2.6, 3.4 - u * .1], kk % 2 ? [0, .5, -.7] : [0, .2, -2.5], FOV(52));
  else if (ac === 'buzo' || ac === 'caracol') camAt([-.6, 1.5, 4.6 - u * .08], [-.9, 1.25, -.3], FOV(46));
  else if (ac === 'vaso') camAt([1.5, 1.55, 3.3], [.3, 1.3, 0], FOV(40));
  else if (ac === 'crujir' && kk % 2 === 0) camAt([.5 + shake, 2.0, 2.6], [0, 1.85, 0], FOV(36));
  else if (kk % 2) camAt([-1.8 + u * .05, 2.4, 3.2], [0, 1.3, 0], FOV(44));
  else camAt([lerp(.6, .2, clamp(u / 6)), 1.6, 5.2 - clamp(u / 8) * .6], [0, 1.25, 0], FOV(46));
  medidor(m);
}

// ---------- FONDO (con el suelo) ----------
function sceneFondo(lt, d, t, line, i) {
  const k = clamp(lt / d), m = line.prof || 4300, ac = line.accion || 'mirar', hondo = m > 6000;
  aguaBase(m, t, { fondo: true }); sea.cable.visible = hondo;
  sea.floor.visible = true; sea.floor.position.y = 0; sea.rocks.forEach(r => r.visible = true); if (hondo) { sea.walls.visible = true; sea.walls.position.y = 0; }
  puntos(sea.chispas, t, hondo ? 10 : 25, [12, 5, 8], .2);
  sea.amph.forEach((a, j) => { a.visible = hondo && (ac === 'anfipodos' ? true : j < 12); const an = t * (.3 + rnd(j) * .4) + j; a.position.set(Math.cos(an) * (1 + rnd(j) * 3), .1 + (ac === 'anfipodos' ? 0 : rnd(j + 1) * .4), Math.sin(an) * (1 + rnd(j + 1) * 2) - 1.5); a.rotation.y = -an; if (ac === 'anfipodos') { a.scale.setScalar(2.2); a.position.set(Math.cos(an) * (.4 + rnd(j) * 1.6), .1, Math.sin(an) * .8 - .3 + rnd(j + 2) * .8); } });
  let dpos = [-.6, 0, .3], dyaw = .7, dopt = { mood: 'normal', mouth: 'o', look: [.6, -.3], armL: .3, armR: .3 };
  if (ac === 'esqueleto') { sea.skel.visible = true; sea.skel.position.set(.5, 0, -2.2); sea.skel.rotation.y = .25; sea.crabs.forEach((c, j) => { c.position.set(-4 + j * 1.0 + Math.sin(t + j) * .15, .4, (j % 2 ? .35 : -.35)); c.rotation.y = t * .5 + j; });
    dpos = [-2.6, 0, 1.4]; dyaw = .9; dopt = { mood: 'scared', mouth: 'o', look: [.8, -.2], armL: .3, armR: 1.5, fwdR: 1.2 }; }
  if (ac === 'pepino') { sea.skel.visible = true; sea.skel.position.set(.5, 0, -3.4); sea.pepino.visible = true; sea.pepino.position.set(lerp(1.8, .4, k), 0, .4); sea.pepino.rotation.y = Math.PI;
    sea.pepPatas.forEach((p, j) => p.rotation.x = Math.sin(t * 4 + j) * .4);
    dopt = { mood: 'happy', mouth: 'smile', look: [.7, -.5], armR: 2.4 + Math.sin(t * 9) * .3, elR: .3, armL: .2 }; }
  if (ac === 'bolsa') { sea.bag.visible = true; sea.bag.position.set(.9, .55 + Math.sin(t * .8) * .05, -.6); sea.bag.rotation.set(Math.sin(t * .5) * .1, t * .1, .2);
    sea.handles.forEach((h, s) => { h.visible = true; h.position.set(.9 + (s ? .15 : -.15), 1.2 + Math.sin(t * .8) * .05, -.6); });
    sea.lamp.target.position.set(lerp(-1, .9, easeOut(k * 2)), .5, -.6); dpos = [lerp(-.9, -.3, k), 0, .3]; dopt = { mood: k > .4 ? 'scared' : 'normal', mouth: 'o', look: [.8, -.2], armR: 1.6, fwdR: 1.2, armL: .3, nod: .1 }; }
  if (ac === 'mirar') dopt = { mood: 'scared', mouth: 'wobbly', look: [0, .7], nod: -.2, armL: .5, armR: .5, squash: .1 };
  if (ac === 'anfipodos') dopt = { mood: 'scared', mouth: 'o', look: [.3, -.8], nod: .3, armL: 1.1, armR: 1.1, legL: Math.sin(t * 8) * .2, legR: -Math.sin(t * 8) * .2 };
  poseDummy(dummy, { t, pos: dpos, yaw: dyaw, ...dopt });
  if (hondo) sea.cable.position.set(dpos[0], 20 + 1.9, dpos[2]);
  const u = lt - (CUR.a || 0), kk = CUR.k || 0;
  if (ac === 'esqueleto') camAt(kk % 2 ? [3.5, 2.2, 3.6] : [-4.8 + u * .1, 2.0, 5.0], [0, .4, -2], FOV(48));
  else if (ac === 'pepino') camAt([.9, 1.5, 4.0], [.1, .8, 0], FOV(46));
  else if (ac === 'anfipodos') camAt(kk % 2 ? [1.9, .45, 2.2] : [.6, 1.3, 3.8 - u * .05], kk % 2 ? [-.5, .6, 0] : [-.4, .7, -.3], FOV(kk % 2 ? 50 : 46));
  else if (ac === 'bolsa' && kk % 2) camAt([2.6, 1.3, 2.6], [.6, .8, -.6], FOV(40));
  else camAt([-.2 + u * .03, 1.4, 4.4], [.2, .7, -.3], FOV(46));
  medidor(m);
  if (ac === 'bolsa' && k > .5 && kk % 2 === 0) bigText('?!', W * .62, HORIZ ? 260 : 520, HORIZ ? 120 : 160, C.yellow, 1, .1, back((k - .5) * 6));
}

// ---------- Everest dentro de la fosa ----------
const EVE = new THREE.Scene(); const eve = {};
{
  EVE.background = new THREE.Color('#bfe0ff');
  EVE.add(new THREE.HemisphereLight('#ffffff', '#3a5a7a', 1.2)); const l = new THREE.DirectionalLight('#fff4e6', 2); l.position.set(4, 8, 10); EVE.add(l);
  const sh = new THREE.Shape(); sh.moveTo(-14, 0); sh.lineTo(-2.4, 0); sh.lineTo(-.8, -11); sh.lineTo(.8, -11); sh.lineTo(2.4, 0); sh.lineTo(14, 0); sh.lineTo(14, -13); sh.lineTo(-14, -13);
  mesh(new THREE.ExtrudeGeometry(sh, { depth: 2, bevelEnabled: false }), std('#5a4a3a', { r: 1 }), V(0, 0, -1), EVE);
  eve.water = mesh(new THREE.PlaneGeometry(28, 12.2), std('#1f6fae', { x: { transparent: true, opacity: .55, depthWrite: false } }), V(0, -5.5, 1.05), EVE, { cast: false });
  eve.mt = group(V(0, 0, 0), EVE);
  mesh(new THREE.ConeGeometry(2.2, 8.85, 8), std('#6a5a4a', { r: 1 }), V(0, 4.425, 0), eve.mt, { cast: false });
  mesh(new THREE.ConeGeometry(.9, 3.6, 8), std('#f4f8fc', { r: .9 }), V(0, 8.85 - 1.8 + .02, 0), eve.mt, { cast: false });
  eve.boat = mesh(new THREE.BoxGeometry(1.2, .3, .5), std('#c23b2b'), V(4, .15, 0), EVE);
}
function sceneEverest(lt, d, t, line, i) {
  put(EVE, { hazel: false, bolt: false, dummy: false }); casco(false);
  const drop = easeOut(clamp((lt - .4) / 1.8)); eve.mt.position.set(0, lerp(4, -11, drop), .2);
  camAt(HORIZ ? [0, -3.5, 19] : [0, -4.5, 22], [0, -3.5, 0], FOV(48));
  const pos = y => { const o = new THREE.Object3D(); o.position.set(0, y, 0); EVE.add(o); const r = screen(o); EVE.remove(o); return r[1]; };
  const yTop = pos(lerp(4, -11, drop) + 8.85), ySea = pos(0);
  if (drop > .95) despues(() => { ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.setLineDash([20, 14]); ctx.beginPath(); ctx.moveTo(W * .62, ySea); ctx.lineTo(W * .62, yTop); ctx.stroke(); ctx.restore(); });
  if (drop > .95) bigText('2 KM', W * .62 + (HORIZ ? 120 : 110), (ySea + yTop) / 2, HORIZ ? 70 : 80, C.yellow, clamp((lt - 2.2) * 3), 0, back((lt - 2.2) * 2));
}

// ---------- vasos (fondo) y lab con vasos ----------
function sceneVaso(lt, d, t, line, i) {
  aguaBase(7000, t, { fondo: true }); sea.floor.visible = true; sea.floor.position.y = 0; sea.rocks.forEach(r => r.visible = true); sea.cable.visible = false;
  const k = easeOut(clamp((lt - .5) / (d - 1)));
  poseDummy(dummy, { t, pos: [-.5, 0, 0], yaw: .5, squash: .1 + k * .2, mood: 'scared', mouth: 'wobbly', look: [.7, -.4], armL: 1.2, armR: 1.2 });
  sea.cup.visible = true; sea.cup.position.set(.6, 0, .6); sea.cup.scale.set(1.6 - k * .95, 1.6 - k * 1.0, 1.6 - k * .95); sea.cup.rotation.y = t * .2;
  camAt([.6, 1.2, 3.4], [.3, .55, 0], FOV(42));
  bigText('1,000+ ATM', W / 2, HORIZ ? 130 : 330, HORIZ ? 90 : 120, '#ff8a8a', clamp(lt * 3), -.03, back(lt * 2));
}
function labVasos(lt, d, t) { // el profe enseña un vaso normal y uno encogido
  cupBig.visible = cupSmall.visible = true; const hp = new THREE.Vector3();
  hazel.armR.hand.updateWorldMatrix(true, false); hazel.armR.hand.getWorldPosition(hp); cupSmall.position.set(hp.x, hp.y - .02, hp.z + .05); cupSmall.scale.set(.45, .42, .45);
  hazel.armL.hand.updateWorldMatrix(true, false); hazel.armL.hand.getWorldPosition(hp); cupBig.position.set(hp.x, hp.y - .08, hp.z + .05); cupBig.scale.setScalar(1);
}
function sceneLabO(lt, d, t, line, i) {
  sceneLab(lt, d, t, line, i); cupBig.visible = cupSmall.visible = false;
  if (line.monitor === 'vasos' && line.gesto === 'presenta') {
    poseHazel(hazel, { pos: [-.35, 0, .6], yaw: .15, armR: .25, fwdR: 1.5, elR: .6, armL: .25, fwdL: 1.5, elL: .6, mood: 'excited', look: [0, -.4], nod: .25, write: 0 }); hazel.clip.visible = false; labVasos(lt, d, t);
    camAt(HORIZ ? [.1, 1.45, 4.2] : [.2, 1.45, 4.8], [.0, 1.15, 0], FOV(40));
  } else hazel.clip.visible = true;
}

// ---------- MONITORES del laboratorio ----------
Object.assign(MON, {
  zonas(g, w, h, t) { ZONAS.forEach(([d0, n, c], j) => { const d1 = j + 1 < ZONAS.length ? ZONAS[j + 1][0] : 11000; const y0 = 60 + 460 * Math.sqrt(d0 / 11000), y1 = 60 + 460 * Math.sqrt(d1 / 11000); g.fillStyle = c; g.fillRect(120, y0, 360, y1 - y0); txt(g, n, 640, (y0 + y1) / 2, 40, '#fff', 'left'); txt(g, `${d0.toLocaleString('en')} m`, 100, y0 + 14, 22, '#9fd8ff', 'right'); });
    const y = 60 + 460 * Math.sqrt(((t * 900) % 11000) / 11000); circ(g, 300, y, 14, '#ffcc1f'); txt(g, '10,935 m', 100, 520, 22, '#ffcc1f', 'right'); },
  luz(g, w, h, t) { const C = ['#ff3b30', '#ff9500', '#ffcc00', '#34c759', '#3aa0ff', '#5856d6'], D = [5, 30, 50, 110, 200, 160];
    C.forEach((c, j) => { const x = 140 + j * 130, hh = 420 * D[j] / 200; g.fillStyle = c; g.fillRect(x, 80, 90, hh); txt(g, `${D[j]} m`, x + 45, 80 + hh + 34, 28); }); txt(g, 'HOW DEEP EACH COLOR GOES', w / 2, 44, 40, '#ffcc1f'); },
  migracion(g, w, h, t) { const k = (Math.sin(t * 1.2) + 1) / 2; g.fillStyle = '#2f9be0'; g.fillRect(0, 0, w, 150); g.fillStyle = '#0b1030'; g.fillRect(0, 150, w, h - 150);
    for (let j = 0; j < 140; j++) circ(g, 40 + rnd(j) * (w - 80), lerp(470, 180, k) + (rnd(j + 1) - .5) * 120, 5, '#bfe8ff'); txt(g, k > .5 ? 'NIGHT ↑' : 'DAY ↓', w / 2, 90, 64, k > .5 ? '#ffcc1f' : '#fff'); },
  brillo(g, w, h, t) { for (let j = 0; j < 4; j++) { const on = j < 3; circ(g, 220 + j * 200, 260, 70, on ? ['#58e1ff', '#5dff9a', '#ff5dcf'][j] : '#3a4050'); if (on) { g.globalAlpha = .3 + .3 * Math.sin(t * 4 + j); circ(g, 220 + j * 200, 260, 100, ['#58e1ff', '#5dff9a', '#ff5dcf'][j]); g.globalAlpha = 1; } }
    txt(g, '3 OUT OF 4 GLOW', w / 2, 470, 70, '#ffcc1f'); },
  buceadores(g, w, h, t) { const B = [['SCUBA DIVER', 40, '#fff'], ['RECORD SCUBA', 332, '#fff'], ['SPERM WHALE', 2250, '#9fd8ff'], ["CUVIER'S WHALE", 2992, '#ffcc1f'], ['TITANIC', 3800, '#ff8a8a']];
    B.forEach(([n, dd, c], j) => { const y = 70 + j * 95, ww = 600 * Math.sqrt(dd / 3800); g.fillStyle = c; g.fillRect(320, y, ww, 50); txt(g, n, 300, y + 26, 30, '#fff', 'right'); txt(g, `${dd.toLocaleString('en')} m`, 330 + ww, y + 26, 26, '#1d1b26', 'right'); }); },
  ballena(g, w, h, t) { g.fillStyle = '#0b1030'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e0cc'; for (let j = 0; j < 14; j++) g.fillRect(200 + j * 42, 300, 30, 26); for (let j = 0; j < 8; j++) { g.strokeStyle = '#e8e0cc'; g.lineWidth = 10; g.beginPath(); g.arc(320 + j * 50, 300, 70, Math.PI, 0); g.stroke(); }
    txt(g, 'FOOD FOR DECADES', w / 2, 470, 60, '#ffcc1f'); },
  vasos(g, w, h, t) { const cup = (x, s) => { g.fillStyle = '#f6f6f0'; g.beginPath(); g.moveTo(x - 70 * s, 470 - 220 * s); g.lineTo(x + 70 * s, 470 - 220 * s); g.lineTo(x + 48 * s, 470); g.lineTo(x - 48 * s, 470); g.closePath(); g.fill(); };
    cup(330, 1.5); cup(700, .62); txt(g, 'BEFORE', 330, 60, 48); txt(g, 'AFTER', 700, 60, 48, '#ffcc1f'); },
  caracol(g, w, h, t) { g.fillStyle = '#f3c9cf'; g.beginPath(); g.ellipse(420, 280, 150, 100, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(290, 230); g.lineTo(90, 280); g.lineTo(290, 330); g.fill(); circ(g, 500, 250, 14, '#1d1b26');
    txt(g, 'MOSTLY WATER', 780, 220, 44, '#5dff9a'); txt(g, '= NOTHING TO CRUSH', 780, 300, 36); },
  bolsa(g, w, h, t) { g.fillStyle = '#05060f'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(w / 2, 260, 120, 160, .2, 0, 7); g.fill(); txt(g, '10,898 m', w / 2, 500, 70, '#ffcc1f'); },
  visitantes(g, w, h, t) { txt(g, 'MOON', 280, 80, 56); txt(g, 'CHALLENGER DEEP', 740, 80, 46); for (let j = 0; j < 12; j++) circ(g, 160 + (j % 4) * 80, 170 + Math.floor(j / 4) * 90, 26, '#e6e6f0');
    for (let j = 0; j < 27; j++) circ(g, 560 + (j % 6) * 66, 160 + Math.floor(j / 6) * 74, 22, '#58e1ff'); txt(g, '12', 280, 480, 64, '#ffcc1f'); txt(g, '~27', 740, 540, 64, '#ffcc1f'); },
});

// ---------- FOTOS (estudio «REAL PROOF», ilustradas) ----------
Object.assign(FOTOS, {
  trieste(g, w, h) { g.fillStyle = '#0d2a48'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a6a7a'; g.beginPath(); g.ellipse(w / 2, 300, 300, 90, 0, 0, 7); g.fill(); g.fillStyle = '#8a9aa8'; g.fillRect(w / 2 - 40, 180, 80, 60); circ(g, w / 2, 470, 80, '#7a8894'); circ(g, w / 2 + 20, 470, 16, '#1a2a3a');
    return ['Bathyscaphe Trieste, 1960', 'Jacques Piccard and Don Walsh reach the bottom']; },
  challenger(g, w, h) { g.fillStyle = '#0a2238'; g.fillRect(0, 0, w, h); g.fillStyle = '#9adf3a'; g.save(); g.translate(w / 2, 380); g.rotate(-.12); g.fillRect(-60, -300, 120, 600); g.restore(); circ(g, w / 2 + 40, 640, 50, '#e8e8ee');
    return ['Deepsea Challenger, 2012', 'James Cameron dives alone to the Challenger Deep']; },
  vasos(g, w, h) { g.fillStyle = '#3a4a5a'; g.fillRect(0, 0, w, h);
    const cup = (x, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 70 * s, 600 - 220 * s); g.lineTo(x + 70 * s, 600 - 220 * s); g.lineTo(x + 48 * s, 600); g.lineTo(x - 48 * s, 600); g.closePath(); g.fill(); g.strokeStyle = '#ccc'; g.lineWidth = 4; g.stroke(); };
    cup(220, 1.6, '#f6f6f0'); cup(470, .75, '#f6f6f0'); cup(620, .55, '#f0e8d8'); txt(g, 'BEFORE', 220, 120, 40); txt(g, 'AFTER', 545, 120, 40, '#ffcc1f');
    return ['Foam cups sent to the deep sea', 'The pressure squeezes out the air']; },
  caracol(g, w, h) { g.fillStyle = '#05060f'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(243,201,207,.85)'; g.beginPath(); g.ellipse(430, 360, 140, 90, -.1, 0, 7); g.fill(); g.beginPath(); g.moveTo(310, 330); g.lineTo(90, 400); g.lineTo(320, 400); g.fill();
    return ['Snailfish at 8,336 m (2022)', 'The deepest fish ever filmed alive']; },
});

registrar({
  insertos: false, planos: true,
  SCENES: { lab: sceneLabO, barco: sceneBarco, hundir: sceneHundir, fondo: sceneFondo, everest: sceneEverest, vaso: sceneVaso, estudio: sceneEstudio },
  reset: () => { casco(false); flag.visible = false; },
  post: (t, line) => { ship.visible = line.escena === 'barco'; cable.visible = line.escena === 'barco'; flag.visible = ['barco', 'hundir', 'fondo', 'vaso'].includes(line.escena); if (line.escena !== 'lab') { cupBig.visible = cupSmall.visible = false; hazel.clip.visible = true; } },
});
