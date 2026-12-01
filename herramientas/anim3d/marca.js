// Foto de perfil y banner: node herramientas/anim3d/marca.js canal/marca
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const MIME = { '.html': 'text/html', '.js': 'text/javascript' };
(async () => {
  const outDir = process.argv[2]; fs.mkdirSync(outDir, { recursive: true });
  const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(__dirname) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ args: ['--no-proxy-server', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => { console.error('JS:', e.message); process.exit(1); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);
  await p.waitForFunction(() => window.__ready === true);
  await p.evaluate(() => document.fonts.load('900 80px Inter'));
  for (const k of ['avatar', 'banner']) {
    const d = await p.evaluate(k => window.renderStill(k), k);
    fs.writeFileSync(path.join(outDir, `${k}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log('→', k);
  }
  await b.close(); srv.close();
})();
