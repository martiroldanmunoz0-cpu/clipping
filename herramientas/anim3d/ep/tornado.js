// Episodio 016 — "Dropping a Crash Test Dummy Into a Tornado" (largo, 16:9)
// Escenas: lab (gesto, monitor), campo (accion + viento en mph), dentro (accion), vuelo (accion), casa (mito de la
//          ventana), puente (mito del puente), estudio (foto).
// campo.accion: llegar | nube | muro | embudo | viento | paja | granizo | coche | romper | caer | alejar | final
// dentro.accion: subir | mirar | rayos | rapido        vuelo.accion: volar | papeles
// HUD: medidor de viento a la derecha con la escala EF (campo con viento > 0 y dentro).
import { THREE, rnd, V, std, mesh, group, canvasTex, noise, INK, dummy, hazel, bolt, poseDummy, poseHazel, poseBolt,
  put, camAt, screen, snowPoints, registrar, HORIZ, CUR } from '../nucleo.js';
import { sceneLab, sceneEstudio, FOTOS, MON, txt, circ, casco } from '../entornos.js';

const FOV = f => HORIZ ? f : f * 1.35;
const EF = [[65, 'EF0', '#7fd36b'], [86, 'EF1', '#d9e34a'], [111, 'EF2', '#ffb000'], [136, 'EF3', '#ff7a1a'], [166, 'EF4', '#ff3b3b'], [200, 'EF5', '#b03bff']];
const efDe = v => { let n = -1; EF.forEach(([a], j) => { if (v >= a) n = j; }); return n; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();

// casco de obra amarillo (con abolladuras: escalas de los «golpes» que se van sumando)
const hat = group(V(0, .2, 0), dummy.head); hat.visible = false;
{ const hm = std('#f4f4f2', { r: .3 }); mesh(new THREE.SphereGeometry(.25, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), hm, V(0, -.02, 0), hat);
  mesh(new THREE.CylinderGeometry(.32, .32, .02, 28), hm, V(0, -.02, .03), hat); mesh(new THREE.BoxGeometry(.04, .06, .44), hm, V(0, .2, 0), hat); }
const dents = []; for (let k = 0; k < 6; k++) { const d = mesh(new THREE.SphereGeometry(.05, 10, 8), std('#9a9a96', { r: .6 }), V(Math.cos(k * 1.3) * .17, .1 + (k % 3) * .03, Math.sin(k * 1.3) * .17), hat, { cast: false }); d.scale.set(1, .35, 1); d.visible = false; dents.push(d); }

// =====================================================================================
// CAMPO (Tornado Alley): trigo, valla, granero, silo, molino, postes, casa, camioneta, puente de autopista
// =====================================================================================
const FIELD = new THREE.Scene(); const f = {};
{
  f.skyU = { top: { value: new THREE.Color('#5d97d6') }, hor: { value: new THREE.Color('#e9f2fb') } };
  FIELD.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: f.skyU,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(normalize(p).y*2.2,0.,1.); gl_FragColor = vec4(mix(hor, top, h),1.); }' })));
  FIELD.fog = new THREE.Fog('#e9f2fb', 40, 170);
  f.hemi = new THREE.HemisphereLight('#e8f2ff', '#6a5a3a', 1.1); FIELD.add(f.hemi);
  f.sun = new THREE.DirectionalLight('#fff1dc', 2.4); f.sun.position.set(10, 16, 8); f.sun.castShadow = true; f.sun.shadow.mapSize.set(2048, 2048);
  Object.assign(f.sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -8, near: 1, far: 60 }); f.sun.shadow.bias = -.0005; FIELD.add(f.sun);
  f.flash = new THREE.DirectionalLight('#dfe8ff', 0); f.flash.position.set(-6, 20, -20); FIELD.add(f.flash);
  // suelo: trigo segado + camino de tierra
  const soil = canvasTex(1024, 1024, (g, w, h) => { noise(g, w, h, '#b8994e', 26000, .14, 2); for (let y = 0; y < h; y += 10) { g.fillStyle = `rgba(90,70,30,${.12 + rnd(y) * .1})`; g.fillRect(0, y, w, 3); } }, [30, 30]);
  mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: soil, roughness: 1 }), V(0, 0, 0), FIELD, { rot: [-Math.PI / 2, 0, 0], cast: false });
  const road = canvasTex(256, 1024, (g, w, h) => { noise(g, w, h, '#9c8a6c', 9000, .2, 3); g.fillStyle = 'rgba(70,55,40,.35)'; g.fillRect(w * .25, 0, 24, h); g.fillRect(w * .7, 0, 24, h); }, [1, 20]);
  mesh(new THREE.PlaneGeometry(5, 400), new THREE.MeshStandardMaterial({ map: road, roughness: 1 }), V(7, .01, 0), FIELD, { rot: [-Math.PI / 2, 0, 0], cast: false });
  // trigo (instanciado; se dobla con el viento)
  const stalk = new THREE.BoxGeometry(.016, .9, .016); stalk.translate(0, .45, 0);
  f.wheat = new THREE.InstancedMesh(stalk, std('#d8b45a', { r: .8 }), 3600); f.wheat.castShadow = false; f.wheat.receiveShadow = true; FIELD.add(f.wheat);
  f.wpos = []; for (let j = 0; j < 3600; j++) { let x = (rnd(j) - .5) * 44, z = -28 + rnd(j + 1) * 36; if (Math.abs(x - 7) < 3.2) x += x < 7 ? -3.2 : 3.2; if (Math.hypot(x, z) < 1.2) z -= 1.5; f.wpos.push([x, z, .7 + rnd(j + 2) * .5]); }
  f.heads = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.022, .07, 3, 6), std('#e8c56a', { r: .7 }), 3600); f.heads.castShadow = false; FIELD.add(f.heads);
  // valla con alambre (el poste de Dummy en el origen)
  f.posts = group(V(0, 0, 0), FIELD); const wood = std('#7a5a3a', { r: .9 });
  for (let k = -8; k <= 8; k++) if (k) mesh(new THREE.CylinderGeometry(.07, .08, 1.3, 8), wood, V(k * 2.2, .65, -.35), f.posts, { rot: [rnd(k) * .06, 0, (rnd(k + 9) - .5) * .08] });
  for (const y of [.55, .95]) mesh(new THREE.CylinderGeometry(.008, .008, 35, 4), std('#8a8f96', { m: .8, r: .3 }), V(0, y, -.35), f.posts, { rot: [0, 0, Math.PI / 2], cast: false });
  f.post = group(V(0, 0, -.18), FIELD); mesh(new THREE.CylinderGeometry(.11, .12, 2.8, 10), wood, V(0, 1.4, 0), f.post);
  f.postTop = group(V(0, 1.05, 0), f.post); f.postTop.add(new THREE.Object3D());
  f.rope = mesh(new THREE.TorusGeometry(.2, .022, 6, 20), std('#d8c090', { r: .9 }), V(0, 1.02, .16), FIELD, { rot: [Math.PI / 2, 0, 0], cast: false });
  f.straw = mesh(new THREE.CylinderGeometry(.012, .012, .6, 5), std('#ffd84a', { r: .6, x: { emissive: '#5a4400' } }), V(.2, 1.95, .02), f.post, { rot: [0, 0, Math.PI / 2 - .15], cast: false }); f.straw.visible = false;
  // radio meteorológica en una caja
  f.radio = group(V(1.1, 0, .6), FIELD); mesh(new THREE.BoxGeometry(.5, .4, .4), std('#8a6a44', { r: .9 }), V(0, .2, 0), f.radio);
  mesh(new THREE.BoxGeometry(.32, .18, .12), std('#2a2e36', { r: .4 }), V(0, .49, 0), f.radio); f.led = mesh(new THREE.SphereGeometry(.025, 8, 6), std('#ff2d2d', { x: { emissive: '#ff2d2d', emissiveIntensity: 2 } }), V(.1, .52, .065), f.radio, { cast: false });
  mesh(new THREE.CylinderGeometry(.006, .006, .3, 4), std('#c0c4cc', { m: .8 }), V(-.12, .7, 0), f.radio, { rot: [0, 0, .3] });
  // granero rojo con puerta (sale volando con EF1), silo y molino
  f.barn = group(V(-9, 0, -11), FIELD); { const red = std('#a8322a', { r: .8 }), wh = std('#f2efe6', { r: .7 }), roof = std('#4a4a52', { r: .6, m: .3 });
    mesh(new THREE.BoxGeometry(6, 4, 7), red, V(0, 2, 0), f.barn); const sh = new THREE.Shape(); sh.moveTo(-3.3, 0); sh.lineTo(0, 2.6); sh.lineTo(3.3, 0); sh.lineTo(-3.3, 0);
    f.roof = mesh(new THREE.ExtrudeGeometry(sh, { depth: 7.4, bevelEnabled: false }), roof, V(0, 4, -3.7), f.barn);
    const sh2 = new THREE.Shape(); sh2.moveTo(-3, 0); sh2.lineTo(0, 2.4); sh2.lineTo(3, 0); sh2.lineTo(-3, 0); mesh(new THREE.ExtrudeGeometry(sh2, { depth: 6.9, bevelEnabled: false }), red, V(0, 4, -3.45), f.barn);
    for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.15, 4, .1), wh, V(s * 3, 2, 3.51), f.barn);
    f.door = group(V(-1.2, 0, 3.55), f.barn); mesh(new THREE.BoxGeometry(2.4, 3, .1), red, V(1.2, 1.5, 0), f.door);
    mesh(new THREE.BoxGeometry(2.4, .12, .12), wh, V(1.2, 1.5, .06), f.door, { rot: [0, 0, .9] }); mesh(new THREE.BoxGeometry(2.4, .12, .12), wh, V(1.2, 1.5, .06), f.door, { rot: [0, 0, -.9] });
    mesh(new THREE.BoxGeometry(2.6, 3.1, .05), std('#1a1410'), V(0, 1.55, 3.5), f.barn, { cast: false });
    for (let k = 0; k < 4; k++) mesh(new THREE.BoxGeometry(.9, .8, .1), wh, V(-1.8 + k * 1.2, 5.2, 3.52), f.barn).visible = k === 1 || k === 2; }
  f.silo = group(V(-4.5, 0, -14), FIELD); mesh(new THREE.CylinderGeometry(1.4, 1.4, 8, 24), std('#c9ccd2', { m: .6, r: .35 }), V(0, 4, 0), f.silo);
  mesh(new THREE.SphereGeometry(1.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#c9ccd2', { m: .6, r: .35 }), V(0, 8, 0), f.silo);
  for (let k = 0; k < 8; k++) mesh(new THREE.TorusGeometry(1.42, .03, 6, 32), std('#8a8f96', { m: .7 }), V(0, .8 + k, 0), f.silo, { rot: [Math.PI / 2, 0, 0], cast: false });
  f.mill = group(V(12, 0, -16), FIELD); { const st = std('#b8bcc4', { m: .6, r: .4 });
    for (const [x, z] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) mesh(new THREE.CylinderGeometry(.05, .05, 9, 5), st, V(x * .5, 4.5, z * .5), f.mill, { rot: [z * .08, 0, -x * .08] });
    f.blades = group(V(0, 9, .5), f.mill); for (let k = 0; k < 16; k++) mesh(new THREE.BoxGeometry(.16, 1.4, .02), std('#e8e8ee', { m: .5 }), V(0, .85, 0), group(V(0, 0, 0), f.blades), { cast: false }).parent.rotation.z = k * Math.PI / 8;
    mesh(new THREE.BoxGeometry(.1, .5, 1.6), st, V(0, 9, -.6), f.mill); }
  // postes de luz junto al camino
  f.poles = []; for (let k = 0; k < 9; k++) { const p = group(V(10, 0, 12 - k * 14), FIELD); mesh(new THREE.CylinderGeometry(.1, .13, 7, 8), wood, V(0, 3.5, 0), p);
    mesh(new THREE.BoxGeometry(1.8, .12, .12), wood, V(0, 6.6, 0), p); f.poles.push(p); }
  for (const x of [-.8, .8]) mesh(new THREE.CylinderGeometry(.01, .01, 130, 4), INK, V(10 + x, 6.7, -44), FIELD, { rot: [Math.PI / 2, 0, 0], cast: false });
  // árboles
  f.trees = []; for (let k = 0; k < 14; k++) { const tr = group(V(-22 + rnd(k) * 12 + (k > 6 ? 30 : 0), 0, -24 + rnd(k + 3) * 14), FIELD);
    mesh(new THREE.CylinderGeometry(.15, .22, 2.2, 7), std('#5a4030'), V(0, 1.1, 0), tr); const top = group(V(0, 2.2, 0), tr);
    for (let j = 0; j < 4; j++) mesh(new THREE.DodecahedronGeometry(.9 + rnd(k + j) * .5, 0), std(['#4f7a32', '#5f8a3c', '#46702c'][j % 3], { r: .9 }), V((rnd(j + k) - .5) * 1.2, .6 + j * .35, (rnd(j * 3 + k) - .5) * 1.2), top);
    tr.userData.top = top; f.trees.push(tr); }
  // casa de la granja (mito de la ventana)
  f.house = group(V(16, 0, 2), FIELD); { const wall = std('#e9e2cf', { r: .8 }), roof = std('#5a3a30', { r: .7 });
    mesh(new THREE.BoxGeometry(5, 3, 4), wall, V(0, 1.5, 0), f.house); const sh = new THREE.Shape(); sh.moveTo(-2.8, 0); sh.lineTo(0, 1.8); sh.lineTo(2.8, 0); sh.lineTo(-2.8, 0);
    mesh(new THREE.ExtrudeGeometry(sh, { depth: 4.4, bevelEnabled: false }), roof, V(0, 3, -2.2), f.house);
    mesh(new THREE.BoxGeometry(.9, 2, .08), std('#6a3a2a'), V(1.4, 1, 2.01), f.house); mesh(new THREE.BoxGeometry(1.6, .12, 1.4), wall, V(1.4, .06, 2.6), f.house);
    f.win = group(V(-1, 1.6, 2.02), f.house); mesh(new THREE.BoxGeometry(1.3, 1.1, .06), std('#f4f4f4'), V(0, 0, 0), f.win);
    f.glass = []; for (let k = 0; k < 2; k++) f.glass.push(mesh(new THREE.BoxGeometry(.58, .48, .02), new THREE.MeshPhysicalMaterial({ color: '#bfe2ff', transparent: true, opacity: .45, roughness: .05 }), V(0, k ? -.26 : .26, .04), f.win, { cast: false }));
    f.shards = []; for (let k = 0; k < 24; k++) { const s = mesh(new THREE.TetrahedronGeometry(.05 + rnd(k) * .05, 0), new THREE.MeshPhysicalMaterial({ color: '#d6efff', transparent: true, opacity: .7 }), V(0, 0, 0), f.house, { cast: false }); s.visible = false; f.shards.push(s); } }
  // puente de autopista (mito del puente), lejos en el camino
  f.bridge = group(V(60, 0, -30), FIELD); { const con = std('#a9a9a4', { r: .9 });
    mesh(new THREE.BoxGeometry(16, 1.1, 5), con, V(0, 5.2, 0), f.bridge); for (const x of [-4.5, 4.5]) mesh(new THREE.BoxGeometry(1, 4.7, 4), con, V(x, 2.35, 0), f.bridge);
    mesh(new THREE.BoxGeometry(16, .6, .2), std('#d8d8d2'), V(0, 6.05, 2.4), f.bridge); mesh(new THREE.BoxGeometry(16, .6, .2), std('#d8d8d2'), V(0, 6.05, -2.4), f.bridge);
    mesh(new THREE.PlaneGeometry(40, 8), new THREE.MeshStandardMaterial({ map: road, roughness: 1 }), V(0, .02, 0), f.bridge, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false });
    const sign = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#1e6b3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20); txt(g, 'I-35', w / 2, h * .38, 80); txt(g, 'OKLAHOMA CITY', w / 2, h * .74, 40); });
    mesh(new THREE.PlaneGeometry(3, 1.5), new THREE.MeshStandardMaterial({ map: sign }), V(0, 6.9, 2.55), f.bridge, { cast: false }); }
  // camioneta
  f.truck = group(V(0, 0, 0), FIELD); { const body = std('#2f6fb5', { r: .35, m: .3 }), dark = std('#1d1f24', { r: .6 });
    mesh(new THREE.BoxGeometry(4.2, .7, 1.8), body, V(0, .75, 0), f.truck); mesh(new THREE.BoxGeometry(1.8, .8, 1.7), body, V(.5, 1.45, 0), f.truck);
    mesh(new THREE.BoxGeometry(1.4, .6, 1.72), std('#9fcfff', { r: .1, m: .4 }), V(.55, 1.5, 0), f.truck, { cast: false });
    for (const [x, z] of [[-1.4, .9], [1.4, .9], [-1.4, -.9], [1.4, -.9]]) mesh(new THREE.CylinderGeometry(.38, .38, .3, 16), dark, V(x, .38, z), f.truck, { rot: [Math.PI / 2, 0, 0] });
    mesh(new THREE.BoxGeometry(.1, .35, 1.6), std('#e8e8ee', { m: .7 }), V(2.12, .75, 0), f.truck); }
  // montón de paja (aterrizaje)
  f.hay = group(V(0, 0, 0), FIELD); { const hm = std('#e6c766', { r: 1 }); mesh(new THREE.SphereGeometry(1.5, 18, 12), hm, V(0, 0, 0), f.hay, { scale: [1.2, .7, 1.1] });
    for (let k = 0; k < 60; k++) mesh(new THREE.CylinderGeometry(.01, .01, .5, 3), hm, V((rnd(k) - .5) * 3, rnd(k + 1) * .9, (rnd(k + 2) - .5) * 2.6), f.hay, { rot: [rnd(k) * 3, rnd(k + 4) * 3, rnd(k + 5) * 3], cast: false }); }
  // nube de la tormenta: base oscura + nube muro que gira + embudo
  f.storm = group(V(0, 0, -45), FIELD); const cM = std('#3c4250', { r: 1 }), cM2 = std('#4c5262', { r: 1 });
  f.base = group(V(0, 22, 0), f.storm); for (let k = 0; k < 46; k++) { const a = rnd(k) * 6.28, r = 4 + rnd(k + 1) * 34; mesh(new THREE.SphereGeometry(4 + rnd(k + 2) * 5, 14, 10), k % 2 ? cM : cM2, V(Math.cos(a) * r, rnd(k + 3) * 2, Math.sin(a) * r * .7), f.base, { scale: [1.4, .45, 1.2], cast: false }); }
  f.wall = group(V(0, 19.5, 0), f.storm); for (let k = 0; k < 4; k++) { const ring = group(V(0, -k * .9, 0), f.wall); const r = 9 - k * 1.6;
    for (let j = 0; j < 12; j++) mesh(new THREE.SphereGeometry(1.6 + rnd(j + k) * .8, 12, 8), k % 2 ? cM : cM2, V(Math.cos(j * .52) * r, 0, Math.sin(j * .52) * r), ring, { scale: [1.5, .5, 1], cast: false }); }
  const swirl = (a, b, op) => canvasTex(512, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let k = 0; k < 260; k++) { g.strokeStyle = `rgba(${b},${.15 + rnd(k) * op})`; g.lineWidth = 2 + rnd(k + 1) * 10; const y = rnd(k + 2) * h; g.beginPath(); g.moveTo(-20, y); g.bezierCurveTo(w * .3, y - 30, w * .6, y + 40, w + 20, y - 10 + rnd(k + 3) * 20); g.stroke(); } }, [3, 2]);
  const prof = []; for (let k = 0; k <= 20; k++) { const y = k / 20; prof.push(new THREE.Vector2(.9 + Math.pow(y, 1.8) * 5.2 + Math.sin(y * 9) * .08, y * 20)); }
  f.funnel = group(V(0, 0, 0), f.storm);
  f.fun1 = mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshStandardMaterial({ map: swirl('#6d6a66', '210,205,195', .4), color: '#c4bdb2', emissive: '#4a453e', roughness: 1, transparent: true, opacity: .95, side: THREE.DoubleSide, depthWrite: true }), V(0, 0, 0), f.funnel, { cast: false });
  f.fun2 = mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x * 1.25 + .25, p.y)), 48), new THREE.MeshStandardMaterial({ map: swirl('#7a6a58', '150,120,90', .5), color: '#9a8a78', roughness: 1, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false }), V(0, 0, 0), f.funnel, { cast: false });
  f.dust = snowPoints(900, .35, '#8a7a62', FIELD); f.dust.material.opacity = .35;
  f.dust.material.map = canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }); f.dust.material.depthWrite = false;
  // escombros: tablas y gravilla (instanciados) + papeles
  f.boards = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, .08, .2), std('#8a6a44', { r: .9 }), 140); f.boards.frustumCulled = false; FIELD.add(f.boards);
  f.gravel = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.06, 0), std('#6a6258', { r: 1 }), 400); f.gravel.frustumCulled = false; FIELD.add(f.gravel);
  f.hail = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshPhysicalMaterial({ color: '#eef6ff', roughness: .15, transparent: true, opacity: .9 }), 500); f.hail.frustumCulled = false; FIELD.add(f.hail);
}
const F_ALL = () => [f.truck, f.hay, f.storm, f.dust, f.boards, f.gravel, f.hail, f.straw];

function vientoDe(line, k) { // velocidad que enseña el medidor: de la frase anterior con «viento» a la de esta
  const L = (window.__TL || {}).lineas || []; const idx = L.findIndex(x => x.id === line.id); let prev = 0;
  for (let j = idx - 1; j >= 0; j--) if (L[j].viento != null) { prev = L[j].viento; break; }
  const v = line.viento ?? prev; if (idx === 0) return v; return lerp(prev > v ? v : prev, v, easeOut(clamp(k * 1.6)));
}
function cielo(s) { // s: 0 = cielo azul, 1 = tormenta (verde-gris)
  f.skyU.top.value.set('#5d97d6').lerp(new THREE.Color('#2a3036'), s); f.skyU.hor.value.set('#e9f2fb').lerp(new THREE.Color('#7f8f7a'), s);
  FIELD.fog.color.copy(f.skyU.hor.value); FIELD.fog.near = lerp(40, 18, s); FIELD.fog.far = lerp(170, 110, s);
  f.sun.intensity = lerp(2.4, .55, s); f.hemi.intensity = lerp(1.1, .75, s); f.hemi.color.set('#e8f2ff').lerp(new THREE.Color('#b8c8b0'), s);
  window.__tinte = s > .5 ? [.96, 1.02, .98] : [1.02, 1, .97];
}
function rayo(t, prob = .5) { // destello de rayo de vez en cuando
  const ph = (t * .7) % 1, on = rnd(Math.floor(t * .7)) < prob && ph < .12; f.flash.intensity = on ? 3.5 * (1 - ph / .12) : 0; return on;
}
function trigo(t, v, cx = 0, cz = 0) { // dobla el trigo según el viento (v en mph), desde el lado del tornado
  const b = clamp(v / 140) * .9, flat = v > 160;
  for (let j = 0; j < f.wpos.length; j++) { const [x, z, s] = f.wpos[j], w = Math.sin(t * (2 + b * 6) + x * .6 + z * .3) * (.08 + b * .25);
    _e.set(-(b + w) * (flat ? 1.2 : 1), 0, (rnd(j) - .5) * .2); _q.setFromEuler(_e); _s.set(1, s, 1); _m.compose(V(x, 0, z), _q, _s); f.wheat.setMatrixAt(j, _m);
    const hx = x, hy = .9 * s * Math.cos(b + w), hz = z + .9 * s * Math.sin(b + w); _m.compose(V(hx, hy, hz), _q, V(1, 1, 1)); f.heads.setMatrixAt(j, _m); }
  f.wheat.instanceMatrix.needsUpdate = true; f.heads.instanceMatrix.needsUpdate = true;
  f.trees.forEach((tr, j) => { tr.userData.top.rotation.x = -clamp(v / 150) * .45 - Math.sin(t * 3 + j) * .05 * (1 + v / 60); });
  f.blades.rotation.z = t * (1 + v / 8);
}
function embudo(t, x, z, s = 1, baja = 1) { // el tornado en (x, z); s = escala; baja = 0..1 lo que ha bajado de la nube
  f.storm.visible = true; f.storm.position.set(x, 0, z); f.funnel.visible = baja > .01; f.funnel.scale.set(s, baja, s); f.funnel.position.y = 20 * (1 - baja);
  f.fun1.rotation.y = t * 3.2; f.fun2.rotation.y = t * 2.1; f.wall.children.forEach((r, k) => r.rotation.y = t * (.25 + k * .08)); f.base.rotation.y = t * .03;
  f.dust.visible = baja > .95; if (f.dust.visible) { const P = f.dust.geometry.attributes.position;
    for (let j = 0; j < P.count; j++) { const a = t * (1.5 + rnd(j) * 1.5) + rnd(j + 1) * 6.28, r = s * (1 + rnd(j + 2) * 3.2), y = rnd(j + 3) * 4 * s; P.setXYZ(j, x + Math.cos(a) * r, y, z + Math.sin(a) * r); }
    P.needsUpdate = true; f.dust.material.size = .9 * s; }
}
function escombros(t, n, cx, cz, r, h, vuelan = 0, dx = 0) { // tablas y gravilla dando vueltas alrededor de (cx, cz); vuelan = pasan junto a Dummy
  f.boards.visible = f.gravel.visible = n > 0; f.boards.count = Math.min(140, n); f.gravel.count = Math.min(400, n * 3);
  for (let j = 0; j < f.boards.count; j++) { let p;
    if (j < vuelan) { const k = ((t * (.6 + rnd(j) * .5) + rnd(j + 1)) % 1); p = V(lerp(-14, 14, k) + dx, .4 + rnd(j + 2) * 3.2 + Math.sin(k * 6) * .3, -1.5 + rnd(j + 3) * 4.5); }
    else { const a = t * (1.2 + rnd(j) * 1.4) + rnd(j + 1) * 6.28, rr = r * (.6 + rnd(j + 2) * .9); p = V(cx + Math.cos(a) * rr, rnd(j + 3) * h + 1, cz + Math.sin(a) * rr); }
    _e.set(t * (2 + rnd(j)) + j, t * 3 + j, t * (1 + rnd(j + 4))); _q.setFromEuler(_e); _m.compose(p, _q, V(1, 1, 1)); f.boards.setMatrixAt(j, _m); }
  for (let j = 0; j < f.gravel.count; j++) { let p;
    if (j < vuelan * 3) { const k = ((t * (1.1 + rnd(j) * .6) + rnd(j + 1)) % 1); p = V(lerp(-10, 10, k) + dx, .2 + rnd(j + 2) * 2.6, -1 + rnd(j + 3) * 3.5); }
    else { const a = t * (1.6 + rnd(j) * 1.4) + rnd(j + 1) * 6.28, rr = r * (.4 + rnd(j + 2)); p = V(cx + Math.cos(a) * rr, rnd(j + 3) * h, cz + Math.sin(a) * rr); }
    _m.compose(p, _q.identity(), V(1, 1, 1)); f.gravel.setMatrixAt(j, _m); }
  f.boards.instanceMatrix.needsUpdate = true; f.gravel.instanceMatrix.needsUpdate = true;
}
function granizo(t, n) {
  f.hail.visible = true; f.hail.count = n;
  for (let j = 0; j < n; j++) { const k = (t * (.9 + rnd(j) * .3) + rnd(j + 1)) % 1, x = (rnd(j + 2) - .5) * 12 + k * 3, z = (rnd(j + 3) - .5) * 9;
    const y = k < .8 ? lerp(12, 0, k / .8) : Math.sin((k - .8) / .2 * Math.PI) * .25; const s = .6 + rnd(j + 4) * (j % 9 === 0 ? 2.6 : 1);
    _m.compose(V(x, y, z), _q.identity(), V(s, s, s)); f.hail.setMatrixAt(j, _m); }
  f.hail.instanceMatrix.needsUpdate = true;
}
function lineasViento(v, t) { // rayas blancas de viento por encima del 3D
  if (v < 20) return; const n = Math.round(clamp(v / 300) * 60) + 6;
  despues(() => { ctx.save(); ctx.lineCap = 'round';
    for (let j = 0; j < n; j++) { const sp = 900 + v * 9, x = ((rnd(j) * W * 1.5 + t * sp) % (W * 1.5)) - W * .25, y = rnd(j + 7) * H, L = 60 + v * 1.4 * (.5 + rnd(j + 3));
      ctx.strokeStyle = `rgba(255,255,255,${.06 + clamp(v / 300) * .22})`; ctx.lineWidth = 2 + rnd(j + 1) * 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - L, y + L * .06); ctx.stroke(); }
    ctx.restore(); });
}
function medidor(v) { // HUD: velocidad del viento con la escala EF
  despues(() => { ctx.save(); const x = W - 120, y0 = HORIZ ? 120 : 420, h = HORIZ ? H - 300 : 900, w = 26, MAX = 320; const Y = s => y0 + h * (1 - Math.min(1, s / MAX));
    ctx.fillStyle = 'rgba(20,20,30,.55)'; ctx.fillRect(x, y0, w, h);
    EF.forEach(([a, n, c], j) => { const b = j + 1 < EF.length ? EF[j + 1][0] : MAX; ctx.fillStyle = c; ctx.fillRect(x, Y(b), w, Y(a) - Y(b)); });
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.strokeRect(x, y0, w, h);
    ctx.font = `800 ${HORIZ ? 18 : 22}px Inter`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    EF.forEach(([a, n], j) => { const b = j + 1 < EF.length ? EF[j + 1][0] : MAX; ctx.fillStyle = efDe(v) === j ? '#fff' : 'rgba(255,255,255,.6)'; ctx.fillText(n, x - 10, (Y(a) + Y(b)) / 2); });
    const yy = Y(v); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(x + w + 4, yy); ctx.lineTo(x + w + 24, yy - 12); ctx.lineTo(x + w + 24, yy + 12); ctx.fill();
    ctx.font = `900 ${HORIZ ? 30 : 36}px Inter`; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; const s = `${Math.round(v)} mph`;
    ctx.strokeText(s, x - 10, yy - (HORIZ ? 28 : 34)); ctx.fillStyle = C.yellow; ctx.fillText(s, x - 10, yy - (HORIZ ? 28 : 34));
    ctx.font = `800 ${HORIZ ? 20 : 24}px Inter`; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'center'; ctx.fillText('WIND', x + w / 2, y0 - 24); ctx.restore(); });
}
function golpes(n) { hat.visible = true; dents.forEach((d, j) => d.visible = j < n); }

function sceneCampo(lt, d, t, line, i) {
  put(FIELD, { hazel: false }); casco(false); const k = clamp(lt / d), ac = line.accion || 'viento', u = lt - (CUR.a || 0), kk = CUR.k || 0;
  const v = ['viento', 'paja', 'granizo', 'coche', 'romper'].includes(ac) ? vientoDe(line, k) : 0;
  F_ALL().forEach(o => o.visible = false); f.radio.visible = true; f.post.visible = true; f.post.rotation.set(0, 0, 0); f.rope.visible = true; f.door.rotation.set(0, 0, 0); f.door.position.set(-1.2, 0, 3.55);
  f.led.material.emissiveIntensity = Math.sin(t * 12) > 0 ? 3 : .2; f.flash.intensity = 0; f.boards.count = 0;
  golpes(Math.round(clamp((vientoDe(line, 1) - 140) / 40) * 6) * (['viento', 'granizo', 'coche', 'romper', 'caer', 'final'].includes(ac) ? 1 : 0));
  // tormenta y tornado según la acción
  let storm = 1, tx = 0, tz = -45, ts = 1, baja = 0;
  if (ac === 'llegar') storm = .25;
  else if (ac === 'nube') { storm = lerp(.4, .8, k); baja = 0; tz = -55; tx = 10; }
  else if (ac === 'muro') { storm = .85; tz = -42; tx = 12; }
  else if (ac === 'embudo') { storm = .95; tz = -34; tx = 13; ts = 1.7; baja = line.id === '02' ? 1 : easeOut(clamp((lt - .6) / (d * .7))); }
  else if (['viento', 'paja', 'granizo', 'coche', 'romper'].includes(ac)) { const c = clamp(v / 300); tz = lerp(-34, -13, c); tx = lerp(14, 5, c); ts = lerp(1.5, 2.0, c); baja = 1; }
  else if (ac === 'caer' || ac === 'final') { storm = ac === 'final' ? .45 : .8; tz = -70; tx = -8; ts = 1.6; baja = ac === 'final' ? 0 : 1; }
  else if (ac === 'alejar') { storm = .7; tz = -60; tx = -8; ts = 1.6; baja = 1 - easeOut(clamp((lt - .8) / (d * .7))); }
  cielo(storm); embudo(t, tx, tz, ts, baja);
  if (storm > .7) rayo(t, ac === 'muro' ? .7 : .4);
  trigo(t, Math.max(v, storm * 15), tx, tz);
  if (v > 60) escombros(t, Math.round(clamp((v - 60) / 140) * 120) + 10, tx, tz, 3.2 * ts, 14 * ts, Math.round(clamp((v - 90) / 120) * 18));
  if (v > 85) { const dk = clamp((v - 85) / 15); f.door.position.set(-1.2 + dk * 6, dk * 4, 3.55 + dk * 8); f.door.rotation.set(dk * 4, dk * 6, dk * 2); f.door.visible = dk < .95; } else f.door.visible = true;
  // Dummy atado al poste
  let dpos = [0, 0, .25], dyaw = 0, dopt = { mood: 'normal', mouth: 'smile', look: [0, 0], armL: .2, armR: .2 };
  const tiron = clamp(v / 200), flap = Math.sin(t * (8 + v * .08));
  if (v > 0) dopt = { mood: v > 110 ? 'scared' : 'normal', mouth: v > 110 ? 'wobbly' : 'o', look: [-.6, .1], headYaw: -.4, lean: -tiron * .25, roll: Math.sin(t * 9) * .02 * tiron,
    armL: .6 + tiron * 1.4 + flap * .35 * tiron, armR: .6 + tiron * 1.4 - flap * .35 * tiron, fwdL: -.3 - tiron * .6, fwdR: -.3 - tiron * .6, legL: v > 120 ? Math.sin(t * 14) * .25 : 0, legR: v > 120 ? -Math.sin(t * 14) * .25 : 0 };
  if (ac === 'llegar') { f.truck.visible = true; const dr = easeOut(clamp(lt / (d * .6))); f.truck.position.set(7, 0, lerp(-28, 2.5, dr)); f.truck.rotation.set(0, -Math.PI / 2, 0);
    dopt = { mood: 'happy', mouth: 'smile', look: [.7, 0], headYaw: .4, armR: 2.5, elR: .4, armL: .2 }; }
  if (ac === 'nube' || ac === 'muro') dopt = { mood: ac === 'muro' ? 'scared' : 'normal', mouth: 'o', look: [-.3, .8], nod: -.35, armL: .3, armR: ac === 'muro' && line.id === '11' ? 2.6 : .4, fwdR: ac === 'muro' ? 1.3 : 0 };
  if (ac === 'embudo') dopt = { mood: 'scared', mouth: 'wobbly', look: [-.3, .4], nod: -.15, armL: .9, armR: .9, fwdL: .5, fwdR: .5 };
  if (ac === 'paja') { f.straw.visible = true; f.straw.position.set(lerp(-3, .2, easeOut(clamp(lt * 3))), 1.95, .02); dopt = { ...dopt, look: [.8, .2], headYaw: .7, mood: 'scared', mouth: 'o' }; }
  if (ac === 'granizo') { granizo(t, 420); dopt = { ...dopt, nod: -.2, armL: 2.6 + flap * .2, armR: 2.6 - flap * .2, fwdL: .4, fwdR: .4, elL: 1.6, elR: 1.6 }; }
  if (ac === 'coche') { f.truck.visible = true; const kc0 = i === 0 && !HORIZ ? .44 : 0, kc = clamp(kc0 + (1 - kc0) * (lt - (kc0 ? 0 : .3)) / (d - .6)); f.truck.position.set(lerp(-14, 14, kc), 1.2 + Math.abs(Math.sin(kc * 9)) * 1.5, -3.2); f.truck.rotation.set(kc * 9, .3, Math.PI + kc * 3);
    dopt = { ...dopt, look: [-.9 + kc * 1.8, 0], headYaw: lerp(-.8, .8, kc) }; }
  if (ac === 'romper') { const kb = clamp((lt - .3) / .5); f.post.rotation.set(0, 0, -kb * 1.2); dpos = [kb * 1.5, kb * 1.2, .25]; dyaw = -kb * 2; f.rope.visible = kb < .2;
    dopt = { mood: 'scared', mouth: 'open', look: [0, .8], armL: 2.8, armR: 2.8, legL: .8, legR: -.4, lean: -.5 * kb }; }
  if (ac === 'caer' || ac === 'final') { f.hay.visible = true; f.hay.position.set(-2, 0, -4); f.radio.visible = false; f.post.visible = false; f.rope.visible = false;
    const kf = ac === 'caer' ? easeOut(clamp(lt / 1.2)) : 1; dpos = [-2 + (1 - kf) * 6, lerp(9, 1.05, kf), -4 + (1 - kf) * 3]; dyaw = .5 + (1 - kf) * 8;
    dopt = ac === 'caer' ? { mood: kf < 1 ? 'scared' : 'squint', mouth: kf < 1 ? 'open' : 'wobbly', armL: 2.8, armR: 2.6, legL: .6, legR: .3, lean: -.6 * kf, squash: kf >= 1 ? .1 : 0 }
      : { mood: 'squint', mouth: 'wobbly', lean: -.55, armL: 2.2, armR: 1.9, legL: .9, legR: .7, headRoll: Math.sin(t * 2) * .15, roll: Math.sin(t * 1.6) * .05 }; }
  if (ac === 'alejar') { f.hay.visible = true; f.hay.position.set(-2, 0, -4); f.radio.visible = false; f.post.visible = false; f.rope.visible = false; dpos = [-2, 1.05, -4]; dyaw = .5;
    dopt = { mood: 'normal', mouth: 'o', lean: -.5, look: [-.8, .3], armL: 2.2, armR: .4, legL: .9, legR: .7 }; }
  if (ac !== 'romper' && ac !== 'caer' && ac !== 'final' && ac !== 'alejar') f.rope.position.set(0, 1.02, .2);
  poseDummy(dummy, { t, pos: dpos, yaw: dyaw, ...dopt });
  poseBolt(bolt, { t, pos: ac === 'muro' && line.id === '12' ? [lerp(.9, 3, Math.sin(clamp(lt / d) * Math.PI)), lerp(2.3, 7, Math.sin(clamp(lt / d) * Math.PI)), .2] : [1.3 + (v > 100 ? Math.sin(t * 11) * .08 : 0), 2.3 + Math.sin(t * 1.7) * .1, .4], yaw: -.5, pitch: .2 });
  bolt.root.visible = !['caer', 'final', 'alejar'].includes(ac) && v < 170;
  // cámara
  const sh = v > 100 ? Math.sin(t * 37) * .015 * clamp(v / 200) : 0;
  if (ac === 'llegar') camAt(kk % 2 ? [3.2, 1.6, 6] : [lerp(-6, -5, u / 8), 2.6, 11], kk % 2 ? [.5, 1.2, 0] : [1.5, 1.6, -4], FOV(kk % 2 ? 40 : 46));
  else if (ac === 'nube' || ac === 'muro') camAt(kk % 2 ? [-1.6, .7, 3.2] : [lerp(-3, -2.4, u / 8), 1.2, 9], kk % 2 ? [.8, 2.4, -6] : [9, 6.5, -40], FOV(kk % 2 ? 48 : 56));
  else if (ac === 'embudo') camAt(kk % 2 ? [-2.6, 1.3, 3.4] : [lerp(-2.6, -2, u / 8), 1.3, 7.5], kk % 2 ? [2, 2.6, -8] : [9, 5, -34], FOV(kk % 2 ? 48 : 54));
  else if (ac === 'paja') camAt(kk % 2 ? [1.0, 2.05, 1.1] : [1.9, 2.0, 2.6], kk % 2 ? [.15, 1.9, -.1] : [.05, 1.8, -.1], FOV(kk % 2 ? 34 : 42));
  else if (ac === 'coche') camAt([-2.4 + sh, 1.6, 6.4], [1, 1.6, -2], FOV(52));
  else if (ac === 'romper') camAt([3 + sh, 1.8, 5.4], [.6, 1.8, 0], FOV(46));
  else if (ac === 'caer') camAt([2.5, 2.2, 3.5], [-2, lerp(4, 1.2, clamp(lt / 1.2)), -4], FOV(48));
  else if (ac === 'final' || ac === 'alejar') camAt(kk % 2 ? [1.6, 3.4, -1.2] : [1.2, 2.6, 2.4], kk % 2 ? [-2, 1.4, -4.4] : [-3.2, 4, -14], FOV(kk % 2 ? 40 : 54));
  else if (i === 0) camAt([lerp(-2.2, -1.9, u / 4) + sh, .8 + sh, 3.4], [1.6, 3.6, -8], FOV(60));
  else { const o = [[[lerp(-2.6, -2.2, u / 6), 1.4, 4.6], [1.5, 2.6, -6], 54], [[.9, 2.2, 2.4], [0, 2, 0], 40], [[3, 1.4, 3.4], [-.3, 1.8, -1], 46],
      [[-1.8, 2.3, 1.6], [4, 3, -14], 56], [[1.6, .5, 2.2], [0, 2.3, 0], 50], [[-4.5, 2.4, 5.5], [2, 2.2, -4], 50]][(CUR.gid * 7 + kk) % 6];
    // Short (vertical): el cuadro es estrecho; si se mira lejos, Dummy se sale por el borde (030, 14-dic). Se mira a un
    // punto cerca de él, en la misma dirección: él dentro y el tornado/granizo detrás.
    const lk = HORIZ ? o[1] : [o[1][0] * .08, 1.9, o[1][2] * .08];
    camAt([o[0][0] + sh, o[0][1] + sh, o[0][2]], lk, FOV(o[2])); }
  if (v > 0) { medidor(v); lineasViento(v, t); }
  else if (ac === 'embudo' || ac === 'muro') lineasViento(18 + storm * 10, t);
  if (ac === 'llegar') bigText('OKLAHOMA', W / 2, HORIZ ? 120 : 330, HORIZ ? 70 : 96, '#fff', clamp(lt * 3) * clamp((d - lt) * 3));
  if (ac === 'romper' && lt > .35) bigText('SNAP!', W / 2, HORIZ ? 200 : 420, HORIZ ? 140 : 170, '#ff5a3a', clamp((lt - .35) * 5), -.06, back((lt - .35) * 3));
  if (ac === 'muro' && line.id === '12' && lt > d * .55) bigText('?!', W * .35, HORIZ ? 220 : 460, HORIZ ? 110 : 140, C.yellow, 1, .1, back((lt - d * .55) * 4));
}

// =====================================================================================
// DENTRO del tornado: tubo hueco que gira, paredes de polvo, rayos dentro de las paredes
// =====================================================================================
const IN = new THREE.Scene(); const n = {};
{
  IN.background = new THREE.Color('#2e2a26'); IN.fog = new THREE.FogExp2('#3a342e', .03);
  n.amb = new THREE.AmbientLight('#b8a890', 1.2); IN.add(n.amb); n.hemi = new THREE.HemisphereLight('#e8e0d0', '#3a2a1a', .9); IN.add(n.hemi);
  n.key = new THREE.PointLight('#fff2dc', 9, 14, 1.2); n.key.position.set(1.5, 3, 3); IN.add(n.key);
  n.bolt = new THREE.PointLight('#cfe0ff', 0, 40, 1); IN.add(n.bolt);
  const wallT = canvasTex(1024, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a5048'); gr.addColorStop(1, '#6e5e4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 600; k++) { g.strokeStyle = `rgba(${rnd(k) > .5 ? '40,30,20' : '190,175,150'},${.1 + rnd(k + 1) * .3})`; g.lineWidth = 2 + rnd(k + 2) * 12; const y = rnd(k + 3) * h; g.beginPath(); g.moveTo(-20, y); g.bezierCurveTo(w * .3, y + 60, w * .6, y - 60, w + 20, y + 30); g.stroke(); } }, [4, 3]);
  n.tex = wallT; n.wall = mesh(new THREE.CylinderGeometry(7, 9, 80, 64, 1, true), new THREE.MeshStandardMaterial({ map: wallT, roughness: 1, side: THREE.BackSide, emissive: '#000000' }), V(0, 30, 0), IN, { cast: false });
  n.wall2 = mesh(new THREE.CylinderGeometry(6.2, 8, 80, 48, 1, true), new THREE.MeshStandardMaterial({ map: wallT, color: '#c8b8a0', roughness: 1, side: THREE.BackSide, transparent: true, opacity: .35, depthWrite: false }), V(0, 30, 0), IN, { cast: false });
  // rayos: zigzags brillantes dentro de la pared
  n.zz = []; for (let k = 0; k < 6; k++) { const pts = []; let x = 0, y = 0; for (let s = 0; s < 9; s++) { pts.push(V(x, y, 0)); x += (rnd(k * 9 + s) - .5) * 2.4; y += 1.6 + rnd(k + s) * 1.4; }
    const z = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0 })); const a = k * 1.05;
    z.position.set(Math.cos(a) * 6.6, 4 + rnd(k) * 20, Math.sin(a) * 6.6); z.rotation.y = -a + Math.PI / 2; IN.add(z); n.zz.push(z); }
  n.boards = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, .08, .2), std('#8a6a44', { r: .9 }), 120); n.boards.frustumCulled = false; IN.add(n.boards);
  n.gravel = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.07, 0), std('#6a6258', { r: 1 }), 400); n.gravel.frustumCulled = false; IN.add(n.gravel);
  n.fence = group(V(0, 0, 0), IN); { const wood = std('#7a5a3a', { r: .9 }); for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.07, .08, 1.3, 8), wood, V(k * 1.1, 0, 0), n.fence, { rot: [0, 0, Math.PI / 2 + .2] });
    for (const y of [-.3, .3]) mesh(new THREE.CylinderGeometry(.008, .008, 4, 4), std('#8a8f96', { m: .8 }), V(1.6, y, 0), n.fence, { rot: [0, 0, Math.PI / 2], cast: false }); }
  n.snow = snowPoints(2200, .06, '#d8c8b0', IN);
  n.sky = mesh(new THREE.CircleGeometry(6.5, 48), new THREE.MeshBasicMaterial({ color: '#6a7480' }), V(0, 69, 0), IN, { rot: [Math.PI / 2, 0, 0], cast: false });
}
function sceneDentro(lt, d, t, line, i) {
  put(IN, { hazel: false, bolt: false }); casco(false); golpes(6);
  const k = clamp(lt / d), ac = line.accion || 'subir', v = vientoDe(line, k), sp = ac === 'rapido' ? 2.2 : ac === 'subir' ? 1.4 : 1.0, u = lt - (CUR.a || 0), kk = CUR.k || 0;
  n.wall.rotation.y = t * sp; n.wall2.rotation.y = t * sp * 1.4; n.tex.offset.y = -t * .15;
  const rays = ac === 'rayos' || ac === 'mirar' || ac === 'rapido';
  let fl = 0; n.zz.forEach((z, j) => { const on = rays && Math.sin(t * (5 + j) + j * 2) > .82; z.material.opacity = on ? 1 : 0; if (on) fl = 1; });
  n.wall.material.emissive.set(fl ? '#3a3a52' : '#000000'); n.bolt.intensity = fl ? 40 : 0; n.bolt.position.set(Math.cos(t) * 5, 12, Math.sin(t) * 5);
  const y0 = ac === 'subir' ? lerp(.5, 6, easeOut(k)) : 6 + Math.sin(t) * .2, spin = t * sp * 1.1;
  const r = ac === 'mirar' || ac === 'rayos' ? 1.9 : 1.2; const dp = [Math.cos(spin) * r, y0, Math.sin(spin) * r];
  poseDummy(dummy, { t, pos: dp, yaw: -spin + Math.PI / 2, roll: Math.sin(t * 2.3) * .4, mood: ac === 'mirar' || ac === 'rayos' ? 'normal' : 'scared', mouth: ac === 'mirar' || ac === 'rayos' ? 'o' : 'open',
    look: ac === 'mirar' || ac === 'rayos' ? [0, .9] : [Math.sin(t * 3), 0], nod: ac === 'mirar' || ac === 'rayos' ? -.45 : 0, armL: 2.4 + Math.sin(t * 7) * .3, armR: 2.2 - Math.sin(t * 7) * .3, legL: Math.sin(t * 5) * .6, legR: -Math.sin(t * 5) * .6, lean: Math.sin(t * 1.3) * .5 });
  // escombros dando vueltas
  n.boards.count = 100; n.gravel.count = 380;
  for (let j = 0; j < 100; j++) { const a = t * sp * (.8 + rnd(j) * .5) + rnd(j + 1) * 6.28, rr = 2 + rnd(j + 2) * 4.2; _e.set(t * 2 + j, t * 3 + j, j); _q.setFromEuler(_e);
    _m.compose(V(Math.cos(a) * rr, ((rnd(j + 3) * 30 + t * sp * 2) % 30) - 4 + y0, Math.sin(a) * rr), _q, V(1, 1, 1)); n.boards.setMatrixAt(j, _m); }
  for (let j = 0; j < 380; j++) { const a = t * sp * (1 + rnd(j) * .6) + rnd(j + 1) * 6.28, rr = 1.5 + rnd(j + 2) * 5; _m.compose(V(Math.cos(a) * rr, ((rnd(j + 3) * 26 + t * sp * 3) % 26) - 4 + y0, Math.sin(a) * rr), _q.identity(), V(1, 1, 1)); n.gravel.setMatrixAt(j, _m); }
  n.boards.instanceMatrix.needsUpdate = true; n.gravel.instanceMatrix.needsUpdate = true;
  const fa = t * sp * .9; n.fence.position.set(Math.cos(fa) * 2.6, y0 + .8 + Math.sin(t) * .4, Math.sin(fa) * 2.6); n.fence.rotation.set(t * .7, -fa, t * .4);
  const P = n.snow.geometry.attributes.position; for (let j = 0; j < P.count; j++) { const a = t * sp * (1.2 + rnd(j)) + rnd(j + 1) * 6.28, rr = 1 + rnd(j + 2) * 5.5; P.setXYZ(j, Math.cos(a) * rr, ((rnd(j + 3) * 40 + t * 4) % 40) - 5 + y0, Math.sin(a) * rr); } P.needsUpdate = true;
  n.key.position.set(dp[0] + 1.5, y0 + 2.5, dp[2] + 3);
  // cámara
  if (ac === 'mirar' || (ac === 'rayos' && kk % 2 === 0)) { const up = kk % 2 ? 1 : 0; if (up || ac === 'rayos') camAt([0, y0 - 1.5, 0], [.01, y0 + 60, 0], FOV(78)); else camAt([dp[0] + 2.2, y0 + 1.6, dp[2] + 2.2], [dp[0], y0 + 1.2, dp[2]], FOV(44)); }
  else if (kk % 2) camAt([Math.cos(spin + .9) * 4, y0 + 1.6, Math.sin(spin + .9) * 4], [dp[0], y0 + 1.1, dp[2]], FOV(46));
  else camAt([4.6, y0 + lerp(.5, 2.2, clamp(u / 4)), 4.6], [dp[0] * .5, y0 + 1.2, dp[2] * .5], FOV(52));
  window.__tinte = [1.03, .99, .94]; medidor(v); lineasViento(v * .8, t);
  if (fl && ac !== 'subir') despues(() => { ctx.fillStyle = 'rgba(220,230,255,.12)'; ctx.fillRect(0, 0, W, H); });
}

// =====================================================================================
// VUELO: Dummy volando por encima de los campos (cuadrícula de parcelas), el tornado detrás
// =====================================================================================
const AIR = new THREE.Scene(); const a = {};
{
  AIR.background = new THREE.Color('#8a9aa0'); AIR.fog = new THREE.Fog('#8a9aa0', 40, 240);
  AIR.add(new THREE.HemisphereLight('#dfe8ef', '#6a5a3a', 1.1)); const s = new THREE.DirectionalLight('#fff1dc', 1.4); s.position.set(10, 20, 10); AIR.add(s);
  const farms = canvasTex(1024, 1024, (g, w, h) => { const C = ['#c9a85a', '#8aa04a', '#b89048', '#6f8a3e', '#d8c070', '#a88a4a']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = C[(x * 3 + y * 5) % 6]; g.fillRect(x * 128 + 2, y * 128 + 2, 124, 124);
    g.strokeStyle = 'rgba(0,0,0,.08)'; for (let l = 0; l < 124; l += 6) { g.beginPath(); g.moveTo(x * 128 + 2, y * 128 + 2 + l); g.lineTo(x * 128 + 126, y * 128 + 2 + l); g.stroke(); } }
    g.fillStyle = '#9c8a6c'; g.fillRect(0, 508, w, 12); g.fillRect(508, 0, 12, h); }, [8, 8]);
  a.ground = mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: farms, roughness: 1 }), V(0, -60, 0), AIR, { rot: [-Math.PI / 2, 0, 0], cast: false });
  a.farms = farms;
  a.tw = group(V(-40, -60, -80), AIR); { const prof = []; for (let k = 0; k <= 20; k++) { const y = k / 20; prof.push(new THREE.Vector2(1.6 + Math.pow(y, 2.2) * 18, y * 75)); }
    a.fun = mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ color: '#77716a', roughness: 1, transparent: true, opacity: .85 }), V(0, 0, 0), a.tw, { cast: false });
    for (let k = 0; k < 30; k++) mesh(new THREE.SphereGeometry(10 + rnd(k) * 8, 12, 8), std('#4a505c', { r: 1 }), V((rnd(k) - .5) * 140, 78 + rnd(k + 1) * 6, (rnd(k + 2) - .5) * 80), a.tw, { scale: [1.5, .4, 1.2], cast: false }); }
  a.papers = []; const ph = ['#f4f4ec', '#fff8e0', '#e8f0ff']; for (let k = 0; k < 40; k++) { const p = mesh(new THREE.PlaneGeometry(k % 4 === 0 ? .5 : .3, k % 4 === 0 ? .35 : .4), new THREE.MeshStandardMaterial({ color: ph[k % 3], side: THREE.DoubleSide, roughness: .8 }), V(0, 0, 0), AIR, { cast: false }); a.papers.push(p); }
  a.boards = []; for (let k = 0; k < 14; k++) a.boards.push(mesh(new THREE.BoxGeometry(.9, .08, .2), std('#8a6a44', { r: .9 }), V(0, 0, 0), AIR));
}
function sceneVuelo(lt, d, t, line, i) {
  put(AIR, { hazel: false, bolt: false }); casco(false); golpes(6); const k = clamp(lt / d), ac = line.accion || 'volar', u = lt - (CUR.a || 0), kk = CUR.k || 0;
  a.farms.offset.set(t * .02, -t * .035); a.fun.rotation.y = t * 2; a.tw.position.set(-40 - t * .5 % 30, -60, -80);
  poseDummy(dummy, { t, pos: [0, Math.sin(t * 1.3) * .3, 0], yaw: Math.PI / 2 + Math.sin(t * .7) * .3, roll: Math.sin(t * 1.1) * .25, lean: 1.1 + Math.sin(t * .9) * .2,
    mood: 'scared', mouth: 'open', look: [0, -.6], armL: 2.0 + Math.sin(t * 6) * .4, armR: 2.0 - Math.sin(t * 6) * .4, legL: Math.sin(t * 4) * .5, legR: -Math.sin(t * 4) * .5 });
  const pn = ac === 'papeles' ? 40 : 8;
  a.papers.forEach((p, j) => { p.visible = j < pn; const kk2 = (t * (.15 + rnd(j) * .1) + rnd(j + 1)) % 1; p.position.set(lerp(-12, 12, kk2), (rnd(j + 2) - .5) * 6 + Math.sin(t + j) * .5, (rnd(j + 3) - .5) * 8); p.rotation.set(t * (1 + rnd(j)) + j, t * .7 + j, t * 1.3); });
  a.boards.forEach((b, j) => { const kk2 = (t * (.2 + rnd(j) * .15) + rnd(j + 7)) % 1; b.position.set(lerp(-15, 15, kk2), (rnd(j + 2) - .5) * 7, -2 - rnd(j + 3) * 8); b.rotation.set(t * 2 + j, t * 3, j); });
  if (kk % 2) camAt([-3.5, 1.2, 3.2], [0, 0, 0], FOV(44)); else camAt([lerp(5, 4.2, clamp(u / 6)), 2.2, 5.5], [-.5, -.4, 0], FOV(50));
  if (ac === 'papeles' && lt > .6) bigText('200+ MILES', W / 2, HORIZ ? 150 : 330, HORIZ ? 90 : 110, C.yellow, clamp((lt - .6) * 3), -.03, back((lt - .6) * 2));
  window.__tinte = [1.0, 1.01, 1.02];
}

// =====================================================================================
// MITOS: la ventana (casa de la granja) y el puente de autopista
// =====================================================================================
function sello(lt, d, txt2) { if (lt < d * .62) return; const s = back((lt - d * .62) * 3);
  despues(() => { ctx.save(); ctx.translate(W * .5, HORIZ ? H * .42 : H * .4); ctx.rotate(-.18); ctx.scale(s, s); ctx.lineWidth = 12; ctx.strokeStyle = '#ff3b30'; ctx.fillStyle = 'rgba(255,59,48,.12)';
    const w = HORIZ ? 560 : 620, h = HORIZ ? 170 : 190; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.stroke(); ctx.font = `900 ${HORIZ ? 110 : 120}px Inter`; ctx.fillStyle = '#ff3b30'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt2, 0, 8); ctx.restore(); }); }
function sceneCasa(lt, d, t, line, i) {
  put(FIELD, { hazel: false }); casco(false); F_ALL().forEach(o => o.visible = false); golpes(0); hat.visible = true;
  const k = clamp(lt / d), u = lt - (CUR.a || 0), kk = CUR.k || 0; cielo(.85); embudo(t, 4, -30, 1.1, 1); trigo(t, 70); rayo(t, .4);
  const open = easeOut(clamp((lt - .5) / 1.2)), rot = clamp((lt - d * .45) / .3);
  f.glass[0].position.y = .26 + open * .45; f.glass.forEach(g => g.visible = rot <= 0);
  f.shards.forEach((s, j) => { s.visible = rot > 0; const kk2 = clamp(rot * 1.2); s.position.set(-1 + (rnd(j) - .5) * 1.2 * (1 + kk2 * 2), 1.6 + (rnd(j + 1) - .5) * 1 - kk2 * kk2 * 1.4, 2.1 + kk2 * (.5 + rnd(j + 2) * 2)); s.rotation.set(t * 4 + j, t * 3, j); });
  escombros(t, 30, 4, -30, 3, 14, rot > 0 ? 6 : 0, 16);
  const hp = f.house.position; poseDummy(dummy, { t, pos: [hp.x - 1, 0, hp.z + 2.7], yaw: Math.PI + .2, mood: rot > 0 ? 'scared' : 'normal', mouth: rot > 0 ? 'open' : 'smile', look: [0, .3],
    armR: lerp(.3, 2.6, open), fwdR: lerp(0, .6, open), elR: .5, armL: rot > 0 ? 2.6 : .3, lean: rot > 0 ? -.35 : 0 });
  poseBolt(bolt, { t, pos: [hp.x + 1.2, 2.6, hp.z + 3.4], yaw: 2.6, pitch: .2 });
  if (kk % 2) camAt([hp.x - 4.8, 2.4, hp.z + 7], [hp.x - 1, 1.6, hp.z + 2.2], FOV(44)); else camAt([hp.x + 2.6 - u * .1, 1.9, hp.z + 7], [hp.x - 1, 1.5, hp.z + 2.2], FOV(46));
  sello(lt, d, 'MYTH ✗'); lineasViento(80, t);
}
function scenePuente(lt, d, t, line, i) {
  put(FIELD, { hazel: false }); casco(false); F_ALL().forEach(o => o.visible = false); golpes(0); hat.visible = true;
  const k = clamp(lt / d), u = lt - (CUR.a || 0), kk = CUR.k || 0, bp = f.bridge.position; cielo(.9); embudo(t, bp.x - 6, bp.z - 26, 1.3, 1); trigo(t, 90); rayo(t, .5);
  const v = lerp(60, 150, easeOut(k)); escombros(t, 60, bp.x - 6, bp.z - 26, 4, 18, Math.round(clamp(k * 1.5) * 16), bp.x);
  poseDummy(dummy, { t, pos: [bp.x + Math.sin(t * 9) * .03 * k, 0, bp.z + 1.2], yaw: .3, mood: k > .4 ? 'scared' : 'normal', mouth: k > .4 ? 'wobbly' : 'smile', look: [-.6, .2], lean: -.3 * k,
    armL: .6 + k * 1.6 + Math.sin(t * 12) * .3 * k, armR: .6 + k * 1.6 - Math.sin(t * 12) * .3 * k, fwdL: -.4 * k, fwdR: -.4 * k });
  poseBolt(bolt, { t, pos: [bp.x + 2.4, 3.4, bp.z + 3], yaw: -.6, pitch: .2 }); bolt.root.visible = k < .5;
  if (kk % 2) camAt([bp.x + 2.6, 1.2, bp.z + 6], [bp.x, 2.2, bp.z], FOV(50)); else camAt([bp.x + 1 - u * .1, 2.4, bp.z + 13], [bp.x - 1, 3, bp.z], FOV(50));
  medidor(v); lineasViento(v, t); sello(lt, d, 'MYTH ✗');
}

// ---------- LAB ----------
function sceneLabT(lt, d, t, line, i) { sceneLab(lt, d, t, line, i); hat.visible = false; }

// ---------- MONITORES ----------
Object.assign(MON, {
  ef(g, w, h, t) { txt(g, 'ENHANCED FUJITA SCALE', w / 2, 50, 44, '#ffcc1f');
    const R = [['EF0', '65-85 mph', 'branches'], ['EF1', '86-110', 'roofs peeled'], ['EF2', '111-135', 'roofs off'], ['EF3', '136-165', 'cars lifted'], ['EF4', '166-200', 'houses flat'], ['EF5', '200+', 'cars fly']];
    R.forEach(([n, s, x], j) => { const y = 110 + j * 74, on = Math.floor(t * 1.2) % 6 === j; g.fillStyle = EF[j][2]; g.fillRect(90, y, 150 + j * 40, 56); txt(g, n, 165, y + 29, 34, '#1d1b26');
      txt(g, s, 560, y + 29, 30, on ? '#ffcc1f' : '#fff', 'center'); txt(g, x, 900, y + 29, 28, on ? '#ffcc1f' : '#9fd8ff', 'right'); }); },
  mapa(g, w, h, t) { g.fillStyle = '#2a3a5a'; g.fillRect(60, 60, w - 120, h - 120); g.fillStyle = '#3f6a4a';
    g.beginPath(); [[120, 150], [300, 110], [600, 120], [880, 150], [930, 260], [860, 330], [760, 470], [600, 430], [470, 500], [330, 440], [160, 400], [110, 280]].forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    g.globalAlpha = .55 + .25 * Math.sin(t * 3); g.fillStyle = '#ff3b30'; g.beginPath(); g.ellipse(470, 300, 90, 160, .15, 0, 7); g.fill(); g.globalAlpha = 1;
    txt(g, 'TORNADO ALLEY', 470, 300, 34); txt(g, '~1,200 TORNADOES A YEAR (USA)', w / 2, 535, 34, '#ffcc1f'); },
  cizalla(g, w, h, t) { txt(g, 'WIND SHEAR', w / 2, 50, 48, '#ffcc1f'); [[150, 520, '#ff7a5a', 'FAST ←'], [290, 330, '#ffcc1f', ''], [430, 160, '#58e1ff', 'SLOW →']].forEach(([y, L, c, s]) => { g.fillStyle = c; g.fillRect(140, y, L, 26); txt(g, s, 140 + L + 90, y + 13, 30, c); });
    g.save(); g.translate(500, 330); g.scale(1, .45); g.rotate(t * 3); g.strokeStyle = '#fff'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 110, 0, 5); g.stroke(); g.restore(); },
  granizo(g, w, h, t) { txt(g, 'RECORD HAILSTONE', w / 2, 50, 46, '#ffcc1f'); circ(g, 300, 310, 170, '#e8f2ff'); for (let r = 150; r > 20; r -= 26) circ(g, 300, 310, r, null, 'rgba(120,160,200,.6)');
    circ(g, 760, 360, 105, '#ffb000'); txt(g, 'VOLLEYBALL', 760, 500, 30); txt(g, '8 IN', 300, 310, 64, '#1d1b26'); txt(g, '1.94 LB', 300, 530, 34); },
  presion(g, w, h, t) { txt(g, 'PRESSURE DROP', w / 2, 50, 48, '#ffcc1f'); g.strokeStyle = '#58e1ff'; g.lineWidth = 8; g.beginPath();
    for (let x = 0; x <= 760; x += 8) { const k = x / 760, y = 180 + (k > .5 && k < .62 ? (k - .5) / .12 * 260 : k >= .62 ? 260 - (k - .62) * 300 : 0) + Math.sin(x * .1) * 3; x ? g.lineTo(130 + x, y) : g.moveTo(130 + x, y); } g.stroke();
    txt(g, '-100 MB', 640, 480, 56, '#ff5d5d'); txt(g, 'IN SECONDS', 640, 530, 30); },
  mitos(g, w, h, t) { txt(g, '3 TORNADO MYTHS', w / 2, 70, 56, '#ffcc1f'); ['OPEN THE WINDOWS', 'HIDE UNDER A BRIDGE', '"NOT IN CITIES"'].forEach((s, j) => { txt(g, s, w / 2, 200 + j * 110, 46); g.strokeStyle = '#ff3b30'; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2 - 300, 200 + j * 110); g.lineTo(w / 2 + 300, 200 + j * 110); g.stroke(); }); },
  refugio(g, w, h, t) { txt(g, 'WHERE TO GO', w / 2, 50, 48, '#5dff9a'); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(260, 120, 500, 300); g.beginPath(); g.moveTo(240, 130); g.lineTo(510, 30 + 60); g.lineTo(780, 130); g.stroke();
    g.fillStyle = '#5dff9a'; g.fillRect(450, 300, 120, 110); g.fillStyle = '#3a4a5a'; g.fillRect(260, 430, 500, 90); txt(g, 'BASEMENT', 510, 475, 40, '#5dff9a'); txt(g, 'NO WINDOWS', 510, 270, 30); },
});

// ---------- FOTOS (estudio «REAL PROOF», ilustradas) ----------
Object.assign(FOTOS, {
  fujita(g, w, h) { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1b26'; for (let k = 0; k < 6; k++) { g.fillStyle = EF[k][2]; g.fillRect(90, 90 + k * 95, 140 + k * 70, 70); txt(g, 'F' + k, 130, 125 + k * 95, 36, '#1d1b26'); }
    return ['The Fujita scale, 1971', 'Ted Fujita rated tornadoes by their damage']; },
  dow(g, w, h) { g.fillStyle = '#5a6a7a'; g.fillRect(0, 0, w, h); g.fillStyle = '#9c8a6c'; g.fillRect(0, 520, w, 180); g.fillStyle = '#e8e8ee'; g.fillRect(150, 400, 420, 140); g.fillRect(470, 360, 120, 90);
    for (const x of [220, 500]) circ(g, x, 545, 38, '#1d1b26'); g.fillStyle = '#c8ccd4'; g.beginPath(); g.ellipse(330, 300, 120, 110, -.3, 0, 7); g.fill(); g.fillStyle = '#9aa0aa'; g.fillRect(320, 340, 20, 70);
    return ['Doppler on Wheels', 'Bridge Creek, Oklahoma, 1999: about 302 mph']; },
  granizo(g, w, h) { g.fillStyle = '#2a3a4a'; g.fillRect(0, 0, w, h); circ(g, w / 2, 360, 230, '#eef6ff'); for (let r = 210; r > 30; r -= 30) circ(g, w / 2, 360, r, null, 'rgba(120,160,200,.5)');
    g.strokeStyle = '#ffcc1f'; g.lineWidth = 6; g.beginPath(); g.moveTo(w / 2 - 230, 630); g.lineTo(w / 2 + 230, 630); g.stroke(); txt(g, '8 IN', w / 2, 670, 34, '#ffcc1f');
    return ['Vivian, South Dakota, 2010', 'The biggest hailstone ever found in the US']; },
  elreno(g, w, h) { g.fillStyle = '#6a7480'; g.fillRect(0, 0, w, h); g.fillStyle = '#9c8a6c'; g.fillRect(0, 540, w, 160); g.fillStyle = '#4a4e56'; g.beginPath(); g.moveTo(60, 120); g.lineTo(700, 120); g.lineTo(620, 540); g.lineTo(140, 540); g.fill();
    g.strokeStyle = '#ffcc1f'; g.lineWidth = 6; g.beginPath(); g.moveTo(140, 600); g.lineTo(620, 600); g.stroke(); txt(g, '2.6 MILES', w / 2, 645, 38, '#ffcc1f');
    return ['El Reno, Oklahoma, 2013', 'The widest tornado ever measured']; },
});

registrar({
  insertos: false, planos: true,
  SCENES: { lab: sceneLabT, campo: sceneCampo, dentro: sceneDentro, vuelo: sceneVuelo, casa: sceneCasa, puente: scenePuente, estudio: sceneEstudio },
  reset: () => { hat.visible = false; casco(false); },
  post: (t, line) => { if (!['campo', 'dentro', 'vuelo', 'casa', 'puente'].includes(line.escena)) hat.visible = false; },
});
