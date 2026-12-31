(function (BD) {
  BD.ProjectileManager = class ProjectileManager {
    constructor(game) { this.game = game; this.pool = new BD.ObjectPool(() => ({ poolIndex: -1, uid: 0 }), 32); }
    get active() { return this.pool.active; }
    reset() { this.pool.releaseAll(); }
    fire(tower, target, st) {
      const p = this.pool.get(), m = tower.cfg.muzzle;
      p.cfg = BD.data.projectiles[tower.cfg.projectile]; p.kind = tower.cfg.projectile;
      p.x = tower.x + (tower.flip ? -m.x : m.x); p.y = tower.y + m.y; p.damage = st.damage; p.slow = st.slow || 0; p.slowTime = st.slowTime || 0;
      p.target = target; p.targetUid = target.uid; p.tx = target.x; p.ty = target.y; p.angle = 0; p.age = 0; p.scale = 1 + tower.level * 0.14;
    }
    update(dt) {
      const a = this.pool.active;
      for (let i = a.length - 1; i >= 0; i--) {
        const p = a[i], t = p.target, live = t.uid === p.targetUid && t.hp > 0; p.age += dt;
        if (live) { p.tx = t.x; p.ty = t.y - t.cfg.height * 0.42; }
        const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), step = p.cfg.speed * dt;
        p.angle = Math.atan2(dy, dx);
        if (d <= step + 10) {
          this.game.bus.emit('projectileHit', p);
          if (live) { if (p.slow) t.applySlow(p.slow, p.slowTime); t.takeDamage(p.damage, p.kind); }
          this.pool.release(p);
        } else { p.x += dx / d * step; p.y += dy / d * step; }
      }
    }
  };
})(globalThis.BD);
