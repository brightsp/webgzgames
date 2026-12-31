/* Headless playthrough: node tests/sim.js [none|basic|good] [seed]. Loads the same scripts the page uses. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
exports.load = () => { globalThis.BD = {}; const html = fs.readFileSync(root + '/index.html', 'utf8'); for (const m of html.matchAll(/src="(js\/[^"]+)"/g)) if (!/ui\/|main|Renderer|AssetLoader|AudioManager|Vfx/.test(m[1])) (0, eval)(fs.readFileSync(root + '/' + m[1], 'utf8')); return globalThis.BD; };
exports.seed = s => { Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const PLANS = {
  lazy: ['pea:4', 'pea:2', 'pea:6', 'up', 'sunflower:3', 'pea:5', 'up', 'up', 'up'],
  none: [], casual: ['pea:4', 'pea:2', 'sunflower:6', 'up', 'pea:3', 'ice:5', 'up', 'up', 'pea:8', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up'],
  good: ['pea:4', 'sunflower:2', 'pea:6', 'ice:5', 'chomper:3', 'up', 'up', 'chomper:8', 'up', 'up', 'up', 'up', 'ice:0', 'up', 'up', 'up', 'up', 'up', 'pea:1', 'up', 'up', 'up', 'up', 'up', 'up', 'up', 'up']
};
exports.play = (plan, hero, BD = exports.load()) => {
  const g = new BD.GameManager({ isReady: () => true, show: async () => true }); g.loadLevel(); g.begin();
  const todo = [...PLANS[plan]], log = []; let t = 0, peak = 0;
  g.bus.on('waveCleared', n => log.push(`w${n}:${g.health.hp}hp/${g.coins.coins}c/${t.toFixed(0)}s`));
  while (g.state === 'playing' && t < 1500) {
    if (g.waves.state === 'waiting' && g.waves.index < 0 && t > 3) g.waves.startNext(false);
    if (todo.length) {
      const a = todo[0];
      if (a === 'up') { const c = g.towers.towers.filter(x => g.towers.upgrades.canUpgrade(x)).sort((x, y) => x.level - y.level)[0]; if (c) { g.towers.upgrades.upgrade(c); todo.shift(); } }
      else { const [id, s] = a.split(':'); if (g.towers.place(g.towers.slots[+s], id)) todo.shift(); }
    }
    if (hero && g.hero.ability.ready) { let n = 0; for (const e of g.enemies.active) if (e.targetable && Math.hypot(e.x - g.hero.x, e.y - g.hero.y) < 185) n += e.cfg.boss ? 3 : 1; if (n >= 3) g.hero.ability.activate(); }
    g.step(1 / 60); t += 1 / 60; peak = Math.max(peak, g.enemies.active.length);
  }
  return { plan, state: g.state, hp: g.health.hp, coins: g.coins.coins, time: Math.round(t), peak, enemyObjects: g.enemies.pool.created, projectileObjects: g.projectiles.pool.created, log, g };
};
if (require.main === module) for (const p of ['none', 'lazy', 'casual', 'good']) { exports.seed(7); const r = exports.play(p, p === 'good'); delete r.g; console.log(JSON.stringify(r)); }
