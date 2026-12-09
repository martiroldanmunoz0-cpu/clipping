// Prueba de personajes (no es un episodio): render.js <dir> --motor prueba. Líneas con escena "galeria" y "vista":
// frente | tres | espalda | cerca | arriba (protagonistas) ; pf | p3 | pe | pl (cabezas: todos los peinados, de frente / 3/4 / espalda / lado)
import { THREE, V, std, mesh, dummy, poseDummy, camAt, put, registrar } from '../nucleo.js';
import { lily, chad, extras, persona } from './escuela.js';
const G = new THREE.Scene(); G.background = new THREE.Color('#9aa3ad');
G.add(new THREE.HemisphereLight('#ffffff', '#777', 1.2)); const s = new THREE.DirectionalLight('#fff', 2.4); s.position.set(3, 6, 5); s.castShadow = true; G.add(s);
mesh(new THREE.PlaneGeometry(30, 30), std('#c8ccd2'), V(0, 0, 0), G, { rot: [-Math.PI / 2, 0, 0], cast: false });
const fila = [extras[3], chad, dummy, lily, extras[7], extras[2]];
const TIPOS = [['coleta', '#5a3220'], ['pincho', '#ffd65a'], ['melena', '#2b1d14'], ['gorra', '#1f6feb'], ['rizos', '#1d1b26'], ['mono', '#a0522d'], ['redecilla', '#fff']];
const pelos = TIPOS.map(([pelo, peloCol], k) => persona({ piel: '#f1c7a4', piel2: '#d79d78', pelo, peloCol, camiseta: '#3d8bff', seed: k }));
function galeria(lt, d, t, line) {
  put(G, { hazel: false, bolt: false }); const v = line.vista || 'frente', P = v[0] === 'p' && v.length === 2;
  for (const c of [...fila, ...pelos]) { G.add(c.root); c.root.visible = false; }
  const m = ['normal', 'happy', 'scared', 'squint'], b = ['smile', 'open', 'o', 'wobbly'];
  const lista = P ? pelos : fila, gira = { pf: 0, p3: .8, pe: Math.PI, pl: Math.PI / 2 }[v] || 0;
  lista.forEach((c, k) => { c.root.visible = true; poseDummy(c, { t, pos: [(k - (lista.length - 1) / 2) * .62, 0, 0], yaw: gira, mood: P ? 'normal' : m[k % 4], mouth: P ? 'smile' : b[k % 4] }); });
  if (P) camAt([0, 1.95, 3.6], [0, 1.9, 0], 40);
  else if (v === 'frente') camAt([0, 1.4, 6.5], [0, 1.15, 0], 42);
  else if (v === 'tres') camAt([3.5, 1.9, 4.5], [0, 1.2, 0], 42);
  else if (v === 'espalda') camAt([-2, 2.2, -4.5], [0, 1.2, 0], 42);
  else if (v === 'arriba') camAt([-.45, 2.9, 1.2], [-.45, 1.9, 0], 40);
  else camAt([-.2, 1.9, 1.6], [-.2, 1.85, 0], 40);
}
registrar({ SCENES: { galeria }, planos: true, insertos: false });
