// Renderiza un episodio: node herramientas/anim/render.js salida/001 [--preview 1,5,12]
// Lee salida/001/timeline.json y salida/001/audio.wav (o voz.wav) → salida/001/video.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

(async () => {
  const dir = process.argv[2];
  const pi = process.argv.indexOf('--preview');
  const preview = pi > 0 ? process.argv[pi + 1].split(',').map(Number) : null;
  const tl = JSON.parse(fs.readFileSync(path.join(dir, 'timeline.json'), 'utf8'));
  const FPS = 30, N = Math.ceil(tl.total * FPS);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('JS:', e.message); process.exit(1); });
  await page.setContent('<html><body style="margin:0;background:#000"><canvas id="c"></canvas></body></html>');
  await page.addScriptTag({ path: path.join(__dirname, 'lab.js') });
  await page.evaluate(tl => window.setTimeline(tl), tl);
  await page.evaluate(() => document.fonts.load('900 80px Inter'));
  const frame = async t => Buffer.from((await page.evaluate(t => { render(t); return document.getElementById('c').toDataURL('image/jpeg', .92); }, t)).split(',')[1], 'base64');

  if (preview) {
    for (const t of preview) fs.writeFileSync(path.join(dir, `preview_${t}.jpg`), await frame(t));
    await browser.close(); console.log('previews ok'); return;
  }
  const audio = fs.existsSync(path.join(dir, 'audio.wav')) ? 'audio.wav' : 'voz.wav';
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', path.join(dir, audio), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
    '-af', 'apad', '-t', String(tl.total), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', path.join(dir, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < N; f++) {
    const buf = await frame(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${N}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); console.log('→', path.join(dir, 'video.mp4'));
})();
