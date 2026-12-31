/* node tests/shoot.js <out_dir> <WxHxDPR> <port>: real browser frame timing and screenshots of the main states. */
const { spawn } = require('child_process'), fs = require('fs'), [, , out, size, port, page = ''] = process.argv, [W, H, D] = size.split('x').map(Number);
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', `--remote-debugging-port=${port}`, `--user-data-dir=${out}/edge_${port}`, `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tab; for (let i = 0; i < 40 && !tab; i++) { await wait(250); try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); } catch (e) {} }
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); let id = 0; const pend = {}, errs = [];
  ws.onmessage = m => { m = JSON.parse(m.data); if (m.id) pend[m.id](m.result || m.error); else if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.text); else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errs.push(m.params.entry.text + ' ' + m.params.entry.url); };
  const send = (method, params = {}) => new Promise(r => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  const ev = async e => { const r = await send('Runtime.evaluate', { expression: `(async()=>{const g=BD.app.game,A=BD.app;${e}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) errs.push(r.exceptionDetails.exception.description); return r.result.value; };
  const shot = async n => fs.writeFileSync(`${out}/${W}_${n}.png`, Buffer.from((await send('Page.captureScreenshot')).data, 'base64'));
  await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false }); await send('Page.navigate', { url: 'http://localhost:8377/' + page }); await wait(3000);
  await shot('menu'); await ev('g.loadLevel()'); await wait(700); await shot('intro');
  await ev(`g.begin();g.coins.add(3000);g.waves.index=5;g.bus.emit('waveWaiting',6,5);const put=(i,id,l)=>{const t=g.towers.place(g.towers.slots[i],id);for(let k=0;k<l;k++)g.towers.upgrades.upgrade(t)};put(4,'pea',2);put(2,'sunflower',1);put(5,'ice',0);put(6,'chomper',2);put(3,'pea',0);put(8,'sunflower',2);g.waves.startNext();for(let i=0;i<14*60;i++)g.step(1/60);A.vfx.clear();`);
  await wait(2500); await shot('fight'); await ev('A.popups.open(g.towers.slots[2])'); await wait(400); await shot('manage'); await ev('A.popups.open(g.towers.slots[7])'); await wait(400); await shot('picker'); await ev('A.popups.close();g.hero.ability.activate()'); await wait(450); await shot('storm');
  const fps = await ev(`const t=[];let p=performance.now();await new Promise(r=>{const f=n=>{const q=performance.now();t.push(q-p);p=q;t.length<240?requestAnimationFrame(f):r()};requestAnimationFrame(f)});t.sort((a,b)=>a-b);return {median:+t[120].toFixed(1),p95:+t[228].toFixed(1),bugs:g.enemies.active.length}`);
  await ev(`g.enemies.reset();g.waves.index=6;g.waves.state='waiting';g.waves.startNext();`); await wait(2900); await shot('queen_in'); await ev('for(let i=0;i<3*60;i++)g.step(1/60)'); await wait(2400); await shot('boss');
  await ev('g.enemies.boss.takeDamage(4400)'); await wait(1500); await shot('queen_out'); await wait(1500); await ev('while(g.state==="playing")g.step(1/60)'); await wait(3600); await shot('victory'); await ev('g.loadLevel();g.begin();g.health.damage(99)'); await wait(600); await shot('defeat');
  await ev('g.loadLevel();g.begin();g.pause()'); await wait(500); await shot('pause');
  let ui = ''; await send('Page.navigate', { url: 'http://localhost:8377/' + page }); await wait(2000); ui = await ev("(0,eval)(await (await fetch('/tests/ui-test.js')).text());const r=await uiTest();return r.filter(x=>x.startsWith('PASS')).length+'/'+r.length+' UI checks '+r.filter(x=>!x.startsWith('PASS')).join(';')");
  console.log(ui, size, JSON.stringify(fps), errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); ws.close(); edge.kill(); process.exit(0);
})();
