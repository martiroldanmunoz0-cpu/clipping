// Episodio 003 — "What If You Visited Every Planet in the Solar System?" (largo, 16:9)
// Escenas: lab, sistema, cohete, espacio, superficie, nubes, banera, anillos, estudio.
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, TX, INK, WHITE, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  S, put, camAt, screen, snowPoints, registrar, pick, HORIZ, walk } from '../nucleo.js';
import { sceneLab, sceneEstudio, FOTOS, txt, circ, casco, PLANET_COL, PLANET_EN } from '../entornos.js';

// ---------- texturas de planetas ----------
function bands(cols, extra) { return canvasTex(1024, 512, (g, w, h) => {
  let y = 0; while (y < h) { const k = Math.floor(rnd(y * .37) * cols.length), hh = 10 + rnd(y + 1) * 40; g.fillStyle = cols[k]; g.fillRect(0, y, w, hh + 2); y += hh; }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${.06 * rnd(i)})`; const yy = rnd(i + 2) * h; g.fillRect(rnd(i + 1) * w, yy, 40 + rnd(i + 3) * 160, 3 + rnd(i) * 5); }
  extra && extra(g, w, h); }); }
function rocky(base, n, crater) { return canvasTex(1024, 512, (g, w, h) => { noise(g, w, h, base, 9000, .18, 3);
  for (let i = 0; i < n; i++) { const x = rnd(i) * w, y = rnd(i + 1) * h, r = 3 + rnd(i + 2) ** 3 * 40; circ(g, x, y, r, crater); circ(g, x - r * .15, y - r * .15, r * .8, 'rgba(255,255,255,.06)'); } }); }
const PTEX = {
  mercurio: rocky('#8f8a85', 500, 'rgba(40,36,32,.35)'),
  venus: bands(['#e8cf8f', '#dcc07a', '#f0dca0', '#d4b06a']),
  marte: canvasTex(1024, 512, (g, w, h) => { noise(g, w, h, '#c1562c', 9000, .18, 3); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(80,30,15,.35)'; g.beginPath(); g.ellipse(rnd(i) * w, h * .3 + rnd(i + 1) * h * .4, 30 + rnd(i + 2) * 90, 10 + rnd(i + 3) * 30, rnd(i) * 3, 0, 7); g.fill(); }
    g.fillStyle = '#f4f0ea'; g.fillRect(0, 0, w, 22); g.fillRect(0, h - 18, w, 18); }),
  jupiter: bands(['#d8b48a', '#c49066', '#efe0c4', '#a8724a', '#e6cfa8'], (g, w, h) => { g.fillStyle = '#c0543a'; g.beginPath(); g.ellipse(w * .62, h * .66, 60, 30, 0, 0, 7); g.fill(); g.fillStyle = '#d8785a'; g.beginPath(); g.ellipse(w * .62, h * .66, 40, 18, 0, 0, 7); g.fill(); }),
  saturno: bands(['#e6cf8f', '#d8bc7a', '#f0e0b0', '#cfae6a'], (g, w, h) => { g.strokeStyle = '#b89a5a'; g.lineWidth = 8; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * w; g.lineTo(a, 10 + (k % 2) * 6); } g.stroke(); }),
  urano: bands(['#9fe0e8', '#8fd8e0', '#a8e6ec']),
  neptuno: bands(['#3f63d8', '#3557c8', '#4a70e0', '#2f4fb8'], (g, w, h) => { g.fillStyle = '#1f2f78'; g.beginPath(); g.ellipse(w * .4, h * .62, 50, 24, 0, 0, 7); g.fill(); }),
  tierra: canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#2f74c2'; g.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { g.fillStyle = '#4f8f43'; g.beginPath(); g.ellipse(rnd(i) * w, h * .2 + rnd(i + 1) * h * .6, 40 + rnd(i + 2) * 110, 30 + rnd(i + 3) * 70, rnd(i) * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(rnd(i + 9) * w, rnd(i + 8) * h, 30 + rnd(i) * 80, 6 + rnd(i + 1) * 12, 0, 0, 7); g.fill(); } }),
  europa: canvasTex(1024, 512, (g, w, h) => { noise(g, w, h, '#e8e0d0', 5000, .1, 3); g.strokeStyle = 'rgba(150,80,40,.6)'; g.lineWidth = 3; for (let i = 0; i < 60; i++) { g.beginPath(); g.moveTo(rnd(i) * w, rnd(i + 1) * h); g.bezierCurveTo(rnd(i + 2) * w, rnd(i + 3) * h, rnd(i + 4) * w, rnd(i + 5) * h, rnd(i + 6) * w, rnd(i + 7) * h); g.stroke(); } }),
  titan: bands(['#e0a040', '#d89a3a', '#e8ae52']),
  triton: canvasTex(1024, 512, (g, w, h) => { noise(g, w, h, '#d8c4c0', 7000, .14, 3); for (let i = 0; i < 80; i++) circ(g, rnd(i) * w, h * .5 + rnd(i + 1) * h * .5, 3 + rnd(i + 2) * 12, 'rgba(120,90,90,.3)'); }),
};
const RING_TEX = canvasTex(1024, 8, (g, w, h) => { for (let x = 0; x < w; x++) { const a = (.25 + .6 * rnd(Math.floor(x / 6))) * (x < 120 ? 0 : 1) * (x > 600 && x < 640 ? .1 : 1); g.fillStyle = `rgba(230,210,170,${a})`; g.fillRect(x, 0, 1, h); } });

// ---------- ESPACIO ----------
const SPACE = new THREE.Scene(); const sp = {};
{
  SPACE.background = new THREE.Color('#03040c');
  const st = snowPoints(4000, .5, '#ffffff', SPACE); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) - .5, rnd(i + 2) - .5).normalize().multiplyScalar(200 + rnd(i + 3) * 80); p.setXYZ(i, v.x, v.y, v.z); }
  SPACE.add(new THREE.AmbientLight('#8090b0', .35));
  sp.sun = new THREE.DirectionalLight('#fff4e6', 3); sp.sun.position.set(-10, 4, 6); SPACE.add(sp.sun);
  sp.planet = group(V(0, 0, 0), SPACE);
  sp.ball = mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshStandardMaterial({ roughness: .85 }), V(0, 0, 0), sp.planet, { cast: false });
  sp.ring = mesh(new THREE.RingGeometry(1.3, 2.4, 128, 1), new THREE.MeshStandardMaterial({ map: RING_TEX, transparent: true, side: THREE.DoubleSide, roughness: 1 }), V(0, 0, 0), sp.planet, { cast: false });
  { const uv = sp.ring.geometry.attributes.uv, pos = sp.ring.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - 1.3) / 1.1, .5); } }
  sp.ring.rotation.x = -Math.PI / 2;
  sp.hex = mesh(new THREE.RingGeometry(.18, .24, 6), std('#c49a5a', { x: { emissive: '#7a5a2a', emissiveIntensity: .3, side: THREE.DoubleSide } }), V(0, 1.005, 0), sp.planet, { rot: [-Math.PI / 2, 0, 0], cast: false });
  sp.atmo = mesh(new THREE.SphereGeometry(1.04, 48, 32), new THREE.MeshBasicMaterial({ color: '#9fd0ff', transparent: true, opacity: .12, side: THREE.BackSide }), V(0, 0, 0), sp.planet, { cast: false });
  sp.sunball = mesh(new THREE.SphereGeometry(3, 32, 20), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), V(-60, 20, -80), SPACE, { cast: false });
  sp.geysers = []; for (let i = 0; i < 3; i++) sp.geysers.push(mesh(new THREE.ConeGeometry(.04, .5, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .6 }), V(0, 0, 0), sp.planet, { cast: false }));
  sp.mini = []; for (let i = 0; i < 2; i++) sp.mini.push(mesh(new THREE.SphereGeometry(.08, 16, 12), std('#8a7a6a', { r: .9 }), V(0, 0, 0), SPACE, { cast: false }));
}
function setPlanet(p) {
  const m = sp.ball.material; m.map = PTEX[p] || PTEX.mercurio; m.needsUpdate = true;
  sp.ring.visible = p === 'saturno' || p === 'urano'; sp.ring.material.color.set(p === 'urano' ? '#30343c' : '#ffffff'); sp.ring.scale.setScalar(p === 'urano' ? .75 : 1);
  sp.atmo.visible = ['venus', 'tierra', 'titan', 'neptuno', 'urano', 'jupiter', 'saturno'].includes(p); sp.atmo.material.color.set(p === 'titan' ? '#ffb040' : '#9fd0ff');
  sp.hex.visible = p === 'saturno'; sp.geysers.forEach(g => g.visible = p === 'triton');
}
function sceneEspacio(lt, d, t, line, i) {
  put(SPACE, { hazel: false }); casco(true, line.accion === 'volar');
  const p = line.planeta || 'mercurio', mo = line.momento || '', k = clamp(lt / d), ac = line.accion || 'flotar';
  setPlanet(p); sp.mini.forEach(m => m.visible = false);
  const big = { jupiter: 7, saturno: 5.5, urano: 4.5, neptuno: 4.5, venus: 4, tierra: 3, marte: 3.5, mercurio: 3 }[p] || 3;
  sp.planet.scale.setScalar(big); sp.planet.position.set(HORIZ ? -2.5 : -.6, -big * .35, -big * 2.2);
  sp.planet.rotation.set(p === 'urano' ? 0 : .25, t * .05, p === 'urano' ? 1.71 : (p === 'saturno' ? .45 : .05));
  if (p === 'urano' && mo === 'inclinado') sp.planet.rotation.set(0, 0, 1.71 + Math.sin(t * .5) * .05), sp.planet.children.forEach(() => {}), sp.ball.rotation.y = t * .6;
  sp.geysers.forEach((g, j) => { const a = j * .6 + .3; g.position.set(Math.sin(a) * 1.0, Math.cos(a) * .95, .3); g.lookAt(sp.planet.localToWorld(V(Math.sin(a) * 3, Math.cos(a) * 3, .9))); g.rotateX(Math.PI / 2); g.scale.set(1, .5 + Math.sin(t * 4 + j) * .3, 1); });
  if (mo === 'lejos') { sp.planet.scale.setScalar(.02); sp.planet.position.set(1.5, 1.6, -6); }
  if (mo === 'hexagono') { sp.planet.rotation.set(1.15, t * .05, 0); }
  if (mo === 'mancha') { sp.planet.rotation.set(.1, -.9 + t * .03, 0); }
  const o = { t, pos: [HORIZ ? 1.2 : .2, .3 + Math.sin(t * .9) * .12, 0], yaw: -.5 + Math.sin(t * .4) * .2, roll: Math.sin(t * .6) * .2, mood: 'normal', mouth: 'o', look: [-.6, -.1], headYaw: -.5, armL: 1.2 + Math.sin(t) * .2, armR: 1.0, legL: .3, legR: -.1 };
  if (ac === 'saludar') Object.assign(o, { mood: 'happy', mouth: 'open', armR: 2.6 + Math.sin(t * 9) * .35, elR: .4, look: [.3, .2], headYaw: 0 });
  if (ac === 'mirar') Object.assign(o, { mouth: 'o', look: [-.8, -.2], armR: 1.4, fwdR: 1.2 });
  if (ac === 'volar') Object.assign(o, { mood: 'happy', mouth: 'open', armL: 1.5 + Math.sin(t * 7) * .6, armR: 1.5 + Math.sin(t * 7) * .6, lean: .9, pos: [HORIZ ? 1.2 : .2, .6 + Math.sin(t * 7) * .1, 0] });
  poseDummy(dummy, o);
  poseBolt(bolt, { t, pos: [HORIZ ? 2.4 : 1.1, 1.9, -.6], yaw: -.6, pitch: .1 });
  const [cp, cl] = pick(i, [[[HORIZ ? 1.6 : .4, 1.4, 5.2], [HORIZ ? .4 : 0, 1.0, -1]], [[HORIZ ? 3.0 : 1.4, .8, 4.6], [HORIZ ? .2 : -.2, 1.2, -1]], [[HORIZ ? -.4 : -.6, 2.2, 5.6], [HORIZ ? .6 : 0, .9, -1]]]);
  camAt([cp[0] + Math.sin(t * .2) * .2, cp[1], cp[2]], cl, HORIZ ? 44 : 52);
  if (p !== 'tierra') { const lbl = { europa: 'EUROPA', titan: 'TITAN', triton: 'TRITON' }[p] || PLANET_EN[p]; bigText(lbl, HORIZ ? 230 : W / 2, HORIZ ? 200 : H * .78, HORIZ ? 60 : 80, '#fff', clamp(lt * 2) * .9); }
  if (mo === 'lejos') { const [x, y] = screen(sp.ball); ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 30 + Math.sin(t * 4) * 4, 0, 7); ctx.stroke(); ctx.restore(); bigText('EARTH', x, y - 70, 56, C.yellow, clamp(lt * 2)); }
  if (mo === 'inclinado') bigText('98°', W * .7, H * .25, 110, C.yellow, clamp(lt * 3), -.05, back(lt * 2));
}

// ---------- SISTEMA SOLAR ----------
const SIS = new THREE.Scene(); const sis = {};
const ORB = ['mercurio', 'venus', 'tierra', 'marte', 'jupiter', 'saturno', 'urano', 'neptuno'];
{
  SIS.background = new THREE.Color('#03040c');
  const st = snowPoints(3000, .6, '#ffffff', SIS); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) - .5, rnd(i + 2) - .5).normalize().multiplyScalar(200 + rnd(i + 3) * 80); p.setXYZ(i, v.x, v.y, v.z); }
  SIS.add(new THREE.AmbientLight('#ffffff', .25)); const pl = new THREE.PointLight('#fff2d0', 400, 0, 1.2); SIS.add(pl);
  mesh(new THREE.SphereGeometry(1.6, 48, 32), new THREE.MeshBasicMaterial({ color: '#ffd060' }), V(0, 0, 0), SIS, { cast: false });
  mesh(new THREE.SphereGeometry(2.2, 32, 20), new THREE.MeshBasicMaterial({ color: '#ffb030', transparent: true, opacity: .25 }), V(0, 0, 0), SIS, { cast: false });
  sis.p = ORB.map((k, j) => { const r = 3 + j * 2.2, size = [.18, .3, .32, .24, .9, .78, .55, .53][j];
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - .015, r + .015, 128), new THREE.MeshBasicMaterial({ color: '#5a6688', side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; SIS.add(ring);
    const m = mesh(new THREE.SphereGeometry(size, 32, 20), new THREE.MeshStandardMaterial({ map: PTEX[k], roughness: .8 }), V(0, 0, 0), SIS, { cast: false });
    if (k === 'saturno') { const rr = mesh(new THREE.RingGeometry(size * 1.3, size * 2.2, 64), new THREE.MeshBasicMaterial({ color: '#d8c49a', transparent: true, opacity: .7, side: THREE.DoubleSide }), V(0, 0, 0), m, { rot: [-Math.PI / 2 + .4, 0, 0], cast: false }); }
    return { k, r, m, orbit: ring, a0: rnd(j) * 6.28, w: .5 / Math.sqrt(r) }; });
}
function sceneSistema(lt, d, t, line, i) {
  put(SIS, { hazel: false, dummy: false, bolt: false }); casco(false);
  const foc = line.planeta || 'todos', k = clamp(lt / d);
  sis.p.forEach(o => { const a = o.a0 + t * o.w; o.m.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r); o.m.rotation.y = t;
    const hl = foc === o.k; o.orbit.material.color.set(hl ? '#ffcc1f' : '#5a6688'); o.m.scale.setScalar(hl ? 1.6 + Math.sin(t * 4) * .1 : 1); });
  if (foc === 'todos') { const a = .6 + lt * .05; camAt([Math.sin(a) * 26, lerp(14, 10, k), Math.cos(a) * 26], [0, -1, 0], 46);
    sis.p.forEach(o => { if (o.k === 'tierra') return; const [x, y] = screen(o.m); bigText(PLANET_EN[o.k], x, y - 40, 26, '#fff', clamp(lt * 2 - ORB.indexOf(o.k) * .15)); }); }
  else { const o = sis.p.find(x => x.k === foc); const p = o.m.position; camAt([p.x * 1.25 + 3, 5 + 3 * (1 - k), p.z * 1.25 + 3], [p.x * .5, 0, p.z * .5], 50);
    const [x, y] = screen(o.m); bigText(PLANET_EN[foc], x, y - 60, 44, C.yellow, 1);
    bigText('1 YEAR = 165 EARTH YEARS', W / 2, HORIZ ? H * .82 : H * .72, HORIZ ? 54 : 50, '#fff', clamp(lt * 2 - 1)); }
}

// ---------- COHETE ----------
const PAD = new THREE.Scene(); const pad = {};
{
  const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color('#3f7fd0') }, hor: { value: new THREE.Color('#d8ecff') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(normalize(p).y*2.,0.,1.); gl_FragColor = vec4(mix(hor, top, h),1.); }' });
  PAD.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), skyMat)); PAD.fog = new THREE.Fog('#d8ecff', 40, 200);
  PAD.add(new THREE.HemisphereLight('#e6f0ff', '#6a7a5a', 1.1));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.4); sun.position.set(8, 14, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 14, bottom: -4, near: 1, far: 50 }); PAD.add(sun);
  mesh(new THREE.PlaneGeometry(400, 400), std('#6f9a4a', { r: .95 }), V(0, 0, 0), PAD, { rot: [-Math.PI / 2, 0, 0], cast: false });
  mesh(new THREE.CylinderGeometry(3, 3.2, .3, 40), new THREE.MeshStandardMaterial({ map: TX.concrete, roughness: .9 }), V(0, .15, 0), PAD);
  // edificio del lab
  const lb = group(V(-9, 0, -8), PAD); mesh(new THREE.BoxGeometry(8, 5, 6), std('#5b5480', { r: .8 }), V(0, 2.5, 0), lb);
  mesh(new THREE.BoxGeometry(8.4, .4, 6.4), std('#ffcc1f'), V(0, 5.1, 0), lb);
  const logo = canvasTex(512, 128, (g, w, h) => txt(g, 'THE LAB', w / 2, h / 2, 96, '#ffcc1f'));
  mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: logo, transparent: true }), V(0, 3.8, 3.02), lb, { cast: false });
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(1.2, 1, .1), std('#9fd0ff', { x: { emissive: '#5aa0d8', emissiveIntensity: .4 } }), V(-2.8 + k * 1.9, 1.8, 3.02), lb, { cast: false });
  // torre
  const tw = group(V(2.6, 0, 0), PAD); for (let y = 0; y < 9; y++) { mesh(new THREE.BoxGeometry(.9, .08, .9), std('#c23b2b', { m: .4 }), V(0, y, 0), tw); }
  for (const [x, z] of [[-.4, -.4], [.4, -.4], [.4, .4], [-.4, .4]]) mesh(new THREE.BoxGeometry(.08, 9, .08), std('#c23b2b', { m: .4 }), V(x, 4.5, z), tw);
  // cohete
  pad.rocket = group(V(0, .3, 0), PAD); const wM = std('#f4f4fa', { r: .4, m: .2 }), rM = std('#c23b2b', { r: .45 });
  mesh(new THREE.CylinderGeometry(.75, .8, 5, 32), wM, V(0, 2.8, 0), pad.rocket); mesh(new THREE.ConeGeometry(.75, 1.8, 32), rM, V(0, 6.2, 0), pad.rocket);
  mesh(new THREE.CylinderGeometry(.82, .82, .5, 32), rM, V(0, 1.4, 0), pad.rocket); mesh(new THREE.CylinderGeometry(.5, .7, .6, 24), INK, V(0, .1, 0), pad.rocket);
  for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(.08, 1.2, .9), rM, V(Math.cos(k * 1.57) * .85, .8, Math.sin(k * 1.57) * .85), pad.rocket, { rot: [0, -k * 1.57, 0] });
  mesh(new THREE.CircleGeometry(.32, 32), std('#9fd0ff', { x: { emissive: '#3a6a9a', emissiveIntensity: .3 } }), V(0, 4.2, .76), pad.rocket, { cast: false });
  const logoR = canvasTex(256, 64, (g, w, h) => txt(g, 'DUMMY 1', w / 2, h / 2, 44, '#1d1b26'));
  mesh(new THREE.PlaneGeometry(1.1, .28), new THREE.MeshBasicMaterial({ map: logoR, transparent: true }), V(0, 3.1, .81), pad.rocket, { cast: false });
  pad.flame = mesh(new THREE.ConeGeometry(.5, 2.4, 20), new THREE.MeshBasicMaterial({ color: '#ffb030', transparent: true, opacity: .9 }), V(0, -1.2, 0), pad.rocket, { rot: [Math.PI, 0, 0], cast: false });
  pad.smoke = []; const smM = std('#eeeeee', { r: 1, x: { transparent: true, opacity: .8 } });
  for (let i = 0; i < 30; i++) pad.smoke.push(mesh(new THREE.SphereGeometry(.6, 12, 10), smM, V(0, -9, 0), PAD, { cast: false }));
}
function sceneCohete(lt, d, t, line, i) {
  put(PAD); casco(true);
  const lift = Math.max(0, lt - 1.6), y = .3 + lift * lift * 1.6;
  pad.rocket.position.set(Math.sin(t * 40) * .02 * (lt > 1 ? 1 : 0), y, 0); pad.flame.visible = lt > 1; pad.flame.scale.set(1, .8 + Math.sin(t * 30) * .2, 1);
  pad.smoke.forEach((s, j) => { const kk = ((lt - 1) * .8 + j / 30) % 1.5; s.visible = lt > 1; const a = rnd(j) * 6.28; s.position.set(Math.cos(a) * (1 + kk * 4), .4 + kk * .8, Math.sin(a) * (1 + kk * 3)); s.scale.setScalar(.6 + kk * 1.4); });
  dummy.root.visible = lt < 1.0; // entra en el cohete
  poseDummy(dummy, { t, pos: [lerp(-1.6, -.3, clamp(lt)), 0, 1.4], yaw: 1.2, mood: 'scared', mouth: 'wobbly', look: [.3, .4], legL: walk(t, 1), legR: -walk(t, 1), armL: .5, armR: .5 });
  poseHazel(hazel, { pos: [-4.5, 0, 3], yaw: .6, armR: 2.7 + Math.sin(t * 9) * .3, fwdR: .3, mood: 'excited', look: [.6, .6], nod: -.3 });
  poseBolt(bolt, { t, pos: [-3.2, 2.2, 3.4], yaw: .5, scared: lt > 1.2 });
  camAt([lerp(-6, -7, clamp(lt / d)), 1.6, 11], [0, Math.min(5 + lift * 2, 2.5 + y * .7), 0], HORIZ ? 44 : 55);
  if (lt < 1.6) bigText(String(3 - Math.floor(lt / .55)), W * .75, H * .3, 160, C.yellow, 1, 0, back((lt % .55) * 4));
}

// ---------- SUPERFICIES (Mercurio, Venus, Marte) ----------
const SUP = new THREE.Scene(); const sup = {};
const groundGeo = new THREE.PlaneGeometry(200, 200, 160, 160); groundGeo.rotateX(-Math.PI / 2);
{
  const pa = groundGeo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), z = pa.getZ(i), r = Math.hypot(x, z), f = clamp((r - 4) / 25);
    let y = f * (Math.sin(x * .07) * Math.cos(z * .06) * 2.5 + Math.sin(x * .2 + z * .13) * .6) + Math.sin(x * 1.1) * Math.cos(z * 1.3) * .04;
    for (let c = 0; c < 25; c++) { const cx = (rnd(c) - .5) * 80, cz = -rnd(c + 1) * 70 + 10, cr = 1.5 + rnd(c + 2) * 6, dd = Math.hypot(x - cx, z - cz) / cr; if (dd < 1.3 && Math.hypot(cx, cz) > 6) y += dd < 1 ? -(1 - dd * dd) * cr * .25 : (1.3 - dd) * cr * .3; }
    pa.setY(i, y); } groundGeo.computeVertexNormals();
  sup.groundM = new THREE.MeshStandardMaterial({ roughness: .95, map: canvasTex(512, 512, (g, w, h) => noise(g, w, h, '#ffffff', 8000, .18, 2), [30, 30]) });
  mesh(groundGeo, sup.groundM, V(0, 0, 0), SUP, { cast: false });
  sup.sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { top: { value: new THREE.Color('#000') }, hor: { value: new THREE.Color('#000') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(normalize(p).y*2.2,0.,1.); gl_FragColor = vec4(mix(hor, top, h),1.); }' });
  SUP.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), sup.sky));
  sup.stars = snowPoints(2000, .6, '#ffffff', SUP); const sp2 = sup.stars.geometry.attributes.position;
  for (let i = 0; i < sp2.count; i++) { const v = V(rnd(i) - .5, Math.abs(rnd(i + 1) - .3) + .05, rnd(i + 2) - .5).normalize().multiplyScalar(250); sp2.setXYZ(i, v.x, v.y, v.z); }
  SUP.fog = new THREE.Fog('#000', 30, 200);
  sup.hemi = new THREE.HemisphereLight('#ffffff', '#444444', .6); SUP.add(sup.hemi);
  sup.fill = new THREE.DirectionalLight('#fff4e6', 1.2); sup.fill.position.set(3, 5, 9); SUP.add(sup.fill);
  sup.sun = new THREE.DirectionalLight('#fff4e6', 3); sup.sun.castShadow = true; sup.sun.shadow.mapSize.set(2048, 2048); Object.assign(sup.sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 80 }); SUP.add(sup.sun); SUP.add(sup.sun.target);
  sup.sunball = mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false }), V(0, 0, 0), SUP, { cast: false });
  sup.glow = mesh(new THREE.SphereGeometry(1.6, 32, 20), new THREE.MeshBasicMaterial({ color: '#ffe8a0', transparent: true, opacity: .25, fog: false }), V(0, 0, 0), SUP, { cast: false });
  sup.rocks = []; for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, r = 3 + rnd(i + 1) * 25; sup.rocks.push(mesh(new THREE.DodecahedronGeometry(.15 + rnd(i + 2) * .5, 0), std('#888', { r: .95 }), V(Math.cos(a) * r, .1, Math.sin(a) * r - 4), SUP, { rot: [rnd(i), rnd(i + 1), 0] })); }
  sup.olympus = mesh(new THREE.ConeGeometry(70, 16, 48, 1, true), std('#a8482a', { r: .95 }), V(30, 6, -140), SUP, { cast: false });
  sup.cliff = mesh(new THREE.BoxGeometry(60, 6, 8), std('#77726d', { r: .95 }), V(0, 0, -30), SUP, { rot: [0, .2, .05], cast: false });
  sup.ice = mesh(new THREE.CylinderGeometry(3, 3.2, .1, 32), std('#e8f6ff', { r: .2, x: { emissive: '#9fd8ff', emissiveIntensity: .2 } }), V(-2, .05, -6), SUP, { cast: false });
  // Venera 13
  sup.venera = group(V(-3.2, 0, -2.5), SUP); mesh(new THREE.CylinderGeometry(.9, 1.0, .3, 24), std('#c9ccd4', { m: .6 }), V(0, .15, 0), sup.venera);
  mesh(new THREE.SphereGeometry(.6, 24, 16), std('#d8dbe2', { m: .6 }), V(0, .8, 0), sup.venera); mesh(new THREE.CylinderGeometry(.5, .5, .1, 24), std('#9aa3b0', { m: .6 }), V(0, 1.5, 0), sup.venera);
  mesh(new THREE.CylinderGeometry(.03, .03, .8, 8), INK, V(0, 1.9, 0), sup.venera);
  sup.dust = snowPoints(2500, .08, '#d8885a', SUP);
  sup.moons = [0, 1].map(j => mesh(new THREE.DodecahedronGeometry(j ? .7 : 1.1, 1), std('#7a6a5a', { r: .95, x: { fog: false } }), V(0, 0, 0), SUP, { cast: false, scale: [1.3, 1, 1] }));
  sup.bubbles = []; for (let i = 0; i < 10; i++) sup.bubbles.push(mesh(new THREE.SphereGeometry(.03 + rnd(i) * .03, 8, 6), std('#bfe8ff', { r: .1, x: { transparent: true, opacity: .7 } }), V(0, 0, 0), SUP, { cast: false }));
  sup.frost = std('#bfe8ff', { r: .2 });
}
const LOOK = { // suelo, cielo arriba, cielo horizonte, niebla [color, cerca, lejos], sol tamaño, sol color, luz
  mercurio: ['#8f8a85', '#000000', '#05050a', ['#05050a', 60, 260], 4.5, '#fff6d8', 4],
  venus: ['#a8703a', '#d8a050', '#f0c070', ['#e0a050', 4, 34], 0, '#fff0c0', 1.4],
  marte: ['#b8552c', '#c48a5a', '#e8b080', ['#d8a070', 25, 160], 1, '#fff6e8', 2.6],
};
function sceneSuperficie(lt, d, t, line, i) {
  put(SUP, { hazel: false }); casco(true);
  const p = line.planeta || 'marte', mo = line.momento || 'dia', ac = line.accion || 'caminar', k = clamp(lt / d);
  let [gc, top, hor, [fc, fn, ff], sunS, sunC, li] = LOOK[p];
  if (mo === 'noche') { top = '#000'; hor = '#020208'; li = .25; sunS = 0; }
  if (mo === 'atardecer') { top = '#1a2030'; hor = '#4a7ab8'; fc = '#3a5a8a'; li = 1.2; }
  if (mo === 'tormenta') { fn = 2; ff = 16 - k * 6; }
  sup.groundM.color.set(mo === 'noche' ? '#4a4a52' : gc); sup.sky.uniforms.top.value.set(top); sup.sky.uniforms.hor.value.set(hor);
  SUP.fog.color.set(fc); SUP.fog.near = fn; SUP.fog.far = ff; sup.sun.intensity = li; sup.hemi.intensity = mo === 'noche' ? .15 : .6; sup.fill.intensity = mo === 'noche' ? .35 : 1.2;
  sup.stars.visible = p === 'mercurio' || mo === 'noche'; sup.stars.material.opacity = .9;
  const sunPos = mo === 'atardecer' ? V(-30, 4, -80) : V(-25, 30, -70);
  sup.sunball.visible = sup.glow.visible = sunS > 0; sup.sunball.position.copy(sunPos); sup.glow.position.copy(sunPos); sup.sunball.scale.setScalar(sunS || 1); sup.glow.scale.setScalar(sunS || 1);
  sup.glow.material.color.set(mo === 'atardecer' ? '#9fd0ff' : '#ffe8a0'); sup.glow.material.opacity = mo === 'atardecer' ? .5 : .25;
  sup.sun.position.copy(sunPos).normalize().multiplyScalar(30); sup.sun.target.position.set(0, 0, 0);
  sup.rocks.forEach(r => r.material.color.set(mo === 'noche' ? '#555' : gc).multiplyScalar(.8));
  sup.olympus.visible = p === 'marte' && mo === 'olimpo'; sup.cliff.visible = p === 'mercurio' && mo === 'acantilado'; sup.ice.visible = p === 'mercurio' && mo === 'polo'; sup.venera.visible = p === 'venus';
  sup.moons.forEach((m, j) => { m.visible = mo === 'lunas'; m.position.set(-12 + j * 20 + t * .4, 18 - j * 6, -60); m.rotation.y = t * .2; });
  sup.dust.visible = p === 'marte' && (mo === 'tormenta' || ac === 'tormenta') || p === 'venus';
  sup.dust.material.color.set(p === 'venus' ? '#ffd890' : '#d8885a');
  if (sup.dust.visible) { const P = sup.dust.geometry.attributes.position; for (let j = 0; j < P.count; j++) P.setXYZ(j, ((rnd(j) * 40 + t * (p === 'venus' ? 1 : 9)) % 40) - 20, rnd(j + 1) * 6, (rnd(j + 2) - .5) * 30); P.needsUpdate = true; }
  // Dummy
  const o = { t, pos: [0, 0, 0], yaw: .3, mood: 'normal', mouth: 'smile', look: [-.3, .2], armL: .3, armR: .3 };
  if (ac === 'caminar') Object.assign(o, { pos: [lerp(-1.2, .8, k), 0, 0], yaw: 1.2, legL: walk(t, .8), legR: -walk(t, .8), armL: .2 + walk(t, .3), armR: .2 - walk(t, .3), mood: 'normal', mouth: 'o', headYaw: -.8 });
  if (ac === 'sudar') Object.assign(o, { mood: 'squint', mouth: 'wobbly', sweat: 1, glow: .3 + k * .4 });
  if (ac === 'congelar') { Object.assign(o, { mood: 'scared', mouth: 'flat', armL: .7, armR: .7, fwdL: 1, fwdR: 1, elL: 2, elR: 2 }); }
  if (ac === 'mirar') Object.assign(o, { yaw: 2.6, look: [0, .6], nod: -.4, mouth: 'o', armR: 1.5, fwdR: .8 });
  if (ac === 'esperar') Object.assign(o, { pos: [0, -.35, 0], legL: 1.5, legR: 1.5, kneeL: -1.4, kneeR: -1.4, mood: 'squint', mouth: 'flat', armR: .4, fwdR: .6 + Math.abs(Math.sin(t * 6)) * .3 });
  if (ac === 'aplastar') { const sq = easeOut(clamp((lt - 1) / 1.5)); Object.assign(o, { squash: sq * .75, mood: 'scared', mouth: 'wobbly', glow: .4 + sq * .4, armL: 1.5, armR: 1.5 }); }
  if (ac === 'aplastado') Object.assign(o, { squash: .85, glow: .8, mood: 'squint', mouth: 'wobbly', armL: 1.5, armR: 1.5, pos: [0, 0, 0] });
  if (ac === 'hervir') { Object.assign(o, { mood: 'scared', mouth: 'o', armL: 1, armR: 1 }); sup.bubbles.forEach((b, j) => { const kk = (t * .8 + j / 10) % 1; b.visible = true; b.position.set((rnd(j) - .5) * .6, 1 + kk * 1.4, .3 + (rnd(j + 1) - .5) * .3); }); }
  else sup.bubbles.forEach(b => b.visible = false);
  if (ac === 'saltar') { const ph = (lt % 1.8) / 1.8, h = Math.sin(ph * Math.PI) * 2.2; Object.assign(o, { pos: [0, h, 0], mood: 'happy', mouth: 'open', armL: 2.6, armR: 2.6, legL: h > .1 ? .5 : 0, kneeL: h > .1 ? -.8 : 0 }); }
  if (ac === 'tormenta') Object.assign(o, { lean: .4, yaw: -1.2, mood: 'squint', mouth: 'wobbly', armL: 1.6, fwdL: 1.4, armR: .4, legL: walk(t, .3), legR: -walk(t, .3) });
  if (ac === 'tocar') Object.assign(o, { bend: .9, nod: .3, armR: .3, fwdR: 1.6, mouth: 'o', look: [0, -.6] });
  poseDummy(dummy, o);
  dummy.glowMats[0].emissive.multiplyScalar(1); if (ac === 'congelar') { dummy.glowMats[0].color.lerp(new THREE.Color('#bfe8ff'), .7); dummy.glowMats[1].color.lerp(new THREE.Color('#8fc8e8'), .7); }
  poseBolt(bolt, { t, pos: [1.4, 2.2, .4], yaw: -.5, pitch: .1, fog: p === 'venus' ? .5 : 0, crack: ac === 'aplastado' });
  let cams = [[[0, 1.6, 6.5], [0, 1.2, 0], 40], [[3.5, 1.3, 5], [0, 1.1, 0], 40], [[-3, 2.2, 5.8], [0, 1.0, 0], 42]];
  if (['mirar', 'acantilado'].includes(ac) || ['olimpo', 'atardecer', 'nubes', 'lunas', 'acantilado'].includes(mo)) cams = [[[1.5, 1.0, 5], [-1, 3.2, -20], 48]];
  // Short (vertical): la cámara mira justo encima de Dummy (él abajo y centrado, el cielo arriba); así los otros ángulos,
  // que giran alrededor de ese punto, no lo sacan del cuadro (031, 14-dic).
  if (!HORIZ && cams.length === 1 && cams[0][1][2] < -5) cams = [[[1.6, 1.0, 4.6], [-.1, 1.9, 0], 46], [[-1.8, 1.25, 4.3], [0, 1.9, 0], 46]];
  if (ac === 'saltar') cams = [[[0, 2.2, 8], [0, 2, 0], 44]];
  const [cp, cl, cf] = pick(i, cams); camAt([cp[0] + Math.sin(t * .3) * .15, cp[1], cp[2]], cl, HORIZ ? cf : cf + 12);
  if (mo === 'olimpo') bigText('OLYMPUS MONS', W * .6, H * .2, 66, '#fff', clamp(lt * 2));
  if (mo === 'polo') bigText('ICE', W * .32, H * .65, 80, '#bfe8ff', clamp(lt * 2));
  if (mo === 'lunas') { bigText('PHOBOS', W * .3, H * .18, 48, '#fff', clamp(lt * 2)); bigText('DEIMOS', W * .7, H * .3, 48, '#fff', clamp(lt * 2 - .5)); }
  if (ac === 'esperar') bigText('DAY 1 of 176', W * .75, H * .3, 60, C.yellow, clamp(lt * 2));
}

// ---------- NUBES (gigantes gaseosos) ----------
const NUB = new THREE.Scene(); const nub = {};
const GAS = { jupiter: ['#c89a6a', '#e6cfa8', '#8a5a3a'], saturno: ['#d8bc7a', '#f0e0b0', '#9a7a4a'], urano: ['#7fc8d0', '#bff0f4', '#3a7a88'], neptuno: ['#2f4fb8', '#7f9fff', '#101a50'] };
{
  NUB.background = new THREE.Color('#c89a6a'); NUB.fog = new THREE.Fog('#c89a6a', 4, 40);
  nub.hemi = new THREE.HemisphereLight('#ffffff', '#553322', 1.1); NUB.add(nub.hemi);
  const l = new THREE.DirectionalLight('#fff4e6', 1.6); l.position.set(4, 10, 6); NUB.add(l);
  nub.flash = new THREE.PointLight('#cfe8ff', 0, 40); nub.flash.position.set(-4, -3, -6); NUB.add(nub.flash);
  nub.clouds = []; const cm = std('#ffffff', { r: 1, x: { transparent: true, opacity: .55, depthWrite: false } });
  for (let i = 0; i < 40; i++) nub.clouds.push(mesh(new THREE.SphereGeometry(2 + rnd(i) * 3, 14, 10), cm.clone(), V(0, 0, 0), NUB, { scale: [2.2, .5, 1.6], cast: false }));
  nub.streaks = []; const sm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .35 });
  for (let i = 0; i < 40; i++) nub.streaks.push(mesh(new THREE.BoxGeometry(3, .03, .03), sm, V(0, 0, 0), NUB, { cast: false }));
  nub.stink = []; for (let i = 0; i < 12; i++) nub.stink.push(mesh(new THREE.TorusGeometry(.18, .025, 6, 16, Math.PI * 1.4), std('#9adf4a', { x: { emissive: '#7acf2a', emissiveIntensity: .8, transparent: true, opacity: .8 } }), V(0, 0, 0), NUB, { cast: false }));
}
function sceneNubes(lt, d, t, line, i) {
  put(NUB, { hazel: false }); casco(true);
  const p = line.planeta || 'jupiter', ac = line.accion || 'caer', [c0, c1, c2] = GAS[p], k = clamp(lt / d);
  const deep = ac === 'aplastar' ? k : 0, col = new THREE.Color(c0).lerp(new THREE.Color(c2), deep * .8 + (ac === 'caer' ? k * .3 : 0));
  NUB.background = col; NUB.fog.color.copy(col); NUB.fog.far = 40 - deep * 25;
  const fall = ac === 'viento' ? 1 : 4, wind = ac === 'viento' ? 14 : 0;
  nub.clouds.forEach((c, j) => { const y = ((rnd(j) * 40 + t * fall * (1 + rnd(j + 1))) % 40) - 20, x = ((rnd(j + 2) * 60 + t * wind) % 60) - 30;
    c.position.set(x, y, -4 - rnd(j + 3) * 20 + (j % 3) * 4); c.material.color.set(j % 2 ? c1 : c0).lerp(new THREE.Color(c2), deep * .6); });
  nub.streaks.forEach((s, j) => { s.visible = ac === 'viento'; s.position.set(((rnd(j) * 40 + t * 40) % 40) - 20, (rnd(j + 1) - .3) * 6, -1 - rnd(j + 2) * 8); });
  nub.stink.forEach((s, j) => { s.visible = ac === 'oler'; const kk = (t * .5 + j / 12) % 1; s.position.set(-2 + (j % 4) * 1.3, -1 + kk * 4, -1.5); s.rotation.set(0, 0, t + j); s.material.opacity = 1 - kk; });
  nub.flash.intensity = (line.momento === 'rayos' || p === 'jupiter') && Math.sin(t * 7) > .93 ? 400 : 0;
  const o = { t, pos: [0, 1 + Math.sin(t * 2) * .1, 0], yaw: t * .3, roll: Math.sin(t * 1.3) * .3, mood: 'scared', mouth: 'o', armL: 2.6, armR: 2.6, legL: .3, legR: -.2 };
  if (ac === 'aplastar') Object.assign(o, { squash: easeOut(clamp((lt - .8) / 1.5)) * .8, glow: k * .6, mouth: 'wobbly' });
  if (ac === 'congelar') { Object.assign(o, { mood: 'squint', mouth: 'flat', armL: .7, armR: .7, fwdL: 1, fwdR: 1, elL: 2, elR: 2, roll: 0, yaw: .3 }); }
  if (ac === 'viento') { const blow = clamp((lt - .4) / 1.4); Object.assign(o, { pos: [HORIZ ? lerp(0, 9, blow * blow) : lerp(0, -.8, blow) + Math.sin(t * 2.3) * .2, 1 + Math.sin(t * 9) * .2, 0], roll: HORIZ ? -1.2 * blow - .3 : -.9 * blow - .2, yaw: 0, armL: 2.9, armR: 2.9, legL: .9, legR: .6, mouth: 'open' }); }
  if (ac === 'oler') Object.assign(o, { mood: 'squint', mouth: 'wobbly', armR: 1.2, fwdR: 1.6, elR: 2.2, yaw: .2, roll: 0, nod: .2 });
  if (ac === 'mirar') Object.assign(o, { mood: 'normal', look: [-.6, -.3], yaw: .4 });
  poseDummy(dummy, o);
  if (ac === 'congelar') { dummy.glowMats[0].color.lerp(new THREE.Color('#bfe8ff'), .7); dummy.glowMats[1].color.lerp(new THREE.Color('#8fc8e8'), .7); }
  poseBolt(bolt, { t, pos: [-1.3, 2.4, -.3], yaw: .7, pitch: .2, scared: true, fog: deep });
  const [cp, cl] = pick(i, [[[0, 3.2, 5.4], [0, 1.6, 0]], [[3, 1.4, 4.6], [0, 1.8, 0]], [[-2.5, 4, 4], [0, 1.4, 0]]]);
  camAt(cp, cl, HORIZ ? 50 : 60);
  bigText(PLANET_EN[p], HORIZ ? 230 : W / 2, HORIZ ? 200 : H * .78, HORIZ ? 60 : 76, '#fff', clamp(lt * 2) * .85);
}

// ---------- BAÑERA ----------
const TUB = new THREE.Scene(); const tub = {};
{
  TUB.background = new THREE.Color('#03040c'); const st = snowPoints(3000, .5, '#ffffff', TUB); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) - .5, rnd(i + 2) - .5).normalize().multiplyScalar(200); p.setXYZ(i, v.x, v.y, v.z); }
  TUB.add(new THREE.AmbientLight('#8090b0', .5)); const l = new THREE.DirectionalLight('#fff4e6', 2.6); l.position.set(-6, 8, 8); TUB.add(l);
  const shape = new THREE.Shape(); shape.moveTo(-5, 0); shape.lineTo(5, 0); shape.absarc(5, 2, 2, -Math.PI / 2, 0, false); shape.lineTo(7, 3.2); shape.lineTo(-7, 3.2); shape.lineTo(-7, 2); shape.absarc(-5, 2, 2, Math.PI, Math.PI * 1.5, false);
  tub.body = mesh(new THREE.ExtrudeGeometry(shape, { depth: 6, bevelEnabled: true, bevelSize: .2, bevelThickness: .2 }), std('#f4f4fa', { r: .25 }), V(0, 0, -3), TUB);
  // bañera de verdad: el cuerpo macizo llega a 3,2 → el agua va A RAS (3,25) con un borde blanco alrededor, para que se lea
  // «bañera llena» en el primer fotograma (antes el agua quedaba dentro del sólido y se veía una franja gris).
  tub.water = mesh(new THREE.BoxGeometry(13.2, .12, 5.4), std('#4fb4ff', { r: .05, m: .1, x: { transparent: true, opacity: .92 } }), V(0, 3.48, 0), TUB, { cast: false });
  const rim = std('#ffffff', { r: .2 });
  for (const [x, z, w, dd] of [[0, -2.9, 14.4, .6], [0, 2.9, 14.4, .6], [-6.9, 0, .6, 6.4], [6.9, 0, .6, 6.4]]) mesh(new THREE.BoxGeometry(w, .5, dd), rim, V(x, 3.6, z), TUB);
  { const f = group(V(-6.4, 3.6, -2.4), TUB), cr = std('#d8dde6', { m: .9, r: .2 }); // grifo cromado
    mesh(new THREE.CylinderGeometry(.18, .18, 1.6, 16), cr, V(0, .8, 0), f); mesh(new THREE.CylinderGeometry(.16, .16, 1.4, 16), cr, V(.6, 1.55, 0), f, { rot: [0, 0, Math.PI / 2] });
    for (const z of [-.6, .6]) mesh(new THREE.CylinderGeometry(.22, .22, .3, 12), std(z < 0 ? '#e0443a' : '#3a7be0'), V(-.1, .5, z), f); }
  const tiles = canvasTex(512, 512, (g, w) => { g.fillStyle = '#9fd4e8'; g.fillRect(0, 0, w, w); g.strokeStyle = '#e8f6fb'; g.lineWidth = 6;
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * w / 8, 0); g.lineTo(k * w / 8, w); g.stroke(); g.beginPath(); g.moveTo(0, k * w / 8); g.lineTo(w, k * w / 8); g.stroke(); } }, [4, 3]);
  mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ map: tiles, roughness: .6 }), V(0, 14, -4), TUB, { cast: false });
  const floorT = canvasTex(256, 256, (g, w) => { for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { g.fillStyle = (a + b) % 2 ? '#f0ece4' : '#3c4a5c'; g.fillRect(a * w / 4, b * w / 4, w / 4, w / 4); } }, [10, 10]);
  mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ map: floorT, roughness: .7 }), V(0, -.8, 0), TUB, { rot: [-Math.PI / 2, 0, 0], cast: false });
  TUB.add(new THREE.HemisphereLight('#ffffff', '#8899aa', 1.1));
  for (const x of [-5, 5]) mesh(new THREE.SphereGeometry(.5, 16, 12), std('#d8b04a', { m: .7 }), V(x, -.3, 2.5), TUB);
  tub.sat = group(V(0, 2.6, 0), TUB);
  mesh(new THREE.SphereGeometry(2.2, 48, 32), new THREE.MeshStandardMaterial({ map: PTEX.saturno, roughness: .8 }), V(0, 0, 0), tub.sat);
  const rg = mesh(new THREE.RingGeometry(2.8, 4.8, 96), new THREE.MeshStandardMaterial({ map: RING_TEX, transparent: true, side: THREE.DoubleSide }), V(0, 0, 0), tub.sat, { rot: [-Math.PI / 2 + .35, 0, 0], cast: false });
  { const uv = rg.geometry.attributes.uv, pos = rg.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - 2.8) / 2, .5); } }
  tub.duck = group(V(4, 2.7, 1.2), TUB); mesh(new THREE.SphereGeometry(.45, 16, 12), std('#ffcc1f'), V(0, 0, 0), tub.duck, { scale: [1.3, .9, 1] }); mesh(new THREE.SphereGeometry(.3, 16, 12), std('#ffcc1f'), V(.35, .5, 0), tub.duck); mesh(new THREE.ConeGeometry(.1, .25, 8), std('#ff7a1a'), V(.65, .5, 0), tub.duck, { rot: [0, 0, -Math.PI / 2] });
}
function sceneBanera(lt, d, t, line, i) {
  put(TUB, { dummy: false }); casco(false);
  const big = line.bocadillo ? lerp(1, 2.4, easeOut(clamp(lt / 1.2))) : 1;
  tub.sat.scale.setScalar(big); tub.sat.position.set(0, 3.2 + Math.sin(t * 1.5) * .12 + (big - 1) * 1.6, 0); tub.sat.rotation.set(Math.sin(t) * .05, t * .2, Math.sin(t * 1.3) * .05);
  tub.duck.position.set(4 + Math.sin(t * .7) * .3, 3.75 + Math.sin(t * 2) * .08, 1.2);
  poseHazel(hazel, { pos: [-6.2, 0, 4.5], yaw: .5, s: 2, mood: line.bocadillo ? 'annoyed' : 'excited', look: [.5, .5], nod: -.3, armR: line.bocadillo ? .3 : 1.6, fwdR: line.bocadillo ? 2.6 : .8, elR: line.bocadillo ? 1.9 : .2 });
  poseBolt(bolt, { t, pos: [6, 6, 2], yaw: -.7, s: 2, scared: !!line.bocadillo });
  if (HORIZ) camAt([0, 6, 20], [0, 3.2, 0], 42); else { const k = easeOut(clamp(lt / 2.5)); camAt([lerp(2.5, 0, k), lerp(17, 12, k), lerp(17, 12, k)], [0, 3, 0], 52); } // vertical: desde arriba (se ve el agua) y acercándose desde el fotograma 0 // vertical: más cerca, la bañera llena el plano
  if (!line.bocadillo && !line.pantalla) bigText('LESS DENSE THAN WATER', W / 2, HORIZ ? H * .14 : H * .22, HORIZ ? 70 : 60, C.yellow, clamp(lt * 2));
}

// ---------- ANILLOS ----------
const RNG = new THREE.Scene(); const rng = {};
{
  RNG.background = new THREE.Color('#03040c'); const st = snowPoints(3000, .5, '#ffffff', RNG); const p = st.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = V(rnd(i) - .5, rnd(i + 1) - .5, rnd(i + 2) - .5).normalize().multiplyScalar(200); p.setXYZ(i, v.x, v.y, v.z); }
  RNG.add(new THREE.AmbientLight('#8090b0', .5)); const l = new THREE.DirectionalLight('#fff4e6', 2.6); l.position.set(-6, 5, 8); RNG.add(l);
  rng.sat = mesh(new THREE.SphereGeometry(60, 64, 40), new THREE.MeshStandardMaterial({ map: PTEX.saturno, roughness: .8 }), V(-40, -20, -140), RNG, { cast: false });
  const geo = new THREE.DodecahedronGeometry(1, 0), mat = std('#e8eef4', { r: .5 });
  rng.ice = new THREE.InstancedMesh(geo, mat, 600); RNG.add(rng.ice);
  rng.board = mesh(new THREE.DodecahedronGeometry(.6, 0), std('#e8eef4', { r: .4 }), V(0, 0, 0), RNG, { scale: [1.6, .5, 1] });
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function sceneAnillos(lt, d, t, line, i) {
  put(RNG, { hazel: false }); casco(true);
  for (let j = 0; j < 600; j++) { const x = ((rnd(j) * 80 - t * 3) % 80 + 80) % 80 - 40, z = -rnd(j + 1) * 40 + 4, y = (rnd(j + 2) - .5) * .8, s = .05 + rnd(j + 3) ** 3 * 1.2;
    _e.set(t * rnd(j) + j, t * .5 + j, 0); _q.setFromEuler(_e); _m.compose(V(x, y - .6, z), _q, V(s, s, s)); rng.ice.setMatrixAt(j, _m); }
  rng.ice.instanceMatrix.needsUpdate = true;
  const surf = line.accion === 'surf';
  rng.board.visible = surf; rng.board.position.set(0, -.2 + Math.sin(t * 2) * .1, 0); rng.board.rotation.set(Math.sin(t) * .1, t * .2, Math.sin(t * 1.4) * .1);
  poseDummy(dummy, surf ? { t, pos: [0, .1 + Math.sin(t * 2) * .1, 0], yaw: 1.2, mood: 'happy', mouth: 'open', armL: 1.4, armR: 1.4, fwdL: -.3, fwdR: .3, legL: .3, legR: -.4, kneeL: -.3, kneeR: -.3, lean: Math.sin(t * 1.4) * .1 }
    : { t, pos: [0, .5 + Math.sin(t) * .1, 0], yaw: -.4, mood: 'normal', mouth: 'o', look: [-.5, -.4], armL: 1.2, armR: 1.4, fwdR: 1.2, roll: Math.sin(t * .6) * .2 });
  poseBolt(bolt, { t, pos: [1.4, 2, .4], yaw: -.5 });
  if (surf) camAt([3.2, 1.6, 5.2], [0, .8, 0], HORIZ ? 46 : 56); else camAt([0, .1, 6.5], [0, .3, -6], HORIZ ? 50 : 62);
  if (!surf) { bigText('280,000 KM WIDE', W / 2, HORIZ ? H * .16 : H * .22, HORIZ ? 76 : 66, '#fff', clamp(lt * 2)); bigText('~10 M THICK', W / 2, HORIZ ? H * .28 : H * .3, HORIZ ? 76 : 66, C.yellow, clamp(lt * 2 - 1.2)); }
}

// ---------- FOTOS ----------
Object.assign(FOTOS, {
  venera(g, w, h) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8a050'); gr.addColorStop(1, '#6a3a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,30,10,${.3 + rnd(i) * .3})`; g.beginPath(); g.ellipse(rnd(i) * w, 380 + rnd(i + 1) * 300, 30 + rnd(i + 2) * 60, 8 + rnd(i + 3) * 14, 0, 0, 7); g.fill(); }
    g.fillStyle = '#c9ccd4'; g.beginPath(); g.moveTo(0, h); g.lineTo(140, 560); g.lineTo(w - 140, 560); g.lineTo(w, h); g.fill(); g.fillStyle = '#6a6e78'; for (let x = 160; x < w - 160; x += 40) g.fillRect(x, 560, 18, 140);
    return ['Venera 13 — surface of Venus', 'USSR, March 1982 · lasted 127 minutes']; },
  galileo(g, w, h) { g.fillStyle = '#05060c'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 300, 0, h); gr.addColorStop(0, '#e6cfa8'); gr.addColorStop(1, '#8a5a3a'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, 1300, 1000, 0, 7); g.fill();
    g.fillStyle = '#d8d2c4'; g.beginPath(); g.arc(w / 2, 220, 90, Math.PI, 0); g.fill(); g.strokeStyle = '#d8d2c4'; g.lineWidth = 3; for (const x of [-80, -30, 30, 80]) { g.beginPath(); g.moveTo(w / 2 + x, 220); g.lineTo(w / 2, 380); g.stroke(); }
    g.fillStyle = '#9aa3b0'; g.beginPath(); g.arc(w / 2, 400, 34, 0, 7); g.fill(); return ['Galileo atmospheric probe', 'NASA, December 1995 · 58 minutes of data']; },
  cassini(g, w, h) { g.fillStyle = '#05060c'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6cf8f'; g.beginPath(); g.arc(w / 2, 420, 200, 0, 7); g.fill();
    g.strokeStyle = 'rgba(230,210,170,.8)'; g.lineWidth = 18; g.beginPath(); g.ellipse(w / 2, 420, 330, 70, -.2, 0, 7); g.stroke();
    g.fillStyle = '#d8d2c4'; g.fillRect(140, 130, 40, 30); g.beginPath(); g.arc(160, 120, 30, Math.PI, 0); g.fill(); return ['Cassini at Saturn (2004–2017)', 'NASA / ESA · Grand Finale, 15 Sep 2017']; },
  punto(g, w, h) { g.fillStyle = '#0a0806'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(160,110,70,0)'); gr.addColorStop(.5, 'rgba(160,110,70,.35)'); gr.addColorStop(1, 'rgba(160,110,70,0)'); g.fillStyle = gr; g.fillRect(0, 120 + k * 150, w, 50); }
    circ(g, 470, 440, 4, '#9fc8ff'); g.strokeStyle = '#ffcc1f'; g.lineWidth = 4; g.beginPath(); g.arc(470, 440, 28, 0, 7); g.stroke(); return ['"Pale Blue Dot" — Voyager 1', 'NASA, 14 Feb 1990 · 6 billion km away']; },
});

registrar({ SCENES: { lab: sceneLab, sistema: sceneSistema, cohete: sceneCohete, espacio: sceneEspacio, superficie: sceneSuperficie, nubes: sceneNubes, banera: sceneBanera, anillos: sceneAnillos, estudio: sceneEstudio } });
