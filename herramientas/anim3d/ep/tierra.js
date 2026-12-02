// Episodio 002 — "What If You Fell Through the Center of the Earth?" (largo, 16:9)
// Escenas: lab, corte (la Tierra cortada), tunel (caída por cada capa), centro, globo, oceano, estudio.
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, TX, INK, WHITE, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  S, put, camAt, screen, snowPoints, registrar, pick, HORIZ } from '../nucleo.js';
import { sceneLab, sceneEstudio, FOTOS, txt, circ, OCEANO, updOcean, splash, casco } from '../entornos.js';

// ---------- textura de la Tierra (continentes aproximados, equirectangular) ----------
const CONT = [
  [[-168, 65], [-140, 70], [-95, 72], [-80, 63], [-60, 55], [-52, 47], [-70, 43], [-76, 35], [-81, 25], [-97, 26], [-97, 18], [-87, 15], [-78, 8], [-85, 10], [-105, 20], [-117, 32], [-124, 40], [-124, 48], [-135, 58], [-150, 60], [-165, 55]],
  [[-50, 60], [-20, 70], [-25, 82], [-60, 82], [-73, 77]],
  [[-78, 8], [-60, 10], [-50, 0], [-35, -5], [-38, -15], [-48, -25], [-58, -35], [-65, -42], [-68, -55], [-74, -50], [-72, -30], [-70, -18], [-81, -5], [-80, 2]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [0, 50], [8, 54], [10, 58], [5, 62], [15, 69], [28, 71], [40, 67], [45, 45], [30, 41], [26, 38], [22, 37], [12, 38], [10, 44], [3, 42], [0, 38]],
  [[-6, 50], [2, 51], [0, 58], [-5, 58]],
  [[-17, 15], [-17, 21], [-10, 30], [-5, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [42, -2], [40, -15], [35, -25], [20, -35], [18, -30], [12, -17], [13, -5], [9, 4], [-8, 4], [-14, 8]],
  [[26, 40], [36, 36], [48, 30], [57, 25], [67, 25], [73, 20], [77, 8], [80, 15], [90, 22], [98, 16], [103, 2], [106, 10], [109, 20], [122, 30], [122, 40], [130, 43], [142, 47], [143, 53], [160, 60], [180, 66], [180, 72], [140, 73], [100, 78], [70, 73], [60, 68], [45, 67], [40, 67], [45, 45], [40, 41]],
  [[114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38], [131, -31], [115, -34]],
  [[173, -35], [178, -38], [175, -41.5]], [[172, -40.5], [174.3, -41.3], [171, -44], [167, -46.3], [169, -46.7]],
  [[44, -12], [50, -15], [47, -25], [44, -22]], [[130, 31], [141, 36], [142, 43], [136, 35]],
  [[95, 5], [105, -6], [115, -8], [118, 0], [110, 2]], [[-180, -70], [180, -70], [180, -90], [-180, -90]],
];
const earthTex = canvasTex(2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a5fa8'); gr.addColorStop(.5, '#2f74c2'); gr.addColorStop(1, '#2a5fa8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const P = ([lo, la]) => [(lo + 180) / 360 * w, (90 - la) / 180 * h];
  CONT.forEach((c, k) => { g.beginPath(); c.forEach((p, j) => { const [x, y] = P(p); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
    g.fillStyle = k === 1 || k === 13 ? '#eef4f8' : '#4f8f43'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(240,230,180,.5)'; g.stroke(); });
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? '255,255,255' : '0,0,0'},${.05 * rnd(i + 1)})`; g.fillRect(rnd(i + 2) * w, rnd(i + 3) * h, 6, 6); }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 0, w, h * .045);
});
export function lonlat(lo, la, r) { const ph = (lo + 180) / 180 * Math.PI, th = (90 - la) / 180 * Math.PI; return V(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(ph) * Math.sin(th) * r); }

// ---------- LA TIERRA CORTADA ----------
const CORTE = new THREE.Scene();
const RK = [[0, 2.0], [35, 1.93], [410, 1.871], [660, 1.793], [2890, 1.093], [5150, .383], [6371, 0]];
function radioDe(km) { // profundidad (km) → posición en el eje Y (0..12742 = de polo a polo)
  const k = Math.min(km, 6371); let r = 0;
  for (let j = 1; j < RK.length; j++) if (k <= RK[j][0]) { const [a, ra] = RK[j - 1], [b, rb] = RK[j]; r = ra + (rb - ra) * (k - a) / (b - a); break; }
  if (km <= 6371) return r; return -radioDe(12742 - km);
}
const LAYERS = [ // clave, radio exterior, radio interior, color, emisivo, nombre
  ['corteza', 2.0, 1.93, '#8a6a4a', 0, 'CRUST'], ['manto', 1.93, 1.871, '#d9632b', .15, 'UPPER MANTLE'], ['transicion', 1.871, 1.793, '#5f78c9', .15, 'TRANSITION ZONE'],
  ['mantoinf', 1.793, 1.093, '#b03a22', .2, 'LOWER MANTLE'], ['nucleoext', 1.093, .383, '#ffa62b', .8, 'OUTER CORE'], ['nucleoint', .383, 0, '#fff2b0', 1.2, 'INNER CORE'],
];
const earth = group(V(0, 0, 0), CORTE), faceMats = {};
{
  CORTE.background = new THREE.Color('#070a18');
  const st = snowPoints(2500, .06, '#ffffff', CORTE); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) - .5, rnd(i + 2) - .5).normalize().multiplyScalar(80 + rnd(i + 3) * 40); p.setXYZ(i, v.x, v.y, v.z); }
  CORTE.add(new THREE.AmbientLight('#ffffff', .55));
  const sun = new THREE.DirectionalLight('#fff4e6', 2.2); sun.position.set(6, 5, 8); CORTE.add(sun);
  const rim = new THREE.DirectionalLight('#8fb8ff', 1.2); rim.position.set(-6, 2, -4); CORTE.add(rim);
  mesh(new THREE.SphereGeometry(2.0, 64, 40, Math.PI, Math.PI * 1.5), new THREE.MeshStandardMaterial({ map: earthTex, roughness: .7 }), V(0, 0, 0), earth);
  mesh(new THREE.SphereGeometry(2.04, 48, 32, Math.PI, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color: '#bfe0ff', transparent: true, opacity: .12, roughness: 1, depthWrite: false }), V(0, 0, 0), earth, { cast: false });
  for (const [k, ro, ri, c, e] of LAYERS) {
    const m = new THREE.MeshStandardMaterial({ color: c, roughness: .8, emissive: c, emissiveIntensity: e, side: THREE.DoubleSide }); faceMats[k] = m;
    const tex = canvasTex(256, 256, (g, w, h) => noise(g, w, h, '#ffffff', 1500, .25, 2)); m.map = tex;
    mesh(new THREE.RingGeometry(ri, ro, 64, 1, -Math.PI / 2, Math.PI), m, V(0, 0, 0), earth, { cast: false });
    mesh(new THREE.RingGeometry(ri, ro, 64, 1, -Math.PI / 2, Math.PI), m, V(0, 0, 0), earth, { rot: [0, -Math.PI / 2, 0], cast: false });
    if (k !== 'nucleoint') mesh(new THREE.SphereGeometry(ri + .002, 48, 32, Math.PI, Math.PI * 1.5), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e * .6, roughness: .9 }), V(0, 0, 0), earth, { cast: false });
  }
  CORTE.userData.inner = mesh(new THREE.SphereGeometry(.38, 40, 28), new THREE.MeshStandardMaterial({ color: '#fff2b0', emissive: '#ffe08a', emissiveIntensity: 1.1,
    map: canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8b04a'; g.fillRect(w * .45, 0, w * .1, h); }) }), V(0, 0, 0), earth, { cast: false });
  // túnel / agujero
  CORTE.userData.hole = mesh(new THREE.CylinderGeometry(.03, .03, 1, 10), std('#05040a', { r: 1 }), V(0, 0, 0), earth, { cast: false });
  // flechas (convección / presión)
  CORTE.userData.arrows = []; const am = std('#ffffff', { x: { emissive: '#ffffff', emissiveIntensity: .6 } });
  for (let i = 0; i < 16; i++) CORTE.userData.arrows.push(mesh(new THREE.ConeGeometry(.08, .22, 10), am, V(0, 0, 0), earth, { cast: false }));
  // manchas (LLVP)
  CORTE.userData.blobs = [[1.0, -.62, .03, 0], [.03, -.62, 1.0, -Math.PI / 2]].map(([x, y, z, ry]) => mesh(new THREE.SphereGeometry(.28, 24, 16), std('#5a0f0a', { x: { emissive: '#ff3a1a', emissiveIntensity: .5 } }), V(x, y, z), earth, { scale: [1.4, .5, .35], rot: [0, ry, -.5], cast: false }));
  // campo magnético
  CORTE.userData.field = group(V(0, 0, 0), CORTE); const fm = new THREE.MeshBasicMaterial({ color: '#58e1ff', transparent: true, opacity: .55 });
  for (let a = 0; a < 8; a++) for (const L of [3.2, 4.6, 6.4]) { const pts = [];
    for (let th = .25; th < Math.PI - .24; th += .05) { const r = L * Math.sin(th) ** 2; pts.push(V(Math.cos(a / 8 * Math.PI * 2) * r * Math.sin(th), r * Math.cos(th), Math.sin(a / 8 * Math.PI * 2) * r * Math.sin(th))); }
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .02, 5), fm, V(0, 0, 0), CORTE.userData.field, { cast: false }); }
  CORTE.userData.wind = snowPoints(500, .08, '#ffd27a', CORTE);
  CORTE.userData.dots = snowPoints(500, .05, '#8fd8ff', earth); // agua / remolino
  // manzana
  const ap = group(V(3.6, -.3, -.6), CORTE); CORTE.userData.apple = ap;
  mesh(new THREE.SphereGeometry(1.1, 40, 28), std('#d4243a', { r: .35 }), V(0, 0, 0), ap, { scale: [1, .92, 1] });
  mesh(new THREE.CylinderGeometry(.04, .05, .45, 8), std('#5a3a1a'), V(0, 1.1, 0), ap, { rot: [0, 0, .2] });
  mesh(new THREE.SphereGeometry(.22, 12, 8), std('#4f9a3c'), V(.25, 1.15, 0), ap, { scale: [1.6, .3, .8], rot: [0, 0, -.4] });
  // luna y planeta Theia
  CORTE.userData.moon = mesh(new THREE.SphereGeometry(.545, 40, 28), std('#bdbdc4', { r: .95, x: { map: canvasTex(256, 128, (g, w, h) => { noise(g, w, h, '#c4c4cc', 1500, .2, 3); for (let i = 0; i < 30; i++) circ(g, rnd(i) * w, rnd(i + 1) * h, 3 + rnd(i + 2) * 10, 'rgba(90,90,100,.35)'); }) } }), V(0, 0, 0), CORTE);
  CORTE.userData.theia = mesh(new THREE.SphereGeometry(1.0, 40, 28), std('#8a7a6a', { r: .9 }), V(0, 0, 0), CORTE);
  CORTE.userData.debris = snowPoints(600, .07, '#ffb35a', CORTE);
  // dummy en miniatura lo pone la escena; marcador brillante para que se vea siempre
  CORTE.userData.marker = mesh(new THREE.SphereGeometry(.05, 16, 12), std('#ffcc1f', { x: { emissive: '#ffcc1f', emissiveIntensity: 2 } }), V(0, 0, 0), earth, { cast: false });
}
let lastProf = 0;
function prevProf(L, i) { for (let j = i - 1; j >= 0; j--) if (L[j].prof != null) return L[j].prof; return 0; }
const ARROW_UP = V(0, 1, 0);
function sceneCorte(lt, d, t, line, i) {
  put(CORTE, { hazel: false, bolt: false }); casco(false);
  const U = CORTE.userData, ex = line.extra || '', k = clamp(lt / d), L = window.__TL.lineas;
  earth.rotation.set(0, 0, 0); earth.position.set(0, 0, 0); earth.visible = true; earth.scale.setScalar(1);
  for (const [key] of LAYERS) { faceMats[key].emissiveIntensity = LAYERS.find(l => l[0] === key)[4] + (line.resalta === key ? .45 + Math.sin(t * 6) * .3 : 0); }
  U.inner.rotation.y = ex === 'giroint' ? t * 1.5 : 0;
  // posición de Dummy
  const p0 = ex === 'tunel' ? prevProf(L, i) : (line.prof ?? 0), p1 = line.prof ?? 0;
  let prof = lerp(p0, p1, ease(k)), side = 0;
  if (ex === 'pendulo') prof = 6371 - Math.cos(t * 2.2) * 6371;
  if (ex === 'rotacion') { prof = lerp(0, 3000, ease(k)); side = ease(k) * .35; earth.rotation.y = t * .6; }
  const y = radioDe(prof);
  U.marker.position.set(side, y, 0);
  const through = ex === 'tunel' || ex === 'pendulo' || ex === 'rotacion';
  U.hole.visible = prof > 1 || through; const top = 2.0, bot = through ? -2.0 : y;
  U.hole.scale.set(1, Math.max(.001, top - bot), 1); U.hole.position.set(0, (top + bot) / 2, 0);
  const mini = ['zoomcorteza', 'erupcion'].includes(ex) ? .02 : .1;
  poseDummy(dummy, { t, pos: [side + .12, y - mini * .9, .12], s: mini, yaw: .8, mood: 'scared', mouth: 'o', armL: 2.6, armR: 2.6 });
  dummy.root.visible = ex !== 'campo' && ex !== 'theia';
  // extras
  U.arrows.forEach(a => a.visible = false); U.blobs.forEach(b => b.visible = ex === 'manchas'); U.field.visible = ex === 'campo'; U.wind.visible = ex === 'campo';
  U.apple.visible = ex === 'manzana'; U.moon.visible = ex === 'luna' || (ex === 'theia' && k > .55); U.theia.visible = false; U.debris.visible = false; U.dots.visible = false;
  if (ex === 'conveccion') U.arrows.forEach((a, j) => { const cell = j % 4, s = t * .6 + j * 1.57, cx = 1.45 * Math.sin(.6 + cell * .7), cy = 1.45 * Math.cos(.6 + cell * .7), rr = .26;
    const px = cx + Math.cos(s) * rr, py = cy + Math.sin(s) * rr, tx = -Math.sin(s), ty = Math.cos(s); a.visible = true;
    if (j < 8) { a.position.set(px, py, .02); a.quaternion.setFromUnitVectors(ARROW_UP, V(tx, ty, 0)); } else { a.position.set(.02, py, px); a.quaternion.setFromUnitVectors(ARROW_UP, V(0, ty, tx)); } });
  if (ex === 'presion') U.arrows.slice(0, 10).forEach((a, j) => { const an = j / 10 * Math.PI * 2, r = .32 + Math.sin(t * 6) * .05; a.visible = true;
    const dir = V(Math.cos(an), Math.sin(an), 0); a.position.set(dir.x * r + .02, y + dir.y * r, .25 + dir.x * .05); a.quaternion.setFromUnitVectors(ARROW_UP, dir.clone().negate()); });
  if (ex === 'agua' || ex === 'remolino') { U.dots.visible = true; const P = U.dots.geometry.attributes.position, [ri, ro] = ex === 'agua' ? [1.80, 1.865] : [.42, 1.06];
    U.dots.material.color.set(ex === 'agua' ? '#7fd8ff' : '#fff0a0');
    for (let j = 0; j < P.count; j++) { const r = ri + rnd(j) * (ro - ri), a = rnd(j + 1) * Math.PI + (ex === 'remolino' ? t * (1.5 - r) : 0), face = j % 2;
      const u = r * Math.sin(a), v = r * Math.cos(a); face ? P.setXYZ(j, u, v, .015) : P.setXYZ(j, .015, v, u); } P.needsUpdate = true; }
  if (ex === 'campo') { const P = U.wind.geometry.attributes.position;
    for (let j = 0; j < P.count; j++) { let x = -16 + ((rnd(j) * 30 + t * 6) % 30), yy = (rnd(j + 1) - .5) * 14, z = (rnd(j + 2) - .5) * 10; const r = Math.hypot(x, yy, z);
      if (x > -8 && r < 7) { const push = (7 - r) * .8; yy += Math.sign(yy || 1) * push; z += Math.sign(z || 1) * push * .5; } P.setXYZ(j, x, yy, z); } P.needsUpdate = true; }
  if (ex === 'theia') { const hit = 2.2, kk = lt; earth.visible = true; earth.rotation.y = t * .2;
    if (kk < hit) { U.theia.visible = true; const f = kk / hit; U.theia.position.set(lerp(-9, -2.3, f * f), lerp(5, 1.1, f * f), lerp(-3, -.6, f * f)); }
    else { U.debris.visible = true; const P = U.debris.geometry.attributes.position, e = kk - hit;
      for (let j = 0; j < P.count; j++) { const v = V(rnd(j) - .5, rnd(j + 1) - .5, rnd(j + 2) - .5).normalize(); const r = 2 + e * (1 + rnd(j + 3) * 2.5); P.setXYZ(j, -1.8 + v.x * r, 1 + v.y * r, -.4 + v.z * r); } P.needsUpdate = true;
      U.moon.position.set(lerp(-2.5, 4.2, clamp(e / 3)), lerp(1.6, 2.4, clamp(e / 3)), lerp(-.5, -2, clamp(e / 3))); }
    if (kk > hit && kk < hit + .2) { ctx.fillStyle = `rgba(255,240,210,${1 - (kk - hit) * 5})`; ctx.fillRect(0, 0, W, H); } }
  if (ex === 'luna') U.moon.position.set(1.15, -1.35, 1.6);
  // cámara
  const ang = .785 + (pick(i, [-.55, -.4, .45]) + Math.sin(t * .15) * .1) + (ex === 'giro' ? lt * .12 : 0);
  let dist = 6.4, cy = 1.3, look = [0, 0, 0], fov = 40;
  if (ex === 'zoom') { dist = lerp(16, 6.4, easeOut(k * 1.3)); }
  if (ex === 'zoomcorteza' || ex === 'erupcion') { camAt([lerp(1.4, .9, k), 2.4, lerp(1.4, .9, k)], [.12, 1.88, .12], 34); }
  else {
    if (ex === 'campo') dist = 18; if (ex === 'theia') dist = 13; if (ex === 'manzana') { dist = 9; look = [1.6, 0, -.2]; }
    if (ex === 'luna') { dist = 5; look = [.5, -.8, .6]; }
    if (ex === 'presion' || (line.resalta === 'nucleoint' && ex !== 'luna')) { dist = 4.2; look = [0, y * .6, 0]; }
    if (ex === 'tunel' || ex === 'pendulo' || ex === 'rotacion') { dist = 6.8; cy = .4; }
    camAt([Math.sin(ang) * dist + look[0], cy + look[1] + dist * .12, Math.cos(ang) * dist + look[2]], look, fov);
  }
  // etiquetas
  const lab = (key) => { const Ly = LAYERS.find(l => l[0] === key); if (!Ly) return; const rm = (Ly[1] + Ly[2]) / 2, a = key === 'nucleoint' ? 2.4 : 2.0;
    const tmp = new THREE.Object3D(); tmp.position.set(rm * Math.sin(a), rm * Math.cos(a), .02); earth.add(tmp); const [sx, sy] = screen(tmp); earth.remove(tmp);
    bigText(Ly[5], clamp(sx, 260, W - 260), sy, 48, '#fff', clamp(lt * 3)); };
  if (line.resalta && !['zoomcorteza', 'erupcion', 'manzana'].includes(ex)) lab(line.resalta);
  if (ex === 'zoomcorteza' || ex === 'erupcion') { bigText(ex === 'erupcion' ? 'DIAMONDS ↑' : 'CRUST', W * .72, H * .42, 70, C.yellow, clamp(lt * 3)); bigText(ex === 'erupcion' ? '150 KM' : '7–35 KM', W * .72, H * .54, 56, '#fff', clamp(lt * 3 - .5)); }
  if (ex === 'manzana') { const [ax, ay] = screen(U.apple, [0, 1.5, 0]); bigText('SKIN', ax, ay, 60, '#fff', clamp(lt * 3)); const tmp = new THREE.Object3D(); tmp.position.set(0, 2.5, 0); CORTE.add(tmp); const [ex2, ey2] = screen(tmp); CORTE.remove(tmp); bigText('CRUST', ex2, ey2, 60, C.yellow, clamp(lt * 3)); }
  if (ex === 'manchas') { bigText('AFRICA', W * .66, H * .66, 44, '#ffb0a0', clamp(lt * 2)); bigText('PACIFIC', W * .36, H * .66, 44, '#ffb0a0', clamp(lt * 2)); }
  if (ex === 'luna') { bigText('MOON', W * .73, H * .62, 54, '#fff', clamp(lt * 3)); }
  if (ex === 'campo') bigText('MAGNETIC FIELD', W / 2, H * .85, 60, '#58e1ff', clamp(lt * 2));
  if (ex === 'barra') { const x = W - 250, y0 = 230, hh = 640, f = .002; ctx.save(); ctx.globalAlpha = clamp(lt * 3);
    ctx.fillStyle = 'rgba(20,18,30,.8)'; ctx.fillRect(x - 10, y0 - 10, 80, hh + 20); ctx.fillStyle = '#2f3550'; ctx.fillRect(x, y0, 60, hh); ctx.fillStyle = C.yellow; ctx.fillRect(x, y0, 60, Math.max(3, hh * f * easeOut(k * 2)));
    ctx.restore(); bigText('SURFACE', x + 30, y0 - 45, 30, '#fff', clamp(lt * 3)); bigText('CENTER', x + 30, y0 + hh + 45, 30, '#fff', clamp(lt * 3)); }
  if (ex === 'rotacion') { bigText('1,600 KM/H →', W * .5, H * .16, 54, '#fff', clamp(lt * 2)); }
}

// ---------- EL TÚNEL (caída por las capas) ----------
const TUN = new THREE.Scene();
const CAPAS = { // color de roca, niebla, calor (0..1), velocidad de caída
  suelo: ['#7a5a3c', '#1a120a', 0, 1.2], corteza: ['#8b8580', '#141210', .05, 2], mina: ['#8b7560', '#1a120a', .25, 2], moho: ['#6f7a5a', '#121410', .2, 2],
  manto: ['#c86a3a', '#3a1206', .55, 2.4], diamantes: ['#a85a3a', '#2a0e06', .5, .6], transicion: ['#5a6aa8', '#0e1430', .5, 1.6], mantoinf: ['#9a2a18', '#3a0804', .75, 2],
  borde: ['#7a2010', '#3a0804', .8, 1], nucleoext: ['#ff9a2a', '#5a2a04', 1, 0], nucleoint: ['#fff0c0', '#8a6a2a', 1, 0], vacio: ['#c8ccd8', '#0a0c14', 0, 8],
};
const tunM = new THREE.MeshStandardMaterial({ map: TX.rock, roughness: .95, side: THREE.BackSide });
const tun = {};
{
  TUN.fog = new THREE.Fog('#120a06', 6, 26); TUN.background = new THREE.Color('#120a06');
  tun.wall = mesh(new THREE.CylinderGeometry(3.4, 3.4, 60, 48, 30, true), tunM, V(0, 0, 0), TUN, { cast: false });
  tun.amb = new THREE.AmbientLight('#ffffff', .35); TUN.add(tun.amb);
  tun.heat = new THREE.PointLight('#ff5a1a', 0, 30, 1.5); tun.heat.position.set(0, -6, 0); TUN.add(tun.heat);
  const spot = new THREE.SpotLight('#d8f6ff', 40, 16, .6, .5, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); TUN.add(spot); TUN.add(spot.target); tun.spot = spot;
  const fill = new THREE.PointLight('#ffcfa0', 7, 12); fill.position.set(0, 1.5, 2.5); TUN.add(fill);
  tun.rings = []; for (let i = 0; i < 12; i++) tun.rings.push(mesh(new THREE.TorusGeometry(3.35, .16 + rnd(i) * .12, 6, 48), new THREE.MeshStandardMaterial({ map: TX.rock, roughness: 1 }), V(0, 0, 0), TUN, { rot: [Math.PI / 2, 0, rnd(i)], cast: false }));
  // objetos incrustados en la pared (cambian según la capa)
  const mk = (n, geo, mat) => { const a = []; for (let i = 0; i < n; i++) a.push(mesh(geo, mat, V(0, 0, 0), TUN, { cast: false })); return a; };
  tun.roots = mk(16, new THREE.CylinderGeometry(.03, .015, 1.6, 6), std('#3a2414', { r: 1 }));
  tun.worms = mk(6, new THREE.CapsuleGeometry(.05, .3, 4, 8), std('#e88a9a', { r: .5 }));
  tun.pipes = mk(3, new THREE.CylinderGeometry(.14, .14, 3, 12), new THREE.MeshStandardMaterial({ map: TX.rust, roughness: .8, metalness: .3 }));
  tun.beams = mk(8, new THREE.BoxGeometry(.25, 2.4, .25), std('#6a4b2a', { r: .9 }));
  tun.lamps = mk(8, new THREE.SphereGeometry(.1, 10, 8), std('#ffd890', { x: { emissive: '#ffb84a', emissiveIntensity: 3 } }));
  tun.diam = mk(18, new THREE.OctahedronGeometry(.16), new THREE.MeshPhysicalMaterial({ color: '#e8fbff', roughness: .02, metalness: .1, emissive: '#bff4ff', emissiveIntensity: .6 }));
  tun.crys = mk(22, new THREE.OctahedronGeometry(.28), std('#3f62ff', { r: .15, m: .2, x: { emissive: '#2a46ff', emissiveIntensity: .9 } }));
  tun.hex = mk(20, new THREE.CylinderGeometry(.3, .3, 1.4, 6), std('#fff6d0', { r: .3, m: .6, x: { emissive: '#ffd070', emissiveIntensity: 1 } }));
  tun.strips = mk(12, new THREE.BoxGeometry(.08, 3, .08), std('#9ff', { x: { emissive: '#58e1ff', emissiveIntensity: 3 } }));
  tun.mohoRing = mesh(new THREE.TorusGeometry(3.3, .1, 8, 64), std('#bfffd0', { x: { emissive: '#5dff9a', emissiveIntensity: 2 } }), V(0, 0, 0), TUN, { rot: [Math.PI / 2, 0, 0], cast: false });
  const liq = canvasTex(512, 512, (g, w, h) => { noise(g, w, h, '#ffb030', 4000, .3, 4); for (let i = 0; i < 60; i++) circ(g, rnd(i) * w, rnd(i + 1) * h, 10 + rnd(i + 2) * 40, 'rgba(255,240,180,.35)'); }, [3, 3]);
  tun.floor = mesh(new THREE.CircleGeometry(3.4, 48), new THREE.MeshStandardMaterial({ map: liq, emissive: '#ff8a1a', emissiveMap: liq, emissiveIntensity: 1.3, roughness: .3, metalness: .6 }), V(0, 0, 0), TUN, { rot: [-Math.PI / 2, 0, 0], cast: false });
  tun.embers = snowPoints(600, .06, '#ffb35a', TUN);
  tun.drops = mk(6, new THREE.SphereGeometry(.04, 8, 6), std('#7fd8ff', { x: { emissive: '#3fb8ff', emissiveIntensity: .8 } }));
  tun.pocket = mk(5, new THREE.OctahedronGeometry(.07), new THREE.MeshPhysicalMaterial({ color: '#e8fbff', roughness: .02, emissive: '#bff4ff', emissiveIntensity: .6 }));
}
function wallItems(arr, depth, speed, r, fn) { arr.forEach((o, i) => { const a = rnd(i * 3.1) * Math.PI * 2, base = rnd(i * 5.7) * 30;
  const y = ((base - depth * speed) % 30 + 30) % 30 - 15; o.visible = true; o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); fn && fn(o, i, a); }); }
function sceneTunel(lt, d, t, line, i) {
  put(TUN, { hazel: false }); casco(false);
  const capa = line.capa || 'corteza', [col, fog, heat, spd] = CAPAS[capa] || CAPAS.corteza, ac = line.accion || 'caer', k = clamp(lt / d);
  const depth = t * spd; TX.rock.offset.y = depth * .35;
  tunM.color.set(col); tunM.map = capa === 'vacio' ? null : TX.rock; tunM.metalness = capa === 'vacio' ? .7 : 0; tunM.roughness = capa === 'vacio' ? .3 : .95; tunM.needsUpdate = true;
  tunM.emissive = capa === 'vacio' ? new THREE.Color('#3a4a66') : new THREE.Color('#ff3300').multiplyScalar(heat * .4);
  TUN.fog.color.set(fog); TUN.background = TUN.fog.color; tun.heat.intensity = heat * 60; tun.amb.intensity = capa === 'nucleoint' ? 1.4 : .35;
  const sc = capa === 'mantoinf' ? .8 : 1; tun.wall.scale.set(sc, 1, sc);
  tun.rings.forEach((r, j) => { r.visible = capa !== 'vacio'; r.scale.set(sc, sc, 1); r.position.y = ((j * 2.6 - depth * 3.1) % 31 + 31) % 31 - 15; });
  for (const key of ['roots', 'worms', 'pipes', 'beams', 'lamps', 'diam', 'crys', 'hex', 'strips', 'drops', 'pocket']) tun[key].forEach(o => o.visible = false);
  tun.mohoRing.visible = capa === 'moho'; if (capa === 'moho') tun.mohoRing.position.y = lerp(4, -3, k);
  if (capa === 'suelo') { wallItems(tun.roots, depth, 3.1, 3.25, (o, j, a) => o.rotation.set(rnd(j) - .5, 0, Math.PI / 2 + (rnd(j + 1) - .5))); wallItems(tun.worms, depth, 3.1, 3.2, (o, j) => o.rotation.set(0, 0, t * 2 + j)); wallItems(tun.pipes, depth, 3.1, 3.0, (o, j, a) => o.rotation.set(Math.PI / 2, 0, a)); }
  if (capa === 'mina') { wallItems(tun.beams, depth, 3.1, 3.2); wallItems(tun.lamps, depth, 3.1, 3.1); }
  if (capa === 'diamantes') wallItems(tun.diam, depth, 3.1, 3.2, (o, j) => o.rotation.set(t * .5 + j, t * .7, 0));
  if (capa === 'transicion') wallItems(tun.crys, depth, 3.1, 3.1, (o, j) => o.rotation.set(j, t * .4 + j, 0));
  if (capa === 'nucleoint') wallItems(tun.hex, 0, 0, 2.8, (o, j, a) => o.rotation.set(rnd(j) * .6, a, rnd(j + 1) * .6));
  if (capa === 'vacio') wallItems(tun.strips, depth, 3.1, 3.3);
  const floor = ['borde', 'nucleoext'].includes(capa) || (capa === 'nucleoint' && ac === 'chocar');
  tun.floor.visible = floor; tun.floor.position.y = capa === 'borde' ? lerp(-12, -4, k) : 0;
  tun.floor.material.color.set(capa === 'nucleoint' ? '#fff6d0' : '#ffffff'); tun.floor.material.map.offset.set(t * .05, t * .03);
  const e = tun.embers.geometry.attributes.position; tun.embers.material.opacity = heat; tun.embers.material.color.set(capa === 'vacio' ? '#bfefff' : '#ffb35a');
  for (let j = 0; j < e.count; j++) { const a = rnd(j) * 6.28, r = rnd(j + 3) * 3; e.setXYZ(j, Math.cos(a) * r, -8 + ((rnd(j + 7) * 16 + t * (1 + rnd(j) * 2) * (capa === 'vacio' ? 8 : 1)) % 16), Math.sin(a) * r); }
  e.needsUpdate = true; if (capa === 'vacio') tun.embers.material.opacity = .9;
  // Dummy
  const bob = Math.sin(t * 2) * .1; let o = { t, pos: [0, 1 + bob, 0], yaw: t * .4, roll: Math.sin(t * 1.3) * .4, mood: 'normal', mouth: 'o', look: [.5, 0], armL: 2.7, armR: 2.7, legL: .3, legR: -.2, glow: heat * .3, sweat: 0 };
  if (ac === 'sudar') Object.assign(o, { mood: 'squint', mouth: 'wobbly', sweat: 1, glow: heat * .5 + .1 });
  if (ac === 'brillo') Object.assign(o, { mood: 'scared', mouth: 'wobbly', glow: .4 + k * .5, sweat: 1, look: [0, -.6], nod: .4 });
  if (ac === 'aburrido') Object.assign(o, { mood: 'squint', mouth: 'flat', armL: .9, armR: .9, fwdL: 1.2, fwdR: 1.2, elL: 2.2, elR: 2.2, roll: 0, yaw: .3 });
  if (ac === 'mirar' || ac === 'tocar') Object.assign(o, { yaw: .6, roll: .1, mouth: 'o', look: [.8, 0], armR: ac === 'tocar' ? 1.4 : 2.5, fwdR: ac === 'tocar' ? 1.3 : 0, armL: .4, pos: [.6, 1, 0] });
  if (ac === 'agarrar' || ac === 'bolsillo') { Object.assign(o, { mood: 'happy', mouth: 'open', armR: 1.2, fwdR: 1.2, yaw: .4 + Math.sin(t * 3) * .2, pos: [.5, 1 + bob, 0] });
    tun.pocket.forEach((p, j) => { p.visible = ac === 'bolsillo' ? j < Math.floor(k * 6) : j === 0; p.position.set(.5 + (j - 2) * .06, 1.55 - (ac === 'bolsillo' ? .2 : 0), .25); p.rotation.y = t * 3; }); }
  if (ac === 'beber') { Object.assign(o, { mood: lt > d * .6 ? 'scared' : 'normal', mouth: lt > d * .6 ? 'wobbly' : 'open', armL: 1.2, armR: 1.2, fwdL: 1.5, fwdR: 1.5, elL: 1, elR: 1, yaw: .3, roll: 0, pos: [0, 1, 0] });
    tun.crys[0].visible = true; tun.crys[0].position.set(.08, 1.75, .45); tun.crys[0].rotation.set(0, t, 0); tun.crys[0].scale.setScalar(.6);
    tun.drops.forEach((p, j) => { const kk = ((lt * 1.2 + j / 6) % 1); p.visible = lt > d * .3; p.position.set(.08 + (j - 3) * .02, 1.6 - kk * 1.2, .45); }); }
  if (ac === 'aplastar') { const sq = easeOut(clamp((lt - .5) / .6)); Object.assign(o, { squash: sq * .9, mood: 'scared', mouth: 'wobbly', armL: 1.5, armR: 1.5, roll: 0, yaw: .3 }); }
  if (ac === 'flotar') Object.assign(o, { pos: [0, .25 + Math.sin(t * 2.2) * .08, 0], roll: Math.sin(t * 1.4) * .15, yaw: t * .3, armL: 1.5 + Math.sin(t * 6) * .4, armR: 1.5 - Math.sin(t * 6) * .4, legL: .4, legR: .4, mouth: 'o', mood: 'normal' });
  if (ac === 'derretir') { const m = clamp((lt - .6) / (d - .8)); Object.assign(o, { pos: [0, lerp(.25, -.5, m), 0], glow: .5 + m * .5, squash: m * .6, mood: 'scared', mouth: 'wobbly', armL: 2.6, armR: 2.6, roll: 0 }); }
  if (ac === 'chocar') { const land = clamp((lt - .3) / .25), sq = land < 1 ? 0 : Math.max(0, .8 - (lt - .55) * .4); Object.assign(o, { pos: [0, lerp(4, 0, land * land), 0], squash: sq, glow: .7, mood: 'scared', mouth: 'o', armL: 2.6, armR: 2.6, roll: 0 }); }
  if (ac === 'rapido') Object.assign(o, { pos: [0, 1 + Math.sin(t * 20) * .02, 0], roll: 0, yaw: 0, armL: 2.9, armR: 2.9, legL: 0, legR: 0, mouth: 'open', mood: 'scared', nod: -.2 });
  if (ac === 'pared') { const hit = clamp((lt - .5) / .5); Object.assign(o, { pos: [lerp(0, 1.7, hit * hit), 1, 0], roll: -hit * 1.4, squash: hit >= 1 ? .5 : 0, mood: 'scared', mouth: 'wobbly', armL: 2.6, armR: 2.6, yaw: 0 }); }
  if (ac === 'caer' && capa === 'vacio') o.yaw = 0;
  poseDummy(dummy, o);
  poseBolt(bolt, { t, pos: [-.95, 2.2, -.5], pitch: .7, yaw: .9, fog: heat > .7 ? heat : 0, crack: capa === 'nucleoint' });
  tun.spot.position.set(-.9, 2.2, -.4); tun.spot.target.position.set(0, .6, 0);
  const onFloor = capa === 'nucleoext' || ac === 'chocar';
  const cams = onFloor ? [[[2.4, 1.9, 2.2], [0, .9, 0], 55], [[-2.2, 1.4, 2.0], [0, .9, 0], 55]]
    : HORIZ ? [[[2.0, 3.3, 1.6], [0, .9, 0], 62], [[-2.2, 1.3, 1.7], [0, 1.0, 0], 58], [[1.4, -1.3, 1.8], [0, 1.2, 0], 62], [[.3, 5.2, .4], [0, .8, 0], 52]]
    : [[[1.3, 3.0, 2.2], [0, .8, 0], 62], [[-2.0, 1.4, 2.0], [0, 1.0, 0], 55], [[1.6, -.6, 2.0], [0, 1.2, 0], 58], [[0, 4.2, .6], [0, .8, 0], 66]];
  const [cp, cl, cf] = pick(i, cams), up = onFloor ? 0 : 1; camAt([cp[0] + Math.sin(t * .4) * .1, cp[1] + up, cp[2]], [cl[0], cl[1] + up, cl[2]], cf);
  if (ac === 'rapido' || capa === 'vacio') { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; for (let j = 0; j < 40; j++) { const x = rnd(j) * W, y = ((rnd(j + 1) * H - t * 3000) % H + H) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 120); ctx.stroke(); } ctx.restore(); }
}

// ---------- CENTRO ----------
const CEN = new THREE.Scene(); const cen = {};
{
  CEN.background = new THREE.Color('#fff0c0'); CEN.fog = new THREE.Fog('#ffe2a0', 4, 14);
  const t2 = canvasTex(512, 256, (g, w, h) => { noise(g, w, h, '#ffe6a8', 4000, .25, 4); }, [4, 2]);
  mesh(new THREE.SphereGeometry(5, 48, 32), new THREE.MeshStandardMaterial({ map: t2, side: THREE.BackSide, emissive: '#ffcc66', emissiveIntensity: .8, emissiveMap: t2 }), V(0, 1, 0), CEN, { cast: false });
  CEN.add(new THREE.AmbientLight('#fff4e0', 1.6)); const l = new THREE.PointLight('#ffffff', 20, 12); l.position.set(2, 3, 3); CEN.add(l);
  cen.dots = snowPoints(500, .07, '#ffffff', CEN);
  cen.items = []; for (let i = 0; i < 6; i++) cen.items.push(mesh(new THREE.OctahedronGeometry(.08), new THREE.MeshPhysicalMaterial({ color: '#e8fbff', roughness: .02, emissive: '#bff4ff', emissiveIntensity: .5 }), V(0, 0, 0), CEN, { cast: false }));
}
function sceneCentro(lt, d, t, line, i) {
  put(CEN, { hazel: false }); casco(false);
  poseDummy(dummy, { t, pos: [0, .5 + Math.sin(t * .8) * .15, 0], yaw: t * .35, roll: Math.sin(t * .5) * .6, lean: Math.sin(t * .7) * .4, mood: 'happy', mouth: 'open', look: [.3, .2], armL: 1.6 + Math.sin(t * 1.3) * .3, armR: 1.6 + Math.cos(t * 1.1) * .3, legL: .5, legR: -.3 });
  poseBolt(bolt, { t, pos: [-1.2, 2.0 + Math.sin(t) * .2, -.4], yaw: .6, pitch: Math.sin(t * .6) * .6 });
  cen.items.forEach((o, j) => { o.position.set(Math.cos(t * .4 + j) * (1 + j * .15), 1.2 + Math.sin(t * .5 + j * 2) * .8, Math.sin(t * .4 + j) * (1 + j * .1)); o.rotation.set(t + j, t * .7, 0); });
  const P = cen.dots.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const v = V(rnd(j) - .5, rnd(j + 1) - .5, rnd(j + 2) - .5).multiplyScalar(8); P.setXYZ(j, v.x + Math.sin(t * .3 + j) * .3, v.y + 1 + Math.cos(t * .2 + j) * .3, v.z); } P.needsUpdate = true;
  const a = lt * .15 + i; camAt([Math.sin(a) * 4, 1.6, Math.cos(a) * 4], [0, 1.2, 0], 42);
}

// ---------- GLOBO (¿por dónde sales?) ----------
const GLO = new THREE.Scene(); const glo = {};
{
  GLO.background = new THREE.Color('#070a18');
  const st = snowPoints(2000, .06, '#ffffff', GLO); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) - .5, rnd(i + 2) - .5).normalize().multiplyScalar(80 + rnd(i + 3) * 40); p.setXYZ(i, v.x, v.y, v.z); }
  GLO.add(new THREE.AmbientLight('#ffffff', .6)); const s = new THREE.DirectionalLight('#fff4e6', 2.2); s.position.set(5, 4, 8); GLO.add(s);
  glo.earth = group(V(0, 0, 0), GLO);
  mesh(new THREE.SphereGeometry(2, 64, 40), new THREE.MeshStandardMaterial({ map: earthTex, roughness: .7 }), V(0, 0, 0), glo.earth);
  glo.pins = [0, 1].map(k => { const g = group(V(0, 0, 0), glo.earth); mesh(new THREE.CylinderGeometry(.015, .015, .35, 8), INK, V(0, .17, 0), g); mesh(new THREE.SphereGeometry(.07, 16, 12), std(k ? '#5dff9a' : '#ff3b3b', { x: { emissive: k ? '#5dff9a' : '#ff3b3b', emissiveIntensity: .6 } }), V(0, .37, 0), g); return g; });
}
function placePin(pin, lo, la) { const p = lonlat(lo, la, 2); pin.position.copy(p); pin.quaternion.setFromUnitVectors(V(0, 1, 0), p.clone().normalize()); }
function sceneGlobo(lt, d, t, line, i) {
  put(GLO, { hazel: false, bolt: false }); dummy.root.visible = false;
  const [a, b, na, nb] = line.extra === 'espana' ? [[-3.7, 40.4], [176.3, -40.4], 'SPAIN', 'NEW ZEALAND'] : [[-98, 38.5], [82, -38.5], 'USA', 'INDIAN OCEAN'];
  placePin(glo.pins[0], ...a); placePin(glo.pins[1], ...b);
  const k = ease(clamp((lt - d * .35) / (d * .4)));
  const face = lo => -(lo + 180) / 180 * Math.PI + Math.PI / 2; // gira la Tierra para que la longitud mire a la cámara (+z)
  glo.earth.rotation.set(0, 0, 0); glo.earth.rotation.y = lerp(face(a[0]), face(b[0]) + (b[0] > a[0] ? 0 : 0), k); glo.earth.rotation.x = lerp(a[1], b[1], k) * Math.PI / 180 * .8;
  camAt([0, 0, 7.2], [0, 0, 0], 40);
  const [x1, y1] = screen(glo.pins[0].children[1]), [x2, y2] = screen(glo.pins[1].children[1]);
  bigText(na, clamp(x1, 200, W - 200), y1 - 70, 56, '#ff8a8a', clamp(1 - k * 2.5));
  bigText(nb, clamp(x2, 250, W - 250), y2 - 70, 56, '#5dff9a', clamp((k - .7) * 4));
  bigText('ANTIPODES', W / 2, 120, 72, C.yellow, clamp(lt * 3));
}

// ---------- OCÉANO: sale por el otro lado ----------
function sceneOceano(lt, d, t, line, i) {
  put(OCEANO, { hazel: false }); casco(false); updOcean(t);
  const up = easeOut(clamp((lt - .4) / .5));
  poseDummy(dummy, { t, pos: [0, lerp(-2.2, -.95, up) + Math.sin(t * 1.6) * .08, 0], yaw: -.2, mood: lt > 1.2 ? 'happy' : 'scared', mouth: lt > 1.2 ? 'open' : 'o', armR: lt > 1.4 ? 2.6 + Math.sin(t * 9) * .4 : 2.8, elR: .4, armL: 2.8, look: [.3, .2] });
  splash(.55, lt, [0, 0, 0]);
  poseBolt(bolt, { t, pos: [1.5, 1.8, .6], yaw: -.6, pitch: .2 });
  camAt([lerp(1.2, .4, lt / d), 1.2, 6.2], [0, .6, 0], 40);
  bigText('NEW ZEALAND', W * .72, H * .2, 64, '#fff', clamp(lt * 2 - 1));
}

// ---------- FOTOS (prueba real) ----------
Object.assign(FOTOS, {
  diamante(g, w, h) { g.fillStyle = '#20232e'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = 360; g.fillStyle = '#cfefff'; g.beginPath(); g.moveTo(cx - 220, cy - 60); g.lineTo(cx - 120, cy - 170); g.lineTo(cx + 120, cy - 170); g.lineTo(cx + 220, cy - 60); g.lineTo(cx, cy + 230); g.closePath(); g.fill();
    g.strokeStyle = '#8fbfd8'; g.lineWidth = 4; [[-220, -60, 220, -60], [-120, -170, -60, -60], [120, -170, 60, -60], [-60, -60, 0, 230], [60, -60, 0, 230], [-220, -60, 0, 230], [220, -60, 0, 230]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(cx + a, cy + b); g.lineTo(cx + c, cy + d); g.stroke(); });
    circ(g, cx + 30, cy + 20, 10, '#2a46ff'); g.strokeStyle = '#ffcc1f'; g.lineWidth = 6; g.beginPath(); g.arc(cx + 30, cy + 20, 36, 0, 7); g.stroke();
    txt(g, 'RINGWOODITE', cx + 30, cy + 110, 40, '#ffcc1f'); return ['Diamond from Juína, Brazil', 'Pearson et al., Nature, 2014']; },
  lehmann(g, w, h) { g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a3530'; g.lineWidth = 3; for (let r = 0; r < 6; r++) { g.beginPath(); for (let x = 60; x < w - 60; x += 4) { const y = 110 + r * 95 + Math.sin(x * .09 + r) * (x > 300 && x < 420 ? 30 : 4); x > 60 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    circ(g, 590, 520, 110, '#e8c6a8'); circ(g, 590, 450, 95, '#e6e6ea'); g.fillStyle = '#e8c6a8'; g.fillRect(520, 470, 140, 110);
    for (const x of [555, 625]) { g.strokeStyle = '#222'; g.lineWidth = 6; g.beginPath(); g.arc(x, 520, 26, 0, 7); g.stroke(); }
    g.fillStyle = '#4a5568'; g.fillRect(470, 610, 240, 100); return ['Inge Lehmann (1888–1993)', 'Found the solid inner core, 1936']; },
  sismografo(g, w, h) { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let y = 60; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = '#a3261b'; g.lineWidth = 3; for (let r = 0; r < 5; r++) { g.beginPath(); for (let x = 40; x < w - 40; x += 3) { const q = Math.exp(-((x - 250 - r * 60) ** 2) / 4000) * 60 + Math.exp(-((x - 480 - r * 30) ** 2) / 2500) * 40; const y = 120 + r * 120 + Math.sin(x * .7 + r) * (3 + q); x > 40 ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    return ['Seismograph recording', 'Earthquake waves map the inside of the Earth']; },
  kola(g, w, h) { const p = g.createLinearGradient(0, 40, 0, 700); p.addColorStop(0, '#59616c'); p.addColorStop(1, '#7c838c'); g.fillStyle = p; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8f969e'; g.fillRect(0, 500, w, 220); g.save(); g.translate(w / 2, 560); g.fillStyle = '#6b3a20'; g.strokeStyle = '#2b160a'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, 0, 190, 64, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#8a4b2a'; g.beginPath(); g.ellipse(0, -8, 112, 38, 0, 0, 7); g.fill(); g.restore(); return ['Kola Superdeep Borehole', '12,262 m · about 0.2% of the way down']; },
});

registrar({ SCENES: { lab: sceneLab, corte: sceneCorte, tunel: sceneTunel, centro: sceneCentro, globo: sceneGlobo, oceano: sceneOceano, estudio: sceneEstudio } });
