// Prueba de personajes (no es un episodio): ?ep=prueba → los protagonistas en fila sobre suelo gris.
// timeline: líneas con escena "galeria"; "vista": frente | tres | espalda | cerca
import { THREE, V, std, mesh, dummy, poseDummy, camAt, put, registrar } from '../nucleo.js';
import { lily, chad, extras, cocinera } from './escuela.js';
const G = new THREE.Scene(); G.background = new THREE.Color('#9aa3ad');
G.add(new THREE.HemisphereLight('#ffffff', '#777', 1.2)); const s = new THREE.DirectionalLight('#fff', 2.4); s.position.set(3, 6, 5); s.castShadow = true; G.add(s);
mesh(new THREE.PlaneGeometry(30, 30), std('#c8ccd2'), V(0, 0, 0), G, { rot: [-Math.PI / 2, 0, 0], cast: false });
const fila = [extras[3], chad, dummy, lily, extras[7], extras[2]];
function galeria(lt, d, t, line) {
  put(G, { hazel: false, bolt: false }); fila.forEach(c => { G.add(c.root); c.root.visible = true; });
  const m = ['normal', 'happy', 'scared', 'squint'], b = ['smile', 'open', 'o', 'wobbly'];
  fila.forEach((c, k) => { poseDummy(c, { t, pos: [(k - 2.5) * .9, 0, 0], mood: m[k % 4], mouth: b[k % 4], armR: k === 1 ? .6 : .15, fwdR: k === 3 ? 1.2 : 0 }); if (c.face) { c.face.ceja = ['normal', 'arriba', 'triste', 'enfado'][k % 4]; c.face.rubor = k === 3 ? 1 : 0; } });
  const v = line.vista || 'frente';
  if (v === 'frente') camAt([0, 1.4, 6.5], [0, 1.15, 0], 42);
  else if (v === 'tres') camAt([3.5, 1.9, 4.5], [0, 1.2, 0], 42);
  else if (v === 'espalda') camAt([-2, 2.2, -4.5], [0, 1.2, 0], 42);
  else if (v === 'arriba') camAt([-.45, 2.9, 1.2], [-.45, 1.9, 0], 40);
  else camAt([-.2, 1.9, 1.6], [-.2, 1.85, 0], 40);
}
registrar({ SCENES: { galeria }, planos: true, insertos: false });
