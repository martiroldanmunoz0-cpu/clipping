// Formato «In this town…» (idea del usuario, 5 dic.): un pueblo de bloques donde todos tienen un BRAINROT (criaturas
// absurdas, PROPIAS: no son las del juego de moda) en su base y todos intentan robarlos. Narrador externo.
// Escena: pueblo (día o "noche": true) y eleccion (A/B).
// Línea: plano (general | cinta | criatura | base_dummy | base_chad | contador | regla | colarse | laser | coger | andar | cantar | luces),
//        bicho (toastini | sharko) para "criatura", rotulo.
import { THREE, rnd, V, std, mesh, group, canvasTex, dummy, vestir, poseDummy, put, camAt, cam, screen, registrar, pick, HORIZ, walk, CUR, TXR, ambiente } from '../nucleo.js';
import { gesto, persona, FOV } from './reparto.js';

const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// =====================================================================================
// LOS BRAINROTS (criaturas propias, hechas de bloques)
// =====================================================================================
const caraTex = (tipo) => canvasTex(256, 192, (g, w, h) => { g.clearRect(0, 0, w, h);
  const ojo = (x, y, r) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = '#1d1b26'; g.beginPath(); g.arc(x + r * .15, y + r * .1, r * .55, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * .3, y - r * .15, r * .18, 0, 7); g.fill(); };
  if (tipo === 'gafas') { g.fillStyle = '#1d1b26'; g.fillRect(40, 50, 76, 44); g.fillRect(140, 50, 76, 44); g.fillRect(110, 58, 40, 10); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(50, 56, 20, 10); g.fillRect(150, 56, 20, 10);
    g.strokeStyle = '#1d1b26'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, 165, 30, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
  ojo(80, 70, 30); ojo(176, 70, 30);
  g.fillStyle = '#1d1b26'; if (tipo === 'boca') { g.beginPath(); g.ellipse(w / 2, 150, 40, 30, 0, 0, 7); g.fill(); g.fillStyle = '#e0533a'; g.beginPath(); g.ellipse(w / 2, 162, 24, 12, 0, 0, 7); g.fill(); }
  else if (tipo === 'dientes') { g.fillRect(w / 2 - 70, 130, 140, 40); g.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(w / 2 - 70 + k * 20, 130); g.lineTo(w / 2 - 60 + k * 20, 150); g.lineTo(w / 2 - 50 + k * 20, 130); g.fill(); g.beginPath(); g.moveTo(w / 2 - 70 + k * 20, 170); g.lineTo(w / 2 - 60 + k * 20, 152); g.lineTo(w / 2 - 50 + k * 20, 170); g.fill(); } }
  else { g.strokeStyle = '#1d1b26'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, 125, 38, .2, Math.PI - .2); g.stroke(); } });
const CARAS = { normal: caraTex('normal'), boca: caraTex('boca'), dientes: caraTex('dientes'), gafas: caraTex('gafas') };
const caraPlano = (g, p, s, tipo = 'normal') => { const m = mesh(new THREE.PlaneGeometry(s, s * .75), new THREE.MeshStandardMaterial({ map: CARAS[tipo], transparent: true, roughness: .6 }), V(...p), g, { cast: false }); return m; };
const pierna = (g, x, col, l = .35) => { const p = group(V(x, .35, 0), g); mesh(new THREE.BoxGeometry(.09, l, .09), std(col, { r: .6 }), V(0, -l / 2, 0), p); mesh(new THREE.BoxGeometry(.13, .06, .17), std('#1d1b26'), V(0, -l, .03), p); return p; };
function mkToastini() { // tostadora con piernas de plátano
  const g = new THREE.Group(), b = group(V(0, 0, 0), g); g.userData.b = b;
  mesh(new THREE.BoxGeometry(.7, .5, .42), std('#cfd6dd', { m: .85, r: .2 }), V(0, .62, 0), b); for (const x of [-.15, .15]) mesh(new THREE.BoxGeometry(.24, .26, .06), std('#e8b060', { r: .8 }), V(x, .92, 0), b, { rot: [0, Math.PI / 2, 0] });
  mesh(new THREE.BoxGeometry(.05, .14, .05), std('#1d1b26'), V(.38, .7, 0), b); caraPlano(b, [0, .6, .215], .42, 'boca');
  for (const s of [-1, 1]) { const p = group(V(s * .2, .4, 0), g); mesh(new THREE.CapsuleGeometry(.06, .3, 4, 8), std('#ffd94a', { r: .55 }), V(0, -.15, 0), p, { rot: [0, 0, s * .25] }); mesh(new THREE.BoxGeometry(.06, .06, .06), std('#5a3a1a'), V(s * .05, -.35, 0), p); g.userData['p' + s] = p; }
  return g; }
function mkSharko() { // taza de café con aleta de tiburón y dientes
  const g = new THREE.Group(), b = group(V(0, 0, 0), g); g.userData.b = b;
  mesh(new THREE.CylinderGeometry(.33, .27, .6, 24), std('#f4f1ea', { r: .3 }), V(0, .65, 0), b); mesh(new THREE.CylinderGeometry(.3, .3, .05, 24), std('#8a5a32', { r: .5 }), V(0, .94, 0), b);
  mesh(new THREE.TorusGeometry(.13, .04, 8, 16, Math.PI), std('#f4f1ea', { r: .3 }), V(.34, .66, 0), b, { rot: [0, 0, -Math.PI / 2] });
  const al = new THREE.Shape(); al.moveTo(-.18, 0); al.lineTo(.05, .38); al.lineTo(.18, 0); al.lineTo(-.18, 0);
  mesh(new THREE.ExtrudeGeometry(al, { depth: .06, bevelEnabled: false }), std('#5a7a9a', { r: .5 }), V(0, .95, -.03), b);
  caraPlano(b, [0, .62, .31], .44, 'dientes'); for (const s of [-1, 1]) g.userData['p' + s] = pierna(g, s * .14, '#5a7a9a', .33);
  return g; }
function mkPatata() { // la de Dummy: una patata triste con gafas de sol
  const g = new THREE.Group(), b = group(V(0, 0, 0), g); g.userData.b = b;
  mesh(new THREE.IcosahedronGeometry(.32, 1), std('#b0814a', { r: .9 }), V(0, .55, 0), b, { scale: [1, 1.2, .9] });
  for (let k = 0; k < 6; k++) mesh(new THREE.SphereGeometry(.03, 6, 4), std('#7a5a2a'), V(Math.sin(k * 2.1) * .28, .45 + (k % 3) * .12, Math.cos(k * 2.1) * .25), b);
  caraPlano(b, [0, .6, .3], .42, 'gafas'); for (const s of [-1, 1]) g.userData['p' + s] = pierna(g, s * .12, '#b0814a', .25);
  return g; }
function mkPizza() { // el GOLDEN PIZZAROTTI: porción de pizza de oro con brazos, piernas y una boca enorme para cantar
  const g = new THREE.Group(), b = group(V(0, 0, 0), g); g.userData.b = b;
  const oro = std('#ffcc33', { m: .95, r: .2, x: { emissive: new THREE.Color('#ff9a00'), emissiveIntensity: .35 } });
  const tri = new THREE.Shape(); tri.moveTo(-.55, 0); tri.lineTo(.55, 0); tri.lineTo(0, -1.15); tri.lineTo(-.55, 0);
  mesh(new THREE.ExtrudeGeometry(tri, { depth: .14, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }), oro, V(0, 1.75, -.07), b);
  mesh(new THREE.BoxGeometry(1.2, .2, .22), std('#ffb81c', { m: .9, r: .25 }), V(0, 1.78, 0), b);
  for (const [x, y] of [[-.22, 1.5], [.2, 1.45], [0, 1.2], [-.08, .95]]) mesh(new THREE.CylinderGeometry(.08, .08, .03, 16), std('#ff8a00', { m: .9, r: .25 }), V(x, y, .1), b, { rot: [Math.PI / 2, 0, 0] });
  g.userData.boca = caraPlano(b, [0, 1.42, .12], .5, 'normal'); g.userData.cantar = caraPlano(b, [0, 1.42, .121], .5, 'boca'); g.userData.cantar.visible = false;
  mesh(new THREE.ConeGeometry(.12, .2, 5), oro, V(0, 2.0, 0), b); for (const s of [-1, 1]) { const a = group(V(s * .45, 1.55, 0), b); mesh(new THREE.BoxGeometry(.08, .4, .08), oro, V(0, -.2, 0), a); g.userData['a' + s] = a; }
  for (const s of [-1, 1]) g.userData['p' + s] = pierna(g, s * .14, '#ffb81c', .4);
  g.userData.luz = new THREE.PointLight('#ffcc33', 3, 4, 1.6); g.userData.luz.position.set(0, 1.4, .6); g.add(g.userData.luz);
  return g; }
function mkCactus() { const g = new THREE.Group(), b = group(V(0, 0, 0), g); g.userData.b = b; const v = std('#4aa84a', { r: .7 });
  mesh(new THREE.BoxGeometry(.32, .8, .32), v, V(0, .75, 0), b); mesh(new THREE.BoxGeometry(.14, .35, .14), v, V(.26, .85, 0), b); mesh(new THREE.BoxGeometry(.14, .3, .14), v, V(-.26, .7, 0), b);
  mesh(new THREE.ConeGeometry(.08, .35, 10), std('#e8b040', { m: .8, r: .3 }), V(.05, .7, .25), b, { rot: [1.2, 0, 0] }); caraPlano(b, [0, .95, .165], .3); for (const s of [-1, 1]) g.userData['p' + s] = pierna(g, s * .1, '#4aa84a', .3); return g; }
function mkBombilla() { const g = new THREE.Group(), b = group(V(0, 0, 0), g); g.userData.b = b;
  mesh(new THREE.SphereGeometry(.3, 18, 14), std('#fff7c0', { r: .2, x: { emissive: new THREE.Color('#ffe36b'), emissiveIntensity: .8 } }), V(0, .8, 0), b); mesh(new THREE.CylinderGeometry(.14, .14, .22, 14), std('#a8b0b8', { m: .8, r: .3 }), V(0, .45, 0), b);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.09, .18, 4), std('#ff9a3a'), V(s * .18, 1.1, 0), b, { rot: [0, 0, -s * .3] }); caraPlano(b, [0, .82, .29], .34, 'boca'); for (const s of [-1, 1]) g.userData['p' + s] = pierna(g, s * .1, '#5c6b7a', .28); return g; }
const FICHA = {
  toastini: ['Toastini Bananini', 'COMMON', '$50', '#b8c0c8'], sharko: ['Sharko Cappuccino', 'LEGENDARY', '$250,000', '#ff9a1f'], patata: ['Patatino Triste', 'COMMON', '$1', '#b8c0c8'],
  pizza: ['Golden Pizzarotti', 'SECRET', '$10,000/s', 'oro'], cactus: ['Cactusino Saxofonino', 'RARE', '$2,500', '#3d8bff'], bombilla: ['Lampadino Gattino', 'EPIC', '$40,000', '#a64dff'] };
// cómo anda un brainrot (pasitos)
function anda(g, t, k = 1, ph = 0) { const s = Math.sin(t * 10 + ph) * .4 * k; if (g.userData['p-1']) { g.userData['p-1'].rotation.x = s; g.userData['p1'].rotation.x = -s; } g.userData.b.position.y = Math.abs(Math.sin(t * 10 + ph)) * .05 * k; g.userData.b.rotation.z = Math.sin(t * 5 + ph) * .06 * k; }

// =====================================================================================
// REPARTO
// =====================================================================================
vestir(dummy, { camiseta: '#2b3a67', patron: 'sudadera', largas: true, pantalon: '#4a5f86', vaquero: true, zapas: '#e0233f' });
const chad = persona({ piel: '#f1c7a4', piel2: '#d79d78', pelo: 'pincho', peloCol: '#ffd65a', camiseta: '#c0262e', patron: 'chaqueta', rayas: '#1d1b26', largas: true, logo: '#ffd65a', pantalon: '#2c3e66', vaquero: true, zapas: '#1d1b26', seed: 3 });
const PIELES = [['#ffd9c2', '#e8ae92'], ['#e9b48e', '#c98d66'], ['#c68a5e', '#a06a42'], ['#8d5a3b', '#6b4029'], ['#f4c9a8', '#d9a383'], ['#ffe0cc', '#ecb79b']];
const ROPA = ['#3d8bff', '#2ecc71', '#ff7a3a', '#9b59ff', '#ffd23f', '#1fb5a8', '#ff4f7b', '#5c6b7a', '#e8e8f0', '#4b4fc4'];
const PELOS = [['melena', '#2b1d14'], ['gorra', '#1f6feb'], ['rizos', '#1d1b26'], ['mono', '#a0522d'], ['coleta', '#e8c060'], ['pincho', '#3a2a1a'], ['gorra', '#2ecc71'], ['melena', '#8a3b1d']];
const gente = Array.from({ length: 10 }, (_, k) => { const [p, p2] = PIELES[k % 6], [pt, pc] = PELOS[k % 8], ch = k % 3 === 1;
  return persona({ piel: p, piel2: p2, pelo: pt, peloCol: pc, camiseta: ROPA[k], largas: k % 3 === 0, patron: ['liso', 'rayas', 'cuadros', 'sudadera', 'liso'][k % 5], rayas: ['#1d1b26', '#ffffff'][k % 2],
    estilo: ch ? 'chica' : 'chico', pantalon: ch ? p : ['#2c3e66', '#3a3550', '#6b5a48', '#1d1b26'][k % 4], vaquero: !ch, falda: ch ? ['#6d4ad8', '#1d1b26', '#c0262e'][k % 3] : null, zapas: ['#ffffff', '#1d1b26', '#ff4f7b'][k % 3], seed: k * 2.7 + 5 }); });

// =====================================================================================
// EL PUEBLO: cinta transportadora en el centro, bases a los lados, la casa de Chad, farolas
// =====================================================================================
const BASE_D = [-5, 0, -6.5], BASE_C = [5, 0, -6.5], CASA_C = [5, 0, -15];
const PUE = new THREE.Scene(); const pue = {};
function base(x, z, col, nombre, rot = 0) {
  const g = group(V(x, 0, z), PUE); g.rotation.y = rot;
  const suelo = canvasTex(256, 256, (c, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? col : '#f4f1ea'; c.fillRect(i * w / 4, j * w / 4, w / 4, w / 4); } c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.strokeRect(0, 0, i * w / 4, i * w / 4); } });
  mesh(new THREE.BoxGeometry(7, .3, 7), new THREE.MeshStandardMaterial({ map: suelo, roughness: .45 }), V(0, .15, 0), g).receiveShadow = true;
  const muro = std(col, { r: .5 }); mesh(new THREE.BoxGeometry(7, 1.4, .3), muro, V(0, 1, -3.35), g); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.3, 1.4, 7), muro, V(s * 3.35, 1, 0), g);
  // puerta láser: dos postes y rayos rojos
  const poste = std('#2a2a33', { m: .6, r: .3 }); for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(.35, 2.4, .35), poste, V(s * 3.3, 1.2, 3.35), g); mesh(new THREE.SphereGeometry(.12, 10, 8), std('#ff2a2a', { x: { emissive: new THREE.Color('#ff2a2a'), emissiveIntensity: 2 } }), V(s * 3.3, 2.45, 3.35), g, { cast: false }); }
  g.userData.rayos = []; for (let k = 0; k < 5; k++) { const r = mesh(new THREE.BoxGeometry(6.3, .04, .04), new THREE.MeshBasicMaterial({ color: '#ff2a2a', transparent: true, opacity: .85, toneMapped: false }), V(0, .45 + k * .4, 3.35), g, { cast: false }); g.userData.rayos.push(r); }
  // pedestales
  g.userData.ped = []; for (let k = 0; k < 6; k++) { const px = -2.2 + (k % 3) * 2.2, pz = k < 3 ? -2 : .2; mesh(new THREE.CylinderGeometry(.55, .6, .35, 20), std('#e8e8f0', { r: .3 }), V(px, .47, pz), g); mesh(new THREE.CylinderGeometry(.5, .5, .04, 20), std(col, { r: .3, x: { emissive: new THREE.Color(col), emissiveIntensity: .3 } }), V(px, .66, pz), g, { cast: false }); g.userData.ped.push([px, .68, pz]); }
  // cartel con el nombre
  const tex = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1d1b26'; c.fillRect(0, 0, w, h); c.strokeStyle = col; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.fillText(nombre, w / 2, 86); });
  mesh(new THREE.PlaneGeometry(3.2, .8), new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color('#ffffff'), emissiveMap: tex, emissiveIntensity: .35 }), V(0, 2.3, -3.18), g, { cast: false });
  // interruptor del láser (ON / OFF)
  g.userData.interruptor = mesh(new THREE.BoxGeometry(.3, .4, .1), std('#2ecc71', { x: { emissive: new THREE.Color('#2ecc71'), emissiveIntensity: 1 } }), V(3.15, 1.4, 3.55), g, { cast: false });
  return g;
}
{
  PUE.background = new THREE.Color('#8fd0ff'); PUE.fog = new THREE.Fog('#cfe6ff', 40, 110);
  pue.hemi = new THREE.HemisphereLight('#eaf4ff', '#7a8a60', 1); PUE.add(pue.hemi); ambiente(PUE, .35);
  pue.sol = new THREE.DirectionalLight('#ffe8c0', 3); pue.sol.position.set(18, 25, 14); pue.sol.castShadow = true; pue.sol.shadow.mapSize.set(2048, 2048); Object.assign(pue.sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 90 }); PUE.add(pue.sol);
  pue.luna = new THREE.DirectionalLight('#8aa0ff', 0); pue.luna.position.set(-12, 20, -8); PUE.add(pue.luna);
  mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#5f9a45', [60, 60]), roughness: 1 }), V(0, 0, 0), PUE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(80, 5), new THREE.MeshStandardMaterial({ map: TXR.marmol('#c9c4ba', '#8a857c', 2, [30, 2]), roughness: .6 }), V(0, .02, -1.5), PUE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(80, 5), new THREE.MeshStandardMaterial({ map: TXR.marmol('#c9c4ba', '#8a857c', 2, [30, 2]), roughness: .6 }), V(0, .02, 3.5), PUE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  // la cinta (alfombra roja que se mueve) y sus bordes
  pue.cintaTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#c8262e'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 8; k++) g.fillRect(k * 32, 0, 6, h); }, [30, 1]);
  mesh(new THREE.BoxGeometry(80, .35, 1.8), new THREE.MeshStandardMaterial({ map: pue.cintaTex, roughness: .6 }), V(0, .18, 1), PUE);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(80, .5, .15), std('#ffcc1f', { r: .4 }), V(0, .25, 1 + s * .95), PUE);
  // bases: la de Dummy (azul, casi vacía) y la de Chad (dorada), y otras
  pue.bD = base(BASE_D[0], BASE_D[2], '#3d8bff', "DUMMY'S BASE"); pue.bC = base(BASE_C[0], BASE_C[2], '#ffb81c', "CHAD'S BASE");
  base(-15, -6.5, '#2ecc71', 'NOOBMASTER'); base(15, -6.5, '#ff4f7b', 'XXLILYXX'); base(-10, 10, '#a64dff', 'BRICKBOI', Math.PI); base(0, 10, '#1fb5a8', 'GRANDMA_99', Math.PI); base(10, 10, '#ff7a3a', 'TOASTLOVER', Math.PI);
  // brainrots en las bases
  pue.patata = mkPatata(); pue.patata.position.set(BASE_D[0] + pue.bD.userData.ped[1][0], .68, BASE_D[2] + pue.bD.userData.ped[1][2]); PUE.add(pue.patata);
  pue.pizza = mkPizza(); pue.pizzaSitio = [BASE_C[0] + pue.bC.userData.ped[4][0], .68, BASE_C[2] + pue.bC.userData.ped[4][2]]; pue.pizza.position.set(...pue.pizzaSitio); PUE.add(pue.pizza);
  pue.otros = []; [[pue.bC, 0, mkCactus], [pue.bC, 2, mkBombilla], [pue.bC, 3, mkSharko], [pue.bC, 5, mkToastini]].forEach(([b, k, f]) => { const c = f(); c.position.set(b.position.x + b.userData.ped[k][0], .68, b.position.z + b.userData.ped[k][2]); PUE.add(c); pue.otros.push(c); });
  // casa de Chad detrás de su base (la puerta se abre al final)
  { const g = group(V(...CASA_C), PUE); const pared = new THREE.MeshStandardMaterial({ map: TXR.madera('#e8dcc0', 10, [2, 1]), roughness: .8 });
    mesh(new THREE.BoxGeometry(8, 4, 5), pared, V(0, 2, 0), g); const t = new THREE.Shape(); t.moveTo(-4.4, 0); t.lineTo(0, 2.4); t.lineTo(4.4, 0); t.lineTo(-4.4, 0);
    mesh(new THREE.ExtrudeGeometry(t, { depth: 5.6, bevelEnabled: false }), std('#c0262e', { r: .6 }), V(0, 4, -2.8), g);
    pue.ventanas = []; for (const x of [-2.6, 2.6]) { mesh(new THREE.BoxGeometry(1.5, 1.3, .1), std('#f4f0e8'), V(x, 2.3, 2.52), g); pue.ventanas.push(mesh(new THREE.PlaneGeometry(1.3, 1.1), new THREE.MeshStandardMaterial({ color: '#1a2238', emissive: new THREE.Color('#ffb85a'), emissiveIntensity: 0 }), V(x, 2.3, 2.58), g, { cast: false })); }
    pue.puerta = group(V(-.6, 0, 2.56), g); mesh(new THREE.BoxGeometry(1.2, 2.3, .1), std('#7a3a2a', { r: .5 }), V(.6, 1.15, 0), pue.puerta);
    pue.hueco = mesh(new THREE.PlaneGeometry(1.15, 2.25), new THREE.MeshBasicMaterial({ color: '#ffcf80' }), V(0, 1.15, 2.52), g, { cast: false });
    pue.luzPuerta = new THREE.PointLight('#ffb35a', 0, 9, 1.4); pue.luzPuerta.position.set(0, 1.6, 3.6); g.add(pue.luzPuerta); }
  // casas del fondo, árboles y farolas a lo largo de la calle
  for (const [x, z, c] of [[-14, -16, '#9ab0d0'], [-24, -15, '#d8b0a0'], [16, -16, '#b0d0a0'], [-6, 17, '#e8d0a0'], [8, 17, '#a0b8d8']]) { const g = group(V(x, 0, z), PUE); if (z > 0) g.rotation.y = Math.PI;
    mesh(new THREE.BoxGeometry(7, 4, 5), new THREE.MeshStandardMaterial({ map: TXR.madera(c, 10, [2, 1]), roughness: .8 }), V(0, 2, 0), g); mesh(new THREE.BoxGeometry(7.6, .6, 5.6), std('#3a2a2a'), V(0, 4.3, 0), g);
    for (const vx of [-2, 2]) pue.ventanas.push(mesh(new THREE.PlaneGeometry(1.2, 1), new THREE.MeshStandardMaterial({ color: '#1a2238', emissive: new THREE.Color('#ffb85a'), emissiveIntensity: 0 }), V(vx, 2.2, 2.52), g, { cast: false })); }
  for (let k = 0; k < 8; k++) { const x = -21 + k * 6, g = group(V(x + 3, 0, k % 2 ? -11 : 13), PUE); mesh(new THREE.BoxGeometry(.5, 2.4, .5), std('#5a3a22'), V(0, 1.2, 0), g); for (let j = 0; j < 4; j++) mesh(new THREE.BoxGeometry(2 - j * .3, .9, 2 - j * .3), std(['#3f8a3a', '#2f7a34'][j % 2], { r: .85 }), V(0, 2.5 + j * .65, 0), g, { rot: [0, j * .5, 0] }); }
  pue.farolas = []; for (let k = 0; k < 5; k++) { const x = -20 + k * 10; mesh(new THREE.CylinderGeometry(.08, .1, 4.4, 8), std('#2a2a33', { m: .6 }), V(x, 2.2, -3.6), PUE);
    const bulbo = mesh(new THREE.BoxGeometry(.45, .4, .45), std('#fff', { x: { emissive: new THREE.Color('#ffd28a'), emissiveIntensity: 0 } }), V(x, 4.4, -3.6), PUE, { cast: false });
    const l = new THREE.PointLight('#ffc57a', 0, 14, 1.4); l.position.set(x, 4.1, -3.2); PUE.add(l); pue.farolas.push([bulbo, l, x]); }
  // la tienda al principio de la cinta
  { const g = group(V(-24, 0, 1), PUE); mesh(new THREE.BoxGeometry(4, 3, 4), std('#ffcc1f', { r: .5 }), V(0, 1.5, 0), g);
    const t = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#c8262e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 58px Inter'; c.textAlign = 'center'; c.fillText('BRAINROT SHOP', w / 2, 84); });
    mesh(new THREE.PlaneGeometry(4.6, 1.1), new THREE.MeshStandardMaterial({ map: t }), V(0, 3.4, 2.05), g, { cast: false }); }
  // nubes de bloques y cielo de noche
  pue.nubes = []; for (let k = 0; k < 9; k++) { const g = group(V(-60 + k * 15, 26 + rnd(k) * 8, -40 - rnd(k + 2) * 20), PUE); for (let j = 0; j < 4; j++) mesh(new THREE.BoxGeometry(5 - j * .6, 1.6, 3), std('#ffffff', { r: 1 }), V(j * 2.2 - 3, (j % 2) * .6, 0), g, { cast: false }); pue.nubes.push(g); }
  pue.noche = mesh(new THREE.PlaneGeometry(260, 110), new THREE.MeshBasicMaterial({ map: canvasTex(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060a2a'); gr.addColorStop(1, '#1c2a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let k = 0; k < 120; k++) { g.globalAlpha = .3 + rnd(k) * .7; g.fillRect(rnd(k * 3.1) * w, rnd(k * 7.7) * h * .8, 2, 2); } g.globalAlpha = 1; g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(w * .7, h * .25, 22, 0, 7); g.fill(); }), fog: false }), V(0, 20, -70), PUE, { cast: false });
  // brainrots que pasan por la cinta
  pue.cinta = [mkToastini, mkCactus, mkSharko, mkBombilla, mkToastini, mkCactus, mkBombilla, mkToastini, mkSharko, mkCactus].map((f, k) => { const c = f(); PUE.add(c); c.userData.tipo = ['toastini', 'cactus', 'sharko', 'bombilla', 'toastini', 'cactus', 'bombilla', 'toastini', 'sharko', 'cactus'][k]; return c; });
  // escaparate para presentar un brainrot (plano "criatura")
  pue.vitrina = mkToastini(); pue.vitrina2 = mkSharko(); PUE.add(pue.vitrina); PUE.add(pue.vitrina2);
}
const CINTA_X = (k, t) => ((k * 4.6 + t * 1.6) % 46) - 23;

function dia(noche) {
  PUE.background.set(noche ? '#0a1033' : '#8fd0ff'); PUE.fog.color.set(noche ? '#141c48' : '#cfe6ff'); PUE.fog.near = noche ? 14 : 40; PUE.fog.far = noche ? 60 : 110;
  pue.hemi.intensity = noche ? .25 : 1; pue.hemi.color.set(noche ? '#5a70c8' : '#eaf4ff'); pue.sol.intensity = noche ? 0 : 3; pue.luna.intensity = noche ? .7 : 0;
  pue.noche.visible = noche; pue.nubes.forEach(n => n.visible = !noche);
}
function etiqueta(obj, dy, ficha, a = 1) { // nombre, rareza y precio encima del brainrot (como en los juegos de moda, con estilo propio)
  despues(() => { obj.updateWorldMatrix(true, false); const v = obj.getWorldPosition(V(0, 0, 0)); v.y += dy; v.project(cam); if (v.z > 1 || a <= 0) return;
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; const [n, r, p, col] = ficha; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const f1 = HORIZ ? 34 : 46; ctx.font = `900 ${f1}px Inter`; ctx.lineWidth = 9; ctx.strokeStyle = '#1d1b26'; ctx.strokeText(n, x, y - f1 * 1.3); ctx.fillStyle = '#fff'; ctx.fillText(n, x, y - f1 * 1.3);
    ctx.font = `900 ${f1 * .9}px Inter`; if (col === 'oro') { const g = ctx.createLinearGradient(x - 120, 0, x + 120, 0); ['#ff4f7b', '#ffcc1f', '#2ecc71', '#3d8bff', '#a64dff'].forEach((c, i) => g.addColorStop(i / 4, c)); ctx.fillStyle = g; } else ctx.fillStyle = col;
    ctx.strokeText(r, x, y - f1 * .25); ctx.fillText(r, x, y - f1 * .25); ctx.fillStyle = '#7dff6a'; ctx.strokeText(p, x, y + f1 * .75); ctx.fillText(p, x, y + f1 * .75); ctx.restore(); });
}
function sceneNotas(obj, t, a) { despues(() => { obj.updateWorldMatrix(true, false); for (let k = 0; k < 6; k++) { const q = (t * .6 + k / 6) % 1; const v = obj.getWorldPosition(V(0, 0, 0)); v.x += Math.sin(k * 2 + t) * (.6 + q); v.y += 1.6 + q * 2.2; v.project(cam); if (v.z > 1) continue;
  ctx.save(); ctx.globalAlpha = a * (1 - q); ctx.font = `900 ${HORIZ ? 60 : 84}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 8; ctx.strokeStyle = '#1d1b26'; const s = k % 2 ? '♪' : '♫'; const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; ctx.strokeText(s, x, y); ctx.fillStyle = ['#ffcc1f', '#ff4f7b', '#58e1ff'][k % 3]; ctx.fillText(s, x, y); ctx.restore(); } }); }

function scenePueblo(lt, d, t, line, i) {
  if (NUEVOS.includes(line.plano)) return sceneNoche2(lt, d, t, line, i);
  PLATANO.visible = false;
  put(PUE, { hazel: false, bolt: false }); for (const c of [chad, ...gente]) { PUE.add(c.root); c.root.visible = false; }
  const noche = !!line.noche, pl = line.plano || 'general', u = lt - (CUR.a || 0), k = CUR.k || 0;
  dia(noche); window.__tinte = noche ? [.9, .95, 1.15] : [1.04, 1.01, .96]; window.__brillo = noche ? .45 : .2;
  // cinta y brainrots que pasan (de día)
  pue.cintaTex.offset.x = -t * .2; pue.cinta.forEach((c, j) => { c.visible = !noche; c.position.set(CINTA_X(j, t), .36, 1); c.rotation.y = Math.PI / 2 + .6; anda(c, t, .6, j); });
  pue.vitrina.visible = pue.vitrina2.visible = false;
  // láseres de las bases (de noche el de Chad está apagado)
  for (const b of [pue.bD, pue.bC]) { const off = noche && b === pue.bC; b.userData.rayos.forEach((r, j) => { r.visible = !off; r.material.opacity = .6 + Math.sin(t * 20 + j) * .25; });
    b.userData.interruptor.material.color.set(off ? '#e0233f' : '#2ecc71'); b.userData.interruptor.material.emissive.set(off ? '#e0233f' : '#2ecc71'); }
  // farolas y ventanas: apagadas de noche hasta "luces"
  const luces = pl === 'luces' ? clamp((lt - .2) / 1.6) : 0;
  pue.farolas.forEach(([b, l, x], j) => { const on = noche ? luces > j / 5 : false; b.material.emissiveIntensity = on ? 4 : 0; l.intensity = on ? 14 : 0; });
  pue.ventanas.forEach((v, j) => { v.material.emissiveIntensity = noche && luces > (j + 2) / 14 ? 2 : 0; });
  pue.puerta.rotation.y = pl === 'luces' ? -1.4 * clamp((lt - 1.4) * 1.5) : 0; pue.luzPuerta.intensity = pl === 'luces' ? 8 * clamp((lt - 1.4) * 1.5) : 0;
  pue.hueco.visible = pl === 'luces' && lt > 1.4;
  // brainrots de las bases (respiran / bailan)
  anda(pue.patata, t * .3, .3); pue.otros.forEach((c, j) => anda(c, t * .5, .4, j));
  const pz = pue.pizza; pz.userData.b.rotation.y = 0; pz.userData.luz.intensity = noche ? 4 : 2; const canta = pl === 'cantar' || pl === 'luces';
  pz.userData.boca.visible = !canta; pz.userData.cantar.visible = canta; pz.userData.cantar.scale.y = canta ? 1 + Math.abs(Math.sin(t * 9)) * .4 : 1;
  pz.userData['a-1'].rotation.z = canta ? -1.2 + Math.sin(t * 6) * .4 : -.2; pz.userData['a1'].rotation.z = canta ? 1.2 - Math.sin(t * 6) * .4 : .2;
  // ---- Dummy y Chad según el plano ----
  const DD = [BASE_D[0] + .3, 0, BASE_D[2] + 1.6], o = { t };
  let dp = DD, dyaw = 0; chad.root.visible = false;
  const lleva = pl === 'coger' || pl === 'andar' || pl === 'cantar' || pl === 'luces';
  if (pl === 'base_dummy') { dp = [BASE_D[0] - .9, 0, BASE_D[2] + 1.1]; dyaw = .3; Object.assign(o, { mood: 'happy', mouth: 'smile', armL: .5, armR: .5, fwdL: .3, fwdR: .3, elL: 2.2, elR: 2.2, nod: -.1 }); gesto(dummy, 'arriba', .4); }
  else if (pl === 'base_chad' || pl === 'contador') { dp = [BASE_D[0] + 2.4, 0, BASE_D[2] + 2.4]; dyaw = yawTo(dp, [BASE_C[0], 0, BASE_C[2] + 2]); Object.assign(o, { mood: 'squint', mouth: 'flat', fwdL: 1.2, elL: 1.5, fwdR: 1.2, elR: 1.5, armL: .1, armR: .1 }); gesto(dummy, 'enfado');
    chad.root.visible = true; const cp = [BASE_C[0] - 1.4, 0, BASE_C[2] + 1.6], s = Math.sin(t * 3);
    poseDummy(chad, { t, pos: cp, yaw: pl === 'contador' ? yawTo(cp, dp) : .4, armL: 1.3, armR: 1.3, fwdL: .2, fwdR: .2, elL: 2.3 + s * .15, elR: 2.3 - s * .15, mood: 'happy', mouth: pl === 'contador' && Math.sin(t * 11) > 0 ? 'open' : 'smile', nod: -.15, lean: -.08 }); gesto(chad, 'arriba'); }
  else if (pl === 'regla') { dp = [8, 0, -2.5]; dyaw = -Math.PI / 2; Object.assign(o, { mood: 'happy', mouth: 'o' }); gesto(dummy, 'arriba'); }
  else if (pl === 'colarse') { const q = clamp(lt / Math.max(1.5, d)); dp = [lerp(BASE_D[0] + 2, BASE_C[0] - 1.5, q), 0, lerp(BASE_D[2] + 5, BASE_C[2] + 4.4, q)]; dyaw = yawTo([BASE_D[0] + 2, 0, BASE_D[2] + 5], [BASE_C[0] - 1.5, 0, BASE_C[2] + 4.4]); const w = walk(t * .8, .6);
    Object.assign(o, { mood: 'squint', mouth: 'flat', legL: w + .5, legR: -w + .5, kneeL: -.9, kneeR: -.9, bend: .45, fwdL: .9, fwdR: .9, elL: 1.6, elR: 1.6, nod: -.2, headYaw: Math.sin(t * 2) * .5 }); o.pos = [dp[0], -.25, dp[2]]; gesto(dummy, 'duda'); }
  else if (pl === 'laser') { const q = clamp((lt - .6) / 1.6); dp = [BASE_C[0] - 1.5 + q * .6, 0, BASE_C[2] + 4.4 - q * 1.6]; dyaw = Math.PI; const w = walk(t * .8, q > 0 && q < 1 ? .6 : 0);
    Object.assign(o, { mood: 'happy', mouth: 'smile', legL: w, legR: -w, fwdR: .2, nod: -.1 }); gesto(dummy, 'arriba', .3); }
  else if (pl === 'coger') { dp = [pue.pizzaSitio[0], 0, pue.pizzaSitio[2] + .85]; dyaw = Math.PI; const q = clamp(lt / 1.4), es = Math.sin(t * 18) * .03 * q;
    Object.assign(o, { mood: 'squint', mouth: 'wobbly', sweat: 1, fwdL: lerp(.8, 3.0, q), fwdR: lerp(.8, 3.0, q), elL: lerp(.6, .3, q), elR: lerp(.6, .3, q), legL: .25 * q, legR: .25 * q, kneeL: -.5 * q, kneeR: -.5 * q, squash: .06 * q + es, bend: lerp(.4, 0, q) }); gesto(dummy, 'triste', .3); }
  else if (lleva) { const q = pl === 'andar' ? clamp(lt / Math.max(2, d)) * .35 : pl === 'cantar' ? .35 + clamp(lt / d) * .1 : .45; const x0 = BASE_C[0] - 1, x1 = BASE_D[0] + 1;
    dp = [lerp(x0, x1, q), 0, -2.6]; dyaw = -Math.PI / 2; const w = walk(t * .32, pl === 'luces' ? 0 : 1) * .7;
    Object.assign(o, { mood: pl === 'luces' ? 'scared' : 'squint', mouth: pl === 'luces' ? 'o' : 'wobbly', sweat: 1, fwdL: 3.0, fwdR: 3.0, elL: .3, elR: .3, legL: w, legR: -w, kneeL: Math.max(0, -w) * .6, kneeR: Math.max(0, w) * .6, squash: .05, headYaw: pl === 'luces' ? -.9 : 0 }); gesto(dummy, pl === 'luces' ? 'arriba' : 'triste', .3);
    if (pl === 'luces') { chad.root.visible = lt > 1.6; const cp = [CASA_C[0], 0, CASA_C[2] + 3.3]; poseDummy(chad, { t, pos: cp, yaw: yawTo(cp, dp), mood: 'squint', mouth: 'flat', fwdL: .3, fwdR: .3, armL: .5, armR: .5, elL: 2.2, elR: 2.2 }); gesto(chad, 'enfado'); } }
  if (!o.pos) o.pos = dp; poseDummy(dummy, { ...o, yaw: dyaw });
  // la pizza: en su pedestal, o en las manos de Dummy
  if (lleva) { dummy.root.updateWorldMatrix(true, true); const q = pl === 'coger' ? clamp(lt / 1.4) : 1; const hL = dummy.armL.hand.getWorldPosition(V(0, 0, 0)), hR = dummy.armR.hand.getWorldPosition(V(0, 0, 0));
    pz.position.set((hL.x + hR.x) / 2, lerp(pue.pizzaSitio[1], (hL.y + hR.y) / 2 - .1, q), (hL.z + hR.z) / 2); pz.rotation.y = dyaw + Math.PI / 2 * 0 + (pl === 'coger' ? Math.PI : 0); pz.rotation.z = Math.sin(t * 2) * .05; if (canta) pz.rotation.z += Math.sin(t * 9) * .08; }
  else { pz.position.set(...pue.pizzaSitio); pz.rotation.set(0, 0, 0); anda(pz, t * .4, .3); }
  // ---- gente del pueblo ----
  const G = gente.map(c => c);
  if (!noche) {
    // paseando por la calle, comprando en la cinta, mirando
    G.forEach((c, j) => { c.root.visible = true; const dir = j % 2 ? 1 : -1, x = ((j * 7.3 + t * 1.1 * dir) % 40 + 40) % 40 - 20, z = j % 2 && !/base|contador|criatura/.test(pl) ? -2.8 : 4.2 + (j % 3) * .3; const w = walk(t + j, 1);
      let pos = [x, 0, z], yaw = dir > 0 ? Math.PI / 2 : -Math.PI / 2, ex = {};
      if (j < 3 && pl !== 'regla') { pos = [5 + j * 2.4, 0, 2.6]; yaw = Math.PI; ex = { fwdR: 1.2, elR: .4, headYaw: Math.sin(t + j) * .4 }; }
      if (pl === 'regla' || (pl === 'general' && j === 3)) { if (j === 3) { pos = [lerp(9, 4, clamp(lt / 6)), 0, -2.6]; yaw = -Math.PI / 2; ex = { fwdL: 3, fwdR: 3, elL: .3, elR: .3, sweat: 1 }; }
        else if (j > 3 && pl === 'regla') { pos = [4 + (j - 4) * 1.3, 0, j % 2 ? -.6 + .0 : -4.3]; pos[2] = -4.1 - (j % 2) * .5; yaw = yawTo(pos, [lerp(9, 4, clamp(lt / 6)), 0, -2.6]); ex = line.id === '09' ? { fwdR: 1.5, elR: .05, mood: 'happy', mouth: 'open' } : { mood: 'scared', mouth: 'o' }; } }
      const anda_ = !(j < 3 && pl !== 'regla') && !(pl === 'regla' && j > 3);
      if (pl === 'regla' && j < 3) pos = [x, 0, 4.6 + j * .3];
      poseDummy(c, { t, pos, yaw, legL: anda_ ? w * (j === 3 ? .35 : 1) : 0, legR: anda_ ? -w * (j === 3 ? .35 : 1) : 0, kneeL: anda_ ? Math.max(0, -w) * .8 : 0, kneeR: anda_ ? Math.max(0, w) * .8 : 0, mood: 'normal', mouth: 'smile', ...ex }); gesto(c, 'normal'); });
    // el que lleva un brainrot robado por la calle (plano "regla")
    const lc = gente[3]; pue.vitrina2.visible = pl === 'regla' || pl === 'general'; if (pue.vitrina2.visible) { lc.root.updateWorldMatrix(true, true); const h = lc.armL.hand.getWorldPosition(V(0, 0, 0)); pue.vitrina2.position.set(lc.root.position.x, h.y - .2, lc.root.position.z); pue.vitrina2.rotation.y = -Math.PI / 2; anda(pue.vitrina2, t, .3); }
  } else if (pl === 'luces') { G.slice(0, 4).forEach((c, j) => { c.root.visible = lt > 1 + j * .3; const p = [-12 + j * 6, 0, 3.8]; poseDummy(c, { t, pos: p, yaw: yawTo(p, dp), mood: 'scared', mouth: 'o', fwdR: j % 2 ? 1.6 : 0, elR: .1 }); gesto(c, 'arriba'); }); }
  if (pl === 'criatura') { const v = line.bicho === 'sharko' ? pue.vitrina2 : pue.vitrina; v.visible = true; v.position.set(-1, .36, 1); v.rotation.y = .5 + Math.sin(t * .8) * .3; anda(v, t, .8);
    if (line.bicho === 'sharko') v.userData.b.scale.setScalar(1 + Math.abs(Math.sin(t * 6)) * .05); pue.cinta.forEach(c => { if (Math.abs(c.position.x + 1) < 2.3) c.visible = false; }); etiqueta(v, 1.25, FICHA[line.bicho || 'toastini'], clamp(lt * 3)); }
  // ---- cámaras ----
  const h = dummy.head.getWorldPosition(V(0, 0, 0));
  let tipo = pl; if (k > 0 && !(pl === 'general' && i === 0 && k < 2)) tipo = pick(CUR.gid, { general: ['cinta', 'alto'], cinta: ['general', 'cinta'], criatura: ['criatura'], base_dummy: ['dummy_cerca', 'base_dummy'], base_chad: ['pizza_cerca', 'base_chad'], contador: ['dummy_cerca', 'contador'],
    regla: ['regla', 'alto'], colarse: ['dummy_cerca', 'colarse'], laser: ['laser', 'dummy_cerca'], coger: ['dummy_cerca', 'coger'], andar: ['dummy_cerca', 'andar'], cantar: ['pizza_cerca', 'cantar'], luces: ['dummy_cerca', 'luces'] }[pl] || ['general']);
  if (tipo === 'general') camAt([-10 + u * .6, 9, 16], [0, 1, -4], FOV(46));
  else if (tipo === 'alto') camAt([10 - u * .4, 12, 10], [0, 0, -3], FOV(48));
  else if (tipo === 'cinta') camAt([-4 + u * .3, 2.4, 4.6], [0, .8, 0], FOV(44));
  else if (tipo === 'criatura') camAt([-1 + Math.sin(u * .4) * .4, 1.6, 4.2 - u * .1], [-1, .9, 1], FOV(36));
  else if (tipo === 'base_dummy') camAt([BASE_D[0] + 2.5, 2.6, BASE_D[2] + 7.5 - u * .2], [BASE_D[0] - .3, 1, BASE_D[2] + .5], FOV(44));
  else if (tipo === 'base_chad') camAt([BASE_C[0] - 1.5 + u * .2, 2.7, BASE_C[2] + 8], [BASE_C[0], 1.3, BASE_C[2] + .2], FOV(46));
  else if (tipo === 'pizza_cerca') { const p = pz.getWorldPosition(V(0, 0, 0)); camAt([p.x + 1.1, p.y + 1.6, p.z + 2.6 - u * .1], [p.x, p.y + 1.3, p.z], FOV(36)); }
  else if (tipo === 'contador') camAt([BASE_C[0] - 4.2, 2.3, BASE_C[2] + 6.5 - u * .15], [BASE_C[0] - .8, 1.4, BASE_C[2] + 1], FOV(46));
  else if (tipo === 'dummy_cerca') { const f = [Math.sin(dyaw), Math.cos(dyaw)]; camAt([h.x + f[0] * 2.2 + f[1] * .5, h.y + .25, h.z + f[1] * 2.2 - f[0] * .5], [h.x, h.y, h.z], FOV(34)); }
  else if (tipo === 'regla') camAt([4 - u * .2, 2.0, 4.2], [6, 1.6, -2.6], FOV(46));
  else if (tipo === 'colarse') camAt([BASE_D[0] + 6, 1.6, BASE_D[2] + 9.5], [h.x, 1, h.z], FOV(42));
  else if (tipo === 'laser') camAt([BASE_C[0] + 1.8, 1.5, BASE_C[2] + 6.4], [BASE_C[0] - 1, 1.3, BASE_C[2] + 3.3], FOV(42));
  else if (tipo === 'coger') camAt([pue.pizzaSitio[0] + 1.3, 2.3, pue.pizzaSitio[2] - 2.6], [pue.pizzaSitio[0], 1.9, pue.pizzaSitio[2] + .8], FOV(44)); // desde detrás del pedestal: la cara de Dummy
  else if (tipo === 'andar') camAt([h.x + 1.5, 1.8, 3.6], [h.x - .3, 1.8, -2.6], FOV(46));
  else if (tipo === 'cantar') camAt([h.x - 1.4, 2.0, 1.3], [h.x, 2.6, -2.6], FOV(46));
  else if (tipo === 'luces') camAt([h.x - 3.5, 2.6, 5.5 - u * .2], [h.x + 4, 1.8, -10], FOV(50));
  else camAt([-10, 9, 16], [0, 1, -4], FOV(46));
  // textos encima de los brainrots
  if (pl === 'base_dummy') etiqueta(pue.patata, 1.1, FICHA.patata, clamp(lt * 3));
  if (pl === 'base_chad' || (pl === 'contador' && tipo !== 'dummy_cerca')) etiqueta(pz, 2.45, FICHA.pizza, clamp(lt * 3));
  if (pl === 'contador') despues(() => { const v = pz.getWorldPosition(V(0, 0, 0)); v.y += 1.2; v.project(cam); if (v.z > 1) return; const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    for (let j = 0; j < 4; j++) { const q = (lt * .9 + j / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - q; ctx.font = `900 ${HORIZ ? 44 : 60}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = '#1d1b26'; const s = '+$10,000'; ctx.strokeText(s, x + (j % 2 ? 90 : -90), y - q * 260); ctx.fillStyle = '#7dff6a'; ctx.fillText(s, x + (j % 2 ? 90 : -90), y - q * 260); ctx.restore(); } });
  if (pl === 'cinta') pue.cinta.forEach(c => { if (Math.abs(c.position.x) < 5.5) etiqueta(c, 1.25, FICHA[c.userData.tipo], 1); });
  if (canta) sceneNotas(pz, t, 1);
  if (pl === 'laser') despues(() => { const v = pue.bC.userData.interruptor.getWorldPosition(V(0, 0, 0)); v.y += .5; v.project(cam); if (v.z > 1) return; const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    ctx.save(); ctx.font = `900 ${HORIZ ? 44 : 60}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = '#1d1b26'; ctx.strokeText('LASER: OFF', x, y); ctx.fillStyle = '#ff4f4f'; ctx.fillText('LASER: OFF', x, y); ctx.restore(); });
  if (pl === 'colarse' && line.rotulo && k === 0) rotulo(line);
}
// =====================================================================================
// PARTE 2 (ganó B: KEEP WALKING): la persecución nocturna. Planos nuevos, todos de noche:
// persecucion (dq: [q0, q1] avance de Dummy en la calle, gap: [g0, g1] metros a los que va Chad detrás; cam: dummy | pizza | multitud | chad | general)
// resbalon (Chad pisa un plátano) | llegar (Dummy entra en su base y deja la pizza) | contador_d (la pizza ya es suya)
// chad_laser (Chad se estampa contra el láser) | chad_sonrie | reloj (amanecer: los láseres se apagan 1 minuto)
// =====================================================================================
const NUEVOS = ['persecucion', 'resbalon', 'llegar', 'contador_d', 'chad_laser', 'chad_sonrie', 'reloj'];
const SITIO_D = [BASE_D[0], .68, BASE_D[2] + .2]; // pedestal central delantero de la base de Dummy
const PLATANO = group(V(0, 0, 0), PUE); { const m = std('#ffd94a', { r: .5 }); for (let k = 0; k < 6; k++) { const a = -.9 + k * .36; mesh(new THREE.BoxGeometry(.09, .07, .1), m, V(Math.sin(a) * .25, .05 + (1 - Math.cos(a)) * .25, 0), PLATANO, { rot: [0, 0, a] }); }
  mesh(new THREE.BoxGeometry(.05, .05, .05), std('#5a3a1a'), V(-.2, .15, 0), PLATANO); } PLATANO.visible = false;
const xCalle = q => lerp(BASE_C[0] - 1, BASE_D[0] + 1, q);
function cargar(o, pos, yaw, t, andando, extra = {}) { // Dummy con la pizza en brazos
  const w = walk(t * .32, andando ? 1 : 0) * .7;
  poseDummy(dummy, { t, pos, yaw, mood: 'squint', mouth: 'wobbly', sweat: 1, fwdL: 3.0, fwdR: 3.0, elL: .3, elR: .3, legL: w, legR: -w, kneeL: Math.max(0, -w) * .6, kneeR: Math.max(0, w) * .6, squash: .05, ...extra });
  dummy.root.updateWorldMatrix(true, true); const hL = dummy.armL.hand.getWorldPosition(V(0, 0, 0)), hR = dummy.armR.hand.getWorldPosition(V(0, 0, 0)), pz = pue.pizza;
  pz.position.set((hL.x + hR.x) / 2, (hL.y + hR.y) / 2 - .1, (hL.z + hR.z) / 2); pz.rotation.set(0, yaw, Math.sin(t * 2) * .05 + Math.sin(t * 9) * .08); }
function correr(c, pos, yaw, t, extra = {}) { const w = walk(t * 1.7, 1) * 1.25;
  poseDummy(c, { t, pos, yaw, legL: w, legR: -w, kneeL: Math.max(0, -w) * 1.1, kneeR: Math.max(0, w) * 1.1, fwdL: -w * .9, fwdR: w * .9, elL: 1.4, elR: 1.4, lean: .25, mood: 'squint', mouth: 'open', ...extra }); gesto(c, 'enfado'); }
function sceneNoche2(lt, d, t, line, i) {
  put(PUE, { hazel: false, bolt: false }); for (const c of [chad, ...gente]) { PUE.add(c.root); c.root.visible = false; }
  const pl = line.plano, u = lt - (CUR.a || 0), k = CUR.k || 0, q = clamp(lt / Math.max(1, d));
  dia(true); window.__tinte = [.9, .95, 1.15]; window.__brillo = .45;
  pue.cinta.forEach(c => c.visible = false); pue.vitrina.visible = pue.vitrina2.visible = false; PLATANO.visible = false;
  pue.farolas.forEach(([b, l]) => { b.material.emissiveIntensity = 4; l.intensity = 14; }); pue.ventanas.forEach(v => v.material.emissiveIntensity = 2);
  pue.puerta.rotation.y = -1.4; pue.luzPuerta.intensity = 8; pue.hueco.visible = true;
  // láseres: el de Chad apagado (se lo dejó abierto); el de Dummy encendido salvo mientras él entra
  const dentroD = pl !== 'persecucion' && pl !== 'resbalon';
  pue.bC.userData.rayos.forEach(r => r.visible = false);
  pue.bD.userData.rayos.forEach((r, j) => { r.visible = pl === 'llegar' ? q > .45 : pl === 'reloj' && line.apagado ? false : true; r.material.opacity = .6 + Math.sin(t * 20 + j) * .25; });
  for (const b of [pue.bD, pue.bC]) { const off = b === pue.bC; b.userData.interruptor.material.color.set(off ? '#e0233f' : '#2ecc71'); b.userData.interruptor.material.emissive.set(off ? '#e0233f' : '#2ecc71'); }
  anda(pue.patata, t * .3, .3); pue.otros.forEach((c, j) => anda(c, t * .5, .4, j));
  const pz = pue.pizza; pz.userData.luz.intensity = 4; pz.userData.boca.visible = false; pz.userData.cantar.visible = true; pz.userData.cantar.scale.y = 1 + Math.abs(Math.sin(t * 9)) * .4;
  pz.userData['a-1'].rotation.z = -1.2 + Math.sin(t * 6) * .4; pz.userData['a1'].rotation.z = 1.2 - Math.sin(t * 6) * .4; pz.userData.b.rotation.y = 0;
  let dp, dyaw = -Math.PI / 2, cp = null, cyaw = -Math.PI / 2;
  // ---- Dummy ----
  if (pl === 'persecucion' || pl === 'resbalon') { const [a, b] = line.dq || [.5, .6]; dp = [xCalle(lerp(a, b, q)), 0, -2.6];
    cargar(dummy, dp, dyaw, t, true, { headYaw: line.cam === 'chad' || pl === 'resbalon' ? 1.1 : 0, mood: pl === 'resbalon' ? 'scared' : 'squint' });
    const [g0, g1] = line.gap || [12, 9]; if (pl === 'persecucion') { cp = [dp[0] + lerp(g0, g1, q), 0, -2.3]; chad.root.visible = true; correr(chad, cp, cyaw, t); } }
  else if (pl === 'llegar') { const e = clamp(lt / Math.max(1, d * .65)), A = [xCalle(.98), 0, -2.6], B = [BASE_D[0], 0, -3.6], Cc = [BASE_D[0], 0, SITIO_D[2] + .9];
    dp = e < .3 ? [lerp(A[0], B[0], e / .3), 0, lerp(A[2], B[2], e / .3)] : [B[0], 0, lerp(B[2], Cc[2], (e - .3) / .7)]; dyaw = e < .3 ? yawTo(A, B) : Math.PI;
    if (e < 1) cargar(dummy, dp, dyaw, t, true); else { const s = clamp((lt - d * .65) / .6); poseDummy(dummy, { t, pos: dp, yaw: Math.PI, mood: 'happy', mouth: 'open', fwdL: lerp(3, 1.6, s), fwdR: lerp(3, 1.6, s), elL: .3, elR: .3, bend: .3 * (1 - s), sweat: 1 });
      pz.position.set(...SITIO_D); pz.rotation.set(0, 0, Math.sin(t * 9) * .08); } }
  else { dp = [BASE_D[0] + 1.1, 0, SITIO_D[2] + .7]; dyaw = pl === 'contador_d' ? -.4 : Math.PI * .85; pz.position.set(...SITIO_D); pz.rotation.set(0, 0, Math.sin(t * 9) * .08);
    const feliz = pl === 'contador_d', susto = pl === 'chad_sonrie' || pl === 'reloj';
    poseDummy(dummy, { t, pos: dp, yaw: susto ? yawTo(dp, [BASE_D[0], 0, -1.5]) : dyaw, mood: feliz ? 'happy' : susto ? 'scared' : 'happy', mouth: feliz ? 'open' : susto ? 'wobbly' : 'smile', sweat: susto ? 1 : 0,
      armL: feliz ? 2.6 + Math.sin(t * 8) * .2 : .2, armR: feliz ? 2.6 - Math.sin(t * 8) * .2 : .2, elL: feliz ? .3 : .4, elR: feliz ? .3 : .4, fwdL: susto ? .6 : 0, fwdR: susto ? .6 : 0 }); gesto(dummy, susto ? 'triste' : 'arriba'); }
  // ---- Chad ----
  if (pl === 'resbalon') { const f = easeOut(clamp((lt - .5) / .7)); cp = [dp[0] + lerp(3.2, 2.2, clamp(lt / .5)) , 0, -2.3]; chad.root.visible = true;
    if (f <= 0) correr(chad, cp, cyaw, t); else { poseDummy(chad, { t, pos: [cp[0], .15 + Math.sin(f * Math.PI) * .9, cp[2]], yaw: cyaw, legL: 1.3 * f, legR: 1.6 * f, armL: 2.4 * f, armR: 2.2 * f, mood: 'scared', mouth: 'o' }); gesto(chad, 'arriba');
      chad.root.rotation.z = 0; chad.root.rotateX(-1.35 * f); }
    PLATANO.visible = true; PLATANO.position.set(cp[0] - .5 + f * .4, .02, -2.3); PLATANO.rotation.set(0, f * 3, 0); }
  else if (pl === 'chad_laser') { const ida = clamp(lt / .7), golpe = clamp((lt - .7) / .5); const z = golpe > 0 ? lerp(-3.0, -.6, easeOut(golpe)) : lerp(-.2, -3.0, ida); cp = [BASE_D[0] + .3, 0, z]; chad.root.visible = true; cyaw = Math.PI;
    if (golpe <= 0) correr(chad, cp, cyaw, t); else { poseDummy(chad, { t, pos: [cp[0], Math.sin(golpe * Math.PI) * .6, cp[2]], yaw: cyaw, armL: 2.5, armR: 2.5, legL: .6, legR: -.3, mood: 'scared', mouth: 'o', lean: -.4 * golpe }); gesto(chad, 'arriba'); }
    if (golpe > 0 && golpe < 1) despues(() => { const v = V(cp[0], 1.4, -3.15); v.project(cam); if (v.z > 1) return; const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H; ctx.save(); ctx.globalAlpha = 1 - golpe * .6; ctx.font = `900 ${HORIZ ? 110 : 150}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.strokeText('ZAP!', x, y); ctx.fillStyle = '#ff3b3b'; ctx.fillText('ZAP!', x, y); ctx.restore(); });
    pue.bD.userData.rayos.forEach(r => r.material.opacity = golpe > 0 && golpe < .5 ? 1 : r.material.opacity); }
  else if (pl === 'chad_sonrie' || pl === 'reloj') { cp = pl === 'reloj' ? [BASE_D[0] + 1.2, -.38, -.9] : [BASE_D[0] - .4, 0, -1.9]; chad.root.visible = true; cyaw = Math.PI;
    if (pl === 'reloj') { poseDummy(chad, { t, pos: cp, yaw: cyaw, legL: 1.45, legR: 1.45, kneeL: -1.5, kneeR: -1.5, fwdL: 1.1, elL: 1.9, fwdR: .5, elR: .6, mood: 'squint', mouth: 'smile', nod: -.05 }); gesto(chad, 'enfado'); }
    else { poseDummy(chad, { t, pos: cp, yaw: cyaw, mood: 'squint', mouth: 'smile', armL: .4, armR: .4, fwdL: .2, fwdR: .2, elL: 2.2, elR: 2.2, nod: -.1, headRoll: .1 }); gesto(chad, 'enfado'); } }
  // ---- gente: en la acera de enfrente, grabando con el móvil ----
  if (pl === 'persecucion' || pl === 'resbalon' || pl === 'chad_laser') gente.slice(0, 8).forEach((c, j) => { c.root.visible = true; const p = [dp[0] - 7 + j * 2.1 + (j % 2) * .4, 0, 4.4 + (j % 3) * .5]; const graba = j % 3 !== 2;
    poseDummy(c, { t, pos: p, yaw: yawTo(p, [dp[0], 0, dp[2]]), mood: j % 2 ? 'scared' : 'happy', mouth: 'o', fwdR: graba ? 1.75 : 2.3, elR: graba ? .35 : 2.5, armR: .05, fwdL: graba ? 0 : 2.3, elL: graba ? 0 : 2.5, armL: graba ? 0 : .35 }); gesto(c, 'arriba'); });
  // ---- cámaras ----
  const h = dummy.head.getWorldPosition(V(0, 0, 0)); let tipo = line.cam || { persecucion: 'general', resbalon: 'resbalon', llegar: 'llegar', contador_d: 'contador_d', chad_laser: 'laser_dentro', chad_sonrie: 'chad_cara', reloj: 'reloj' }[pl];
  if (k > 0) tipo = pick(CUR.gid, { persecucion: ['dummy', 'chad', 'multitud'], resbalon: ['resbalon', 'dummy'], llegar: ['llegar', 'dummy'], contador_d: ['contador_d', 'dummy'], chad_laser: ['laser_dentro', 'laser_fuera'], chad_sonrie: ['chad_cara', 'dummy'], reloj: ['reloj', 'dummy'] }[pl]);
  if (tipo === 'general') camAt([h.x + 5 - u * .3, 2.8, 2.6], [h.x + 1.8, 1.3, -2.6], FOV(52));
  else if (tipo === 'dummy') { const f = [Math.sin(dyaw), Math.cos(dyaw)]; camAt([h.x + f[0] * 3.2 + f[1] * .8, h.y + .2, h.z + f[1] * 3.2 - f[0] * .8], [h.x, h.y - .05, h.z], FOV(44)); }
  else if (tipo === 'pizza') { const p = pz.getWorldPosition(V(0, 0, 0)); camAt([p.x - 2.4, p.y + .3, p.z + 2.6], [p.x, p.y + .1, p.z], FOV(44)); }
  else if (tipo === 'chad' && cp) camAt([cp[0] - 3.2, 1.7, cp[2] + 1.8], [cp[0], 1.4, cp[2]], FOV(40));
  else if (tipo === 'multitud') camAt([dp[0] + 1, 1.7, -.4], [dp[0] + .5, 1.6, 4.6], FOV(48));
  else if (tipo === 'resbalon') camAt([dp[0] + 1.8, 1.8, 4.2], [dp[0] + 2.0, .9, -2.3], FOV(56));
  else if (tipo === 'llegar') camAt([BASE_D[0] + 3.2, 2.6, 1.8 - u * .1], [BASE_D[0] - .3, 1, -5.2], FOV(46));
  else if (tipo === 'contador_d') camAt([BASE_D[0] + 1.2, 2.4, 1.2 - u * .15], [BASE_D[0] + .3, 1.3, -6.3], FOV(42));
  else if (tipo === 'laser_dentro') camAt([BASE_D[0] - 1.3, 1.8, -5.3], [BASE_D[0] + .3, 1.3, -2.0], FOV(48));
  else if (tipo === 'laser_fuera') camAt([BASE_D[0] + 4, 1.6, 1.8], [BASE_D[0], 1.2, -3.2], FOV(46));
  else if (tipo === 'chad_cara') camAt([BASE_D[0] - .6, 1.75, -4.6 + u * .1], [cp[0], 1.55, cp[2]], FOV(38));
  else if (tipo === 'reloj') camAt([BASE_D[0] + 4.5, 5.2, 5.5], [BASE_D[0], .6, -4.5], FOV(48));
  else camAt([h.x + 7, 3.2, 6.5], [h.x + 2.5, 1.2, -2.6], FOV(50));
  // textos
  if (pl === 'contador_d' || pl === 'llegar' && lt > d * .7) { etiqueta(pz, 2.45, FICHA.pizza, clamp((lt - (pl === 'llegar' ? d * .7 : 0)) * 3));
    if (pl === 'contador_d') despues(() => { const v = pz.getWorldPosition(V(0, 0, 0)); v.y += 1.2; v.project(cam); if (v.z > 1) return; const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
      for (let j = 0; j < 4; j++) { const qq = (lt * .9 + j / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - qq; ctx.font = `900 ${HORIZ ? 44 : 60}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 9; ctx.strokeStyle = '#1d1b26'; const s = '+$10,000'; ctx.strokeText(s, x + (j % 2 ? 90 : -90), y - qq * 260); ctx.fillStyle = '#7dff6a'; ctx.fillText(s, x + (j % 2 ? 90 : -90), y - qq * 260); ctx.restore(); } }); }
  if (pl === 'reloj') despues(() => { ctx.save(); const y = HORIZ ? 160 : 420, w = HORIZ ? 520 : 640, hh = HORIZ ? 150 : 190; ctx.fillStyle = '#1d1b26'; ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 10; rr(W / 2 - w / 2, y, w, hh, 30); ctx.fill(); ctx.stroke();
    ctx.fillStyle = Math.sin(t * 6) > -.3 ? '#ff3b3b' : '#7a1a1a'; ctx.font = `900 ${HORIZ ? 110 : 140}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(line.hora || '5:50 AM', W / 2, y + hh / 2 + 6); ctx.restore(); });
  if (pl !== 'llegar' || lt < d * .65) sceneNotas(pz, t, 1); else sceneNotas(pz, t, .6);
}
function rotulo(line) { despues(() => { ctx.save(); ctx.font = `900 ${HORIZ ? 52 : 68}px Inter`; const ROT = line.rotulo, w = ctx.measureText(ROT).width + 60; ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  rr(W / 2 - w / 2, HORIZ ? 40 : 250, w, HORIZ ? 84 : 104, 22); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ROT, W / 2, (HORIZ ? 40 : 250) + (HORIZ ? 44 : 54)); ctx.restore(); }); }

function sceneEleccion(lt, d, t, line, i) {
  const k0 = CUR.k; CUR.k = 0; scenePueblo(2.2, d, t, { ...line, noche: true, plano: line.fondo || 'luces', cam: null }, i); CUR.k = k0;
  const h = dummy.head.getWorldPosition(V(0, 0, 0)); if (!line.fondo) camAt([h.x - 2.6, 2.3, 3.2], [h.x + 1.5, 2.1, -5], FOV(48)); else camAt([h.x + 1.6, 2.4, h.z + 3.4], [h.x - .6, 1.4, h.z - 1.2], FOV(46));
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
      ctx.font = `800 ${HORIZ ? 44 : 60}px Inter`; ctx.lineWidth = 11; const s2 = 'MOST VOTES = PART ' + (((window.__TL || {}).parte || 1) + 1); ctx.strokeText(s2, W / 2, y + (HORIZ ? 70 : 100)); ctx.fillStyle = '#fff'; ctx.fillText(s2, W / 2, y + (HORIZ ? 70 : 100)); }
    ctx.restore(); });
}

window.CAP_PALABRA = true;
registrar({ dof: { apertura: .0018, max: .006, brillo: .15, vineta: .5 }, SCENES: { pueblo: scenePueblo, eleccion: sceneEleccion }, insertos: false, planos: true });
