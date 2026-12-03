// node cap.js shots K02,K09 outdir | node cap.js menu outdir | node cap.js video out.mp4 [W H]
const puppeteer = require('/workspace/menu_unificado/node_modules/puppeteer-core');
const { spawn } = require('child_process'); const fs = require('fs');
const BASE = 'http://127.0.0.1:28417/www/index.html';
const [, , modo, a1, a2, W0, H0] = process.argv;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const W = +(W0 || (modo === 'video' ? 1280 : 854)), H = +(H0 || (modo === 'video' ? 720 : 480));
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', userDataDir: '/tmp/ruleta_chprof',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--disk-cache-size=1', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); await p.setViewport({ width: W, height: H });
  const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  if (modo === 'shots') {
    fs.mkdirSync(a2, { recursive: true }); const res = {};
    for (const k of a1.split(',')) {
      await p.goto(BASE + '?rec&cam=' + k, { waitUntil: 'load' }); await p.waitForFunction('window.__tick && window.__juego', { timeout: 30000 });
      let st; for (let i = 0; i < 4; i++) st = await p.evaluate(() => window.__tick(1 / 30));
      res[k] = st; await p.screenshot({ path: `${a2}/juego_${k}.png` });
    }
    console.log(JSON.stringify(res));
  } else if (modo === 'menu') {
    fs.mkdirSync(a1, { recursive: true });
    await p.goto(BASE, { waitUntil: 'load' }); await sleep(3500); await p.screenshot({ path: `${a1}/menu_titulo.png` });
    await p.mouse.click(W / 2, H / 2); await sleep(2500); await p.screenshot({ path: `${a1}/menu_principal.png` });
    await p.click('#mOpc'); await sleep(800); await p.screenshot({ path: `${a1}/menu_opciones.png` });
    const ops = await p.evaluate(() => [...document.querySelectorAll('#menu [data-k]')].map(x => x.dataset.k + '=' + x.textContent));
    await p.click('#mVolver'); await sleep(600); await p.click('#mJugar'); await sleep(9000); await p.screenshot({ path: `${a1}/juego_turno.png` });
    console.log(JSON.stringify({ ops }));
  } else if (modo === 'video') {
    await p.goto(BASE + '?rec&demo', { waitUntil: 'load' }); await p.waitForFunction('window.__tick', { timeout: 30000 }); await sleep(800);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a1], { stdio: ['pipe', 'inherit', 'inherit'] });
    let n = 0, maxC = 0, maxT = 0;
    while (true) { const st = await p.evaluate(() => window.__tick(1 / 30)); maxC = Math.max(maxC, st.calls); maxT = Math.max(maxT, st.tris); const buf = await p.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); n++;
      if (await p.evaluate(() => window.__demoFin) || n > 1200) break; }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(JSON.stringify({ frames: n, maxCalls: maxC, maxTris: maxT }));
  }
  if (errs.length) console.log('ERRORES', JSON.stringify(errs.slice(0, 6)));
  await b.close(); fs.rmSync('/tmp/ruleta_chprof', { recursive: true, force: true });
})().catch(e => { console.log('FATAL', String(e).slice(0, 400)); process.exit(1); });
