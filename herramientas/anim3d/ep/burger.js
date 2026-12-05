// Formato «historias», tema TRABAJO (6 dic.): el primer día de Dummy en MEGA BURGER. Mismo estilo que escuela.js
// (bloques, fondos realistas, narrador externo, subtítulos de una palabra), otro tema.
// Escenas: local (barra + cocina + comedor), fuera (el restaurante por fuera; mañana o con la cola dando la vuelta), eleccion (A/B).
// Línea: dummy (caja | escucha | maquina | pulsa | panico | cubierto | saluda), batido (ronca | tiembla | explota | inundado),
//        jefa (fuera | regla | entra | asombro), cola (prisa | nino | mira | graba | calle),
//        cam (general | caja | jefa | maquina | boton | clientes | nino | puerta | cola), dice (bocadillo de la jefa),
//        exterior: true (el primer plano es el restaurante por fuera, con rótulo), rotulo.
import { THREE, rnd, V, std, mesh, group, canvasTex, dummy, vestir, poseDummy, put, camAt, cam, screen, registrar, pick, HORIZ, walk, CUR, TXR, ambiente } from '../nucleo.js';
import { gesto, prop, persona, FOV } from './reparto.js';

const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const angDiff = a => Math.atan2(Math.sin(a), Math.cos(a));
const BATIDO = std('#6b3a1f', { r: .18, x: { metalness: .05 } });
const NATA = std('#fff3e0', { r: .35 });

// =====================================================================================
// REPARTO
// =====================================================================================
// Dummy con el uniforme rojo de Mega Burger, delantal y la chapa con el nombre MAL escrito
vestir(dummy, { camiseta: '#d8342a', patron: 'liso', largas: false, pantalon: '#2c2c36', zapas: '#1d1b26' });
mesh(new THREE.BoxGeometry(.46, .5, .02), std('#f4f1ea', { r: .8 }), V(0, .2, .125), dummy.torso);
const chapaTex = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8342a'; g.lineWidth = 10; g.strokeRect(0, 0, w, h);
  g.fillStyle = '#d8342a'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.fillText('MEGA BURGER', w / 2, 30); g.fillStyle = '#1d1b26'; g.font = '900 44px Inter'; g.fillText('DUMMIE', w / 2, 78); });
mesh(new THREE.PlaneGeometry(.17, .065), new THREE.MeshStandardMaterial({ map: chapaTex, roughness: .4 }), V(.11, .63, .124), dummy.torso, { cast: false });
// batido pegado a Dummy (se ve cuando está «cubierto»)
const MANCHA = group(V(0, 0, 0), dummy.root); MANCHA.visible = false;
{ const pegar = (parent, p, s, r = [0, 0, 0]) => mesh(new THREE.SphereGeometry(1, 14, 10), BATIDO, V(...p), parent, { scale: s, rot: r });
  const m = [];
  m.push(pegar(dummy.head, [0, .43, .02], [.2, .07, .2]), pegar(dummy.head, [.1, .36, .18], [.07, .09, .04]), pegar(dummy.head, [-.13, .3, .19], [.05, .12, .03]), pegar(dummy.head, [.15, .12, .19], [.04, .05, .02]));
  m.push(pegar(dummy.torso, [-.12, .7, .12], [.12, .1, .03]), pegar(dummy.torso, [.08, .35, .13], [.09, .13, .03]), pegar(dummy.torso, [.2, .78, 0], [.1, .05, .13]), pegar(dummy.torso, [-.2, .78, 0], [.08, .05, .1]));
  m.push(pegar(dummy.armR.up, [0, -.1, .1], [.08, .08, .03]), pegar(dummy.armL.lo, [0, -.15, .1], [.07, .1, .03]));
  m.forEach(x => { x.userData.goo = true; x.visible = false; }); MANCHA.userData.lista = m; }
// gota que le cae de la gorra
const GOTA = mesh(new THREE.SphereGeometry(.025, 8, 6), BATIDO, V(.12, .3, .21), dummy.head, { scale: [1, 1.5, 1] }); GOTA.visible = false;

// Brenda, la encargada: moño, gafas, chaqueta negra con ribete rojo y auriculares con micro
const jefa = persona({ piel: '#c68a5e', piel2: '#a06a42', pelo: 'mono', peloCol: '#2b1d14', camiseta: '#1d1b26', patron: 'chaqueta', rayas: '#d8342a', largas: true, pantalon: '#1d1b26', zapas: '#1d1b26', estilo: 'chica', gafas: true, seed: 7 });
{ const neg = std('#1d1b26', { r: .4 }); mesh(new THREE.TorusGeometry(.235, .015, 8, 30, Math.PI), neg, V(0, .23, 0), jefa.head, { rot: [0, Math.PI / 2, 0] });
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.06, .06, .05, 16), neg, V(s * .235, .2, 0), jefa.head, { rot: [0, 0, Math.PI / 2] });
  mesh(new THREE.BoxGeometry(.012, .012, .2), neg, V(.24, .12, .1), jefa.head, { rot: [.4, -.4, 0] });
  const tag = canvasTex(256, 96, (g, w, h) => { g.fillStyle = '#ffcc1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.fillText('MANAGER', w / 2, 62); });
  mesh(new THREE.PlaneGeometry(.17, .065), new THREE.MeshStandardMaterial({ map: tag }), V(-.11, .63, .118), jefa.torso, { cast: false });
  prop(jefa, 'movil'); }

const PIELES = [['#ffd9c2', '#e8ae92'], ['#e9b48e', '#c98d66'], ['#c68a5e', '#a06a42'], ['#8d5a3b', '#6b4029'], ['#f4c9a8', '#d9a383'], ['#ffe0cc', '#ecb79b']];
const ROPA = ['#3d8bff', '#2ecc71', '#ff7a3a', '#9b59ff', '#ffd23f', '#1fb5a8', '#ff4f7b', '#5c6b7a', '#e8e8f0', '#4b4fc4', '#87c94a', '#c0262e'];
const PELOS = [['melena', '#2b1d14'], ['gorra', '#1f6feb'], ['pincho', '#3a2a1a'], ['rizos', '#1d1b26'], ['mono', '#a0522d'], ['coleta', '#e8c060'], ['melena', '#8a3b1d'], ['rizos', '#5a3a22'], ['gorra', '#2ecc71'], ['pincho', '#e8c060']];
const gente = Array.from({ length: 16 }, (_, k) => { const [p, p2] = PIELES[k % PIELES.length], [pt, pc] = PELOS[k % PELOS.length], ch = k % 3 === 1;
  const c = persona({ piel: p, piel2: p2, pelo: pt, peloCol: pc, camiseta: ROPA[k % ROPA.length], largas: k % 3 === 0, capucha: k % 5 === 2, logo: k % 4 === 0 ? '#ffffff' : null,
    patron: ['liso', 'rayas', 'cuadros', 'sudadera', 'liso', 'chaqueta'][k % 6], rayas: ['#1d1b26', '#ffffff', '#1d1b26', '#f4f4f4'][k % 4], estilo: ch ? 'chica' : 'chico',
    pantalon: ch ? p : ['#2c3e66', '#3a3550', '#6b5a48', '#1d1b26'][k % 4], vaquero: !ch && k % 2 === 0, falda: ch ? ['#6d4ad8', '#1d1b26', '#c0262e'][k % 3] : null, zapas: ['#ffffff', '#1d1b26', '#ff4f7b', '#3d8bff'][k % 4],
    gafas: k % 6 === 4, seed: k * 3.3 + 1 });
  c.movil = prop(c, 'movil'); c.movil.visible = false; return c; });
// el niño del batido: pequeño, gorra y camiseta de dinosaurio verde
const nino = persona({ piel: '#ffd9c2', piel2: '#e8ae92', pelo: 'gorra', peloCol: '#ff7a3a', camiseta: '#2ecc71', patron: 'liso', logo: '#1d1b26', pantalon: '#3d8bff', vaquero: true, zapas: '#ff4f7b', seed: 51 });
const TODOS = [jefa, nino, ...gente];

// =====================================================================================
// TEXTURAS
// =====================================================================================
const T = {
  ajedrez: canvasTex(512, 512, (g, w) => { const n = 8, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#c8262e' : '#f6f1e6'; g.fillRect(i * s, j * s, s, s); }
    g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
    for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(0,0,0,${rnd(k) * .05})`; g.fillRect(rnd(k + 1) * w, rnd(k + 2) * w, 2, 2); } }, [9, 6]),
  cocina: canvasTex(512, 512, (g, w) => { g.fillStyle = '#8f8c88'; g.fillRect(0, 0, w, w); const s = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `hsl(20,6%,${48 + rnd(i * 4 + j) * 8}%)`; g.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
    for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(0,0,0,${rnd(k) * .08})`; g.fillRect(rnd(k + 1) * w, rnd(k + 2) * w, 2, 2); } }, [8, 4]),
  azulejo: canvasTex(512, 512, (g, w) => { g.fillStyle = '#cfd3d6'; g.fillRect(0, 0, w, w); const bw = w / 4, bh = w / 8; for (let r = 0; r < 8; r++) for (let c = -1; c < 5; c++) { const x = c * bw + (r % 2) * bw / 2;
    const gr = g.createLinearGradient(0, r * bh, 0, r * bh + bh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#eef1f3'); g.fillStyle = gr; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); } }, [10, 4]),
  pared: canvasTex(1024, 1024, (g, w, h) => { g.drawImage(TXR.yeso('#f2e3c6', [1, 1], .06).image, 0, 0, w, h); g.drawImage(TXR.madera('#7a3a22', 8, [1, 1]).image, 0, h * .66, w, h * .34);
    g.fillStyle = '#c8262e'; g.fillRect(0, h * .63, w, h * .035); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * .665, w, 8); }, [4, 1]),
  techo: canvasTex(256, 256, (g, w) => { g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, w); g.strokeStyle = '#d6d2c8'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * w / 4, 0); g.lineTo(k * w / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, k * w / 4); g.lineTo(w, k * w / 4); g.stroke(); } }, [8, 8]),
  logo: canvasTex(1024, 256, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h); g.font = '900 150px Inter'; g.textAlign = 'center'; g.lineWidth = 26; g.strokeStyle = '#7a1018'; g.strokeText('MEGA BURGER', w / 2, 180);
    g.fillStyle = '#ffcc1f'; g.fillText('MEGA BURGER', w / 2, 180); }),
  fuera: canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7cc0ff'); gr.addColorStop(.55, '#d6ecff'); gr.addColorStop(.56, '#9a9aa0'); gr.addColorStop(1, '#707078'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { const x = k * w / 8, hh = 120 + rnd(k) * 130; g.fillStyle = ['#c9a27a', '#a65a4a', '#8aa0b0', '#d8d0c0'][k % 4]; g.fillRect(x - 50, h * .56 - hh, 100, hh); g.fillStyle = 'rgba(40,60,90,.55)';
      for (let v = 0; v < 8; v++) g.fillRect(x - 38 + (v % 3) * 28, h * .56 - hh + 14 + Math.floor(v / 3) * 34, 16, 20); }
    for (let k = 0; k < 6; k++) { const x = rnd(k + 20) * w; g.fillStyle = ['#3d8bff', '#ffcc1f', '#e0533a', '#e8e8f0'][k % 4]; g.fillRect(x, h * .7, 120, 40); g.fillStyle = '#1d1b26'; g.beginPath(); g.arc(x + 25, h * .78, 12, 0, 7); g.arc(x + 95, h * .78, 12, 0, 7); g.fill(); } }),
};
const menuTex = k => canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8262e'; g.fillRect(0, 0, w, 64); g.fillStyle = '#fff'; g.font = '900 42px Inter'; g.textAlign = 'center';
  g.fillText(['BURGERS', 'COMBOS', 'SHAKES'][k], w / 2, 48);
  const burger = (x, y, s) => { g.fillStyle = '#e8a040'; g.beginPath(); g.ellipse(x, y - 18 * s, 46 * s, 26 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#6bc24a'; g.fillRect(x - 48 * s, y - 16 * s, 96 * s, 8 * s);
    g.fillStyle = '#ffcc1f'; g.fillRect(x - 44 * s, y - 9 * s, 88 * s, 7 * s); g.fillStyle = '#6a3a1a'; g.fillRect(x - 46 * s, y - 3 * s, 92 * s, 14 * s); g.fillStyle = '#e8a040'; g.fillRect(x - 44 * s, y + 11 * s, 88 * s, 14 * s); };
  const shake = (x, y, s) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 30 * s, y - 40 * s); g.lineTo(x + 30 * s, y - 40 * s); g.lineTo(x + 22 * s, y + 40 * s); g.lineTo(x - 22 * s, y + 40 * s); g.fill();
    g.fillStyle = '#6b3a1f'; g.fillRect(x - 28 * s, y - 30 * s, 56 * s, 22 * s); g.fillStyle = '#fff3e0'; g.beginPath(); g.arc(x, y - 44 * s, 26 * s, Math.PI, 0); g.fill(); g.fillStyle = '#e0233f'; g.beginPath(); g.arc(x, y - 72 * s, 8 * s, 0, 7); g.fill();
    g.fillStyle = '#ff4f7b'; g.fillRect(x + 8 * s, y - 100 * s, 5 * s, 50 * s); };
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const x = 130 + c * 250, y = 150 + r * 130; k === 2 ? shake(x - 60, y, .8) : burger(x - 60, y, .8);
    g.fillStyle = '#fff'; g.font = '800 26px Inter'; g.textAlign = 'left'; g.fillText([['MEGA', 'DOUBLE', 'CHICKEN', 'FISH'], ['#1 MEAL', '#2 MEAL', 'KIDS', 'FAMILY'], ['CHOCO', 'VANILLA', 'STRAWB.', 'MEGA']][k][r * 2 + c], x - 10, y - 10);
    g.fillStyle = '#ffcc1f'; g.font = '900 30px Inter'; g.fillText('$' + (3 + ((r * 2 + c + k) % 4)) + '.99', x - 10, y + 26); } });
// cartel de la cocina: días sin accidentes (214 → 0 cuando explota la máquina)
const diasTex = n => canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e9a4a'; g.fillRect(0, 0, w, 50); g.fillStyle = '#fff'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.fillText('DAYS WITHOUT', w / 2, 22); g.fillText('AN ACCIDENT', w / 2, 44);
  g.fillStyle = n ? '#1d1b26' : '#e0233f'; g.font = '900 110px Inter'; g.fillText(String(n), w / 2, 168); });
const DIAS = [diasTex(214), diasTex(0)];

// =====================================================================================
// EL LOCAL: comedor (z > 0) · barra (z ≈ 0) · cocina (z < 0)
// =====================================================================================
const CAJA = [-1.5, 0, -.65], MAQ = [2.7, 0, -3.75], PUERTA = [-4.3, 0, -4.9], NIN = [-1.5, 0, .75];
const LOC = new THREE.Scene(); const loc = {};
{
  LOC.background = new THREE.Color('#f2e3c6'); LOC.fog = new THREE.Fog('#f2e3c6', 24, 50);
  LOC.add(new THREE.HemisphereLight('#fff8ec', '#9a8070', .75)); ambiente(LOC, .45);
  const sol = new THREE.DirectionalLight('#fff0cc', 2.6); sol.position.set(8, 12, 16); sol.target.position.set(0, 0, -1); LOC.add(sol.target); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 50 }); sol.shadow.bias = -.0004; LOC.add(sol);
  const coc = new THREE.PointLight('#fff2d8', 10, 12, 1.4); coc.position.set(0, 3.6, -2.8); LOC.add(coc);
  const acero = std('#c3cad2', { m: .85, r: .22 }), aceroO = std('#8a929c', { m: .8, r: .3 }), negro = std('#1d1b26', { r: .5 });
  // suelos
  mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshStandardMaterial({ map: T.ajedrez, roughness: .18, metalness: .03 }), V(0, 0, 5), LOC, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(18, 6), new THREE.MeshStandardMaterial({ map: T.cocina, roughness: .5 }), V(0, 0, -3), LOC, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(18, 16), new THREE.MeshStandardMaterial({ map: T.techo, roughness: .9 }), V(0, 4.2, 2), LOC, { rot: [Math.PI / 2, 0, 0], cast: false });
  // pared de la cocina (azulejo blanco) con la puerta del personal
  const az = new THREE.MeshStandardMaterial({ map: T.azulejo, roughness: .25 });
  mesh(new THREE.PlaneGeometry(4, 4.2), az, V(-7, 2.1, -6), LOC, { cast: false }); mesh(new THREE.PlaneGeometry(9.8, 4.2), az, V(.1, 2.1, -6), LOC, { cast: false }); mesh(new THREE.PlaneGeometry(1.4, 1.6), az, V(-4.3, 3.4, -6), LOC, { cast: false });
  loc.puerta = group(V(-5, 0, -5.95), LOC); mesh(new THREE.BoxGeometry(1.4, 2.6, .08), acero, V(.7, 1.3, 0), loc.puerta);
  mesh(new THREE.CircleGeometry(.22, 24), new THREE.MeshStandardMaterial({ color: '#bfe6ff', emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: .5 }), V(.7, 1.85, .05), loc.puerta, { cast: false });
  mesh(new THREE.BoxGeometry(.9, .2, .02), std('#ffcc1f'), V(.7, 1.3, .05), loc.puerta); const so = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#ffcc1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; g.font = '900 34px Inter'; g.textAlign = 'center'; g.fillText('STAFF ONLY', w / 2, 44); });
  mesh(new THREE.PlaneGeometry(.88, .2), new THREE.MeshStandardMaterial({ map: so }), V(.7, 1.3, .062), loc.puerta, { cast: false });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(6, 4.2), az, V(s * 9, 2.1, -3), LOC, { rot: [0, -s * Math.PI / 2, 0], cast: false });
  // cartel de días sin accidentes y reloj de fichar
  loc.dias = mesh(new THREE.PlaneGeometry(.75, .56), new THREE.MeshStandardMaterial({ map: DIAS[0] }), V(-2.6, 2.4, -5.97), LOC, { cast: false });
  mesh(new THREE.BoxGeometry(.4, .55, .2), std('#e8e4dc'), V(-6.1, 1.5, -5.88), LOC); mesh(new THREE.BoxGeometry(.6, .9, .05), std('#c9a27a'), V(-6.9, 1.6, -5.95), LOC);
  for (let k = 0; k < 8; k++) mesh(new THREE.BoxGeometry(.05, .2, .02), std(['#fff', '#ffcc1f'][k % 2]), V(-7.15 + (k % 4) * .16, 1.85 - Math.floor(k / 4) * .3, -5.91), LOC);
  // campana extractora sobre la plancha y las freidoras
  mesh(new THREE.BoxGeometry(5, .7, 1.4), acero, V(-1.8, 3.55, -5.2), LOC); mesh(new THREE.BoxGeometry(5.1, .08, 1.5), aceroO, V(-1.8, 3.18, -5.15), LOC);
  // plancha con hamburguesas que chisporrotean
  mesh(new THREE.BoxGeometry(2.2, 1, 1), acero, V(-2.6, .5, -5.3), LOC); mesh(new THREE.BoxGeometry(2.2, .06, 1), std('#2a2a2e', { m: .6, r: .35 }), V(-2.6, 1.03, -5.3), LOC);
  loc.carnes = []; for (let k = 0; k < 8; k++) loc.carnes.push(mesh(new THREE.CylinderGeometry(.13, .13, .05, 18), std('#5a2e18', { r: .6 }), V(-3.4 + (k % 4) * .5, 1.08, -5.5 + Math.floor(k / 4) * .4), LOC));
  for (let k = 0; k < 3; k++) mesh(new THREE.BoxGeometry(.24, .04, .24), std('#ffcc1f', { r: .5 }), V(-3.4 + k * .5, 1.12, -5.1), LOC, { rot: [0, .3, 0] });
  // freidoras con cestas de patatas
  mesh(new THREE.BoxGeometry(1.6, 1.05, 1), acero, V(-.6, .52, -5.3), LOC);
  for (const x of [-.95, -.25]) { mesh(new THREE.BoxGeometry(.5, .04, .6), std('#c9a040', { m: .3, r: .15 }), V(x, 1.04, -5.3), LOC); const ces = group(V(x, 1.18, -5.15), LOC);
    mesh(new THREE.BoxGeometry(.42, .2, .4), std('#a8b0b8', { m: .9, r: .3, x: { wireframe: true } }), V(0, 0, 0), ces); mesh(new THREE.BoxGeometry(.04, .04, .5), negro, V(0, .08, .4), ces);
    for (let k = 0; k < 14; k++) mesh(new THREE.BoxGeometry(.025, .16, .025), std('#ffcf4a', { r: .5 }), V((rnd(k + x) - .5) * .34, .04, (rnd(k * 2 + x) - .5) * .3), ces, { rot: [rnd(k) - .5, 0, rnd(k + 3) - .5] }); }
  // estantería con panes, vasos y salsas
  mesh(new THREE.BoxGeometry(2.6, .06, .45), acero, V(-6.3, 2.2, -5.7), LOC); mesh(new THREE.BoxGeometry(2.6, .06, .45), acero, V(-6.3, 1.5, -5.7), LOC);
  for (let k = 0; k < 8; k++) mesh(new THREE.SphereGeometry(.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#e8a040', { r: .6 }), V(-7.3 + k * .28, 2.23, -5.7), LOC);
  for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(.07, .05, .45, 14), std(['#d8342a', '#ffcc1f'][k % 2], { r: .3 }), V(-7.2 + k * .35, 1.76, -5.65), LOC);
  for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.11, .09, .5, 16), std('#ffffff', { r: .5 }), V(-5.4 + k * .02, 2.48 + k * .02, -5.65), LOC);
  // LA MÁQUINA DE BATIDOS (vieja, cromada, con cartel de NO TOCAR)
  loc.maq = group(V(...MAQ), LOC);
  { const m = loc.maq, cromo = std('#d8dde3', { m: .95, r: .12 });
    mesh(new THREE.BoxGeometry(1.1, 1.75, .85), cromo, V(0, .88, 0), m); mesh(new THREE.BoxGeometry(1.14, .1, .9), std('#c8262e', { r: .35 }), V(0, 1.6, 0), m);
    for (const x of [-.27, .27]) { mesh(new THREE.CylinderGeometry(.2, .2, .55, 20), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: .35, roughness: .05 }), V(x, 2.05, 0), m, { cast: false });
      mesh(new THREE.CylinderGeometry(.18, .18, .38, 20), x < 0 ? BATIDO : NATA, V(x, 1.98, 0), m); m.userData['tapa' + (x < 0 ? 'L' : 'R')] = mesh(new THREE.CylinderGeometry(.22, .22, .06, 20), cromo, V(x, 2.36, 0), m); }
    const pan = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#2a2a33'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e2d4'; g.font = 'italic 900 52px Inter'; g.textAlign = 'center'; g.fillText('SHAKE-O-MATIC', w / 2, 70); g.font = '700 30px Inter'; g.fillStyle = '#c9a040'; g.fillText('MODEL 1987', w / 2, 110);
      g.fillStyle = '#ffe36b'; g.save(); g.translate(w / 2 + 120, 250); g.rotate(.12); g.fillRect(-110, -70, 220, 140); g.fillStyle = '#e0233f'; g.font = '900 40px Inter'; g.fillText('DO NOT', 0, -12); g.fillText('TOUCH!!', 0, 34); g.restore();
      g.fillStyle = '#1d1b26'; g.font = '700 22px Inter'; g.textAlign = 'left'; g.fillText('- Brenda', 300, 340); });
    mesh(new THREE.PlaneGeometry(1, .75), new THREE.MeshStandardMaterial({ map: pan, roughness: .4 }), V(0, 1.18, .43), m, { cast: false });
    m.userData.boton = mesh(new THREE.CylinderGeometry(.075, .075, .06, 20), std('#ff2a2a', { r: .3, x: { emissive: new THREE.Color('#ff2a2a'), emissiveIntensity: .6 } }), V(-.3, 1.05, .45), m, { rot: [Math.PI / 2, 0, 0] });
    for (const [x, c] of [[-.12, '#2ecc71'], [.06, '#ffcc1f']]) mesh(new THREE.CylinderGeometry(.045, .045, .04, 16), std(c, { r: .3 }), V(x, 1.05, .44), m, { rot: [Math.PI / 2, 0, 0] });
    m.userData.luz = mesh(new THREE.SphereGeometry(.04, 10, 8), std('#ff7a3a', { x: { emissive: new THREE.Color('#ff3a1a'), emissiveIntensity: 1 } }), V(.4, 1.5, .43), m);
    for (const x of [-.25, .25]) mesh(new THREE.CylinderGeometry(.04, .025, .2, 10), cromo, V(x, .62, .38), m);
    mesh(new THREE.BoxGeometry(.9, .04, .3), aceroO, V(0, .4, .35), m); mesh(new THREE.CylinderGeometry(.09, .07, .26, 16), std('#ffffff', { r: .5 }), V(-.25, .55, .33), m);
    m.userData.chorro = mesh(new THREE.CylinderGeometry(.11, .16, 1, 14, 1, true), BATIDO, V(0, 2.9, 0), m, { cast: false }); m.userData.chorro.visible = false;
    m.userData.humo = []; for (let k = 0; k < 6; k++) { const h = mesh(new THREE.SphereGeometry(.12, 10, 8), std('#f4f4f4', { x: { transparent: true, opacity: .5 } }), V(0, 2.4, 0), m, { cast: false }); h.visible = false; m.userData.humo.push(h); } }
  // lámparas de calor del pase, con hamburguesas envueltas
  mesh(new THREE.BoxGeometry(3.2, .06, .7), acero, V(-.3, 1.45, -1.4), LOC); mesh(new THREE.BoxGeometry(3.2, .12, .5), std('#c8262e', { r: .4 }), V(-.3, 2.35, -1.4), LOC);
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(.5, .04, .3), std('#ff7a3a', { x: { emissive: new THREE.Color('#ff5a1a'), emissiveIntensity: 1.6 } }), V(-1.5 + k * .8, 2.28, -1.4), LOC, { cast: false });
  for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(.28, .14, .28), std(['#ffcc1f', '#f4f1ea', '#d8342a'][k % 3], { r: .7 }), V(-1.5 + k * .5, 1.55, -1.4), LOC, { rot: [0, rnd(k) * .6, 0] });
  const calor = new THREE.PointLight('#ff8a3a', 3, 3, 1.6); calor.position.set(-.3, 2.1, -1.4); LOC.add(calor);
  // BARRA: mostrador rojo con frente de madera, cajas registradoras, servilleteros, máquina de refrescos
  mesh(new THREE.BoxGeometry(9, 1.05, .9), new THREE.MeshStandardMaterial({ map: TXR.madera('#8a4a2a', 6, [3, 1]), roughness: .45 }), V(-.5, .52, 0), LOC);
  mesh(new THREE.BoxGeometry(9.2, .08, 1.05), std('#c8262e', { r: .2, m: .1 }), V(-.5, 1.08, 0), LOC); mesh(new THREE.BoxGeometry(9.2, .14, .06), std('#d8dde3', { m: .9, r: .15 }), V(-.5, .2, .47), LOC);
  for (const x of [CAJA[0], 1.4]) { const g = group(V(x, 1.12, -.1), LOC); mesh(new THREE.BoxGeometry(.55, .14, .4), negro, V(0, .07, 0), g); mesh(new THREE.BoxGeometry(.5, .36, .04), negro, V(0, .36, -.05), g, { rot: [-.25, 0, 0] });
    mesh(new THREE.PlaneGeometry(.44, .3), std('#58e1ff', { x: { emissive: new THREE.Color('#3aa8ff'), emissiveIntensity: .9 } }), V(0, .36, -.025), g, { rot: [-.25, Math.PI, 0], cast: false });
    mesh(new THREE.PlaneGeometry(.44, .3), std('#58e1ff', { x: { emissive: new THREE.Color('#3aa8ff'), emissiveIntensity: .9 } }), V(0, .36, -.075), g, { rot: [-.25, 0, 0], cast: false }); }
  mesh(new THREE.BoxGeometry(1.2, 1.1, .7), std('#1f5fbf', { r: .4 }), V(3.2, 1.65, -.1), LOC);
  for (let k = 0; k < 4; k++) { mesh(new THREE.BoxGeometry(.22, .5, .1), std(['#e0233f', '#ff7a3a', '#2ecc71', '#ffcc1f'][k], { x: { emissive: new THREE.Color(['#e0233f', '#ff7a3a', '#2ecc71', '#ffcc1f'][k]), emissiveIntensity: .35 } }), V(2.83 + k * .25, 1.8, .26), LOC); }
  for (const x of [-3.7, -.2, 2.3]) { mesh(new THREE.BoxGeometry(.2, .2, .12), std('#d8dde3', { m: .9, r: .2 }), V(x, 1.22, .3), LOC); mesh(new THREE.BoxGeometry(.16, .16, .02), std('#fff'), V(x, 1.24, .25), LOC); }
  for (let k = 0; k < 6; k++) mesh(new THREE.BoxGeometry(.55, .03, .4), std(['#ff8f3a', '#c8262e'][k % 2]), V(-4.4, 1.13 + k * .03, -.05), LOC);
  // carteles de menú iluminados colgando sobre el pase
  for (let k = 0; k < 3; k++) { const g = group(V(-2.8 + k * 2.4, 3.35, -1.05), LOC); mesh(new THREE.BoxGeometry(2.25, 1.6, .1), negro, V(0, 0, 0), g);
    mesh(new THREE.PlaneGeometry(2.15, 1.5), new THREE.MeshStandardMaterial({ map: menuTex(k), emissive: new THREE.Color('#ffffff'), emissiveMap: menuTex(k), emissiveIntensity: .55 }), V(0, 0, .06), g, { cast: false });
    for (const x of [-.8, .8]) mesh(new THREE.CylinderGeometry(.01, .01, .3, 6), aceroO, V(x, .95, 0), g); }
  // COMEDOR: pared roja/madera con ventanales a la calle, reservados, neón del logo, mesas con bandejas
  const pm = new THREE.MeshStandardMaterial({ map: T.pared, roughness: .85 });
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(10, 4.2), pm, V(s * 9, 2.1, 5), LOC, { rot: [0, -s * Math.PI / 2, 0], cast: false });
  mesh(new THREE.BoxGeometry(18, 1.1, .3), pm, V(0, .55, 10), LOC); mesh(new THREE.BoxGeometry(18, 1, .3), pm, V(0, 3.7, 10), LOC);
  for (let x = -9; x <= 9; x += 3) mesh(new THREE.BoxGeometry(.18, 2.2, .3), std('#c8262e', { r: .4 }), V(x, 2.1, 10), LOC);
  mesh(new THREE.PlaneGeometry(18, 2.2), new THREE.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: .15, roughness: .05 }), V(0, 2.1, 9.9), LOC, { cast: false });
  mesh(new THREE.PlaneGeometry(50, 18), new THREE.MeshBasicMaterial({ map: T.fuera }), V(0, 3, 18), LOC, { rot: [0, Math.PI, 0], cast: false });
  mesh(new THREE.PlaneGeometry(4.5, 1.1), new THREE.MeshBasicMaterial({ map: T.logo, transparent: true, toneMapped: false }), V(-8.95, 3.15, 4), LOC, { rot: [0, Math.PI / 2, 0], cast: false });
  const neon = new THREE.PointLight('#ffb020', 4, 5, 1.6); neon.position.set(-8.3, 3.1, 4); LOC.add(neon);
  const cuero = std('#c8262e', { r: .35 }), mesaM = new THREE.MeshStandardMaterial({ map: TXR.marmol('#f4f1ea', '#c9c2b6', 2, [1, 1]), roughness: .2 });
  for (const z of [3, 5.6, 8.2]) for (const x of [7.4]) { mesh(new THREE.BoxGeometry(1.4, .1, 1.2), mesaM, V(x, .95, z), LOC); mesh(new THREE.CylinderGeometry(.06, .06, .9, 8), negro, V(x, .45, z), LOC);
    for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(1.6, .5, .55), cuero, V(x, .3, z + s * 1), LOC); mesh(new THREE.BoxGeometry(1.6, .9, .2), cuero, V(x, .85, z + s * 1.25), LOC); }
    const b = prop({ armR: { hand: LOC } }, 'bandeja'); b.position.set(x, 1.02, z); }
  for (const [x, z] of [[4, 4.6], [4, 7.6], [-5.5, 6.5], [-6.8, 3.6]]) { mesh(new THREE.CylinderGeometry(.6, .6, .07, 24), mesaM, V(x, .95, z), LOC); mesh(new THREE.CylinderGeometry(.06, .2, .92, 10), negro, V(x, .46, z), LOC);
    for (let k = 0; k < 2; k++) { const a = k * Math.PI + .5; mesh(new THREE.CylinderGeometry(.24, .24, .08, 16), cuero, V(x + Math.sin(a) * .95, .62, z + Math.cos(a) * .95), LOC); mesh(new THREE.CylinderGeometry(.04, .04, .6, 8), negro, V(x + Math.sin(a) * .95, .3, z + Math.cos(a) * .95), LOC); } }
  // luces del techo (comedor: lámparas colgantes rojas; cocina: tubos)
  for (const x of [-5, -1.5, 2, 5.5]) for (const z of [3.5, 7]) { mesh(new THREE.CylinderGeometry(.01, .01, .8, 6), negro, V(x, 3.8, z), LOC); mesh(new THREE.ConeGeometry(.35, .3, 20, 1, true), std('#c8262e', { r: .4, x: { side: THREE.DoubleSide } }), V(x, 3.3, z), LOC, { cast: false });
    mesh(new THREE.SphereGeometry(.1, 12, 8), std('#fff', { x: { emissive: new THREE.Color('#fff1c8'), emissiveIntensity: 3 } }), V(x, 3.2, z), LOC, { cast: false }); }
  const tubo = std('#ffffff', { x: { emissive: new THREE.Color('#fffbe8'), emissiveIntensity: 1.4 } });
  for (const x of [-5, -1.5, 2, 5.5]) { mesh(new THREE.BoxGeometry(1.8, .06, .5), std('#d8d4cc'), V(x, 4.17, -3.2), LOC); mesh(new THREE.BoxGeometry(1.6, .02, .38), tubo, V(x, 4.13, -3.2), LOC, { cast: false }); }
  // BATIDO derramado: charco que sube, salpicones en techo/paredes/freidora, goterones que caen del techo
  loc.charco = mesh(new THREE.PlaneGeometry(17.6, 5.5, 40, 12), BATIDO, V(0, .05, -3.05), LOC, { rot: [-Math.PI / 2, 0, 0], cast: false }); loc.charco.visible = false;
  loc.charcoBase = loc.charco.geometry.attributes.position.array.slice();
  loc.charcoFuera = mesh(new THREE.CircleGeometry(1.4, 24), BATIDO, V(-1, .02, 1.3), LOC, { rot: [-Math.PI / 2, 0, 0], scale: [1.5, 1, 1], cast: false }); loc.charcoFuera.visible = false;
  loc.manchas = []; const sal = (p, s, r) => { const m = mesh(new THREE.SphereGeometry(1, 12, 8), BATIDO, V(...p), LOC, { scale: s, rot: r || [0, 0, 0], cast: false }); m.visible = false; loc.manchas.push(m); };
  for (let k = 0; k < 18; k++) sal([MAQ[0] - 4 + rnd(k) * 7, 4.18, -5 + rnd(k + 9) * 5], [.3 + rnd(k + 2) * .5, .04, .3 + rnd(k + 4) * .4]);        // techo
  for (let k = 0; k < 10; k++) sal([MAQ[0] - 3.5 + rnd(k + 30) * 6, 1.2 + rnd(k + 31) * 2.4, -5.96], [.2 + rnd(k + 32) * .35, .2 + rnd(k + 33) * .4, .03]); // pared
  for (let k = 0; k < 6; k++) sal([-1.2 + rnd(k + 50) * 2.2, 1.1, -5.3 + rnd(k + 51) * .6], [.25, .05, .2]);                                          // freidoras
  for (let k = 0; k < 8; k++) sal([-4 + rnd(k + 60) * 7.5, 1.13, -.2 + rnd(k + 61) * .4], [.18 + rnd(k) * .2, .03, .15]);                              // barra
  for (let k = 0; k < 5; k++) sal([-2.8 + k * 2.4 + (rnd(k) - .5), 3.4 + rnd(k + 70) * .6, -.98], [.25, .2, .03]);                                    // menús
  loc.gotas = []; for (let k = 0; k < 14; k++) { const g = mesh(new THREE.SphereGeometry(.05, 8, 6), BATIDO, V(MAQ[0] - 4 + rnd(k + 80) * 6.5, 4, -4.6 + rnd(k + 81) * 4), LOC, { scale: [1, 1.6, 1], cast: false }); g.visible = false; loc.gotas.push(g); }
  // la explosión: 140 pegotes que salen disparados de la máquina
  loc.bolas = []; for (let k = 0; k < 140; k++) { const s = .05 + rnd(k + 100) * .12; const b = mesh(new THREE.SphereGeometry(s, 10, 8), k % 9 === 0 ? NATA : BATIDO, V(0, 0, 0), LOC, { cast: false }); b.visible = false;
    const a = rnd(k + 200) * Math.PI * 2, up = 5 + rnd(k + 300) * 7, out = 1 + rnd(k + 400) * 4.5; b.userData.v = [Math.sin(a) * out, up, Math.cos(a) * out - 1.2]; b.userData.t0 = rnd(k + 500) * 1.6; loc.bolas.push(b); }
}
loc.dias.material.map = DIAS[0];

// ---- cola de clientes en el local ----
const COLA = gente.slice(0, 9).map((c, k) => ({ c, p: [CAJA[0] + (k % 2 ? .35 : -.25) + (k > 4 ? .5 : 0), 0, 1.5 + k * .95], yaw: Math.PI })); // de cara a la caja
const MESAS = [[gente[9], [7.4, 0, 4], Math.PI], [gente[10], [7.4, 0, 6.6], 0], [gente[11], [4.95, 0, 4.9], -Math.PI / 2], [gente[12], [-4.55, 0, 6.6], Math.PI / 2], [gente[13], [-6.8, 0, 2.65], 0]];
const cara = (c, mood, mouth, ceja = 'normal', rub = 0) => { gesto(c, ceja, rub); return { mood, mouth }; };

function estadoBatido(line) { return line.batido || null; }
function batido(lt, d, t, line) {
  const e = estadoBatido(line), m = loc.maq, u = m.userData;
  const exp = e === 'explota', ya = e === 'inundado' || (exp && lt > .5);
  // máquina: vibración y luz
  const vib = e === 'ronca' ? .006 : e === 'tiembla' ? .015 + clamp(lt / d) * .05 : exp ? .05 * Math.max(0, 1 - lt / 1.5) : 0;
  m.position.set(MAQ[0] + Math.sin(t * 61) * vib, Math.abs(Math.sin(t * 47)) * vib * .6, MAQ[2] + Math.cos(t * 53) * vib);
  m.rotation.z = Math.sin(t * 37) * vib * .6;
  u.luz.material.emissiveIntensity = e === 'tiembla' || exp ? (Math.sin(t * 20) > 0 ? 3 : .2) : e === 'ronca' ? 1.5 : .8;
  u.tapaL.position.y = 2.36 + (e === 'tiembla' ? Math.abs(Math.sin(t * 30)) * .05 * clamp(lt / d * 2) : 0); u.tapaR.position.y = 2.36 + (e === 'tiembla' ? Math.abs(Math.sin(t * 33 + 1)) * .04 * clamp(lt / d * 2) : 0);
  if (exp) { u.tapaL.position.set(-.27, 2.36 + Math.min(lt, 1.2) * 3 - Math.max(0, lt - 1.2) * 2, Math.min(lt, 1.5) * .8); u.tapaL.rotation.x = lt * 6; }
  else u.tapaL.position.set(-.27, u.tapaL.position.y, 0);
  u.humo.forEach((h, k) => { const on = e === 'tiembla' || e === 'ronca'; h.visible = on; if (!on) return; const q = ((t * .8 + k / 6) % 1); h.position.set(-.27 + Math.sin(k * 2) * .1, 2.45 + q * .9, Math.cos(k) * .1); h.scale.setScalar(.5 + q * 1.3); h.material.opacity = .5 * (1 - q) * (e === 'ronca' ? .5 : 1); });
  // chorro (géiser) en la explosión
  u.chorro.visible = exp && lt < 2.6; if (u.chorro.visible) { const k = clamp(lt / .25) * clamp((2.6 - lt) / .8); u.chorro.scale.set(1 + Math.sin(t * 30) * .1, 1.7 * k + .01, 1); u.chorro.position.y = 2.3 + .85 * k; }
  // pegotes volando
  const g = 9.8;
  loc.bolas.forEach(b => { const tt = lt - b.userData.t0 * .5; b.visible = exp && tt > 0 && tt < 3.2; if (!b.visible) return; const [vx, vy, vz] = b.userData.v;
    let y = 2.4 + vy * tt - g * tt * tt / 2; const x = MAQ[0] + vx * tt * .8, z = MAQ[2] + vz * tt * .8; if (y > 4.1) y = 4.1; if (y < .05) y = .05; b.position.set(x, y, Math.max(-5.9, Math.min(z, .3))); });
  // salpicones, charco y goterones
  const kS = e === 'inundado' ? 1 : exp ? clamp((lt - .4) / 1.6) : 0;
  loc.manchas.forEach((m, k) => { m.visible = kS > (k % 10) / 10 * .9 + .02; });
  loc.charco.visible = kS > 0; loc.charcoFuera.visible = kS > .5; loc.charcoFuera.scale.set(1.5 * kS, kS, 1);
  if (loc.charco.visible) { const a = loc.charco.geometry.attributes.position, B = loc.charcoBase; loc.charco.position.y = .02 + kS * .26;
    for (let j = 0; j < a.count; j++) a.array[j * 3 + 2] = B[j * 3 + 2] + Math.sin(B[j * 3] * 2.1 + t * 2) * .02 + Math.cos(B[j * 3 + 1] * 2.7 + t * 1.6) * .02; a.needsUpdate = true; loc.charco.geometry.computeVertexNormals(); }
  loc.gotas.forEach((gg, k) => { gg.visible = kS > .6; if (!gg.visible) return; const q = ((t * .7 + rnd(k + 90)) % 1); gg.position.y = 4.1 - q * q * 3.8; });
  loc.dias.material.map = DIAS[kS > .3 ? 1 : 0];
  // carne y patatas: chisporroteo
  loc.carnes.forEach((c, k) => { c.position.y = 1.08 + Math.abs(Math.sin(t * 9 + k)) * .006; });
  return { kS };
}

function poseCliente(c, k, p, yaw, t, modo, lt, foco) {
  const ph = c.ph, s = (Math.sin(t * 2.3 + ph) + 1) / 2; c.movil.visible = false; if (c.movil.rec) c.movil.rec.visible = false;
  const o = { t, pos: p, yaw, mood: 'normal', mouth: 'smile' }; let ceja = 'normal';
  if (modo === 'prisa') { // impacientes: miran el reloj, tamborilean con el pie, resoplan
    if (k % 3 === 0) Object.assign(o, { fwdL: 1.3, elL: 1.6, armL: .1, nod: .35, look: [0, -.5] });
    else if (k % 3 === 1) Object.assign(o, { armL: .5, armR: .5, fwdL: .3, fwdR: .3, elL: 2.4, elR: 2.4, legR: Math.max(0, Math.sin(t * 9 + k)) * .2, mouth: 'flat' });
    else Object.assign(o, { headYaw: Math.sin(t * 1.5 + ph) * .5, mouth: 'flat', armL: .2, armR: .2 });
    ceja = 'enfado'; o.mood = 'squint';
  } else if (modo === 'mira' || modo === 'graba') { const r = angDiff(yawTo(p, foco) - yaw);
    Object.assign(o, { headYaw: Math.max(-1.1, Math.min(1.1, r)) * .7, twist: Math.max(-.5, Math.min(.5, r)) * .35, mood: 'scared', mouth: 'o' }); ceja = 'arriba';
    if (modo === 'graba' || k % 3 === 0) { c.movil.visible = true; Object.assign(o, { fwdR: 1.75, elR: .35, armR: .05, mood: 'happy', mouth: k % 2 ? 'open' : 'smile' }); if (c.movil.rec) c.movil.rec.visible = Math.sin(t * 8) > 0; ceja = 'duda'; }
    else if (k % 3 === 1) Object.assign(o, { fwdL: 2.3, elL: 2.5, armL: .35, fwdR: 2.3, elR: 2.5, armR: .35 });
    else Object.assign(o, { fwdR: 1.5, elR: .05, armR: -.1 });
  } else Object.assign(o, { headYaw: Math.sin(t * .6 + ph) * .3, mouth: s > .7 ? 'open' : 'smile', fwdR: k % 2 ? .3 : 0 });
  poseDummy(c, o); gesto(c, ceja);
}

function sceneLocal(lt, d, t, line, i) {
  if (line.exterior && !(CUR.k || 0)) { sceneFuera(lt - (CUR.a || 0), (CUR.b || d) - (CUR.a || 0), t, { ...line, cola: 'manana' }); return rotulo(line, 'THIS MORNING'); }
  put(LOC, { hazel: false, bolt: false }); for (const c of TODOS) { LOC.add(c.root); c.root.visible = true; }
  window.__tinte = [1.03, 1, .97]; window.__brillo = .25;
  const B = batido(lt, d, t, line); const dm = line.dummy || 'caja', co = line.cola || 'normal', jf = line.jefa || 'fuera';
  // ---- Dummy ----
  let dp = CAJA.slice(), dyaw = 0; const o = { t };
  const goo = dm === 'cubierto' || dm === 'saluda' || (dm === 'panico' && line.batido === 'explota' && lt > .6);
  MANCHA.userData.lista.forEach((m, k) => { m.visible = goo && (dm !== 'panico' || lt > .6 + k * .08); }); GOTA.visible = goo; if (goo) { const q = (t * .9) % 1; GOTA.position.y = .3 - q * .35; GOTA.scale.setScalar(q < .9 ? 1 : 0); }
  if (dm === 'caja') { const r = co === 'prisa' ? 2.2 : 1; Object.assign(o, { fwdR: .95 + Math.sin(t * 9 * r) * .12, elR: 1.1, fwdL: .9 + Math.sin(t * 9 * r + 1.5) * .12, elL: 1.15, nod: .18, mood: co === 'prisa' ? 'scared' : 'happy', mouth: co === 'prisa' ? 'wobbly' : 'smile', sweat: co === 'prisa' ? .7 : 0, headYaw: co === 'prisa' ? Math.sin(t * 3) * .3 : 0 });
    if (co === 'nino') Object.assign(o, { nod: .45, mood: 'normal', mouth: 'o', fwdR: .9, elR: 1.1 }); gesto(dummy, co === 'prisa' ? 'triste' : 'arriba', co === 'prisa' ? .3 : .6); }
  else if (dm === 'escucha') { dp = [-.7, 0, -2.3]; dyaw = yawTo(dp, [.7, 0, -2.6]) ; Object.assign(o, { mood: 'normal', mouth: 'o', nod: Math.sin(t * 4) * .05, fwdR: .2, fwdL: .2, armL: .05, armR: .05 }); gesto(dummy, 'arriba', .3); }
  else if (dm === 'maquina' || dm === 'pulsa') { dp = [MAQ[0] - .25, 0, MAQ[2] + 1.05]; dyaw = Math.PI; const k = dm === 'pulsa' ? clamp(lt / 1.1) : 0;
    Object.assign(o, { mood: dm === 'pulsa' ? 'squint' : 'normal', mouth: dm === 'pulsa' ? 'flat' : 'o', look: [0, -.2], fwdR: lerp(.1, 1.45, easeOut(k)), elR: lerp(.2, .1, k), armR: .02, headYaw: dm === 'maquina' ? Math.sin(t * .7) * .12 : 0, sweat: .4, lean: .05 * k }); gesto(dummy, 'duda', 0); }
  else if (dm === 'panico') { dp = [MAQ[0] - 1.2 - Math.min(lt, 1.2) * .8, 0, MAQ[2] + 1.6]; dyaw = Math.PI * .85; const w = walk(t, lt < 1.2 ? 1 : 0);
    Object.assign(o, { mood: 'scared', mouth: 'wobbly', sweat: 1, armL: 1.1 + Math.sin(t * 9) * .2, armR: 1.1 - Math.sin(t * 9) * .2, fwdL: 1.3, fwdR: 1.3, elL: 1.9, elR: 1.9, legL: w, legR: -w, headRoll: Math.sin(t * 7) * .05 }); gesto(dummy, 'triste', .2); }
  else if (dm === 'cubierto' || dm === 'saluda') { dp = [-.4, .02 + B.kS * .1, -2.4]; dyaw = jf === 'entra' || jf === 'asombro' ? yawTo(dp, [-3.2, 0, -4]) : .2;
    const wv = dm === 'saluda' ? clamp((lt - .8) * 2) : 0;
    Object.assign(o, { mood: dm === 'saluda' ? 'happy' : 'squint', mouth: dm === 'saluda' ? 'wobbly' : 'flat', armL: .05, armR: lerp(.05, .35, wv), fwdR: lerp(0, 1.4, wv), elR: lerp(.1, 1.5 + Math.sin(t * 10) * .25 * wv, wv), nod: .05, sweat: .3 }); gesto(dummy, dm === 'saluda' ? 'arriba' : 'normal', dm === 'saluda' ? .9 : 0); }
  poseDummy(dummy, { ...o, pos: dp, yaw: dyaw });
  // ---- Brenda ----
  let jp = [PUERTA[0] + .7, 0, PUERTA[2] - 1], jyaw = 0; jefa.root.visible = jf !== 'fuera'; loc.puerta.rotation.y = 0;
  if (jf === 'regla') { jp = [.75, 0, -2.65]; jyaw = yawTo(jp, dp); const s = Math.sin(t * 3.2);
    poseDummy(jefa, { t, pos: jp, yaw: jyaw, fwdR: 1.55, elR: .1, armR: -.35 + (line.batido ? -.4 : 0), headYaw: line.batido ? .5 : 0, fwdL: 1.1, elL: 1.6, mood: 'squint', mouth: s > 0 ? 'open' : 'flat', nod: -.05 + s * .03 }); gesto(jefa, 'enfado'); }
  else if (jf === 'entra') { const k = clamp(lt / 1.6); loc.puerta.rotation.y = -1.5 * clamp(lt * 2.5) ; jp = [lerp(PUERTA[0] + .7, -3.1, easeOut(k)), 0, lerp(PUERTA[2] - .6, -3.6, easeOut(k))]; jyaw = lt < 1.6 ? yawTo([PUERTA[0] + .7, 0, PUERTA[2]], [-3.1, 0, -3.6]) : yawTo(jp, dp); const w = walk(t, 1 - k);
    poseDummy(jefa, { t, pos: jp, yaw: jyaw, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdR: k > .9 ? .9 : 1.2, elR: 1.4, mood: k > .8 ? 'scared' : 'normal', mouth: k > .8 ? 'o' : 'smile', nod: k > .8 ? -.1 : .2 }); gesto(jefa, k > .8 ? 'arriba' : 'normal'); jefa.armR.hand.children.forEach(x => x.visible = k < .8); }
  else if (jf === 'asombro') { jp = [-3.1, .26, -3.6]; jyaw = yawTo(jp, MAQ) * (lt < d * .5 ? 1 : .6) + yawTo(jp, dp) * (lt < d * .5 ? 0 : .4);
    poseDummy(jefa, { t, pos: jp, yaw: jyaw, fwdL: 2.3, elL: 2.5, armL: .3, fwdR: 2.3, elR: 2.5, armR: .3, mood: 'scared', mouth: 'o', nod: -.15 }); gesto(jefa, 'arriba'); jefa.armR.hand.children.forEach(x => x.visible = false); }
  // ---- niño y cola ----
  const ninoV = co === 'nino' || co === 'mira' || co === 'graba'; nino.root.visible = ninoV || line.batido === 'explota' || line.batido === 'tiembla';
  if (nino.root.visible) { const pide = co === 'nino'; poseDummy(nino, { t, pos: NIN, yaw: Math.PI, s: .72, nod: -.35, fwdR: pide ? 2.4 + Math.sin(t * 6) * .15 : 0, elR: pide ? .2 : .1, armR: .05, mood: pide ? 'happy' : 'scared', mouth: pide ? 'open' : 'o', look: [0, .5] });
    gesto(nino, 'arriba', .6); }
  const foco = line.batido ? MAQ : dp;
  COLA.forEach(({ c, p }, k) => { const pp = ninoV ? [p[0], 0, p[2] + .6] : p; c.root.visible = true; poseCliente(c, k, pp, Math.PI, t, co === 'nino' ? 'normal' : co, lt, foco); });
  MESAS.forEach(([c, p, yaw], k) => { c.root.visible = true; poseCliente(c, k + 9, p, yaw, t, co === 'graba' || co === 'mira' ? co : 'normal', lt, foco); });
  gente.slice(14).forEach(c => c.root.visible = false);
  // ---- cámara ----
  const k = CUR.k || 0, u = lt - (CUR.a || 0);
  let tipo = k === 0 ? (line.cam || 'general') : pick(CUR.gid, line.batido === 'explota' || line.batido === 'tiembla' ? ['clientes', 'cerca', 'maquina'] : co === 'prisa' ? ['clientes', 'cerca', 'caja'] : ['cerca', 'alto', jf !== 'fuera' ? 'jefa' : 'clientes']);
  const h = dummy.head.getWorldPosition(V(0, 0, 0)), hx = h.x, hy = h.y + .18, hz = h.z;
  if (tipo === 'general') camAt([2.4 - u * .12, 2.7, 4.6 - u * .15], [-.4, 1.1, -2.6], FOV(46));
  else if (tipo === 'caja') camAt([CAJA[0] + .9, 1.75, 1.8 - u * .1], [CAJA[0], 1.55, CAJA[2]], FOV(40));
  else if (tipo === 'cerca') camAt([hx + .5 + Math.sin(dyaw) * 2.1, hy + .05, hz + Math.cos(dyaw) * 2.1 - u * .05], [hx, hy - .15, hz], FOV(34));
  else if (tipo === 'jefa') { jefa.root.updateWorldMatrix(true, true); const j = jefa.head.getWorldPosition(V(0, 0, 0)); const f = [Math.sin(jyaw), Math.cos(jyaw)];
    camAt([j.x + f[0] * 2.3 + f[1] * .6, j.y + .2, j.z + f[1] * 2.3 - f[0] * .6], [j.x, j.y, j.z], FOV(36)); }
  else if (tipo === 'maquina') camAt([MAQ[0] - 2.4 + u * .06, 1.75, MAQ[2] + 3.2], [MAQ[0] - .3, 1.5, MAQ[2]], FOV(44));
  else if (tipo === 'boton') camAt([MAQ[0] - .9, 1.45, MAQ[2] + 1.6 - u * .1], [MAQ[0] - .3, 1.05, MAQ[2] + .45], FOV(30));
  else if (tipo === 'clientes') camAt([CAJA[0] + .4, 1.9, -1.4 + u * .05], [CAJA[0] + .2, 1.35, 3.2], FOV(46));
  else if (tipo === 'nino') camAt([CAJA[0] - .2, 1.25, -.4], [NIN[0], .95, NIN[2]], FOV(40));
  else if (tipo === 'puerta') camAt([1.2 - u * .08, 1.8, -.8], [-3.4, 1.4, -4.3], FOV(44));
  else if (tipo === 'alto') camAt([4.5 - u * .2, 3.9, 3.5], [-1, .9, -2.6], FOV(46));
  if (line.dice) despues(() => { jefa.head.updateWorldMatrix(true, false); const [bx, by] = screen(jefa.head, [0, .62, 0]); bubble(clamp(bx, 300, W - 300), clamp(by, 300, H - 340), line.dice, clamp(lt * 4) * clamp((d - lt) * 4), HORIZ ? 60 : 76); });
}

// =====================================================================================
// FUERA: el restaurante con el cartel gigante (mañana: Dummy llega; cola: da la vuelta a la manzana)
// =====================================================================================
function arbol(sc, x, z, s = 1, col = '#3f8a3a') { const g = group(V(x, 0, z), sc); g.scale.setScalar(s); mesh(new THREE.BoxGeometry(.5, 2.6, .5), std('#5a3a22', { r: .9 }), V(0, 1.3, 0), g);
  for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(2.2 - k * .25, 1, 2.2 - k * .25), std(col, { r: .85 }), V((rnd(k + x) - .5) * .4, 2.7 + k * .7, (rnd(k + z) - .5) * .4), g, { rot: [0, k * .4, 0] }); }
function coche(sc, x, z, col, rot = 0) { const g = group(V(x, 0, z), sc); g.rotation.y = rot; mesh(new THREE.BoxGeometry(4, .8, 1.8), std(col, { r: .25, m: .5 }), V(0, .7, 0), g); mesh(new THREE.BoxGeometry(2.2, .7, 1.6), std(col, { r: .25, m: .5 }), V(-.2, 1.45, 0), g);
  mesh(new THREE.BoxGeometry(2.1, .55, 1.62), std('#22303a', { r: .05, m: .6 }), V(-.2, 1.47, 0), g, { cast: false });
  for (const [a, b] of [[-1.3, .9], [1.3, .9], [-1.3, -.9], [1.3, -.9]]) mesh(new THREE.CylinderGeometry(.35, .35, .25, 16), std('#111'), V(a, .35, b), g, { rot: [Math.PI / 2, 0, 0] }); }
const FUE = new THREE.Scene(); const fue = {};
{
  FUE.background = new THREE.Color('#9fd0ff'); FUE.fog = new THREE.Fog('#cfe6ff', 35, 120);
  FUE.add(new THREE.HemisphereLight('#eaf4ff', '#7a8a60', 1)); ambiente(FUE, .35);
  const sol = new THREE.DirectionalLight('#ffe8c0', 3); sol.position.set(18, 25, 20); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 100 }); FUE.add(sol);
  mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#5f9a45', [60, 60]), roughness: 1 }), V(0, 0, 0), FUE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(60, 26), new THREE.MeshStandardMaterial({ map: TXR.yeso('#4a4c54', [20, 8], .08), roughness: .85 }), V(0, .02, 12), FUE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true; // aparcamiento
  for (let k = -6; k <= 6; k++) mesh(new THREE.PlaneGeometry(.12, 4.5), std('#f4f1ea'), V(k * 3, .03, 16), FUE, { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.PlaneGeometry(200, 9), new THREE.MeshStandardMaterial({ map: TXR.yeso('#3a3c44', [40, 2], .08), roughness: .8 }), V(0, .03, 30), FUE, { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.PlaneGeometry(60, 2.4), new THREE.MeshStandardMaterial({ map: TXR.marmol('#c9c4ba', '#8a857c', 2, [20, 1]), roughness: .7 }), V(0, .04, -.4), FUE, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // el edificio: ladrillo, franja roja, ventanales, puerta de cristal, toldo y el logo
  const lad = new THREE.MeshStandardMaterial({ map: TXR.ladrillo('#b8673f', '#d8cfc2', [8, 2]), roughness: .85 });
  mesh(new THREE.BoxGeometry(18, 5, 10), lad, V(0, 2.5, -6.6), FUE); mesh(new THREE.BoxGeometry(18.4, .9, 10.4), std('#c8262e', { r: .4 }), V(0, 5.3, -6.6), FUE); mesh(new THREE.BoxGeometry(18.6, .2, 10.6), std('#ffcc1f', { r: .4 }), V(0, 4.8, -6.6), FUE);
  for (const x of [-6.5, -3.3, 3.3, 6.5]) { mesh(new THREE.BoxGeometry(2.8, 2.6, .1), std('#2a2a33', { m: .5 }), V(x, 2, -1.56), FUE); mesh(new THREE.PlaneGeometry(2.6, 2.4), new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: new THREE.Color('#ffcf80'), emissiveIntensity: .45, roughness: .1, metalness: .3 }), V(x, 2, -1.5), FUE, { cast: false }); }
  mesh(new THREE.BoxGeometry(2.4, 3, .1), std('#2a2a33', { m: .5 }), V(0, 1.5, -1.56), FUE); mesh(new THREE.PlaneGeometry(2.2, 2.8), new THREE.MeshStandardMaterial({ color: '#cfe8ff', emissive: new THREE.Color('#ffcf80'), emissiveIntensity: .25, roughness: .05, metalness: .5 }), V(0, 1.5, -1.5), FUE, { cast: false });
  const toldo = canvasTex(256, 64, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#ffffff' : '#c8262e'; g.fillRect(k * w / 8, 0, w / 8, h); } });
  mesh(new THREE.BoxGeometry(17, .1, 1.6), new THREE.MeshStandardMaterial({ map: toldo }), V(0, 3.55, -.85), FUE, { rot: [.3, 0, 0] });
  mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshBasicMaterial({ map: T.logo, transparent: true }), V(0, 6.6, -1.35), FUE, { cast: false });
  // poste con la hamburguesa gigante girando
  mesh(new THREE.CylinderGeometry(.3, .35, 12, 12), std('#c8262e', { r: .4 }), V(11.5, 6, 2), FUE);
  fue.burger = group(V(11.5, 13.2, 2), FUE); { const b = fue.burger; mesh(new THREE.SphereGeometry(2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#e8a040', { r: .5 }), V(0, .55, 0), b, { scale: [1, .7, 1] });
    for (let k = 0; k < 9; k++) mesh(new THREE.SphereGeometry(.07, 8, 6), std('#fff3d0'), V(Math.sin(k * 1.7) * 1.2, 1.6 - (k % 3) * .15, Math.cos(k * 1.7) * 1.2), b);
    mesh(new THREE.CylinderGeometry(2.15, 2.15, .18, 24), std('#6bc24a', { r: .6 }), V(0, .45, 0), b); mesh(new THREE.BoxGeometry(3.4, .14, 3.4), std('#ffcc1f', { r: .5 }), V(0, .33, 0), b, { rot: [0, .4, 0] });
    mesh(new THREE.CylinderGeometry(2.05, 2.05, .45, 24), std('#5a2e18', { r: .7 }), V(0, 0, 0), b); mesh(new THREE.CylinderGeometry(2, 1.9, .5, 24), std('#e8a040', { r: .5 }), V(0, -.5, 0), b); }
  for (const x of [-16, -12, 15, 19]) arbol(FUE, x, -2, 1.1); for (const x of [-28, 28, -34, 34]) arbol(FUE, x, 6, 1.4, '#4a9a42');
  [[-9, 13, '#3d8bff'], [-3, 13, '#e8e8f0'], [6, 13, '#ffcc1f'], [12, 19, '#2ecc71'], [-12, 19, '#c0262e']].forEach(([x, z, c]) => coche(FUE, x, z, c, Math.PI / 2));
  for (let k = 0; k < 8; k++) { const g = group(V(-60 + k * 17, 30 + rnd(k) * 8, -45 - rnd(k + 2) * 20), FUE); for (let j = 0; j < 4; j++) mesh(new THREE.BoxGeometry(5 - j * .6, 1.6, 3), std('#ffffff', { r: 1 }), V(j * 2.2 - 3, (j % 2) * .6, 0), g, { cast: false }); }
  mesh(new THREE.PlaneGeometry(240, 70), new THREE.MeshBasicMaterial({ map: T.fuera, fog: false }), V(0, 18, -80), FUE, { cast: false });
}
// la cola de fuera: sale por la puerta, recorre la fachada, gira por la esquina y se pierde detrás (todos con el móvil)
const RUTA = (() => { const p = []; for (let k = 0; k < 9; k++) p.push([1.4 + k * .95, 0, .9]); for (let k = 0; k < 9; k++) p.push([10 + (k % 2) * .3, 0, 1.6 + k * .95]); for (let k = 0; k < 12; k++) p.push([10.8 + k * .95, 0, 10.6 + (k % 2) * .3]); return p; })();
function sceneFuera(lt, d, t, line) {
  put(FUE, { hazel: false, bolt: false }); for (const c of TODOS) { FUE.add(c.root); c.root.visible = false; }
  fue.burger.rotation.y = t * .5;
  const cola = line.cola === 'calle', u = clamp(lt / Math.max(1, d));
  if (cola) { // todos en fila: los 16 + clones de posición (con giro) para que la fila parezca enorme
    const usar = [...gente, nino]; RUTA.forEach((p, k) => { const c = usar[k % usar.length]; if (k >= usar.length) return; c.root.visible = true; const nx = RUTA[Math.max(0, k - 1)], yaw = k ? yawTo(p, nx) : -Math.PI / 2;
      c.movil.visible = k % 3 !== 2; poseDummy(c, { t, pos: p, yaw, s: c === nino ? .72 : 1, headYaw: Math.sin(t + k) * .25, fwdR: c.movil.visible ? 1.5 : .1, elR: c.movil.visible ? .8 : .1, nod: c.movil.visible ? .3 : 0, mood: 'happy', mouth: k % 2 ? 'open' : 'smile' }); gesto(c, 'arriba'); });
    // más gente al fondo (siluetas de bloques) para el «around the block»
    if (!fue.siluetas) { fue.siluetas = []; for (let k = 0; k < 26; k++) { const g = group(V(0, 0, 0), FUE); mesh(new THREE.BoxGeometry(.44, 1.1, .3), std(ROPA[k % ROPA.length], { r: .7 }), V(0, 1.45, 0), g); mesh(new THREE.BoxGeometry(.42, .9, .26), std('#2c3e66', { r: .7 }), V(0, .45, 0), g);
      mesh(new THREE.CylinderGeometry(.2, .2, .42, 14), std(PIELES[k % 6][0], { r: .6 }), V(0, 2.25, 0), g); fue.siluetas.push(g); } }
    fue.siluetas.forEach((g, k) => { g.visible = true; const q = 17 + k; g.position.set(10.8 + q * .95 - 12 * .95 + 2, 0, 10.6 + (k % 2) * .3); g.rotation.y = -Math.PI / 2; });
    window.__tinte = [1.04, 1.01, .96];
    camAt([lerp(4, 1, u), lerp(2.2, 4.6, u), lerp(14, 19, u)], [lerp(5, 8, u), lerp(1.5, 1.2, u), 3], FOV(52));
  } else { // mañana: Dummy llega antes de hora, con el uniforme, andando hacia la puerta
    if (fue.siluetas) fue.siluetas.forEach(g => g.visible = false);
    const w = walk(t, 1); poseDummy(dummy, { t, pos: [3.5 - lt * .6, 0, 9 - lt * 1.3], yaw: Math.PI + .4, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdL: -w * .5, fwdR: w * .5, mood: 'happy', mouth: 'smile' }); gesto(dummy, 'arriba', 1);
    MANCHA.userData.lista.forEach(m => m.visible = false); GOTA.visible = false;
    window.__tinte = [1.08, 1.0, .92];
    camAt([lerp(6, 4, u), lerp(1.4, 2.4, u), lerp(20, 16, u)], [lerp(2, 1, u), lerp(4.5, 3.4, u), 0], FOV(48));
  }
}

function rotulo(line, def) { despues(() => { ctx.save(); ctx.font = `900 ${HORIZ ? 52 : 68}px Inter`; const ROT = line.rotulo || def, w = ctx.measureText(ROT).width + 60; ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  rr(W / 2 - w / 2, HORIZ ? 40 : 250, w, HORIZ ? 84 : 104, 22); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ROT, W / 2, (HORIZ ? 40 : 250) + (HORIZ ? 44 : 54)); ctx.restore(); }); }

// =====================================================================================
// ELECCIÓN A/B (imagen congelada: Dummy cubierto de batido y Brenda alucinando)
// =====================================================================================
function sceneEleccion(lt, d, t, line, i) {
  const fake = { ...line, dummy: 'cubierto', batido: 'inundado', jefa: 'asombro', cola: 'graba', cam: 'cerca', dice: null }; const k0 = CUR.k; CUR.k = 0;
  sceneLocal(Math.min(lt, .9) + 2, d, t, fake, i); CUR.k = k0;
  camAt([.9, 1.95, -.2], [-1.4, 1.55, -3], FOV(44));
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

window.CAP_PALABRA = true; // subtítulos: una palabra grande en el centro
registrar({ dof: { apertura: .0022, max: .007, brillo: .15, vineta: .5 }, SCENES: { local: sceneLocal, fuera: sceneFuera, eleccion: sceneEleccion }, insertos: false, planos: true });
