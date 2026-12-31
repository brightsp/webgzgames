/* Draws the level on a 2D canvas. The 2280px-wide level always fits the stage width; taller screens simply show more garden. */
(function (BD) {
  const TAU = Math.PI * 2, byY = (a, b) => a.sortY - b.sortY;
  BD.Renderer = class Renderer {
    constructor(canvas, game, vfx) { this.canvas = canvas; this.c = canvas.getContext('2d'); this.game = game; this.vfx = vfx; this.bg = document.createElement('canvas'); this.order = []; this.time = 0; this.selected = null; this.preview = null; this.statics = [{ kind: 'tunnel' }, { kind: 'heart' }]; this.heartHit = 0; game.bus.on('enemyLeaked', () => { this.heartHit = 0.4; }); }
    setSprites(s) { this.s = s; this.resize(); }
    resize() {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
      this.scale = this.canvas.width / 2280; this.cssScale = w / 2280; this.viewH = this.canvas.height / this.scale; this.top = 641 - this.viewH / 2; this.vfx.viewTop = this.top;
      if (!this.s) return;
      const b = this.bg; b.width = this.canvas.width; b.height = this.canvas.height; const c = b.getContext('2d'); c.imageSmoothingQuality = 'high';
      c.setTransform(this.scale, 0, 0, this.scale, 0, -this.top * this.scale);
      const slide = Math.max(0, Math.min(136, this.top)), t = this.s.bg_top, o = this.s.bg_bottom;
      c.drawImage(this.s.bg.img, 0, 0);
      if (slide > 0) { c.drawImage(t.img, 0, slide); c.drawImage(o.img, 0, o.y - slide); }
      const v = c.createRadialGradient(1140, 600, 500, 1140, 641, 1400); v.addColorStop(0, 'rgba(255,250,190,.10)'); v.addColorStop(1, 'rgba(10,40,20,.28)'); c.fillStyle = v; c.fillRect(0, this.top, 2280, this.viewH);
    }
    toWorld(cx, cy) { const r = this.canvas.getBoundingClientRect(); return { x: (cx - r.left) / this.cssScale, y: (cy - r.top) / this.cssScale + this.top }; }
    toStage(x, y) { return { x: x * this.cssScale, y: (y - this.top) * this.cssScale }; }
    shadow(x, y, rx, a = 0.26) { const c = this.c; c.fillStyle = `rgba(30,20,10,${a})`; c.beginPath(); c.ellipse(x, y, rx, rx * 0.36, 0, 0, TAU); c.fill(); }
    frame(s, i, x, y, h, flip, sx = 1, sy = 1) {
      const c = this.c, k = h / s.h, ox = i % 4 * s.fw, oy = (i >> 2) * s.fh;
      if (flip || sx !== 1 || sy !== 1) { c.save(); c.translate(x, y); c.scale(flip ? -sx : sx, sy); c.drawImage(s.img, ox, oy, s.fw, s.fh, -s.ax * k, -s.ay * k, s.fw * k, s.fh * k); c.restore(); }
      else c.drawImage(s.img, ox, oy, s.fw, s.fh, x - s.ax * k, y - s.ay * k, s.fw * k, s.fh * k);
    }
    prop(name, x, y, w, sx = 1, sy = 1) { const s = this.s[name], h = w * s.h / s.w; this.c.drawImage(s.img, x - w * sx / 2, y - h * sy, w * sx, h * sy); }
    bar(x, y, w, v, color) { const c = this.c; c.fillStyle = '#2a1a10'; c.beginPath(); c.roundRect(x - w / 2 - 3, y - 3, w + 6, 13, 6); c.fill(); c.fillStyle = color; if (v > 0) { c.beginPath(); c.roundRect(x - w / 2, y, Math.max(6, w * v), 7, 3.5); c.fill(); } }
    range(x, y, r, ok = true) { const c = this.c; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = ok ? 'rgba(255,255,190,.16)' : 'rgba(255,80,60,.14)'; c.fill(); c.lineWidth = 5; c.strokeStyle = ok ? 'rgba(255,250,170,.85)' : 'rgba(255,120,90,.8)'; c.setLineDash([22, 14]); c.lineDashOffset = -this.time * 30; c.stroke(); c.setLineDash([]); }
    draw(dt) {
      this.time += dt; this.heartHit -= dt; const g = this.game, c = this.c, t = this.time; if (!this.s || !g.path) return;
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(this.bg, 0, 0);
      const q = this.vfx.shake > 0 && !BD.reducedMotion ? this.vfx.shake * 16 : 0;
      c.setTransform(this.scale, 0, 0, this.scale, Math.sin(t * 71) * q * this.scale, (-this.top + Math.cos(t * 83) * q) * this.scale);
      const playing = g.state !== 'menu';
      if (playing) for (const s of g.towers.slots) this.slot(s);
      if (this.selected) { const s = this.selected, tw = s.tower; if (tw) this.range(tw.x, tw.y, tw.stats.range); else if (this.preview) this.range(s.x, s.y, BD.data.towers[this.preview].levels[0].range); }
      const h = g.hero, o = this.order; o.length = 0;
      const lv = g.levels.level; this.statics[0].sortY = lv.tunnel.y - 90; this.statics[1].sortY = lv.heart.y - 40; o.push(this.statics[0], this.statics[1]);
      if (playing) {
        for (const e of g.enemies.active) { e.sortY = e.y; e.kind = 'enemy'; o.push(e); }
        for (const w of g.towers.towers) { w.sortY = w.y; w.kind = 'tower'; o.push(w); }
        h.sortY = h.y + 1; h.kind = 'hero'; o.push(h);
      }
      o.sort(byY);
      if (this.vfx.marker) { const m = this.vfx.marker, k = m.life / 0.6; c.globalAlpha = k; c.strokeStyle = '#d8ff7a'; c.lineWidth = 7; c.beginPath(); c.ellipse(m.x, m.y, 50 * (1.4 - k * 0.7), 24 * (1.4 - k * 0.7), 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      if (playing && h.ability.active > 0) { c.fillStyle = 'rgba(190,255,90,.16)'; c.beginPath(); c.arc(h.x, h.y, h.cfg.ability.radius, 0, TAU); c.fill(); }
      for (const x of o) this[x.kind](x);
      if (playing) { for (const e of g.enemies.active) if (e.showBar > 0 && e.hp > 0 && !e.cfg.boss) this.bar(e.x, e.y - e.cfg.height - 14, e.cfg.radius * 1.9, e.hp / e.maxHp, e.cfg.armor ? '#6fb4ff' : '#7de03a'); for (const p of g.projectiles.active) this.projectile(p); }
      this.effects();
    }
    slot(s) {
      const c = this.c, w = s.tower; this.shadow(s.x, s.y + 22, 92, 0.3);
      const gold = w && w.level > 0, sel = this.selected === s, k = sel && !w ? 1 + Math.sin(this.time * 6) * 0.03 : 1;
      this.prop(gold ? 'platform_gold' : 'platform', s.x, s.y + 57 * k, 172 * k);
      if (!w && this.game.state === 'playing') {
        const b = Math.sin(this.time * 3 + s.index) * 0.5 + 0.5; c.strokeStyle = `rgba(255,255,220,${0.55 + b * 0.4})`; c.lineWidth = 9; c.lineCap = 'round'; const z = 14 + b * 3, y = s.y - 5; c.beginPath(); c.moveTo(s.x - z, y); c.lineTo(s.x + z, y); c.moveTo(s.x, y - z * 0.8); c.lineTo(s.x, y + z * 0.8); c.stroke();
        if (this.placing) { c.strokeStyle = `rgba(255,235,90,${0.5 + b * 0.5})`; c.lineWidth = 7; c.beginPath(); c.ellipse(s.x, s.y - 2, 84 + b * 6, 48 + b * 4, 0, 0, TAU); c.stroke(); }
      }
    }
    tunnel() { const t = this.game.levels.level.tunnel; this.shadow(t.x + 10, t.y - 14, 124, 0.3); this.prop('tunnel', t.x, t.y, t.width); }
    heart() {
      const l = this.game.levels.level.heart, r = this.game.health.ratio, c = this.c, bad = r <= 0.35 || this.game.state === 'defeat', beat = Math.pow(Math.max(0, Math.sin(this.time * (bad ? 5 : 2.6))), 6) * 0.05;
      this.shadow(l.x, l.y - 14, 108, 0.32);
      if (!bad) { const g = c.createRadialGradient(l.x, l.y - 100, 20, l.x, l.y - 100, 170); g.addColorStop(0, 'rgba(255,170,225,.55)'); g.addColorStop(1, 'rgba(255,120,200,0)'); c.fillStyle = g; c.fillRect(l.x - 170, l.y - 270, 340, 340); }
      const x = this.heartHit > 0 ? Math.sin(this.heartHit * 70) * 9 : 0; this.prop(bad ? 'heart_bad' : 'heart', l.x + x, l.y, l.width, 1 + beat, 1 + beat);
    }
    enemy(e) {
      const c = this.c, s = this.s[e.cfg.sheet]; let a = Math.min(1, e.s / 50) * e.fade; if (e.cfg.boss && e.state === 'entering') a = Math.min(1, e.stateTime / 0.7);
      c.globalAlpha = a; this.shadow(e.x, e.y + 2, e.cfg.radius * 1.35, 0.26);
      const grow = e.state === 'entering' ? 0.55 + 0.45 * Math.min(1, e.stateTime / 1.2) : 1;
      if (e.slowTime > 0 && e.hp > 0) { c.fillStyle = 'rgba(120,225,255,.45)'; c.beginPath(); c.ellipse(e.x, e.y + 2, e.cfg.radius * 1.6, e.cfg.radius * 0.62, 0, 0, TAU); c.fill(); }
      this.frame(s, e.anim.frame, e.x, e.y + 6, e.cfg.height, e.flip, grow, grow);
      if (e.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.55; this.frame(s, e.anim.frame, e.x, e.y + 6, e.cfg.height, e.flip); c.globalCompositeOperation = 'source-over'; }
      if (e.slowTime > 0 && e.hp > 0) { c.globalAlpha = 0.9; const i = this.s.fx_snow, z = 30; c.drawImage(i.img, e.x - z / 2 + Math.sin(this.time * 4 + e.uid) * 6, e.y - e.cfg.height - z * 0.5, z, z); }
      c.globalAlpha = 1;
    }
    tower(w) {
      const st = w.stats, s = this.s[st.sheet], k = Math.min(1, w.age / 0.35), pop = w.age < 0.35 ? 1 + Math.sin(k * Math.PI) * 0.22 : 1, l = Math.sin(Math.min(1, w.lunge) * Math.PI);
      this.shadow(w.x, w.y + 4, 56, 0.28);
      const ready = this.game.state === 'playing' && this.game.towers.upgrades.canUpgrade(w);
      this.frame(s, w.anim.frame, w.x + w.lx * l, w.y + 14 + w.ly * l, w.cfg.height * (1 + w.level * 0.07), w.flip, 2 - pop, pop);
      const c = this.c;
      for (let i = 0; i < w.level; i++) this.image('fx_spark', w.x - 11 * (w.level - 1) + i * 22, w.y + 42, 28);
      if (st.coins) { const f = w.coinTime / st.coinInterval; if (f > 0.85) this.image('fx_spark', w.x, w.y - 145, 40 * (f - 0.85) / 0.15); }
      if (ready) { const y = w.y - 30 + Math.sin(this.time * 4) * 4, x = w.x + 72; c.fillStyle = '#6fd22c'; c.strokeStyle = '#134a16'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x + 17, y + 2); c.lineTo(x + 7, y + 2); c.lineTo(x + 7, y + 16); c.lineTo(x - 7, y + 16); c.lineTo(x - 7, y + 2); c.lineTo(x - 17, y + 2); c.closePath(); c.stroke(); c.fill(); }
      if (w.stun > 0) for (let i = 0; i < 3; i++) { const a = this.time * 5 + i * 2.1; this.image('fx_spark', w.x + Math.cos(a) * 42, w.y - 118 + Math.sin(a) * 13, 24); }
    }
    hero(h) {
      const c = this.c; this.shadow(h.x, h.y + 2, 38, 0.3);
      c.strokeStyle = 'rgba(200,255,106,.8)'; c.lineWidth = 4; c.beginPath(); c.ellipse(h.x, h.y + 2, 46, 18, 0, 0, TAU); c.stroke();
      if (h.dead) c.globalAlpha = 0.65; const storm = h.ability.active > 0;
      this.frame(this.s.hero, h.anim.frame, h.x, h.y + 6, h.cfg.height, storm ? Math.floor(this.time * 14) % 2 === 0 : h.flip);
      if (h.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5; this.frame(this.s.hero, h.anim.frame, h.x, h.y + 6, h.cfg.height, h.flip); c.globalCompositeOperation = 'source-over'; }
      c.globalAlpha = 1; if (!h.dead && h.hp < h.maxHp) this.bar(h.x, h.y - h.cfg.height - 16, 72, h.hp / h.maxHp, '#ffcf3a');
    }
    image(name, x, y, size, rot = 0, flip) { const s = this.s[name], c = this.c; if (size <= 0) return; if (!rot && !flip) { c.drawImage(s.img, x - size / 2, y - size / 2, size, size); return; } c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.rotate(rot); c.drawImage(s.img, -size / 2, -size / 2, size, size); c.restore(); }
    projectile(p) {
      const c = this.c, z = p.cfg.size * p.scale, dx = Math.cos(p.angle), dy = Math.sin(p.angle), len = Math.min(74, p.age * 520);
      c.strokeStyle = p.cfg.trail; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.globalAlpha = 0.22; c.lineWidth = z * (0.7 - i * 0.2); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - dx * len * (0.6 + i * 0.25), p.y - dy * len * (0.6 + i * 0.25)); c.stroke(); } c.globalAlpha = 1;
      this.image(p.cfg.sprite, p.x, p.y, z, p.cfg.spin ? p.age * p.cfg.spin : p.angle);
    }
    effects() {
      const c = this.c, v = this.vfx;
      for (const r of v.rings) { if (r.delay > 0) continue; const k = 1 - r.life / r.max; c.globalAlpha = 1 - k; c.strokeStyle = r.color; c.lineWidth = 14 * (1 - k) + 2; c.beginPath(); c.arc(r.x, r.y, r.r * (0.2 + 0.8 * k), 0, TAU); c.stroke(); }
      for (const p of v.parts.active) { const k = 1 - p.life / p.max; c.globalAlpha = Math.min(1, p.life / (p.max * 0.45)); const z = p.size * (1 + (p.grow - 1) * k); if (p.color) { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, z * 0.5 * (1 - k * 0.5), 0, TAU); c.fill(); } else this.image(p.name, p.x, p.y, z, p.rot, p.flip); }
      c.textAlign = 'center'; c.lineJoin = 'round';
      for (const t of v.texts.active) { c.globalAlpha = Math.min(1, t.life / 0.3); c.font = `${t.size}px "Garden Round", sans-serif`; c.lineWidth = 8; c.strokeStyle = '#3a1c08'; c.strokeText(t.str, t.x, t.y); c.fillStyle = t.color; c.fillText(t.str, t.x, t.y); }
      c.globalAlpha = 1;
    }
  };
})(globalThis.BD);
