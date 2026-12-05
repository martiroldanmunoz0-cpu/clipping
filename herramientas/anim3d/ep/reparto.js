// Reparto compartido de las historias (escuela.js, burger.js…): pelo, complementos, cosas en la mano y persona().
import { THREE, rnd, V, std, mesh, makeDummy } from '../nucleo.js';
import { HORIZ } from "../nucleo.js";
export const FOV = f => HORIZ ? f : f * 1.3;
// (5 dic.) personajes de BLOQUES: cabeza cilíndrica (centro y .2, radio .205), la cara es una textura (nucleo.js)
export function pelo(c, col, tipo) {
  // (5 dic.) el pelo va en una CARCASA que encaja con la cabeza (antes quedaba por dentro y asomaba la piel por arriba)
  const m = std(col, { r: .72, x: { side: THREE.DoubleSide } }), h = c.head;
  const cima = (y0 = .3, r = .229) => mesh(new THREE.LatheGeometry([[0, .432], [.12, .428], [.19, .405], [.222, .36], [r, .32], [r, y0]].map(([x, y]) => new THREE.Vector2(x, y)), 40), m, V(0, 0, 0), h);
  const nuca = (yA, yB, abre = .62, r = .229) => mesh(new THREE.CylinderGeometry(r, r, yA - yB, 40, 1, true, abre, Math.PI * 2 - abre * 2), m, V(0, (yA + yB) / 2, 0), h);
  const flequillo = (n, y = .32, l = .07) => { for (let k = 0; k < n; k++) { const a = (k / (n - 1) - .5) * 1.25; // mechones de cara, pegados a la frente
    mesh(new THREE.BoxGeometry(.105, l, .035), m, V(Math.sin(a) * .222, y - (k % 2) * .012, Math.cos(a) * .222), h, { rot: [.12, a, (k - (n - 1) / 2) * -.1] }); } };
  if (tipo === 'coleta') {
    cima(); nuca(.32, .1, .9); flequillo(5, .325, .075);
    for (const sd of [-1, 1]) mesh(new THREE.BoxGeometry(.05, .24, .09), m, V(sd * .215, .19, .1), h, { rot: [0, 0, sd * .05] }); // mechones a los lados de la cara
    mesh(new THREE.SphereGeometry(.075, 14, 10), m, V(0, .34, -.235), h);
    mesh(new THREE.CapsuleGeometry(.07, .28, 6, 12), m, V(0, .15, -.29), h, { rot: [.28, 0, 0], scale: [1.1, 1, .85] });
    const lazo = std('#e0233f', { r: .4 }); for (const sd of [-1, 1]) mesh(new THREE.ConeGeometry(.055, .11, 4), lazo, V(sd * .065, .36, -.26), h, { rot: [0, 0, sd * Math.PI / 2] });
    mesh(new THREE.BoxGeometry(.04, .04, .04), lazo, V(0, .36, -.26), h);
  } else if (tipo === 'pincho') {
    cima(); nuca(.32, .16, .9);
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = k % 2 ? .12 : .17; // pinchos que salen de la carcasa
      mesh(new THREE.ConeGeometry(.055, .17, 5), m, V(Math.sin(a) * r, .43 - r * .25, Math.cos(a) * r), h, { rot: [Math.cos(a) * .7, 0, -Math.sin(a) * .7] }); }
    mesh(new THREE.ConeGeometry(.06, .18, 5), m, V(0, .47, 0), h);
    for (let k = 0; k < 4; k++) { const a = (k / 3 - .5) * 1.1; mesh(new THREE.ConeGeometry(.05, .14, 4), m, V(Math.sin(a) * .2, .35, Math.cos(a) * .2), h, { rot: [1.25, a, 0] }); } // flequillo en punta
  } else if (tipo === 'gorra') {
    const g = std(col, { r: .6, x: { side: THREE.DoubleSide } });
    mesh(new THREE.LatheGeometry([[0, .44], [.12, .435], [.19, .41], [.224, .365], [.231, .3], [.231, .29]].map(([x, y]) => new THREE.Vector2(x, y)), 40), g, V(0, 0, 0), h);
    mesh(new THREE.CylinderGeometry(.17, .17, .02, 24, 1, false, -Math.PI / 2, Math.PI), g, V(0, .3, .16), h, { rot: [-.1, 0, 0], scale: [1, 1, .9] });
    mesh(new THREE.CylinderGeometry(.03, .03, .02, 12), g, V(0, .445, 0), h); mesh(new THREE.BoxGeometry(.07, .035, .01), std('#ffffff'), V(0, .37, .222), h, { rot: [-.35, 0, 0] });
    nuca(.29, .18, 1.2, .226); // pelo que asoma por detrás
  } else if (tipo === 'melena') {
    cima(); nuca(.32, -.13, .62); flequillo(6, .33, .085);
  } else if (tipo === 'rizos') {
    cima(.28, .232); nuca(.3, .14, .95, .232);
    for (let k = 0; k < 26; k++) { const a = k / 18 * Math.PI * 2, y = k < 18 ? .33 + (k % 2) * .05 : .43, r = k < 18 ? .215 : .11;
      mesh(new THREE.SphereGeometry(.068, 10, 8), m, V(Math.sin(a) * r, y, Math.cos(a) * r), h); }
  } else if (tipo === 'mono') { // moño
    cima(); nuca(.32, .1, .95); flequillo(4, .33, .06); mesh(new THREE.SphereGeometry(.1, 16, 12), m, V(0, .45, -.1), h);
  } else if (tipo === 'redecilla') { // la cocinera
    mesh(new THREE.LatheGeometry([[0, .44], [.13, .435], [.2, .41], [.232, .35], [.235, .26]].map(([x, y]) => new THREE.Vector2(x, y)), 40), std('#f4f4f8', { r: .9, x: { transparent: true, opacity: .92, side: THREE.DoubleSide } }), V(0, 0, 0), h);
  }
}
export function ropa(c, o) { // la ropa ya va en la textura del cuerpo (vestir); aquí solo los complementos
  if (o.capucha) mesh(new THREE.BoxGeometry(.36, .12, .12), std(o.camiseta, { r: .85 }), V(0, .83, -.1), c.torso, { rot: [.3, 0, 0] });
  if (o.gafas) { const g = std('#1d1b26', { r: .3 }); for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.047, .009, 8, 20), g, V(s * .062, .212, .207), c.head); mesh(new THREE.BoxGeometry(.04, .01, .01), g, V(0, .22, .212), c.head); }
  if (o.mochila) { const m = std(o.mochila, { r: .6 }); mesh(new THREE.BoxGeometry(.36, .5, .16), m, V(0, .42, -.2), c.torso); mesh(new THREE.BoxGeometry(.26, .18, .06), m, V(0, .3, -.3), c.torso);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.04, .66, .02), std('#1d1b26'), V(s * .12, .45, .115), c.torso); }
  if (o.delantal) mesh(new THREE.BoxGeometry(.38, .74, .02), std(o.delantal, { r: .7 }), V(0, .32, .12), c.torso);
}
function cara() {} // cejas y mofletes van dibujados en la cara (nucleo.js)
export function gesto(c, ceja = 'normal', rubor = 0) { if (c.face) { c.face.ceja = ceja; c.face.rubor = rubor; } }
// cosas que se llevan en la mano
export const PIZZA = (() => { const g = new THREE.Group(); const m = mesh(new THREE.CylinderGeometry(.14, .14, .025, 3), std('#ffc94d', { r: .7 }), V(0, 0, 0), g, { rot: [Math.PI / 2, 0, 0] });
  for (let k = 0; k < 3; k++) mesh(new THREE.CylinderGeometry(.022, .022, .03, 12), std('#c8322a', { r: .6 }), V(-.02 + k * .03, -.03 + (k % 2) * .05, 0), g, { rot: [Math.PI / 2, 0, 0] });
  mesh(new THREE.BoxGeometry(.2, .03, .035), std('#c98a3a'), V(0, .075, 0), g); return g; })();
export function prop(c, tipo) {
  let g;
  if (tipo === 'pizza') g = PIZZA.clone();
  else if (tipo === 'leche') { g = new THREE.Group(); mesh(new THREE.BoxGeometry(.08, .12, .08), std('#ffffff'), V(0, 0, 0), g); mesh(new THREE.BoxGeometry(.081, .05, .081), std('#3a7be0'), V(0, -.02, 0), g); mesh(new THREE.ConeGeometry(.06, .05, 4), std('#ffffff'), V(0, .085, 0), g, { rot: [0, Math.PI / 4, 0] }); }
  else if (tipo === 'movil') { g = new THREE.Group(); mesh(new THREE.BoxGeometry(.075, .14, .012), std('#1d1b26', { r: .3 }), V(0, 0, 0), g);
    mesh(new THREE.PlaneGeometry(.065, .125), std('#58e1ff', { x: { emissive: new THREE.Color('#58e1ff'), emissiveIntensity: .9 } }), V(0, 0, .007), g, { cast: false });
    g.rec = mesh(new THREE.SphereGeometry(.01, 8, 6), std('#ff2a2a', { x: { emissive: new THREE.Color('#ff2a2a'), emissiveIntensity: 2 } }), V(.02, .05, -.008), g, { cast: false }); }
  else if (tipo === 'manzana') { g = new THREE.Group(); mesh(new THREE.SphereGeometry(.06, 14, 10), std('#d8312a', { r: .3 }), V(0, 0, 0), g); mesh(new THREE.CylinderGeometry(.006, .006, .04, 6), std('#5a3a1a'), V(0, .06, 0), g); }
  else if (tipo === 'bandeja') { g = new THREE.Group(); mesh(new THREE.BoxGeometry(.55, .03, .38), std('#ff8f3a', { r: .5 }), V(0, 0, 0), g); const p = PIZZA.clone(); p.rotation.x = -Math.PI / 2; p.position.set(-.1, .03, 0); g.add(p);
    mesh(new THREE.BoxGeometry(.07, .1, .07), std('#ffffff'), V(.15, .06, .05), g); mesh(new THREE.SphereGeometry(.05, 12, 8), std('#7ad36a'), V(.14, .05, -.1), g); }
  else if (tipo === 'cazo') { g = new THREE.Group(); mesh(new THREE.CylinderGeometry(.008, .008, .45, 6), std('#c9ced6', { m: .9, r: .2 }), V(0, -.2, 0), g); mesh(new THREE.SphereGeometry(.06, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std('#c9ced6', { m: .9, r: .2 }), V(0, -.43, 0), g); }
  c.armR.hand.add(g); return g;
}

// ---- reparto ----
export function persona(o) {
  const c = makeDummy({ col: o.piel, dark: o.piel2, target: false, cap: false, ...o, camiseta: o.camiseta || '#ffffff' }); pelo(c, o.peloCol, o.pelo); ropa(c, o);
  c.ph = rnd(o.seed || 1) * 6; return c;
}
