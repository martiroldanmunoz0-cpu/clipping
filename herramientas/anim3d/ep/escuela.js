// Formato «historias» (docs/formato-historias.md): la vida de Dummy en el instituto. Sin profesor ni dron.
// v2 (5 dic.): el usuario pidió MUCHO más detalle y vida → comedor lleno (ventanales con sol, luces de techo, barra con
// cocinera y cola, máquinas de bebidas, tablón, banderines), 16 alumnos con ropa, cejas y cosas en la mano que COMEN,
// BEBEN, CHARLAN, MIRAN EL MÓVIL y, cuando pasa algo, REACCIONAN (se tapan la boca, señalan, graban con el móvil,
// cuchichean, se levantan). Planos propios: cada corte alterna el plano de la frase con primeros planos de reacción.
// Escenas: comedor, pasillo ("recuerdo": true = flash atrás; "pas": "perdido" = el nuevo cruzando el pasillo), habitacion ("hoja": "lista"),
//          eleccion (A/B: "a" y "b"; "lily"/"chad" = su pose congelada).
// Línea: accion (dummy: quieto | panico), lily (sentada | levantarse | caminar | nota), chad (leer | reir | sentado),
//        mirar (dummy | lily | chad), cam (general | frente | cerca | lily | chad | trio); chad también «invita» (se acerca y le hace «ven»), dice (bocadillo; de Lily, o de Chad con "dice_quien": "chad"); lily: sentada | levantarse | caminar | frente | nota.
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, WHITE, dummy, makeDummy, vestir, poseDummy,
  put, camAt, cam, screen, registrar, pick, HORIZ, walk, CUR, TXR, ambiente } from '../nucleo.js';

const FOV = f => HORIZ ? f : f * 1.3;
const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const angDiff = a => Math.atan2(Math.sin(a), Math.cos(a));

// =====================================================================================
// PERSONAJES: ropa, pelo, cejas, mofletes y cosas en la mano
// =====================================================================================
import { pelo, ropa, gesto, PIZZA, prop, persona } from './reparto.js';
const lily = persona({ piel: '#ffd2bf', piel2: '#e9a98e', pelo: 'coleta', peloCol: '#5a3220', camiseta: '#ff9fc4', patron: 'chaqueta', rayas: '#c0306a', largas: true, falda: '#6d4ad8', pantalon: '#ffd2bf', zapas: '#ffffff', estilo: 'chica', seed: 2 });
const chad = persona({ piel: '#f1c7a4', piel2: '#d79d78', pelo: 'pincho', peloCol: '#ffd65a', camiseta: '#c0262e', patron: 'chaqueta', rayas: '#1d1b26', largas: true, logo: '#ffd65a', pantalon: '#2c3e66', vaquero: true, zapas: '#1d1b26', seed: 3 });
// Dummy (sigue siendo él: amarillo, gorra negra y la diana) con sudadera, vaqueros y zapatillas rojas
vestir(dummy, { camiseta: '#2b3a67', patron: 'sudadera', largas: true, pantalon: '#4a5f86', vaquero: true, zapas: '#e0233f' });
const NOTA = mesh(new THREE.BoxGeometry(.16, .015, .11), std('#ffe36b', { r: .6 }), V(0, -.05, .05), lily.armR.hand); NOTA.visible = false;
const CARTA_TEX = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#fff6f8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8b9c7'; g.lineWidth = 3; for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(14, k * 26); g.lineTo(w - 14, k * 26); g.stroke(); }
  g.fillStyle = '#e0233f'; g.font = '900 70px Inter'; g.textAlign = 'center'; g.fillText('♥', w / 2, h / 2 + 24); g.fillStyle = '#3a2a6a'; g.font = 'italic 700 22px Inter'; g.fillText('Dear Lily...', w / 2 - 40, 30); });
// hoja «lista» (serie NEW KID): lo que Dummy ensayó la noche antes
const LISTA_TEX = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#fffdf2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b9d4ef'; g.lineWidth = 2; for (let k = 1; k < 8; k++) { g.beginPath(); g.moveTo(10, k * 24); g.lineTo(w - 10, k * 24); g.stroke(); }
  g.fillStyle = '#1d2a6a'; g.font = '900 20px Inter'; g.fillText('HOW TO BE COOL', 20, 22); g.font = 'italic 600 17px Inter';
  ['1. say "sup"', '2. NO jokes', '3. sit with cool kids', '4. do NOT drop tray'].forEach((x, k) => g.fillText(x, 22, 52 + k * 26)); g.strokeStyle = '#e0233f'; g.lineWidth = 3; g.beginPath(); g.moveTo(18, 74); g.lineTo(150, 70); g.stroke(); });
const CARTA = mesh(new THREE.PlaneGeometry(.42, .32), new THREE.MeshStandardMaterial({ map: CARTA_TEX, side: THREE.DoubleSide, roughness: .7 }), V(0, .2, .05), chad.armR.hand, { cast: false });

const PIELES = [['#ffd9c2', '#e8ae92'], ['#e9b48e', '#c98d66'], ['#c68a5e', '#a06a42'], ['#8d5a3b', '#6b4029'], ['#f4c9a8', '#d9a383'], ['#ffe0cc', '#ecb79b']];
const ROPA = ['#3d8bff', '#2ecc71', '#ff7a3a', '#9b59ff', '#ffd23f', '#1fb5a8', '#ff4f7b', '#5c6b7a', '#e8e8f0', '#e0533a', '#4b4fc4', '#87c94a'];
const PELOS = [['melena', '#2b1d14'], ['gorra', '#1f6feb'], ['pincho', '#3a2a1a'], ['rizos', '#1d1b26'], ['mono', '#a0522d'], ['coleta', '#e8c060'], ['melena', '#8a3b1d'], ['rizos', '#5a3a22'], ['gorra', '#d8342a'], ['mono', '#1d1b26'], ['pincho', '#e8c060'], ['melena', '#c9783a']];
// rol: come | bebe | charla | movil | risa | cola | camina ; reac (cuando pasa algo): boca | senala | graba | cuchichea | levanta
const R = [
  // x, z, lado(-1 de cara a cámara / 1 de espaldas / 0 de pie), rol, reac, vecino
  [-4.2, -6, -1, 'come', 'boca', 1], [-1.8, -6, -1, 'charla', 'cuchichea', 0], [1.2, -6, -1, 'movil', 'graba'], [3.6, -6, -1, 'bebe', 'levanta'],
  [-3, -6, 1, 'come', 'levanta'], [2.4, -6, 1, 'charla', 'senala', 2],
  [-5, -2, -1, 'come', 'boca'], [-2.6, -2, -1, 'risa', 'senala', 6], [5.6, -2, -1, 'movil', 'graba'], [-5.4, -2, 1, 'bebe', 'cuchichea', 6], [1.7, -2, 1, 'come', 'levanta'],
  [5.5, 3.3, -1, 'come', 'boca', 12], [7.3, 3.3, -1, 'charla', 'graba', 11],
  [-8.4, -3.4, 0, 'cola', 'senala'], [-8.4, -2.1, 0, 'cola', 'boca'], [9, -4.1, 0, 'camina', 'graba'],
  // corro de pie alrededor de Dummy (se ve detrás de él en los planos de cara)
  [-4.3, 3.2, 0, 'mira', 'graba'], [-3.3, 4.3, 0, 'mira', 'boca'], [-2.1, 4.9, 0, 'mira', 'cuchichea', 18], [-.6, 4.6, 0, 'mira', 'senala'], [1.9, 3.4, 0, 'mira', 'boca'], [2.7, 4.4, 0, 'mira', 'graba'],
];
const extras = R.map((r, k) => { const [p, p2] = PIELES[k % PIELES.length], [pt, pc] = PELOS[k % PELOS.length], ch = k % 4 === 1;
  const c = persona({ piel: p, piel2: p2, pelo: pt, peloCol: pc, camiseta: ROPA[k % ROPA.length], largas: k % 3 === 0, capucha: k % 5 === 2, logo: k % 4 === 0 ? '#ffffff' : null,
    patron: ['liso', 'rayas', 'cuadros', 'sudadera', 'liso', 'chaqueta', 'rayas'][k % 7], rayas: ['#1d1b26', '#ffffff', '#1d1b26', '#f4f4f4'][k % 4], estilo: ch || k % 5 === 4 ? 'chica' : 'chico',
    pantalon: ch ? p : ['#2c3e66', '#3a3550', '#6b5a48', '#1d1b26'][k % 4], vaquero: !ch && k % 2 === 0, falda: ch ? ['#6d4ad8', '#1d1b26', '#c0262e'][k % 3] : null, zapas: ['#ffffff', '#1d1b26', '#ff4f7b', '#3d8bff'][k % 4],
    gafas: k % 6 === 4, mochila: r[2] === 0 && r[3] === 'camina' ? '#ff4f7b' : null, seed: k * 3.3 + 1 });
  c.rol = r[3]; c.reac = r[4]; c.sitio = r; c.vecino = r[5];
  c.cosa = prop(c, c.rol === 'come' ? (k % 2 ? 'manzana' : 'pizza') : c.rol === 'bebe' ? 'leche' : c.rol === 'movil' || c.reac === 'graba' ? 'movil' : c.rol === 'cola' || c.rol === 'camina' || (c.rol === 'mira' && k % 2) ? 'bandeja' : c.rol === 'mira' ? 'manzana' : 'pizza');
  return c; });
const cocinera = persona({ piel: '#e9b48e', piel2: '#c98d66', pelo: 'redecilla', peloCol: '#fff', camiseta: '#ffffff', largas: true, delantal: '#4fa8d8', seed: 99 }); prop(cocinera, 'cazo');

// =====================================================================================
// TEXTURAS
// =====================================================================================
const T = {
  suelo: TXR.marmol('#ebe6dc', '#a39a8e', 2, [14, 13]),
  pared: canvasTex(1024, 1024, (g, w, h) => { g.drawImage(TXR.yeso('#f4ead4', [1, 1], .06).image, 0, 0, w, h);
    g.drawImage(TXR.madera('#7a4f32', 8, [1, 1]).image, 0, h * .7, w, h * .3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h * .7, w, 8); g.fillStyle = '#e8dcc0'; g.fillRect(0, h * .68, w, h * .025);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, h * .705, w, 6); }, [4, 1]),
  techo: canvasTex(256, 256, (g, w) => { g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, w); g.strokeStyle = '#d6d2c8'; g.lineWidth = 3; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * w / 4, 0); g.lineTo(k * w / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, k * w / 4); g.lineTo(w, k * w / 4); g.stroke(); } }, [10, 10]),
  fuera: canvasTex(1024, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fb8ff'); gr.addColorStop(.6, '#cbe8ff'); gr.addColorStop(.61, '#7bc96a'); gr.addColorStop(1, '#5aa84a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,.85)'; const x = rnd(k) * w, y = 40 + rnd(k + 9) * 120; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(x + j * 30, y + (j % 2) * 8, 30 - j * 3, 0, 7); g.fill(); } }
    for (let k = 0; k < 14; k++) { const x = k * w / 13 + rnd(k) * 30, y = h * .6; g.fillStyle = '#6a4a2a'; g.fillRect(x - 6, y - 40, 12, 60); g.fillStyle = ['#3f9a3a', '#2f8a34', '#56b04a'][k % 3]; g.beginPath(); g.arc(x, y - 70, 45 + rnd(k + 4) * 20, 0, 7); g.fill(); }
    g.fillStyle = '#e8d9b8'; g.fillRect(0, h * .78, w, h * .06); }),
  menu: canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#20262e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a5a2a'; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.fillStyle = '#ffcc1f'; g.font = '900 50px Inter'; g.textAlign = 'center'; g.fillText("TODAY'S LUNCH", w / 2, 70);
    g.fillStyle = '#fff'; g.font = '700 34px Inter'; ['PIZZA ....... $3', 'TACOS ....... $3', 'MYSTERY STEW  $1', 'MILK ........ 50¢'].forEach((s, i) => g.fillText(s, w / 2, 130 + i * 46)); }),
  dance: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffe1f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0336f'; g.font = '900 60px Inter'; g.textAlign = 'center'; g.fillText('WINTER DANCE', w / 2, 100);
    g.fillStyle = '#6d4ad8'; g.font = '800 36px Inter'; g.fillText('FRIDAY 7 PM · GYM', w / 2, 170); for (let k = 0; k < 14; k++) { g.fillStyle = ['#ffcc1f', '#58e1ff', '#e0336f'][k % 3]; g.beginPath(); g.arc(rnd(k) * w, 210 + rnd(k + 3) * 40, 9, 0, 7); g.fill(); } }),
  tigers: canvasTex(1024, 192, (g, w, h) => { g.fillStyle = '#ff8a1f'; g.fillRect(0, 0, w, h); for (let k = 0; k < 20; k++) { g.fillStyle = '#1d1b26'; g.save(); g.translate(k * 60, 0); g.rotate(.3); g.fillRect(0, 0, 14, h * 1.4); g.restore(); }
    g.fillStyle = '#fff'; g.strokeStyle = '#1d1b26'; g.lineWidth = 12; g.font = '900 120px Inter'; g.textAlign = 'center'; g.strokeText('GO TIGERS!', w / 2, 140); g.fillText('GO TIGERS!', w / 2, 140); }),
  tablon: canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#b8864f'; g.fillRect(0, 0, w, h); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(60,30,10,${rnd(k) * .25})`; g.fillRect(rnd(k + 1) * w, rnd(k + 2) * h, 3, 3); }
    const F = [['MATH CLUB', '#58e1ff'], ['LOST CAT', '#fff'], ['TRYOUTS', '#ffcc1f'], ['BAKE SALE', '#ff9fc4'], ['ROBOTICS', '#9be27a'], ['VOTE!', '#ff7a3a']];
    F.forEach(([t, c], k) => { const x = 30 + (k % 3) * 160 + rnd(k) * 20, y = 30 + Math.floor(k / 3) * 170 + rnd(k + 5) * 20; g.save(); g.translate(x + 65, y + 70); g.rotate((rnd(k + 7) - .5) * .2); g.fillStyle = c; g.fillRect(-65, -70, 130, 150);
      g.fillStyle = '#1d1b26'; g.font = '900 22px Inter'; g.textAlign = 'center'; g.fillText(t, 0, -30); for (let j = 0; j < 4; j++) g.fillRect(-45, -5 + j * 18, 90 - j * 10, 5); g.fillStyle = '#e0233f'; g.beginPath(); g.arc(0, -64, 7, 0, 7); g.fill(); g.restore(); }); }),
  maquina: canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#c0262e'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; g.fillRect(16, 60, w * .62, h * .72); g.fillStyle = '#fff'; g.font = '900 40px Inter'; g.fillText('COLD', 20, 45);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 4; k++) { g.fillStyle = ['#3d8bff', '#ffcc1f', '#2ecc71', '#ff4f7b'][(r + k) % 4]; g.fillRect(26 + k * 36, 80 + r * 58, 24, 46); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(30 + k * 36, 84 + r * 58, 5, 36); }
    g.fillStyle = '#d8dde6'; g.fillRect(w * .7, 80, w * .24, 160); for (let k = 0; k < 9; k++) { g.fillStyle = '#1d1b26'; g.fillRect(w * .73 + (k % 3) * 18, 100 + Math.floor(k / 3) * 22, 12, 12); } g.fillStyle = '#1d1b26'; g.fillRect(30, h * .86, w * .55, 40); }),
  reloj: canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 8, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#1d1b26'; g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillStyle = '#1d1b26'; g.fillRect(w / 2 + Math.cos(a) * 95 - 4, w / 2 + Math.sin(a) * 95 - 4, 8, 8); }
    g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + 40, w / 2 - 50); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 - 10, w / 2 - 90); g.stroke(); }),
  taquilla: canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.18)'; for (let r = 0; r < 5; r++) g.fillRect(22, 40 + r * 14, w - 44, 7); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h); }),
  trofeo: canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a4030'; g.fillRect(10, 10, w - 20, h - 20); for (let s = 0; s < 2; s++) { g.fillStyle = '#d8c9a0'; g.fillRect(10, 120 + s * 110, w - 20, 8); }
    for (let k = 0; k < 10; k++) { const x = 40 + (k % 5) * 95, y = k < 5 ? 115 : 225; g.fillStyle = ['#ffcc1f', '#d8dde6', '#cd7f32'][k % 3]; g.fillRect(x, y - 50, 30, 40); g.beginPath(); g.arc(x + 15, y - 55, 22, 0, Math.PI); g.fill(); g.fillRect(x + 5, y - 12, 20, 12); } }),
};
const sombra = std('#000', { x: { transparent: true, opacity: .0 } });

// =====================================================================================
// COMEDOR
// =====================================================================================
const COM = new THREE.Scene(); const com = {};
{
  COM.background = new THREE.Color('#cbe8ff'); COM.fog = new THREE.Fog('#f2e6cc', 32, 70);
  COM.add(new THREE.HemisphereLight('#fff8ec', '#9a8a70', .8)); ambiente(COM, .45);
  const sol = new THREE.DirectionalLight('#fff0cc', 3.2); sol.position.set(-6, 12, -22); sol.target.position.set(0, 0, 2); COM.add(sol.target); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 60 }); sol.shadow.bias = -.0004; COM.add(sol);
  const rel = new THREE.DirectionalLight('#dfe8ff', .9); rel.position.set(6, 8, 14); COM.add(rel);
  const suelo = mesh(new THREE.PlaneGeometry(28, 26), new THREE.MeshStandardMaterial({ map: T.suelo, roughness: .22, metalness: .02 }), V(0, 0, 1), COM, { rot: [-Math.PI / 2, 0, 0], cast: false }); suelo.receiveShadow = true;
  mesh(new THREE.PlaneGeometry(28, 26), new THREE.MeshStandardMaterial({ map: T.techo, roughness: .9 }), V(0, 7.5, 1), COM, { rot: [Math.PI / 2, 0, 0], cast: false });
  // pared del fondo con 3 ventanales (hecha a trozos para que el sol entre por los huecos)
  const pm = new THREE.MeshStandardMaterial({ map: T.pared, roughness: .85 }), marco = std('#ffffff', { r: .4 });
  const VX = [-8, 0, 8], VW = 5.2, VY0 = 1.6, VY1 = 6.2;
  mesh(new THREE.BoxGeometry(28, VY0, .4), pm, V(0, VY0 / 2, -10), COM); mesh(new THREE.BoxGeometry(28, 7.5 - VY1, .4), pm, V(0, (VY1 + 7.5) / 2, -10), COM);
  for (const [a, b] of [[-14, VX[0] - VW / 2], [VX[0] + VW / 2, VX[1] - VW / 2], [VX[1] + VW / 2, VX[2] - VW / 2], [VX[2] + VW / 2, 14]]) mesh(new THREE.BoxGeometry(b - a, VY1 - VY0, .4), pm, V((a + b) / 2, (VY0 + VY1) / 2, -10), COM);
  const vidrio = new THREE.MeshStandardMaterial({ color: '#dff2ff', transparent: true, opacity: .18, roughness: .05, metalness: .2 });
  for (const x of VX) { for (const dx of [-VW / 2, -VW / 6, VW / 6, VW / 2]) mesh(new THREE.BoxGeometry(.14, VY1 - VY0, .3), marco, V(x + dx, (VY0 + VY1) / 2, -10), COM);
    for (const y of [VY0, (VY0 + VY1) / 2 + .5, VY1]) mesh(new THREE.BoxGeometry(VW + .14, .14, .3), marco, V(x, y, -10), COM);
    mesh(new THREE.PlaneGeometry(VW, VY1 - VY0), vidrio, V(x, (VY0 + VY1) / 2, -9.95), COM, { cast: false });
    const per = group(V(x, VY1 - .1, -9.7), COM); for (let k = 0; k < 9; k++) mesh(new THREE.BoxGeometry(VW, .05, .12), std('#f4efe2', { r: .7 }), V(0, -k * .13, 0), per, { rot: [.5, 0, 0] }); // persiana a medio bajar
    mesh(new THREE.BoxGeometry(VW + .4, .12, .5), marco, V(x, VY0 - .02, -9.75), COM); // alféizar
    mesh(new THREE.SphereGeometry(.3, 14, 10), std('#3f9a3a', { r: .8 }), V(x - 1.6, VY0 + .35, -9.7), COM); mesh(new THREE.CylinderGeometry(.2, .15, .3, 12), std('#c9573a'), V(x - 1.6, VY0 + .1, -9.7), COM); }
  mesh(new THREE.PlaneGeometry(60, 18), new THREE.MeshBasicMaterial({ map: T.fuera }), V(0, 2.6, -16), COM, { cast: false });
  // rayos de sol (planos aditivos)
  const rayo = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const x of VX) for (let k = 0; k < 3; k++) mesh(new THREE.PlaneGeometry(1.4, 12), rayo, V(x - 1.2 + k * 1.2 + 2, 3.2, -6), COM, { rot: [-1.05, .25, 0], cast: false });
  // paredes laterales
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(26, 7.5), pm, V(s * 14, 3.75, 1), COM, { rot: [0, -s * Math.PI / 2, 0], cast: false });
  // pared de entrada (detrás de Dummy): puertas dobles, taquillas, trofeos, carteles, fuente
  mesh(new THREE.PlaneGeometry(28, 7.5), pm, V(0, 3.75, 13.9), COM, { rot: [0, Math.PI, 0], cast: false });
  for (const x of [-4.2, 4.2]) { mesh(new THREE.BoxGeometry(2.6, 3, .12), std('#3b6fb6', { r: .45 }), V(x, 1.5, 13.8), COM);
    for (const d of [-.65, .65]) { mesh(new THREE.PlaneGeometry(.6, .9), new THREE.MeshStandardMaterial({ color: '#cfeeff', emissive: new THREE.Color('#bfe6ff'), emissiveIntensity: .5 }), V(x + d, 2.1, 13.73), COM, { rot: [0, Math.PI, 0], cast: false });
      mesh(new THREE.BoxGeometry(.5, .05, .06), std('#cfd6dd', { m: .8, r: .2 }), V(x + d, 1.3, 13.7), COM); }
    mesh(new THREE.BoxGeometry(1, .32, .05), std('#2ecc71', { x: { emissive: new THREE.Color('#2ecc71'), emissiveIntensity: .8 } }), V(x, 3.3, 13.78), COM); }
  for (let k = 0; k < 10; k++) { const x = -1.9 + k * .42, cl = ['#e8473a', '#3d8bff', '#ffcc1f', '#2ecc71'][k % 4];
    mesh(new THREE.BoxGeometry(.4, 2.1, .45), std(cl, { r: .45, m: .2 }), V(x, 1.05, 13.62), COM);
    for (let v = 0; v < 3; v++) mesh(new THREE.BoxGeometry(.24, .02, .02), std('#1d1b26'), V(x, 1.75 + v * .06, 13.39), COM, { cast: false }); }
  mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: T.trofeo, emissive: new THREE.Color('#ffe7a0'), emissiveIntensity: .15 }), V(-9.5, 2.3, 13.85), COM, { rot: [0, Math.PI, 0], cast: false });
  mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ map: T.dance }), V(9.3, 2.6, 13.85), COM, { rot: [0, Math.PI, 0], cast: false });
  mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshStandardMaterial({ map: T.tigers }), V(0, 4.6, 13.85), COM, { rot: [0, Math.PI, 0], cast: false });
  mesh(new THREE.BoxGeometry(.6, .9, .4), std('#cfd6dd', { m: .7, r: .25 }), V(-7, .95, 13.65), COM);
  // luces de techo
  const tubo = std('#ffffff', { x: { emissive: new THREE.Color('#fffbe8'), emissiveIntensity: 1.4 } });
  for (const x of [-8, -3, 2, 7]) for (const z of [-7, -3, 1, 5]) { mesh(new THREE.BoxGeometry(1.8, .08, .6), std('#d8d4cc'), V(x, 7.44, z), COM); mesh(new THREE.BoxGeometry(1.6, .02, .45), tubo, V(x, 7.39, z), COM, { cast: false }); }
  // banderines de colores cruzando el techo
  const tri = new THREE.ConeGeometry(.22, .45, 3); for (let r = 0; r < 2; r++) for (let k = 0; k < 26; k++) { const x = -13 + k * 1.04, z = -4 + r * 6, y = 6.7 - Math.sin(k / 25 * Math.PI) * .7;
    mesh(tri, std(['#ff4f7b', '#ffcc1f', '#3d8bff', '#2ecc71', '#ff7a3a'][(k + r) % 5], { r: .7, x: { side: THREE.DoubleSide } }), V(x, y, z), COM, { rot: [Math.PI, 0, 0], scale: [1, 1, .15], cast: false }); }
  mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshStandardMaterial({ map: T.tigers }), V(0, 6.85, -9.75), COM, { cast: false });
  // pared izquierda: barra con comida, cristal, bandejas y menú
  const acero = std('#b8c2cc', { m: .7, r: .25 });
  mesh(new THREE.BoxGeometry(1.3, 1.05, 9), acero, V(-11.2, .53, -2), COM); mesh(new THREE.BoxGeometry(1.5, .08, 9.2), std('#e2e7ec', { m: .8, r: .15 }), V(-11.2, 1.1, -2), COM);
  mesh(new THREE.BoxGeometry(.04, .7, 9), new THREE.MeshStandardMaterial({ color: '#e8f6ff', transparent: true, opacity: .3, roughness: .05 }), V(-10.7, 1.55, -2), COM, { cast: false });
  for (let k = 0; k < 7; k++) { mesh(new THREE.BoxGeometry(.9, .1, .9), acero, V(-11.3, 1.15, -5.6 + k * 1.2), COM); mesh(new THREE.BoxGeometry(.8, .06, .8), std(['#ff7a3a', '#ffd34a', '#7ad36a', '#c9573a', '#f0e2b0', '#e8b04a', '#d8452a'][k], { r: .8 }), V(-11.3, 1.2, -5.6 + k * 1.2), COM); }
  for (let k = 0; k < 8; k++) mesh(new THREE.BoxGeometry(.55, .03, .4), std('#ff8f3a'), V(-11, 1.15 + k * .035, 2.9), COM);
  mesh(new THREE.PlaneGeometry(4.4, 2.75), new THREE.MeshStandardMaterial({ map: T.menu }), V(-13.95, 4.3, -2), COM, { rot: [0, Math.PI / 2, 0], cast: false });
  // pared derecha: máquinas, tablón, reloj, cartel del baile, papeleras, extintor
  for (const z of [-7, -5.6]) { mesh(new THREE.BoxGeometry(1, 2.6, 1.3), new THREE.MeshStandardMaterial({ map: T.maquina, emissive: new THREE.Color('#401010'), emissiveIntensity: .3 }), V(13.4, 1.3, z), COM, { rot: [0, -Math.PI / 2, 0] }); }
  mesh(new THREE.PlaneGeometry(3.6, 2.7), new THREE.MeshStandardMaterial({ map: T.tablon }), V(13.95, 3.4, -1.5), COM, { rot: [0, -Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: T.reloj, transparent: true }), V(13.95, 5.9, -1.5), COM, { rot: [0, -Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshStandardMaterial({ map: T.dance }), V(13.95, 3.6, 3), COM, { rot: [0, -Math.PI / 2, 0], cast: false });
  for (const [z, c] of [[5.5, '#3d8bff'], [6.3, '#2ecc71'], [7.1, '#5c6b7a']]) { mesh(new THREE.CylinderGeometry(.38, .32, 1, 16), std(c, { r: .5 }), V(13.3, .5, z), COM); mesh(new THREE.CylinderGeometry(.4, .4, .06, 16), std('#1d1b26'), V(13.3, 1.02, z), COM); }
  mesh(new THREE.CylinderGeometry(.13, .13, .55, 12), std('#d8231e', { r: .3 }), V(13.8, 1.4, .8), COM);
  for (const [x, z] of [[-13, 7.5], [12.8, -8.8], [-13, -9]]) { mesh(new THREE.CylinderGeometry(.35, .28, .6, 14), std('#c9573a'), V(x, .3, z), COM); mesh(new THREE.SphereGeometry(.75, 14, 10), std('#3f9a3a', { r: .8 }), V(x, 1.2, z), COM, { scale: [1, 1.3, 1] }); }
  // mesas largas + redonda, con bandejas, comida, botellas, mochilas en el suelo
  const tabla = new THREE.MeshStandardMaterial({ map: TXR.madera('#c99a66', 5, [2, 1]), roughness: .4 }), pata = std('#7a8590', { m: .6 }), banco = std('#2f7fbf', { r: .45 });
  const BAND = ['#ff8f3a', '#3d8bff', '#2ecc71', '#ffd23f'];
  for (const z of [-6, -2]) { const g = group(V(0, 0, z), COM), w = 14;
    mesh(new THREE.BoxGeometry(w, .14, 1.7), tabla, V(0, .82, 0), g); for (const x of [-w / 2 + .6, 0, w / 2 - .6]) mesh(new THREE.BoxGeometry(.14, .78, 1.2), pata, V(x, .4, 0), g);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(w, .1, .5), banco, V(0, .46, s * 1.18), g);
    for (let k = 0; k < 11; k++) { const x = -w / 2 + .8 + k * 1.25 + rnd(k + z) * .3, zz = rnd(k * 3 + z) > .5 ? .38 : -.38; if (Math.abs(x - .2) < .8 && z === -2) continue;
      const b = prop({ armR: { hand: g } }, 'bandeja'); b.position.set(x, .91, zz); b.rotation.y = (rnd(k + 2) - .5) * .5; b.children[0].material = std(BAND[k % 4], { r: .5 });
      if (k % 3 === 0) { mesh(new THREE.CylinderGeometry(.06, .06, .26, 12), std(['#ff5a5a', '#58c1ff', '#ffe066'][k % 3], { r: .3 }), V(x + .35, 1.03, -zz * .5), g); }
      if (k % 4 === 1) mesh(new THREE.BoxGeometry(.4, .28, .2), std(ROPA[k % ROPA.length], { r: .6 }), V(x, .14, zz * 3.6), g); } }
  { const g = group(V(6.4, 0, 4.3), COM); mesh(new THREE.CylinderGeometry(1.3, 1.3, .1, 32), tabla, V(0, .82, 0), g); mesh(new THREE.CylinderGeometry(.12, .3, .8, 12), pata, V(0, .4, 0), g);
    for (let k = 0; k < 3; k++) { const b = prop({ armR: { hand: g } }, 'bandeja'); const a = k * 2.1 + .6; b.position.set(Math.sin(a) * .7, .9, Math.cos(a) * .7); b.rotation.y = a; } }
  // la bandeja de Dummy, tirada en el suelo (se le cayó del susto)
  com.caida = group(V(-1.1, .02, 2.4), COM); { const b = prop({ armR: { hand: com.caida } }, 'bandeja'); b.rotation.set(0, .6, .25); const p = PIZZA.clone(); p.rotation.set(-Math.PI / 2, 0, 1); p.position.set(.5, 0, .3); com.caida.add(p);
    mesh(new THREE.CircleGeometry(.35, 20), std('#ffffff', { r: .2 }), V(.2, .005, -.4), com.caida, { rot: [-Math.PI / 2, 0, 0], cast: false }); }
}
const DUMMY_P = [-1.4, 0, 1.6], LILY_SIT = [3.2, -2, -1], CHAD_MESA = [.2, .89, -2];

function sentado(c, pos, yaw, o = {}) { poseDummy(c, { pos: [pos[0], -.42, pos[2]], yaw, legL: 1.45, legR: 1.45, kneeL: -1.5, kneeR: -1.5, armL: .15, armR: .15, fwdL: .7, fwdR: .7, elL: .9, elR: .9, ...o }); }
function vida(c, k, t, lt, line, quien) { // lo que hace cada alumno: su rutina y, si pasa algo, su reacción
  const [x, z, lado] = c.sitio, ph = c.ph, seat = lado !== 0;
  let p = seat ? [x, 0, z + lado * 1.18] : [x, 0, z], base = lado < 0 ? 0 : lado > 0 ? Math.PI : Math.PI / 2;
  if (c.rol === 'camina') { const u = ((t * .55 + ph) % 18) / 18; p = [lerp(10, -9, u), 0, -4.1]; base = -Math.PI / 2; }
  if (c.rol === 'cola') base = -Math.PI / 2;
  if (c.rol === 'mira') base = yawTo(p, DUMMY_P) + (k % 2 ? .4 : -.4);
  const reac = line.mirar ? clamp((lt - .15 - (k % 7) * .09) * 2.5) : 0;
  let rel = angDiff(yawTo(p, quien) - base);
  const o = { t, mood: 'normal', mouth: 'smile', look: [0, 0] }; let ceja = 'normal', rub = 0;
  const s = (Math.sin(t * 2.3 + ph) + 1) / 2, s2 = (Math.sin(t * 7 + ph) + 1) / 2;
  if (c.cosa) c.cosa.visible = true; if (c.cosa && c.cosa.rec) c.cosa.rec.visible = false;
  // --- rutina ---
  if (c.rol === 'come') { Object.assign(o, { fwdR: .8 + s * 1.2, elR: 1.2 + s * 1.2, armR: .25, fwdL: .7, elL: .9, mouth: s > .8 ? 'open' : 'smile', nod: .1 - s * .08 }); }
  else if (c.rol === 'bebe') { Object.assign(o, { fwdR: .9 + s * 1.1, elR: 1.6 + s * .7, armR: .2, nod: -s * .25, mouth: 'o' }); }
  else if (c.rol === 'charla' || c.rol === 'risa') { const n = extras[c.vecino], np = n ? n.root.position.toArray() : [x + 1, 0, z]; const r = angDiff(yawTo(p, np) - base);
    Object.assign(o, { headYaw: clamp(r, -1, 1) * .8, mouth: s2 > .5 ? 'open' : 'smile', armL: .4 + s * .3, fwdL: 1 + s * .4, elL: 1.2, nod: c.rol === 'risa' ? -.2 + Math.sin(t * 12) * .06 : Math.sin(t * 3 + ph) * .06, mood: c.rol === 'risa' ? 'happy' : 'normal' }); ceja = 'arriba'; }
  else if (c.rol === 'movil') { Object.assign(o, { fwdR: 1.1, elR: 1.4, armR: .1, fwdL: 1, elL: 1.4, nod: .35, look: [0, -.6] }); }
  else if (c.rol === 'mira') { Object.assign(o, k % 2 ? { fwdR: 1.2, elR: 1.3, fwdL: 1.2, elL: 1.3, armL: .1, armR: .1 } : { fwdL: .9, elL: 1.9, fwdR: .9, elR: 1.9, armL: .25, armR: .25 }, { headYaw: Math.sin(t * .8 + ph) * .25, mouth: 'smile' }); }
  else if (c.rol === 'cola' || c.rol === 'camina') { const w = c.rol === 'camina' ? walk(t + ph, 1) : 0; Object.assign(o, { fwdR: 1.2, elR: 1.3, fwdL: 1.2, elL: 1.3, armL: .1, armR: .1, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, headYaw: c.rol === 'cola' ? Math.sin(t * .7 + ph) * .3 : 0 });
    if (c.rol === 'camina') { o.fwdR = 1.2; } }
  // --- reacción (mezcla) ---
  if (reac > 0) {
    const hy = clamp(rel, -1.3, 1.3) * reac;
    o.headYaw = lerp(o.headYaw || 0, hy * .7, reac); o.twist = hy * .35; o.mood = 'scared'; o.mouth = 'o'; ceja = 'arriba';
    const R = c.reac;
    if (R === 'boca') Object.assign(o, { fwdL: lerp(o.fwdL ?? 0, 2.3, reac), elL: lerp(o.elL ?? 0, 2.5, reac), armL: .35, fwdR: lerp(o.fwdR ?? 0, 2.3, reac), elR: lerp(o.elR ?? 0, 2.5, reac), armR: .35 });
    else if (R === 'senala') Object.assign(o, { fwdR: lerp(o.fwdR ?? 0, 1.5, reac), elR: .05, armR: -.1 + hy * .4, mouth: line.chad === 'leer' || line.chad === 'reir' ? 'open' : 'o', mood: line.chad === 'leer' || line.chad === 'reir' ? 'happy' : 'scared', nod: -.1 + Math.sin(t * 13) * .04 * reac });
    else if (R === 'graba') { Object.assign(o, { fwdR: lerp(o.fwdR ?? 0, 1.75, reac), elR: lerp(o.elR ?? 0, .35, reac), armR: .05, mouth: 'smile', mood: 'normal' }); ceja = 'duda'; if (c.cosa && c.cosa.rec) c.cosa.rec.visible = Math.sin(t * 8) > 0; }
    else if (R === 'cuchichea') { const n = extras[c.vecino]; Object.assign(o, { fwdL: lerp(o.fwdL ?? 0, 1.9, reac), elL: lerp(o.elL ?? 0, 2.3, reac), armL: .5, bend: .15 * reac, headYaw: (o.headYaw || 0) + .35 * reac * (n && n.sitio[0] > x ? 1 : -1), mouth: 'flat' }); }
    else if (R === 'levanta' && seat) { Object.assign(o, { legL: 1.45 * (1 - reac), legR: 1.45 * (1 - reac), kneeL: -1.5 * (1 - reac), kneeR: -1.5 * (1 - reac), nod: -.15 * reac }); p = [p[0], 0, p[2] - lado * .25 * reac]; }
    if (c.cosa && R !== 'graba' && c.rol !== 'cola' && c.rol !== 'camina' && (R === 'boca' || R === 'senala')) c.cosa.visible = false;
  }
  if (seat && !(c.reac === 'levanta' && reac > 0)) sentado(c, p, base, o);
  else if (seat) poseDummy(c, { ...o, pos: [p[0], lerp(-.42, 0, reac), p[2]], yaw: base });
  else poseDummy(c, { ...o, pos: p, yaw: base });
  gesto(c, ceja, rub);
}
const CARAS = [0, 1, 2, 3, 6, 7, 8, 11, 12, 13, 16, 17, 19, 20]; // alumnos que dan la cara a cámara (para los planos de reacción)
function planoReaccion(gid, lt) {
  const c = extras[CARAS[Math.floor(rnd(gid * 3.7 + .2) * CARAS.length) % CARAS.length]];
  c.root.updateWorldMatrix(true, true); const h = c.head.localToWorld(V(0, .18, 0)), q = new THREE.Quaternion(); c.head.getWorldQuaternion(q);
  const f = V(0, 0, 1).applyQuaternion(q); f.y = 0; f.normalize(); const r = V(0, 1, 0).cross(f).normalize(), sd = rnd(gid) > .5 ? 1 : -1;
  const d = 2.5 - lt * .1, p = h.clone().addScaledVector(f, d).addScaledVector(r, sd * .6).add(V(0, .05, 0));
  camAt([p.x, p.y, p.z], [h.x, h.y - .28, h.z], FOV(36));
}
function sceneComedor(lt, d, t, line, i) {
  if (line.mesa) return sceneMesa(lt, d, t, line, i);
  sam.root.visible = priya.root.visible = kevin.visible = INV.visible = MEDIA.visible = false; extras.forEach(e => e.root.visible = true);
  put(COM, { hazel: false, bolt: false }); for (const c of [lily, chad, cocinera, ...extras]) { COM.add(c.root); c.root.visible = true; }
  const ac = line.accion || 'quieto', lm = line.lily || 'sentada', cm = line.chad || (line.lily && line.lily !== 'sentada' ? 'sentado' : 'leer');
  // Chad: subido a la mesa leyendo la carta, o riéndose, o ya sentado
  let chadP = CHAD_MESA;
  if (cm === 'asomar') { chadP = [DUMMY_P[0] - .5, 0, DUMMY_P[2] + .45]; const k = easeOut(clamp(lt / 1.2));
    poseDummy(chad, { t, pos: [lerp(chadP[0] - .8, chadP[0], k), 0, lerp(chadP[2] + .9, chadP[2], k)], yaw: yawTo(chadP, [DUMMY_P[0] + .3, 0, DUMMY_P[2] - .4]), lean: .32 * k, nod: .25 * k,
      armL: .3, armR: .3, fwdL: .3, fwdR: .3, mood: 'happy', mouth: 'smile', legL: walk(t, 1 - k), legR: -walk(t, 1 - k) }); gesto(chad, 'duda'); CARTA.visible = false; }
  else if (cm === 'invita') { // NEW KID: Chad se acerca por la izquierda de Dummy y le hace «ven» con la mano
    const k = easeOut(clamp(lt / 1.1)); chadP = [DUMMY_P[0] - 1.1, 0, DUMMY_P[2] - .7]; const p = [lerp(chadP[0] - 1.2, chadP[0], k), 0, lerp(chadP[2] - .6, chadP[2], k)], w = walk(t, 1 - k);
    poseDummy(chad, { t, pos: p, yaw: yawTo(p, DUMMY_P), legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, armR: .3, fwdR: 1.2 + Math.sin(t * 6) * .35 * k, elR: 1.3 + Math.sin(t * 6) * .4 * k,
      armL: .2, fwdL: .1, mood: 'happy', mouth: 'smile', nod: -.08, headRoll: .1 }); gesto(chad, 'duda'); CARTA.visible = false; chadP = p; }
  else if (cm === 'sentado') { chadP = [.2, 0, -2 + 1.18]; sentado(chad, chadP, Math.PI, { mood: 'happy', mouth: 'smile', headYaw: -.6, t }); gesto(chad, 'enfado'); CARTA.visible = false; }
  else { const r = cm === 'reir'; CARTA.visible = !r;
    poseDummy(chad, { t, pos: chadP, yaw: -.35, armR: r ? .4 : .25, fwdR: r ? .4 : 1.9 + Math.sin(t * 3) * .1, elR: r ? .3 : .7, armL: r ? 2.7 + Math.sin(t * 9) * .15 : .9, fwdL: r ? .2 : .3, elL: r ? .3 : 1.2,
      mood: r ? 'happy' : 'normal', mouth: (Math.sin(t * 11) > 0 || r) ? 'open' : 'o', nod: r ? -.3 + Math.sin(t * 14) * .08 : -.05, lean: r ? -.12 : 0, twist: r ? .2 : 0 });
    gesto(chad, r ? 'arriba' : 'duda'); }
  // cocinera
  poseDummy(cocinera, { t, pos: [-12.3, 0, -3.2 + Math.sin(t * .4) * .6], yaw: Math.PI / 2, fwdR: 1.2 + Math.sin(t * 2) * .3, elR: .9, mood: line.mirar ? 'scared' : 'normal', mouth: line.mirar ? 'o' : 'smile', headYaw: line.mirar ? .5 : 0 }); gesto(cocinera, line.mirar ? 'arriba' : 'normal');
  // Lily
  let lp = [LILY_SIT[0], 0, LILY_SIT[1] + LILY_SIT[2] * 1.18]; NOTA.visible = false;
  const haciaD = yawTo(lp, DUMMY_P);
  if (lm === 'sentada') { sentado(lily, lp, 0, { mood: line.mirar === 'dummy' ? 'scared' : 'normal', mouth: 'o', headYaw: clamp(angDiff(yawTo(lp, DUMMY_P)), -1.2, 1.2) * .7, look: [.3, 0], t, fwdL: 2.2, elL: 2.4, armL: .3 }); gesto(lily, 'triste', .8); }
  else if (lm === 'levantarse') { const k = easeOut(clamp(lt / 1.3)); poseDummy(lily, { pos: [lp[0], lerp(-.42, 0, k), lp[2] + k * .45], yaw: lerp(0, haciaD, k), legL: lerp(1.45, 0, k), legR: lerp(1.45, 0, k), kneeL: lerp(-1.5, 0, k), kneeR: lerp(-1.5, 0, k), mood: 'normal', mouth: 'flat', t }); gesto(lily, 'enfado', .4); }
  else { const k = lm === 'caminar' ? easeOut(clamp(lt / Math.max(1.5, d * .85))) : 1, fin = [DUMMY_P[0] + .95, 0, DUMMY_P[2] - .85];
    const p = [lerp(lp[0], fin[0], k), 0, lerp(lp[2] + .45, fin[2], k)], yaw = yawTo(p, DUMMY_P), w = lm === 'caminar' && k < 1 ? walk(t, 1) : 0, da = lm === 'nota' ? easeOut(clamp(lt / .8)) : 0;
    poseDummy(lily, { t, pos: p, yaw, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdL: -w * .5, fwdR: lm === 'nota' ? da * 1.45 : w * .5, elR: lm === 'nota' ? .25 : .15,
      mood: lm === 'nota' ? 'happy' : 'normal', mouth: lm === 'nota' ? 'smile' : 'flat', nod: lm === 'nota' ? -.12 : 0, headRoll: lm === 'nota' ? .12 : 0 });
    gesto(lily, lm === 'nota' ? 'arriba' : 'normal', lm === 'nota' ? 1 : .5); NOTA.visible = lm === 'nota'; lp = p; }
  // Dummy
  const objetivo = cm === 'invita' && line.mirar === 'chad' ? chadP : lm === 'sentada' || lm === 'levantarse' ? (cm === 'sentado' ? lp : chadP) : lp, dyaw = yawTo(DUMMY_P, objetivo), pan = ac === 'panico';
  poseDummy(dummy, { t, pos: DUMMY_P, yaw: dyaw, mood: 'scared', mouth: pan ? 'wobbly' : lm === 'nota' ? 'o' : 'o', sweat: pan ? 1 : .5,
    armL: pan ? 1.1 + Math.sin(t * 9) * .2 : .2, armR: pan ? 1.1 - Math.sin(t * 9) * .2 : .2, fwdL: pan ? 1.3 : 0, fwdR: pan ? 1.3 : lm === 'nota' ? .7 : 0, elL: pan ? 1.9 : .2, elR: pan ? 1.9 : .5,
    nod: pan ? .1 : -.05, headRoll: pan ? Math.sin(t * 7) * .05 : 0 });
  gesto(dummy, pan ? 'triste' : 'arriba', lm === 'nota' || lm === 'caminar' ? 1 : pan ? .6 : .3);
  // alumnos
  const quien = line.mirar === 'lily' ? lily.root.position.toArray() : line.mirar === 'chad' ? chadP : DUMMY_P;
  extras.forEach((e, k) => vida(e, k, t, lt, line, quien));
  // ---- cámara: el plano de la frase (k = 0), luego reacción / otro ángulo ----
  const k = CUR.k || 0;
  if (k % 2 === 1 && line.mirar && line.cam !== 'trio') return planoReaccion(CUR.gid, lt - CUR.a);
  const tipo = k === 0 || line.cam === 'trio' ? (line.cam || 'general') : pick(CUR.gid, ['alto', 'lateral', line.cam === 'lily' ? 'lily' : 'cerca']);
  const u = lt - (CUR.a || 0);
  if (cm === 'asomar' && k === 0) camAt([1.2 - u * .08, 1.8, 4.1 - u * .1], [-1.05, 1.3, 1.2], FOV(50));
  else if (tipo === 'trio') camAt([DUMMY_P[0] - .05 + (k % 2 ? .5 : 0), 2.0, DUMMY_P[2] - 4.2 + u * .1], [DUMMY_P[0] - .05, 1.2, DUMMY_P[2] - .6], FOV(52)); // Chad · Dummy · Lily, desde la mesa (detrás, el corro mirando)
  else if (tipo === 'frente') camAt([.15 - u * .05, 2.05, -1.0 + u * .25], [-1.4, 1.35, 1.6], FOV(42));
  else if (tipo === 'cerca') camAt([DUMMY_P[0] + 1.1, 1.85, DUMMY_P[2] + 2.6 - u * .12], [DUMMY_P[0] + .4, 1.5, DUMMY_P[2] - .6], FOV(38));
  else if (tipo === 'lily') camAt([lp[0] - 1.1, 1.65, lp[2] + 2.8 - u * .15], [lp[0], 1.2, lp[2]], FOV(38));
  else if (tipo === 'chad') camAt([chadP[0] - .9, 1.7, chadP[2] + 3.2 - u * .15], [chadP[0], chadP[1] + 1.4, chadP[2]], FOV(40));
  else if (tipo === 'alto') camAt([4.5 - u * .2, 5.6, 8.5], [-1, .9, -2], FOV(46));
  else if (tipo === 'lateral') camAt([-6.5 + u * .2, 1.6, 2.6], [.5, 1.3, -1.2], FOV(40));
  else { const a = pick(i, [[1.4, 1.75, 6.4], [-2.6, 1.9, 6.1], [.2, 2.6, 7]]); camAt([a[0], a[1], a[2] - Math.min(u, 4) * .25], [-.4, 1.35, -1.2], FOV(42)); }
  if (line.dice) { const qh = ({ chad, sam, priya }[line.dice_quien] || lily).head; qh.updateWorldMatrix(true, false); const [bx, by] = screen(qh, [0, .62, 0]); bubble(clamp(bx, 300, W - 300), clamp(by, 300, H - 340), line.dice, clamp(lt * 4) * clamp((d - lt) * 4), HORIZ ? 60 : 76); }
}

// =====================================================================================
// NEW KID · PARTE 2: la mesa de Lily (tres personas y una planta). Línea con "mesa": true.
// chad: sentado | carta (cruza y deja la invitación) | mesa (de pie junto a la mesa) ; lily: mesa | da (le pasa media pizza) | triste
// cam: mesa | sam | priya | kevin | carta | chadmesa | chad | alto
// PARTE 3: dummy=devuelve (desliza la invitación hacia Chad) · chad=vuelve (se va a su mesa) · chad_cara=enfado · inv=mano · dice_quien=sam|priya
// =====================================================================================
const sam = persona({ piel: '#c98d66', piel2: '#a86f4c', pelo: 'gorra', peloCol: '#2f7a4a', camiseta: '#5c6b7a', patron: 'sudadera', capucha: true, pantalon: '#3a3550', zapas: '#1d1b26', seed: 41 });
const priya = persona({ piel: '#b87a50', piel2: '#93603d', pelo: 'melena', peloCol: '#1d1b26', camiseta: '#ffcc1f', patron: 'liso', estilo: 'chica', falda: '#1d1b26', pantalon: '#b87a50', zapas: '#ff4f7b', gafas: true, seed: 43 });
const M = { lily: [3.2, -3.18], dummy: [4.35, -3.18], sam: [2.05, -3.18], priya: [5.5, -3.18], carta: [4.45, .9, -1.75], chad: [5.45, 0, -.4] };
const kevin = group(V(6.5, .89, -2.3), COM); kevin.visible = false;
mesh(new THREE.CylinderGeometry(.2, .15, .32, 16), std('#c9573a', { r: .7 }), V(0, .16, 0), kevin); mesh(new THREE.SphereGeometry(.24, 14, 10), std('#3f9a3a', { r: .8 }), V(0, .58, 0), kevin, { scale: [1, 1.2, 1] }); for (const a of [0, 2.1, 4.2]) mesh(new THREE.SphereGeometry(.1, 8, 6), std('#57b84e', { r: .8 }), V(Math.sin(a) * .2, .75, Math.cos(a) * .2 - .05), kevin);
mesh(new THREE.PlaneGeometry(.3, .13), new THREE.MeshStandardMaterial({ map: canvasTex(256, 110, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; g.font = '900 68px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KEVIN', w / 2, h / 2 + 4); }) }), V(0, .16, .21), kevin, { cast: false });
const INV_TEX = canvasTex(256, 352, (g, w, h) => { g.fillStyle = '#1d1b26'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffcc1f'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  g.textAlign = 'center'; g.fillStyle = '#ffcc1f'; g.font = '900 62px Inter'; g.fillText('PARTY', w / 2, 80); g.fillStyle = '#fff'; g.font = '800 30px Inter'; g.fillText("CHAD'S HOUSE", w / 2, 122); g.fillText('FRIDAY 8PM', w / 2, 158);
  g.fillStyle = '#ff9fc4'; g.font = '700 26px Inter'; ['CHAD', 'MIA', 'JAKE', 'DUMMY ✓'].forEach((s, k) => g.fillText(s, w / 2, 210 + k * 34)); });
const INV = mesh(new THREE.PlaneGeometry(.26, .36), new THREE.MeshStandardMaterial({ map: INV_TEX, side: THREE.DoubleSide, roughness: .6 }), V(0, 0, 0), COM, { cast: false }); INV.visible = false;
const MEDIA = PIZZA.clone(); COM.add(MEDIA); MEDIA.visible = false;
for (const c of [sam, priya]) c.root.visible = false;

function sceneMesa(lt, d, t, line, i) {
  put(COM, { hazel: false, bolt: false }); for (const c of [lily, chad, cocinera, sam, priya, ...extras]) { COM.add(c.root); c.root.visible = true; }
  kevin.visible = true; CARTA.visible = false; NOTA.visible = false; extras.forEach((e, k) => { if (k >= 16 || k === 8) e.root.visible = false; });
  const cm = line.chad || 'sentado', lm = line.lily || 'mesa', u = lt - (CUR.a || 0), dp = [M.dummy[0], 0, M.dummy[1]];
  // Chad
  let chadP = [.2, 0, -.82];
  if (cm === 'sentado') { sentado(chad, chadP, Math.PI, { mood: line.mirar === 'dummy' ? 'squint' : 'happy', mouth: 'flat', headYaw: -.9, t }); gesto(chad, 'enfado'); }
  else { const k = cm === 'carta' ? easeOut(clamp(lt / Math.max(1.6, d * .8))) : 1, a = [.2, 0, .1], b = M.chad, p = [lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)], w = k < 1 ? walk(t, 1) : 0, deja = cm === 'mesa' ? 1 : clamp((k - .85) * 6);
    poseDummy(chad, { t, pos: p, yaw: k < .9 ? yawTo(p, b) * (1 - k) + Math.PI * k : Math.PI, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, armR: .2, fwdR: lerp(.6, 1.5, deja), elR: lerp(1.4, .3, deja), bend: .25 * deja,
      mood: line.chad_cara === 'enfado' ? 'squint' : 'happy', mouth: line.chad_cara === 'enfado' ? 'flat' : 'smile', nod: .1 * deja, headRoll: .08 }); gesto(chad, line.chad_cara === 'enfado' ? 'enfado' : 'duda'); chadP = p;
    chad.armR.hand.updateWorldMatrix(true, false); const hp = chad.armR.hand.getWorldPosition(V(0, 0, 0));
    INV.visible = true; INV.position.set(lerp(hp.x, M.carta[0], deja), lerp(hp.y, M.carta[1] + .005, deja), lerp(hp.z, M.carta[2], deja)); INV.rotation.set(-Math.PI / 2 * deja, 0, .3 * deja); }
  if (cm === 'sentado' && line.invitacion) { INV.visible = true; INV.position.set(M.carta[0], M.carta[1] + .005, M.carta[2]); INV.rotation.set(-Math.PI / 2, 0, .3); }
  // PARTE 3: Chad se vuelve a su mesa (de espaldas, la sonrisa se le borra) ; "inv": "mano" = la invitación en la mano de Chad
  if (cm === 'vuelve') { const k = easeOut(clamp(lt / Math.max(1.8, d * .85))), a = M.chad, b = [.2, 0, .1], p = [lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)], w = k < 1 ? walk(t, 1) : 0;
    poseDummy(chad, { t, pos: p, yaw: yawTo(p, b), legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, armR: .1, fwdR: .3, elR: .4, mood: 'squint', mouth: 'flat', nod: .05 }); gesto(chad, 'enfado'); chadP = p; INV.visible = false; }
  if (line.inv === 'mano' && cm !== 'vuelve') { chad.armR.hand.updateWorldMatrix(true, false); const hp = chad.armR.hand.getWorldPosition(V(0, 0, 0)); INV.visible = true; INV.position.set(hp.x, hp.y + .1, hp.z + .05); INV.rotation.set(0, 0, .15); }
  // cocinera
  poseDummy(cocinera, { t, pos: [-12.3, 0, -3.2 + Math.sin(t * .4) * .6], yaw: Math.PI / 2, fwdR: 1.2 + Math.sin(t * 2) * .3, elR: .9, mood: 'normal', mouth: 'smile' }); gesto(cocinera, 'normal');
  // Lily, Sam, Priya y Dummy, sentados en fila de cara a cámara
  const lp = [M.lily[0], 0, M.lily[1]], haciaD = clamp(angDiff(yawTo(lp, dp)), -1.2, 1.2) * .7, da = lm === 'da' ? easeOut(clamp(lt / 1.0)) : 0, triste = lm === 'triste';
  const mira = line.mirar === 'chad' ? chadP : null;
  sentado(lily, lp, 0, { t, mood: triste ? 'normal' : 'happy', mouth: triste ? 'flat' : 'smile', headYaw: mira ? clamp(angDiff(yawTo(lp, mira)), -1.2, 1.2) * .6 : triste ? 0 : haciaD, nod: triste ? .35 : 0,
    fwdR: lm === 'da' ? lerp(.7, 1.5, da) : .7, elR: lm === 'da' ? lerp(.9, .3, da) : .9, armR: lm === 'da' ? -.5 * da : .15 }); gesto(lily, triste ? 'triste' : 'arriba', triste ? 1 : .4);
  MEDIA.visible = lm === 'da' || !!line.media; if (MEDIA.visible) { lily.armR.hand.updateWorldMatrix(true, false); const hp = lily.armR.hand.getWorldPosition(V(0, 0, 0)), fin = [dp[0] - .15, .93, dp[2] + .6], q = lm === 'da' ? clamp((da - .6) * 2.5) : 1;
    MEDIA.position.set(lerp(hp.x, fin[0], q), lerp(hp.y, fin[1], q), lerp(hp.z, fin[2], q)); MEDIA.rotation.set(-Math.PI / 2 * q, 0, .8); }
  const sp = [M.sam[0], 0, M.sam[1]], pp = [M.priya[0], 0, M.priya[1]], hab = c => (Math.sin(t * 9) > 0 ? 'open' : 'smile');
  sentado(sam, sp, 0, { t, mood: 'normal', mouth: 'flat', nod: line.cam === 'sam' ? -.05 : .3, headYaw: mira ? .6 : .1, fwdR: .9, elR: 1.3 }); gesto(sam, 'normal');
  sentado(priya, pp, 0, { t, mood: line.cam === 'priya' ? 'squint' : 'happy', mouth: line.cam === 'priya' ? hab() : 'smile', headYaw: mira ? -.8 : -.5, fwdL: 1.3, elL: 2.2, armL: .3, nod: -.05 }); gesto(priya, line.cam === 'priya' ? 'duda' : 'normal');
  const susto = !!mira && line.dummy !== 'devuelve', dev = line.dummy === 'devuelve' ? easeOut(clamp((lt - .2) / 1.4)) : 0;
  if (line.dummy === 'devuelve') { INV.visible = true; INV.position.set(lerp(M.carta[0], 5.0, dev), M.carta[1] + .005, lerp(M.carta[2], -1.32, dev)); INV.rotation.set(-Math.PI / 2, 0, .3 + dev * .6); }
  if (line.dummy === 'devuelve') sentado(dummy, dp, 0, { t, mood: 'normal', mouth: 'flat', headYaw: .35, nod: .2 * (1 - dev), fwdR: lerp(.7, 1.6, Math.sin(dev * Math.PI) * .7 + dev * .3), elR: lerp(.9, .2, dev), armR: -.25 * dev }); else
  sentado(dummy, dp, 0, { t, mood: susto ? 'scared' : lm === 'da' || line.feliz ? 'happy' : 'normal', mouth: susto ? 'o' : lm === 'da' || line.feliz ? 'smile' : 'flat', sweat: susto ? .8 : 0,
    headYaw: mira ? clamp(angDiff(yawTo(dp, mira)), -1.2, 1.2) * .5 : lm === 'da' || triste ? -.6 : -.2, nod: line.cam === 'carta' ? .45 : 0 }); gesto(dummy, susto ? 'arriba' : lm === 'da' ? 'arriba' : 'normal', .5);
  // el resto del comedor: rutina, y si pasa algo, miran
  const quien = mira ? chadP : dp; extras.forEach((e, k) => { if (e.root.visible) vida(e, k, t, lt, line, quien); });
  // cámaras
  const k = CUR.k || 0;
  if (k % 2 === 1 && line.mirar && !['carta', 'kevin'].includes(line.cam)) return planoReaccion(CUR.gid, u);
  const tipo = k === 0 ? (line.cam || 'mesa') : pick(CUR.gid, line.chad === 'carta' || line.chad === 'mesa' ? ['chadmesa', 'carta'] : ['mesa', 'lateral', 'lily']);
  const chadDePie = cm === 'mesa' || cm === 'carta';
  if (tipo === 'mesa') camAt([3.0 + u * .06, 1.85, 1.3 - u * .12], [3.9, 1.05, -3.0], FOV(44));
  else if (tipo === 'sam') camAt([2.5, 1.75, -.1 - u * .05], [2.05, 1.3, -3.18], FOV(38));
  else if (tipo === 'devuelve') camAt([4.55, 3.5 - u * .08, .95], [4.8, .9, -1.85], FOV(50)); // desde arriba: Chad abajo, la invitación en medio, Dummy arriba
  else if (tipo === 'priya' && chadDePie) camAt([6.7, 1.75, -.7 - u * .05], [5.5, 1.3, -3.18], FOV(38)); // con Chad de pie delante: desde la derecha
  else if (tipo === 'priya') camAt([5.0, 1.75, -.1 - u * .05], [5.5, 1.3, -3.18], FOV(38));
  else if (tipo === 'kevin' && chadDePie) camAt([7.4, 1.5, -.3 - u * .06], [6.4, .95, -2.4], FOV(40));
  else if (tipo === 'kevin') camAt([5.8, 1.5, .2 - u * .06], [6.35, .95, -2.4], FOV(40));
  else if (tipo === 'carta') camAt([M.carta[0] - .5, 2.15 - u * .04, M.carta[2] + .55], [M.carta[0], .9, M.carta[2] - .05], FOV(36));
  else if (tipo === 'chadmesa') camAt([3.75, 1.9, -4.3], [chadP[0], 1.45, chadP[2]], FOV(44));
  else if (tipo === 'chad') camAt([chadP[0] - .6, 1.75, chadP[2] - 3.0 + u * .1], [chadP[0], 1.35, chadP[2]], FOV(42));
  else if (tipo === 'lily') camAt([3.3, 1.75, -.1 - u * .05], [3.75, 1.25, -3.18], FOV(40));
  else if (tipo === 'alto') camAt([7.5 - u * .2, 5.2, 5.5], [3.5, .9, -2.5], FOV(44));
  else if (tipo === 'lateral') camAt([9.5, 2.6, .2 + u * .1], [3.8, 1.1, -3.0], FOV(42));
  else camAt([3.8, 1.75, 1.4], [3.85, 1.05, -3.0], FOV(44));
  if (line.dice) { const qh = ({ chad, sam, priya }[line.dice_quien] || lily).head; qh.updateWorldMatrix(true, false); const [bx, by] = screen(qh, [0, .62, 0]); bubble(clamp(bx, 300, W - 300), clamp(by, 300, H - 340), line.dice, clamp(lt * 4) * clamp((d - lt) * 4), HORIZ ? 60 : 76); }
}

// =====================================================================================
// PASILLO
// =====================================================================================
const PAS = new THREE.Scene(); const pas = {};
{
  PAS.background = new THREE.Color('#efe6d2'); PAS.fog = new THREE.Fog('#efe6d2', 16, 42);
  PAS.add(new THREE.HemisphereLight('#ffffff', '#a89c84', .9)); ambiente(PAS, .5); const l = new THREE.DirectionalLight('#fff4e0', 1.5); l.position.set(4, 9, 7); l.castShadow = true; l.shadow.mapSize.set(2048, 2048);
  Object.assign(l.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10 }); PAS.add(l);
  mesh(new THREE.PlaneGeometry(40, 9), new THREE.MeshStandardMaterial({ map: TXR.marmol('#e2e0dc', '#8f8a86', 2, [20, 4.5], '#a9a49c'), roughness: .12, metalness: .05 }), V(0, 0, 1.8), PAS, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(40, 9), new THREE.MeshStandardMaterial({ map: T.techo, roughness: .9 }), V(0, 4.2, 1.8), PAS, { rot: [Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.PlaneGeometry(40, 4.2), new THREE.MeshStandardMaterial({ map: T.pared }), V(0, 2.1, -1.4), PAS, { cast: false });
  mesh(new THREE.PlaneGeometry(40, 4.2), new THREE.MeshStandardMaterial({ map: T.pared }), V(0, 2.1, 6.3), PAS, { rot: [0, Math.PI, 0], cast: false });
  const tubo = std('#ffffff', { x: { emissive: new THREE.Color('#fffbe8'), emissiveIntensity: 1.4 } });
  for (let x = -16; x <= 16; x += 4) { mesh(new THREE.BoxGeometry(2, .06, .5), std('#d8d4cc'), V(x, 4.16, 1.8), PAS); mesh(new THREE.BoxGeometry(1.8, .02, .38), tubo, V(x, 4.12, 1.8), PAS, { cast: false }); }
  const cols = ['#d8423a', '#2f7fbf'], tq = T.taquilla; pas.puertas = [];
  for (let k = -20; k <= 20; k++) { const x = k * .8, g = group(V(x, 0, -1), PAS), c = new THREE.MeshStandardMaterial({ color: cols[(k + 40) % 2], metalness: .5, roughness: .35 });
    mesh(new THREE.BoxGeometry(.78, 2.5, .6), c, V(0, 1.35, -.1), g);
    const pu = group(V(-.37, 0, .21), g); mesh(new THREE.BoxGeometry(.74, 2.36, .04), new THREE.MeshStandardMaterial({ color: cols[(k + 40) % 2], map: tq, metalness: .5, roughness: .35 }), V(.37, 1.35, 0), pu);
    mesh(new THREE.BoxGeometry(.05, .22, .05), std('#c9ced6', { m: .9, r: .2 }), V(.66, 1.4, .04), pu); mesh(new THREE.CylinderGeometry(.04, .04, .03, 12), std('#1d1b26'), V(.66, 1.6, .04), pu, { rot: [Math.PI / 2, 0, 0] });
    if (k % 5 === 2) mesh(new THREE.PlaneGeometry(.3, .22), std(['#ffcc1f', '#58e1ff', '#ff9fc4'][k % 3]), V(.37, 1.1, .03), pu, { rot: [0, 0, (rnd(k) - .5) * .3], cast: false }); // pegatina / nota
    pas.puertas.push(pu); }
  mesh(new THREE.BoxGeometry(33, .2, .7), std('#1d1b26', { r: .7 }), V(0, .1, -.85), PAS); // zócalo
  // pared de enfrente: puertas de clase con ventanita, vitrina de trofeos, fuente, carteles
  for (const x of [-9, 0, 9]) { mesh(new THREE.BoxGeometry(1.4, 2.7, .1), new THREE.MeshStandardMaterial({ map: TXR.madera('#8a5a2a', 3, [1, 1]), roughness: .5 }), V(x, 1.35, 6.25), PAS); mesh(new THREE.PlaneGeometry(.5, .7), new THREE.MeshStandardMaterial({ color: '#bfe6ff', emissive: new THREE.Color('#9fd8ff'), emissiveIntensity: .4 }), V(x, 1.9, 6.19), PAS, { rot: [0, Math.PI, 0], cast: false }); }
  mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardMaterial({ map: T.trofeo, emissive: new THREE.Color('#ffe7a0'), emissiveIntensity: .15 }), V(-4.5, 1.9, 6.24), PAS, { rot: [0, Math.PI, 0], cast: false });
  mesh(new THREE.PlaneGeometry(3, 1.5), new THREE.MeshStandardMaterial({ map: T.dance }), V(4.5, 2.4, 6.24), PAS, { rot: [0, Math.PI, 0], cast: false });
  mesh(new THREE.BoxGeometry(.6, .5, .5), std('#c9ced6', { m: .8, r: .25 }), V(6.6, 1, 6), PAS);
  mesh(new THREE.PlaneGeometry(6, 1.1), new THREE.MeshStandardMaterial({ map: T.tigers }), V(0, 3.6, -1.38), PAS, { cast: false });
  mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshStandardMaterial({ map: T.tablon }), V(-12.5, 2.4, -1.38), PAS, { cast: false });
  pas.carta = mesh(new THREE.PlaneGeometry(.3, .23), new THREE.MeshStandardMaterial({ map: CARTA_TEX, side: THREE.DoubleSide }), V(0, 0, 0), PAS, { cast: false });
}
const PAS_EXTRAS = [4, 6, 9, 12]; // reutilizamos 4 alumnos en el pasillo
function scenePasillo(lt, d, t, line, i) {
  if (line.exterior && !(CUR.k || 0)) { sceneInsti(lt - (CUR.a || 0), (CUR.b || d) - (CUR.a || 0), t, line); return rotulo(line, 'THIS MORNING'); }
  put(PAS, { hazel: false, bolt: false }); for (const c of [chad, lily, cocinera, ...extras]) { PAS.add(c.root); c.root.visible = false; }
  const k = clamp(lt / Math.max(1.5, d * .7)), xL = -.8, xC = 0, perdido = line.pas === 'perdido';
  pas.carta.visible = !perdido;
  if (perdido) { // el nuevo: cruza el pasillo despacio, mirando a todos lados, abrazado a la mochila
    const w = walk(t * .7, 1), x = lerp(-6, 4, clamp(lt / Math.max(2, d)));
    poseDummy(dummy, { t, pos: [x, 0, 1.4], yaw: Math.PI / 2 + .2, legL: w * .7, legR: -w * .7, kneeL: Math.max(0, -w) * .6, kneeR: Math.max(0, w) * .6, fwdL: 1.3, elL: 1.6, fwdR: 1.3, elR: 1.6, armL: .25, armR: .25,
      headYaw: Math.sin(t * 1.6) * .9, mood: 'scared', mouth: 'o', sweat: .4, nod: .08 }); gesto(dummy, 'triste', .5);
  } else poseDummy(dummy, { t, pos: [lerp(-2.6, xC + .1, easeOut(clamp(k * 1.6))), 0, .45], yaw: Math.PI + .25, fwdR: 1.6 * clamp(k * 2 - .4), elR: .4, armR: .1,
    mood: 'happy', mouth: 'smile', legL: walk(t, 1 - clamp(k * 1.6)), legR: -walk(t, 1 - clamp(k * 1.6)), headRoll: .1 }); gesto(dummy, 'arriba', 1);
  if (perdido) { pasilloGente(t); const u = lt - (CUR.a || 0), dx = dummy.root.position.x;
    if ((CUR.k || 0) % 2 === 1) camAt([dx + 2.2, 1.6, 3.6 - u * .1], [dx, 1.45, 1.2], FOV(38)); else camAt([dx - 1.5 + u * .1, 1.8, 5.4], [dx + .8, 1.3, .8], FOV(46));
    return rotulo(line, 'THIS MORNING'); }
  dummy.armR.hand.updateWorldMatrix(true, false); const hp = dummy.armR.hand.getWorldPosition(V(0, 0, 0));
  const dentro = clamp((k - .62) * 4); pas.carta.position.set(lerp(hp.x, xC + .01, dentro), lerp(hp.y + .08, 2.18, dentro), lerp(hp.z - .1, -.78, dentro)); pas.carta.rotation.set(0, 0, 0); pas.carta.scale.setScalar(1 - dentro * .7);
  pasilloGente(t);
  const u = lt - (CUR.a || 0);
  if ((CUR.k || 0) % 2 === 1) camAt([1.6 - u * .1, 1.5, 1.6], [-.2, 1.7, -.8], FOV(36)); // detalle: la mano con la carta entrando por la rejilla
  else camAt([-.8 + u * .08, 1.7, 4.2], [-.3, 1.45, -.9], FOV(46));
  despues(() => { for (const [x, txt, col] of [[xL, 'LILY', '#ff7aa8'], [xC, 'CHAD', '#7fb2ff']]) { const p = new THREE.Vector3(x + .01, 1.85, -.78).project(cam); const sx = (p.x + 1) / 2 * W, sy = (1 - p.y) / 2 * H;
      if (p.z > 1) continue; ctx.save(); ctx.font = `900 ${HORIZ ? 44 : 58}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 11; ctx.strokeStyle = C.ink; ctx.strokeText(txt, sx, sy - 60); ctx.fillStyle = col; ctx.fillText(txt, sx, sy - 60); ctx.restore(); } });
  if (line.recuerdo) rotulo(line, 'THIS MORNING');
}
function pasilloGente(t) {
  // alumnos del pasillo: uno abre su taquilla, dos charlan, uno pasa andando
  const P = [[-5.2, .5, Math.PI, 'taquilla'], [3.4, 1.2, -1.9, 'charla'], [4.3, 1.4, 1.2, 'charla'], [lerp(9, -9, ((t * .5) % 18) / 18), 2.6, -Math.PI / 2, 'camina']];
  PAS_EXTRAS.forEach((n, j) => { const c = extras[n]; c.root.visible = true; const [x, z, yaw, r] = P[j], w = r === 'camina' ? walk(t, 1) : 0, s2 = (Math.sin(t * 7 + j) + 1) / 2;
    if (c.cosa) c.cosa.visible = r === 'camina';
    poseDummy(c, { t, pos: [x, 0, z], yaw, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdR: r === 'taquilla' ? 1.5 : r === 'camina' ? 1.2 : .2, elR: r === 'camina' ? 1.3 : .3,
      fwdL: r === 'charla' ? 1 + s2 * .3 : 0, elL: r === 'charla' ? 1.2 : .15, armL: r === 'charla' ? .4 : .15, mouth: r === 'charla' && s2 > .5 ? 'open' : 'smile', mood: 'normal' }); gesto(c, r === 'charla' ? 'arriba' : 'normal'); });
  pas.puertas[20 - 7].rotation.y = -1.3; // la taquilla abierta del alumno
}

// =====================================================================================
// HABITACIÓN DE DUMMY, de noche: escritorio con flexo, bolas de papel, cama, pósters, ventana con luna
// =====================================================================================
const HAB = new THREE.Scene(); const hab = {};
{
  T.noche = canvasTex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1240'); gr.addColorStop(1, '#2a3a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let k = 0; k < 70; k++) { g.globalAlpha = .4 + rnd(k) * .6; g.fillRect(rnd(k * 3.1) * w, rnd(k * 7.7) * h * .7, 2.5, 2.5); } g.globalAlpha = 1;
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(w * .72, h * .25, 46, 0, 7); g.fill(); g.fillStyle = '#0f1848'; g.beginPath(); g.arc(w * .76, h * .22, 40, 0, 7); g.fill();
    g.fillStyle = '#121a3a'; for (let k = 0; k < 9; k++) { const x = k * w / 8, hh = 90 + rnd(k * 5) * 120; g.fillRect(x - 30, h - hh, 60, hh); g.fillStyle = '#ffd86b'; for (let v = 0; v < 6; v++) if (rnd(k * 11 + v) > .5) g.fillRect(x - 20 + (v % 2) * 24, h - hh + 14 + Math.floor(v / 2) * 30, 10, 14); g.fillStyle = '#121a3a'; } });
  T.papelHab = canvasTex(1024, 1024, (g, w, h) => { g.drawImage(TXR.yeso('#6b5a8e', [1, 1], .07).image, 0, 0, w, h); g.drawImage(TXR.panel('#4a2e22', [1, 1]).image, 0, h * .66, w, h * .34);
    g.fillStyle = '#2a1a14'; g.fillRect(0, h * .655, w, 12); }, [3, 1]);
  T.poster1 = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#1d1b4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(w / 2, h * .45, 70, 0, 7); g.fill(); g.strokeStyle = '#ffd34a'; g.lineWidth = 8; g.beginPath(); g.ellipse(w / 2, h * .45, 110, 26, -.3, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.font = '900 38px Inter'; g.textAlign = 'center'; g.fillText('SPACE', w / 2, h * .85); });
  T.poster2 = canvasTex(256, 360, (g, w, h) => { g.fillStyle = '#ffcc1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; g.font = '900 54px Inter'; g.textAlign = 'center'; g.fillText('CRASH', w / 2, 120); g.fillText('TEST', w / 2, 180); g.fillText('#1', w / 2, 250); });
  T.movil = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#10142a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 40px Inter'; g.textAlign = 'center'; g.fillText('2:07', w / 2, 110); g.font = '600 18px Inter'; g.fillText('AM', w / 2, 140); });
  HAB.background = new THREE.Color('#0d1230');
  HAB.add(new THREE.HemisphereLight('#a89ae0', '#4a3a50', .85)); ambiente(HAB, .25);
  const luna = new THREE.DirectionalLight('#aabcff', .9); luna.position.set(3, 5, 4); HAB.add(luna);
  const flexo = new THREE.PointLight('#ffb35a', 9, 7, 1.6); flexo.position.set(.55, 1.75, -1.05); flexo.castShadow = true; flexo.shadow.mapSize.set(1024, 1024); HAB.add(flexo); hab.flexo = flexo;
  const suelo = mesh(new THREE.PlaneGeometry(9, 8), new THREE.MeshStandardMaterial({ map: TXR.madera('#8a5a3a', 6, [3, 3]), roughness: .35 }), V(0, 0, 0), HAB, { rot: [-Math.PI / 2, 0, 0], cast: false }); suelo.receiveShadow = true;
    mesh(new THREE.BoxGeometry(2.4, .02, 1.7), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#d8ccc0'), roughness: 1 }), V(-1.2, .01, .5), HAB, { cast: false }).receiveShadow = true;
  const pared = new THREE.MeshStandardMaterial({ map: T.papelHab, roughness: .9 });
  // pared del fondo con ventana (a trozos)
  mesh(new THREE.PlaneGeometry(9, 1.2), pared, V(0, .6, -1.9), HAB, { cast: false }); mesh(new THREE.PlaneGeometry(9, 1.3), pared, V(0, 3.35, -1.9), HAB, { cast: false });
  mesh(new THREE.PlaneGeometry(3.1, 1.5), pared, V(-2.95, 1.95, -1.9), HAB, { cast: false }); mesh(new THREE.PlaneGeometry(3.1, 1.5), pared, V(2.95, 1.95, -1.9), HAB, { cast: false });
  mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ map: T.noche }), V(0, 2, -6), HAB, { cast: false });
  const marco = std('#f4f0e8', { r: .5 }); for (const [x, y, w, h] of [[0, 1.2, 2.9, .08], [0, 2.7, 2.9, .08], [-1.4, 1.95, .08, 1.5], [1.4, 1.95, .08, 1.5], [0, 1.95, .05, 1.5]]) mesh(new THREE.BoxGeometry(w, h, .1), marco, V(x, y, -1.88), HAB);
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.7, 1.9, .05), std('#3d5ab8', { r: .9 }), V(s * 1.75, 2.05, -1.8), HAB); // cortinas
  mesh(new THREE.PlaneGeometry(8, 4), pared, V(-3.4, 2, 1), HAB, { rot: [0, Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(8, 4), pared, V(3.4, 2, 1), HAB, { rot: [0, -Math.PI / 2, 0], cast: false });
  mesh(new THREE.PlaneGeometry(.75, 1.05), new THREE.MeshStandardMaterial({ map: T.poster1 }), V(-2.4, 2.1, -1.88), HAB, { rot: [0, 0, .04], cast: false });
  mesh(new THREE.PlaneGeometry(.75, 1.05), new THREE.MeshStandardMaterial({ map: T.poster2 }), V(2.5, 2.2, -1.88), HAB, { rot: [0, 0, -.05], cast: false });
  // tira LED blanca-lila a lo largo del techo (como en la referencia) y su luz
  const led = std('#ffffff', { x: { emissive: new THREE.Color('#efe4ff'), emissiveIntensity: 3 } });
  mesh(new THREE.BoxGeometry(6.8, .025, .025), led, V(0, 3.05, -1.86), HAB, { cast: false }); for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.025, .025, 6), led, V(s * 3.38, 3.05, 1.1), HAB, { cast: false });
  for (const x of [-2.2, 0, 2.2]) { const l = new THREE.PointLight('#c9a8ff', 2.2, 4.5, 1.8); l.position.set(x, 2.9, -1.5); HAB.add(l); }
  // cuadros con fotos encima de la cama
  T.foto = k => canvasTex(256, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, ['#7fa6d8', '#f0a070', '#9ad0c0'][k]); gr.addColorStop(1, ['#d8e0f0', '#5a3a4a', '#3a5a4a'][k]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(30,20,30,.6)'; if (k === 0) { g.fillRect(40, 120, 170, 40); g.beginPath(); g.arc(80, 165, 18, 0, 7); g.arc(170, 165, 18, 0, 7); g.fill(); } else { for (let j = 0; j < 6; j++) g.fillRect(j * 44, h - 40 - rnd(j + k) * 80, 30, 200); } });
  [[-3.37, 2.25, .2, .62, .48, 0], [-3.37, 2.35, .95, .46, .58, 1], [-3.37, 1.75, .9, .4, .32, 2]].forEach(([x, y, z, w, h, k]) => { const f = group(V(x, y, z), HAB); f.rotation.y = Math.PI / 2;
    mesh(new THREE.BoxGeometry(w + .06, h + .06, .03), std('#1d1b26', { r: .4 }), V(0, 0, 0), f); mesh(new THREE.PlaneGeometry(w - .04, h - .04), new THREE.MeshStandardMaterial({ map: T.foto(k), roughness: .3 }), V(0, 0, .017), f, { cast: false }); });
  // luces de colores (guirnalda) sobre la ventana
  for (let k = 0; k < 16; k++) { const x = -1.6 + k * .21; mesh(new THREE.SphereGeometry(.035, 8, 6), std(['#ff4f7b', '#ffd34a', '#58e1ff', '#7ad36a'][k % 4], { x: { emissive: new THREE.Color(['#ff4f7b', '#ffd34a', '#58e1ff', '#7ad36a'][k % 4]), emissiveIntensity: 2.2 } }), V(x, 2.86 - Math.sin(k / 15 * Math.PI) * .12, -1.82), HAB, { cast: false }); }
  // escritorio, silla, flexo, libros, móvil, papelera desbordada
  const mad = new THREE.MeshStandardMaterial({ map: TXR.madera('#b08055', 4, [1, 1]), roughness: .45 }); mesh(new THREE.BoxGeometry(2, .06, .9), mad, V(.3, .95, -1.35), HAB); for (const x of [-.62, 1.22]) mesh(new THREE.BoxGeometry(.06, .95, .85), mad, V(x, .475, -1.35), HAB);
  mesh(new THREE.BoxGeometry(.5, .5, .85), std('#e8e4dc'), V(1, .65, -1.35), HAB);
  mesh(new THREE.CylinderGeometry(.12, .14, .03, 20), std('#2a2a33'), V(.85, .995, -1.55), HAB); mesh(new THREE.CylinderGeometry(.015, .015, .55, 8), std('#2a2a33'), V(.85, 1.27, -1.55), HAB, { rot: [0, 0, -.35] });
  mesh(new THREE.ConeGeometry(.13, .18, 18, 1, true), std('#ffcc1f', { x: { side: THREE.DoubleSide, emissive: new THREE.Color('#ffb35a'), emissiveIntensity: .4 } }), V(.62, 1.62, -1.3), HAB, { rot: [0, 0, 2.2] });
  for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(.07, .3 + rnd(k) * .08, .22), std(['#d8423a', '#3d8bff', '#2ecc71', '#ffcc1f', '#9b59ff'][k]), V(-.55 + k * .075, 1.13, -1.62), HAB);
  const movil = mesh(new THREE.BoxGeometry(.09, .01, .17), new THREE.MeshStandardMaterial({ color: '#111', emissive: new THREE.Color('#fff'), emissiveMap: T.movil, emissiveIntensity: 1, map: T.movil }), V(.5, .985, -1.05), HAB, { rot: [0, .3, 0] });
  hab.hoja = mesh(new THREE.PlaneGeometry(.3, .22), new THREE.MeshStandardMaterial({ map: CARTA_TEX, roughness: .8 }), V(.15, .985, -1.15), HAB, { rot: [-Math.PI / 2, 0, -.1], cast: false });
  const bolaM = std('#fbfbf6', { r: .9 }), bolas = [[.7, .99, -1.2], [-.2, .99, -1.5], [.95, .99, -1.0], [-.8, .08, -.6], [-1.1, .08, -.2], [.9, .08, -.3], [1.4, .08, -.9], [-.3, .08, .1], [.4, .08, .3], [-1.6, .08, -1.1], [1.6, .08, .2], [-.6, .08, -1], [1.9, .38, -1.4], [1.78, .32, -1.25]];
  bolas.forEach(([x, y, z], k) => mesh(new THREE.IcosahedronGeometry(.075, 0), bolaM, V(x, y, z), HAB, { rot: [k, k * 2, k * 3] }));
  mesh(new THREE.CylinderGeometry(.2, .16, .35, 16, 1, true), std('#5c6b7a', { x: { side: THREE.DoubleSide } }), V(1.85, .18, -1.35), HAB);
  // silla
  mesh(new THREE.BoxGeometry(.55, .06, .5), std('#3d8bff'), V(0, .52, -.6), HAB); mesh(new THREE.BoxGeometry(.55, .6, .06), std('#3d8bff'), V(0, .85, -.36), HAB); mesh(new THREE.CylinderGeometry(.03, .03, .5, 8), std('#2a2a33'), V(0, .26, -.6), HAB);
  // cama con edredón, almohada y peluche
  mesh(new THREE.BoxGeometry(1.5, .45, 2.4), std('#8a5a2a'), V(-2.5, .23, .3), HAB); mesh(new THREE.BoxGeometry(1.45, .2, 2.2), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#8f8aa6', [2, 3]), roughness: 1 }), V(-2.5, .55, .35), HAB);
  for (const x of [-2.78, -2.22]) mesh(new THREE.BoxGeometry(.52, .18, .36), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#efeae4', [1, 1]), roughness: 1 }), V(x, .73, -.6), HAB, { rot: [-.25, 0, 0] });
  mesh(new THREE.SphereGeometry(.16, 14, 10), std('#b07a4a', { r: .9 }), V(-2.2, .82, -.35), HAB); mesh(new THREE.SphereGeometry(.1, 12, 8), std('#b07a4a', { r: .9 }), V(-2.2, 1.02, -.35), HAB);
  // estantería
  mesh(new THREE.BoxGeometry(1.2, .05, .3), mad, V(-.5, 2.6, -1.75), HAB); for (let k = 0; k < 7; k++) mesh(new THREE.BoxGeometry(.08, .28, .2), std(['#ff7a3a', '#2ecc71', '#3d8bff', '#ff4f7b', '#ffd34a', '#9b59ff', '#e8e8f0'][k]), V(-.95 + k * .1, 2.77, -1.75), HAB);
  mesh(new THREE.SphereGeometry(.1, 14, 10), std('#58e1ff', { m: .3 }), V(-.1, 2.73, -1.75), HAB);
}
function sceneHabitacion(lt, d, t, line, i) {
  if (line.exterior && !(CUR.k || 0)) { sceneCalle(lt - (CUR.a || 0), (CUR.b || d) - (CUR.a || 0), t, line); return rotulo(line, 'LAST NIGHT'); }
  put(HAB, { hazel: false, bolt: false }); for (const c of [chad, lily, cocinera, ...extras]) { HAB.add(c.root); c.root.visible = false; }
  hab.hoja.material.map = line.hoja === 'lista' ? LISTA_TEX : CARTA_TEX;
  const esc = Math.sin(t * 14) * .12; // escribe deprisa
  poseDummy(dummy, { t, pos: [.05, -.42, -.62], yaw: Math.PI, legL: 1.45, legR: 1.45, kneeL: -1.5, kneeR: -1.5, armR: .2, fwdR: .75 + esc, elR: 1.5, armL: .2, fwdL: .7, elL: 1.6,
    bend: .25, nod: .22 + Math.sin(t * 2) * .03, mood: line.habla ? 'normal' : 'scared', mouth: 'o', sweat: .4 });
  gesto(dummy, 'arriba', 1);
  hab.flexo.intensity = 9 + Math.sin(t * 30) * .3; window.__tinte = [.98, .94, 1.1]; window.__brillo = .3;
  const u = lt - (CUR.a || 0), k = CUR.k || 0;
  if (line.habla && k === 0) camAt([-.55 + u * .03, 1.6, -1.72], [.05, 1.42, -.6], FOV(44)); // de frente, entre el flexo y la estantería
  else if (k % 2 === 1 && line.hoja === 'lista') camAt([.62 + u * .02, 1.5, -.78], [.12, .98, -1.18], FOV(34)); // la lista, por encima del hombro derecho
  else if (k % 2 === 1) camAt([-1.0 + u * .05, 1.8, -1.7], [.15, 1.05, -.9], FOV(50)); // desde la pared: su cara sobre la carta, el móvil (2:07) y las bolas de papel
  else camAt([2.1 - u * .08, 1.45, .1 - u * .06], [-.2, 1.1, -1.0], FOV(48)); // de lado: el flexo le ilumina la cara
  despues(() => { ctx.save(); ctx.fillStyle = 'rgba(40,20,80,.08)'; ctx.fillRect(0, 0, W, H);
    ctx.font = `900 ${HORIZ ? 52 : 68}px Inter`; const ROT = line.rotulo || 'LAST NIGHT', w = ctx.measureText(ROT).width + 60; ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7; rr(W / 2 - w / 2, HORIZ ? 40 : 250, w, HORIZ ? 84 : 104, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ROT, W / 2, (HORIZ ? 40 : 250) + (HORIZ ? 44 : 54)); ctx.restore(); });
}

function rotulo(line, def) { despues(() => { ctx.save(); ctx.font = `900 ${HORIZ ? 52 : 68}px Inter`; const ROT = line.rotulo || def, w = ctx.measureText(ROT).width + 60; ctx.fillStyle = '#fff'; ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  rr(W / 2 - w / 2, HORIZ ? 40 : 250, w, HORIZ ? 84 : 104, 22); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ROT, W / 2, (HORIZ ? 40 : 250) + (HORIZ ? 44 : 54)); ctx.restore(); }); }
// =====================================================================================
// EXTERIORES (5 dic., referencias del usuario: planos generales de sitios antes de entrar)
// CALLE de noche (la casa de Dummy con su ventana encendida, farolas, niebla) e INSTITUTO por la mañana (autobús, alumnos)
// =====================================================================================
function casita(sc, x, z, col, tejado, luzVent = [], rot = 0) {
  const g = group(V(x, 0, z), sc); g.rotation.y = rot;
  const pared = new THREE.MeshStandardMaterial({ map: TXR.madera(col, 10, [2, 1]), roughness: .8 });
  mesh(new THREE.BoxGeometry(6, 3.2, 5), pared, V(0, 1.6, 0), g); mesh(new THREE.BoxGeometry(6, 2.8, 5), pared, V(0, 4.6, 0), g);
  const t = new THREE.Shape(); t.moveTo(-3.4, 0); t.lineTo(0, 2.2); t.lineTo(3.4, 0); t.lineTo(-3.4, 0);
  mesh(new THREE.ExtrudeGeometry(t, { depth: 5.6, bevelEnabled: false }), std(tejado, { r: .7 }), V(0, 6, -2.8), g);
  const ventanas = [[-1.8, 1.6], [1.8, 1.6], [-1.6, 4.6], [1.6, 4.6]];
  ventanas.forEach(([vx, vy], k) => { const on = luzVent.includes(k);
    mesh(new THREE.BoxGeometry(1.3, 1.1, .1), std('#f4f0e8'), V(vx, vy, 2.52), g);
    mesh(new THREE.PlaneGeometry(1.1, .9), new THREE.MeshStandardMaterial({ color: on ? '#ffd690' : '#1a2238', emissive: new THREE.Color(on ? '#ffb85a' : '#000'), emissiveIntensity: on ? 2.2 : 0 }), V(vx, vy, 2.58), g, { cast: false });
    if (on) { const l = new THREE.PointLight('#ffb35a', 6, 7, 1.6); l.position.set(vx, vy, 3.4); g.add(l); } });
  mesh(new THREE.BoxGeometry(1.2, 2.2, .12), std('#7a3a2a', { r: .5 }), V(0, 1.1, 2.55), g);
  mesh(new THREE.BoxGeometry(2.4, .2, 1.4), std('#cfc6b8'), V(0, .1, 3.2), g); // escalón del porche
  const farol = mesh(new THREE.SphereGeometry(.12, 12, 8), std('#fff', { x: { emissive: new THREE.Color('#ffcf80'), emissiveIntensity: 3 } }), V(.9, 2.5, 2.7), g, { cast: false });
  return g;
}
function arbol(sc, x, z, s = 1, col = '#2f6a34') { const g = group(V(x, 0, z), sc); g.scale.setScalar(s);
  mesh(new THREE.BoxGeometry(.5, 2.6, .5), std('#5a3a22', { r: .9 }), V(0, 1.3, 0), g);
  for (let k = 0; k < 5; k++) mesh(new THREE.BoxGeometry(2.2 - k * .25, 1, 2.2 - k * .25), std(col, { r: .85 }), V((rnd(k + x) - .5) * .4, 2.7 + k * .7, (rnd(k + z) - .5) * .4), g, { rot: [0, k * .4, 0] });
  return g; }
function farola(sc, x, z, luz = true) { mesh(new THREE.CylinderGeometry(.08, .1, 4.2, 8), std('#2a2a33', { m: .6 }), V(x, 2.1, z), sc);
  mesh(new THREE.BoxGeometry(.4, .5, .4), std('#fff', { x: { emissive: new THREE.Color('#ffd28a'), emissiveIntensity: luz ? 4 : 0 } }), V(x, 4.3, z), sc, { cast: false });
  if (luz) { const l = new THREE.PointLight('#ffc57a', 14, 12, 1.5); l.position.set(x, 4, z); sc.add(l); } }
const CALLE = new THREE.Scene();
{
  CALLE.background = new THREE.Color('#0b1236'); CALLE.fog = new THREE.FogExp2('#1a2a5a', .035);
  CALLE.add(new THREE.HemisphereLight('#5a70c8', '#1a1a30', .7)); ambiente(CALLE, .15);
  const luna = new THREE.DirectionalLight('#9ab0ff', .9); luna.position.set(-10, 20, -8); luna.castShadow = true; luna.shadow.mapSize.set(2048, 2048); Object.assign(luna.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 }); CALLE.add(luna);
  mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#22301e', [40, 40]), roughness: 1 }), V(0, 0, 0), CALLE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(120, 7), new THREE.MeshStandardMaterial({ map: TXR.yeso('#2a2c33', [30, 2], .1), roughness: .25, metalness: .2 }), V(0, .02, 9), CALLE, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true; // asfalto mojado
  for (let x = -60; x < 60; x += 4) mesh(new THREE.PlaneGeometry(1.8, .15), std('#e8e0c0', { r: .6 }), V(x, .03, 9), CALLE, { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.BoxGeometry(120, .2, 2.2), new THREE.MeshStandardMaterial({ map: TXR.marmol('#8a8a90', '#555', 2, [40, 1]), roughness: .6 }), V(0, .1, 4.6), CALLE);
  casita(CALLE, 0, -2, '#5a7ab0', '#3a2a2a', [2]);          // la de Dummy: solo su ventana encendida (2:07 AM)
  casita(CALLE, -10, -2, '#c9a27a', '#4a2a22', []); casita(CALLE, 10, -2, '#a65a4a', '#2a2a33', [0]); casita(CALLE, -20, -2, '#8aa070', '#3a2a2a', []); casita(CALLE, 20, -2, '#d8d0c0', '#3a3a44', []);
  casita(CALLE, -6, 20, '#9a8a7a', '#2a2a33', [1], Math.PI); casita(CALLE, 6, 20, '#6a8aa0', '#3a2a2a', [], Math.PI);
  for (const x of [-15, -5, 5, 15]) arbol(CALLE, x, 3.4, .9, '#1f4a2a'); for (const x of [-12, 0, 12]) farola(CALLE, x, 5.6);
  for (let k = 0; k < 9; k++) { const x = -4 + k * 1; mesh(new THREE.BoxGeometry(.08, .9, .08), std('#e8e8e8'), V(x, .45, 3.3), CALLE); } mesh(new THREE.BoxGeometry(8, .08, .06), std('#e8e8e8'), V(0, .75, 3.3), CALLE);
  // coche aparcado
  const coche = group(V(-6.5, 0, 7.2), CALLE); mesh(new THREE.BoxGeometry(4, .8, 1.8), std('#8a1f2a', { r: .25, m: .5 }), V(0, .7, 0), coche); mesh(new THREE.BoxGeometry(2.2, .7, 1.6), std('#8a1f2a', { r: .25, m: .5 }), V(-.2, 1.45, 0), coche);
  for (const [x, zz] of [[-1.3, .9], [1.3, .9], [-1.3, -.9], [1.3, -.9]]) mesh(new THREE.CylinderGeometry(.35, .35, .25, 16), std('#111'), V(x, .35, zz), coche, { rot: [Math.PI / 2, 0, 0] });
  // cielo con estrellas y luna
  mesh(new THREE.PlaneGeometry(220, 90), new THREE.MeshBasicMaterial({ map: T.noche, fog: false }), V(0, 30, -60), CALLE, { cast: false });
  // luciérnagas / polvo en el aire
  const pts = new THREE.BufferGeometry(), N = 140, pos = new Float32Array(N * 3); for (let k = 0; k < N; k++) { pos[k * 3] = (rnd(k) - .5) * 30; pos[k * 3 + 1] = rnd(k + 1) * 5; pos[k * 3 + 2] = rnd(k + 2) * 14 - 2; }
  pts.setAttribute('position', new THREE.BufferAttribute(pos, 3)); CALLE.add(new THREE.Points(pts, new THREE.PointsMaterial({ color: '#ffe9a8', size: .06, transparent: true, opacity: .8 })));
}
const INSTI = new THREE.Scene(); const insti = {};
{
  INSTI.background = new THREE.Color('#9fd0ff'); INSTI.fog = new THREE.Fog('#cfe6ff', 30, 110);
  INSTI.add(new THREE.HemisphereLight('#eaf4ff', '#7a8a60', 1)); ambiente(INSTI, .35);
  const sol = new THREE.DirectionalLight('#ffe8c0', 3); sol.position.set(20, 25, 18); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 100 }); INSTI.add(sol);
  mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: TXR.alfombra('#5f9a45', [60, 60]), roughness: 1 }), V(0, 0, 0), INSTI, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(14, 30), new THREE.MeshStandardMaterial({ map: TXR.marmol('#c9c4ba', '#8a857c', 2, [7, 15]), roughness: .7 }), V(0, .02, 8), INSTI, { rot: [-Math.PI / 2, 0, 0], cast: false }).receiveShadow = true;
  mesh(new THREE.PlaneGeometry(200, 9), new THREE.MeshStandardMaterial({ map: TXR.yeso('#3a3c44', [40, 2], .08), roughness: .8 }), V(0, .03, 26), INSTI, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const lad = new THREE.MeshStandardMaterial({ map: TXR.ladrillo('#a6553a', '#cfc6b8', [8, 3]), roughness: .85 });
  mesh(new THREE.BoxGeometry(44, 11, 10), lad, V(0, 5.5, -8), INSTI); mesh(new THREE.BoxGeometry(12, 14, 11), lad, V(0, 7, -7.5), INSTI);
  mesh(new THREE.BoxGeometry(45, .6, 11), std('#e8e0d0'), V(0, 11.2, -8), INSTI); mesh(new THREE.BoxGeometry(12.6, .6, 11.6), std('#e8e0d0'), V(0, 14.2, -7.5), INSTI);
  for (let r = 0; r < 3; r++) for (let k = -9; k <= 9; k++) { if (Math.abs(k) < 3 && r === 0) continue; const x = k * 2.3, y = 2 + r * 3.3;
    mesh(new THREE.BoxGeometry(1.5, 2, .2), std('#f4f0e8'), V(x, y, -2.9), INSTI); mesh(new THREE.PlaneGeometry(1.3, 1.8), new THREE.MeshStandardMaterial({ color: '#8ab8d8', roughness: .05, metalness: .6 }), V(x, y, -2.78), INSTI, { cast: false }); }
  mesh(new THREE.BoxGeometry(5, 4, .3), std('#3a2a22'), V(0, 2, -1.9), INSTI); mesh(new THREE.PlaneGeometry(4.4, 3.6), new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: .1, metalness: .5 }), V(0, 2, -1.74), INSTI, { cast: false });
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(9 - k * .6, .3, 1.2), std('#d8d2c8'), V(0, .15 + k * .3, -.2 - k * .5 + 2), INSTI);
  T.cartelInsti = canvasTex(1024, 192, (g, w, h) => { g.fillStyle = '#1d2a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.fillText('MAPLE HIGH SCHOOL', w / 2, 130); });
  mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshStandardMaterial({ map: T.cartelInsti }), V(0, 9.5, -1.94), INSTI, { cast: false });
  mesh(new THREE.CylinderGeometry(.1, .1, 12, 8), std('#ccc', { m: .8 }), V(-9, 6, 4), INSTI); insti.bandera = mesh(new THREE.PlaneGeometry(2.4, 1.4, 8, 1), std('#d8342a', { x: { side: THREE.DoubleSide } }), V(-7.8, 11, 4), INSTI);
  for (const x of [-18, -13, 13, 18]) arbol(INSTI, x, 6, 1.2, '#3f8a3a'); for (const x of [-26, 26, -32]) arbol(INSTI, x, -1, 1.5, '#4a9a42');
  // autobús escolar
  const bus = group(V(10, 0, 25), INSTI); insti.bus = bus; mesh(new THREE.BoxGeometry(11, 3, 2.8), std('#ffb81c', { r: .4 }), V(0, 2, 0), bus); mesh(new THREE.BoxGeometry(1.6, 1.8, 2.7), std('#ffb81c', { r: .4 }), V(6.2, 1.4, 0), bus);
  for (let k = 0; k < 7; k++) mesh(new THREE.PlaneGeometry(1.1, .9), std('#22303a', { r: .1, m: .5 }), V(-4.3 + k * 1.4, 2.6, 1.41), bus, { cast: false });
  mesh(new THREE.BoxGeometry(11, .15, 2.85), std('#1d1b26'), V(0, 1.6, 0), bus); for (const x of [-3.5, 4]) for (const zz of [1.2, -1.2]) mesh(new THREE.CylinderGeometry(.55, .55, .4, 16), std('#111'), V(x, .55, zz), bus, { rot: [Math.PI / 2, 0, 0] });
  // nubes de bloques
  for (let k = 0; k < 8; k++) { const g = group(V(-60 + k * 17, 32 + rnd(k) * 8, -40 - rnd(k + 2) * 20), INSTI); for (let j = 0; j < 4; j++) mesh(new THREE.BoxGeometry(5 - j * .6, 1.6, 3), std('#ffffff', { r: 1 }), V(j * 2.2 - 3, (j % 2) * .6, 0), g, { cast: false }); }
}
function sceneCalle(lt, d, t, line) {
  put(CALLE, { hazel: false, bolt: false }); for (const c of [dummy, lily, chad, cocinera, ...extras]) { CALLE.add(c.root); c.root.visible = false; }
  const u = clamp(lt / Math.max(1, d)); camAt([lerp(-9, -3, u), lerp(2.2, 3.4, u), lerp(16, 11, u)], [lerp(-2, 0, u), 4, -1], FOV(42)); // se acerca a la ventana encendida
  window.__tinte = [.92, .95, 1.12]; window.__brillo = .5;
}
function sceneInsti(lt, d, t, line) {
  put(INSTI, { hazel: false, bolt: false }); for (const c of [dummy, lily, chad, cocinera, ...extras]) { INSTI.add(c.root); c.root.visible = false; }
  insti.bandera.rotation.y = Math.sin(t * 3) * .25; insti.bus.position.x = 10 - Math.min(lt, 6) * .6;
  // alumnos que llegan andando y Dummy entre ellos con la carta en la mano
  [4, 6, 9, 12, 0, 2].forEach((n, j) => { const c = extras[n]; c.root.visible = true; if (c.cosa) c.cosa.visible = false; const w = walk(t + j, 1);
    poseDummy(c, { t, pos: [-5 + j * 2.1 + (j % 2) * .6, 0, 15 - ((t * 1.1 + j * 2.3) % 12)], yaw: Math.PI, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdL: -w * .5, fwdR: w * .5 }); });
  dummy.root.visible = true; const w = walk(t, 1); poseDummy(dummy, { t, pos: [.6, 0, 12 - lt * 1.1], yaw: Math.PI, legL: w, legR: -w, kneeL: Math.max(0, -w) * .8, kneeR: Math.max(0, w) * .8, fwdR: 1.2, elR: .8, fwdL: -w * .5, mood: 'happy', mouth: 'smile' }); gesto(dummy, 'arriba', 1);
  const u = clamp(lt / Math.max(1, d)); camAt([lerp(4, 2, u), lerp(1.2, 2.4, u), lerp(22, 18, u)], [lerp(.5, 0, u), lerp(5, 3.5, u), 2], FOV(46));
  window.__tinte = [1.06, 1.02, .95];
}

// =====================================================================================
// ELECCIÓN A/B
// =====================================================================================
function sceneEleccion(lt, d, t, line, i) {
  if (line.mesa) { const fk = { ...line, cam: 'mesa', mirar: null, dice: null }; const k0 = CUR.k; CUR.k = 0; sceneMesa(Math.min(lt, .9) + 2, d, t, fk, i); CUR.k = k0;
    camAt([3.9, 1.55, -.6], [3.8, 1.2, -3.1], FOV(40)); } else {
  const fake = { ...line, lily: line.lily || 'nota', chad: line.chad || 'sentado', mirar: 'lily', cam: 'cerca', dice: null }; const k0 = CUR.k; CUR.k = 0;
  sceneComedor(Math.min(lt, .9) + 2, d, t, fake, i); CUR.k = k0;
  camAt([DUMMY_P[0] + .2, 1.9, DUMMY_P[2] + 2.6], [DUMMY_P[0] + .5, 1.55, DUMMY_P[2] - .4], FOV(36)); }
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

// quién puede hablar con su propia voz (herramientas/voces_personajes.py) y a quién enfoca el primer plano
const ALUMNA = extras[17], ALUMNO = extras[19];
const HAB_ = c => ({ o: () => c, head: () => c.head, off: .17, dist: 1.4 });
export { lily, chad, extras, cocinera, persona };
window.CAP_PALABRA = true; // subtítulos: una palabra grande en el centro (como las referencias)
registrar({ dof: { apertura: .0022, max: .007, brillo: .15, vineta: .5 }, SCENES: { comedor: sceneComedor, pasillo: scenePasillo, habitacion: sceneHabitacion, eleccion: sceneEleccion }, insertos: false, planos: true,
  hablantes: { lily: HAB_(lily), chad: HAB_(chad), alumna: HAB_(ALUMNA), alumno: HAB_(ALUMNO) } });
