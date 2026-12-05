// Render 3D de un episodio.
//   node herramientas/anim3d/render.js salida/002                → video3d.mp4 (todo de una vez)
//   node herramientas/anim3d/render.js salida/002 --preview 1,5,12   → p3d_1.jpg, p3d_5.jpg… (fotogramas sueltos)
//   node herramientas/anim3d/render.js salida/002 --trozo 3/12     → trozos/03.mp4 (solo imagen; para runners en paralelo)
//   node herramientas/anim3d/render.js salida/002 --unir           → une trozos/*.mp4 + audio.wav → video3d.mp4
//   node herramientas/anim3d/render.js salida/002 --portada        → portada.jpg (miniatura del guion, o el segundo 1,5)
// El episodio (motor 3D, formato vertical u horizontal) sale del guion guiones/*/<NNN>-*.json.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
const FPS = 30;
// Nitidez: se renderiza a 1440p (2560×1440 largos, 1440×2560 Shorts). YouTube da a los vídeos ≥1440p el códec bueno (VP9/AV1)
// con mucha más tasa de bits, y se ven más nítidos incluso en 1080p. --k 1 = 1080p (pruebas rápidas).
const K = +(process.argv.includes('--k') ? process.argv[process.argv.indexOf('--k') + 1] : 4 / 3);

function guionDe(dir) {
  const ep = path.basename(path.resolve(dir)), root = path.join(__dirname, '..', '..', 'guiones');
  for (const sub of fs.readdirSync(root)) {
    const d = path.join(root, sub); if (!fs.statSync(d).isDirectory()) continue;
    const f = fs.readdirSync(d).find(x => x.startsWith(ep + '-') && x.endsWith('.json'));
    if (f) return JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
  }
  return {};
}
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

(async () => {
  const dir = process.argv[2];
  const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
  const g = guionDe(dir), motor = arg('--motor') || g.motor || 'kola', largo = g.tipo === 'largo';
  // los parámetros de escena se leen del guion actual (se pueden retocar sin rehacer la voz); tiempos y texto, del timeline
  const byId = Object.fromEntries((g.lineas || []).map(l => [l.id, l]));
  tl.lineas = tl.lineas.map(l => { const { texto, ...par } = byId[l.id] || {}; return { ...l, ...par, texto: l.texto }; });
  const [W, H] = largo ? [1920, 1080] : [1080, 1920];
  const N = Math.ceil(tl.total * FPS);
  const audio = fs.existsSync(path.join(dir, 'audio.wav')) ? 'audio.wav' : 'voz.wav';

  if (process.argv.includes('--unir')) {
    const segs = fs.readdirSync(path.join(dir, 'trozos')).filter(x => x.endsWith('.mp4')).sort();
    fs.writeFileSync(path.join(dir, 'trozos', 'lista.txt'), segs.map(s => `file '${s}'`).join('\n') + '\n');
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'trozos', 'lista.txt'), '-i', path.join(dir, audio),
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'apad', '-t', String(tl.total), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
      path.join(dir, 'video3d.mp4')], { stdio: 'inherit' });
    console.log(`→ ${path.join(dir, 'video3d.mp4')} (${segs.length} trozos)`); return;
  }

  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(__dirname) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const browser = await chromium.launch({ args: ['--no-proxy-server', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: Math.round(W * K), height: Math.round(H * K) } });
  page.on('pageerror', e => { console.error('JS:', e.message); process.exit(1); });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?ep=${motor}&w=${W}&h=${H}&k=${K}`);
  await page.waitForFunction(() => window.__ready === true || window.__error, null, { timeout: 120000 });
  const err = await page.evaluate(() => window.__error); if (err) { console.error(err); process.exit(1); }
  await page.evaluate(tl => window.setTimeline(tl), tl);
  await page.evaluate(() => document.fonts.load('900 80px Inter'));
  const frame = async (t, q = .97) => Buffer.from((await page.evaluate(([t, q]) => { render(t); return document.getElementById('o').toDataURL('image/jpeg', q); }, [t, q])).split(',')[1], 'base64');
  const done = async () => { await browser.close(); srv.close(); };

  const preview = arg('--preview');
  if (preview) {
    for (const t of preview.split(',').map(Number)) { const s = Date.now(); fs.writeFileSync(path.join(dir, `p3d_${t}.jpg`), await frame(t)); console.log(`t=${t} ${Date.now() - s} ms`); }
    return done();
  }
  if (process.argv.includes('--planos')) { // un fotograma por plano + hoja de contactos (para revisar la variedad)
    const pl = await page.evaluate(() => window.__planMid), od = path.join(dir, 'planos'); fs.mkdirSync(od, { recursive: true });
    const only = arg('--planos'), sel = only && !only.startsWith('--') ? only.split(',') : null;
    for (const [n, p] of pl.entries()) { if (sel && !sel.includes(p.kind) && !sel.includes(String(n))) continue;
      fs.writeFileSync(path.join(od, `${String(n).padStart(3, '0')}-${p.kind}.jpg`), await frame(p.t, .85)); }
    console.log(pl.length, 'planos:', JSON.stringify(pl.reduce((a, p) => (a[p.kind] = (a[p.kind] || 0) + 1, a), {})));
    return done();
  }
  if (process.argv.includes('--portada')) { // --cfg prueba.json = probar otra configuración de miniatura sin tocar el guion
    const m = arg('--cfg') ? JSON.parse(fs.readFileSync(arg('--cfg'), 'utf8')) : g.miniatura;
    const t = m ? await page.evaluate(([id, k]) => window.lineAt(id, k), [m.linea, m.momento ?? .5]) : 1.5;
    if (largo && m) { // miniatura de verdad (miniatura.js): 1920×1080
      const d = await page.evaluate(cfg => window.miniatura(cfg), { ...m, t });
      fs.writeFileSync(arg('--out') || path.join(dir, 'portada.jpg'), Buffer.from(d.split(',')[1], 'base64'));
      { const of = arg('--out') || path.join(dir, 'portada.jpg'); console.log('→', of, Math.round(fs.statSync(of).size / 1024), 'KB'); } return done();
    }
    await page.evaluate(([t, txt]) => { window.__thumb = true; render(t); if (txt) window.thumbText(txt); }, [t, m ? m.texto : null]);
    const d = await page.evaluate(() => document.getElementById('o').toDataURL('image/jpeg', .95));
    fs.writeFileSync(path.join(dir, 'portada.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log('→ portada.jpg', t.toFixed(1), 's');
    return done();
  }

  let f0 = 0, f1 = N, outFile = path.join(dir, 'video3d.mp4'), withAudio = true;
  const tz = arg('--trozo');
  if (tz) {
    const [i, n] = tz.split('/').map(Number); f0 = Math.floor(N * i / n); f1 = Math.floor(N * (i + 1) / n);
    fs.mkdirSync(path.join(dir, 'trozos'), { recursive: true }); outFile = path.join(dir, 'trozos', `${String(i).padStart(2, '0')}.mp4`); withAudio = false;
  }
  const enc = ['-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS)];
  const ffArgs = ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
  if (withAudio) ffArgs.push('-i', path.join(dir, audio), ...enc, '-af', 'apad', '-t', String(tl.total), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', outFile);
  else ffArgs.push(...enc, '-an', outFile);
  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const buf = await frame(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 150 === 0) console.log(`frame ${f - f0}/${f1 - f0}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await done(); console.log('→', outFile);
})();
