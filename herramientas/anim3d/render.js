// Render 3D: node herramientas/anim3d/render.js salida/001 [--preview 1,5,12]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
(async () => {
  const dir = process.argv[2], pi = process.argv.indexOf('--preview');
  const preview = pi > 0 ? process.argv[pi + 1].split(',').map(Number) : null;
  const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
  const FPS = 30, N = Math.ceil(tl.total * FPS);
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(__dirname) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const browser = await chromium.launch({ args: ['--no-proxy-server', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('JS:', e.message); process.exit(1); });
  page.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await page.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000 });
  await page.evaluate(tl => window.setTimeline(tl), tl);
  await page.evaluate(() => document.fonts.load('900 80px Inter'));
  const frame = async t => Buffer.from((await page.evaluate(t => { render(t); return document.getElementById('o').toDataURL('image/jpeg', .92); }, t)).split(',')[1], 'base64');
  if (preview) {
    for (const t of preview) { const s = Date.now(); fs.writeFileSync(path.join(dir, `p3d_${t}.jpg`), await frame(t)); console.log(`t=${t} ${Date.now() - s} ms`); }
    await browser.close(); srv.close(); return;
  }
  const audio = fs.existsSync(path.join(dir, 'audio.wav')) ? 'audio.wav' : 'voz.wav';
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', path.join(dir, audio), '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-af', 'apad', '-t', String(tl.total), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(dir, 'video3d.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    const buf = await frame(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 60 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); srv.close(); console.log('→', path.join(dir, 'video3d.mp4'));
})();
