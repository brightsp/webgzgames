/* Pooled particles and floating text. Listens to gameplay events; gameplay never calls it. */
(function (BD) {
  const R = (a, b) => a + Math.random() * (b - a);
  BD.Vfx = class Vfx {
    constructor(game) {
      this.game = game; this.parts = new BD.ObjectPool(() => ({ poolIndex: -1 }), 160); this.texts = new BD.ObjectPool(() => ({ poolIndex: -1 }), 24);
      this.shake = 0; this.rings = []; this.marker = null; this.petalTime = 0;
      const b = game.bus;
      b.on('projectileHit', p => { this.sprite(p.cfg.impact, p.x, p.y, 74 * p.scale, 0.22, { grow: 1.5, rot: R(0, 6) }); this.spray(p.kind === 'pea' ? '#9be82f' : p.kind === 'sun' ? '#ffd23e' : '#b8f4ff', p.x, p.y, 5, 170); });
      b.on('towerFired', t => { const m = t.cfg.muzzle; this.sprite('fx_puff', t.x + (t.flip ? -m.x : m.x), t.y + m.y, 30, 0.18, { grow: 1.7 }); });
      b.on('towerBite', (t, e) => { this.sprite('fx_bite', e.x, e.y - e.cfg.height * 0.4, 96, 0.24, { grow: 0.72, hold: 1 }); this.spray('#c98cff', e.x, e.y - 30, 6, 200); });
      b.on('heroSlash', (h, e) => this.sprite('fx_slash', h.x + (h.flip ? -46 : 46), h.y - 48, 92, 0.2, { grow: 1.25, flip: h.flip }));
      b.on('enemyHit', (e, d) => { if (d >= 45 && d < 5000) this.text(String(d), e.x + R(-10, 10), e.y - e.cfg.height, '#fff', 24); });
      b.on('enemyKilled', e => { this.sprite('fx_puff', e.x, e.y - 20, e.cfg.height * 1.1, 0.4, { grow: 1.4 }); this.text('+' + e.cfg.reward, e.x, e.y - e.cfg.height * 0.9, '#ffe14a', 30); if (e.cfg.boss) { this.shake = 0.8; for (let i = 0; i < 26; i++) this.fly(i % 2 ? 'fx_spark' : 'fx_petal', e.x, e.y - 90, 460, 30, 1.4); } });
      b.on('bonusCoins', (t, n) => { this.text('+' + n, t.x, t.y - 150, '#ffe14a', 36); for (let i = 0; i < 5; i++) this.fly('fx_spark', t.x, t.y - 90, 160, 22, 0.7); });
      b.on('towerPlaced', t => { this.sprite('fx_puff', t.x, t.y - 14, 170, 0.4, { grow: 1.5 }); for (let i = 0; i < 8; i++) this.fly('fx_leaf', t.x, t.y - 30, 260, 26, 0.7); });
      b.on('towerUpgraded', t => { this.ring(t.x, t.y, 130, '#ffe14a', 0.5); for (let i = 0; i < 12; i++) this.fly('fx_spark', t.x, t.y - 60, 300, 30, 0.8); });
      b.on('towerSold', t => { this.sprite('fx_puff', t.x, t.y - 40, 170, 0.45, { grow: 1.5 }); });
      b.on('enemyLeaked', e => { this.shake = 0.35; const h = game.levels.level.heart; this.sprite('fx_sunburst', h.x, h.y - 90, 180, 0.3, { grow: 1.4 }); });
      b.on('bossRoar', e => { this.shake = 0.7; for (let i = 0; i < 3; i++) this.ring(e.x + 40, e.y - 110, 330, '#ff9ad0', 0.8, i * 0.16); });
      b.on('leafStorm', h => { this.shake = 0.2; const r = h.cfg.ability.radius; this.ring(h.x, h.y - 20, r, '#c8ff6a', 0.6); for (let i = 0; i < 46; i++) { const p = this.sprite('fx_leaf', h.x, h.y - 30, R(28, 52), R(0.8, 1.25), { vr: R(5, 9) }); p.orbit = R(0, 6.28); p.radius = R(30, 60); p.maxRadius = R(r * 0.45, r * 1.05); p.cx = h.x; p.cy = h.y - 30; p.spin = R(6, 10); } });
      b.on('heroBack', h => { for (let i = 0; i < 10; i++) this.fly('fx_leaf', h.x, h.y - 40, 240, 28, 0.8); });
      b.on('state', s => { if (s === 'intro' || s === 'menu') this.clear(); });
    }
    clear() { this.parts.releaseAll(); this.texts.releaseAll(); this.rings.length = 0; this.marker = null; this.shake = 0; }
    sprite(name, x, y, size, life, o) {
      const p = this.parts.get(); p.name = name; p.color = null; p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.g = 0; p.size = size; p.life = p.max = life; p.grow = o && o.grow || 1; p.rot = o && o.rot || 0; p.vr = o && o.vr || 0; p.flip = !!(o && o.flip); p.orbit = -1; return p;
    }
    fly(name, x, y, speed, size, life) { const a = R(-Math.PI, 0), p = this.sprite(name, x, y, R(size * 0.7, size * 1.3), R(life * 0.6, life), { rot: R(0, 6), vr: R(-6, 6) }), v = R(speed * 0.4, speed); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.g = speed * 1.8; return p; }
    spray(color, x, y, n, speed) { for (let i = 0; i < n; i++) { const p = this.fly(null, x, y, speed, 9, 0.35); p.color = color; } }
    text(str, x, y, color, size) { if (this.texts.active.length > 40) return; const t = this.texts.get(); t.str = str; t.x = x; t.y = y; t.color = color; t.size = size; t.life = t.max = 0.8; }
    ring(x, y, r, color, life, delay = 0) { this.rings.push({ x, y, r, color, life, max: life, delay }); }
    setMarker(x, y) { this.marker = { x, y, life: 0.6 }; }
    update(dt) {
      this.shake = Math.max(0, this.shake - dt);
      const a = this.parts.active;
      for (let i = a.length - 1; i >= 0; i--) {
        const p = a[i]; p.life -= dt; if (p.life <= 0) { this.parts.release(p); continue; }
        if (p.orbit >= 0) { const k = 1 - p.life / p.max; p.orbit += p.spin * dt; const r = p.radius + (p.maxRadius - p.radius) * Math.sin(k * Math.PI * 0.6); p.x = p.cx + Math.cos(p.orbit) * r; p.y = p.cy + Math.sin(p.orbit) * r * 0.72; }
        else { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
        p.rot += p.vr * dt;
      }
      for (let i = this.texts.active.length - 1; i >= 0; i--) { const t = this.texts.active[i]; t.life -= dt; t.y -= 60 * dt; if (t.life <= 0) this.texts.release(t); }
      for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; if (r.delay > 0) r.delay -= dt; else if ((r.life -= dt) <= 0) this.rings.splice(i, 1); }
      if (this.marker && (this.marker.life -= dt) <= 0) this.marker = null;
      const win = this.game.state === 'victory' || this.game.state === 'celebrate';
      if ((this.petalTime -= dt) <= 0) { this.petalTime = win ? 0.05 : 1.1; const p = this.sprite(win && Math.random() < 0.4 ? 'fx_spark' : 'fx_petal', R(0, 2280), this.viewTop - 30 || 0, R(16, win ? 40 : 26), 7, { rot: R(0, 6), vr: R(-2, 2) }); p.vx = R(-70, -10); p.vy = R(70, 150); }
    }
  };
})(globalThis.BD);
