/* EnemyController, EnemyHealth and EnemySpawner. */
(function (BD) {
  const tmp = { x: 0, y: 0, dirX: 1, dirY: 0 };
  class Enemy {
    constructor() { this.anim = new BD.Animator(); this.poolIndex = -1; this.uid = 0; }
    spawn(game, cfg, s, lane) {
      this.game = game; this.cfg = cfg; this.s = s; this.lane = lane; this.hp = this.maxHp = Math.round(cfg.hp * (game.waves.current.toughness || 1));
      this.state = cfg.boss ? 'entering' : 'walk'; this.stateTime = 0; this.flip = false;
      this.slow = 0; this.slowTime = 0; this.hitCd = 0; this.flash = 0; this.engaged = false; this.attackCd = 0.5;
      this.summonTime = cfg.boss ? cfg.boss.summonEvery * 0.6 : 0; this.fade = 1; this.showBar = 0;
      this.anim.reset(cfg.boss ? BD.clips.queen : BD.clips.bug, 'walk');
      this.anim.time = cfg.boss ? 0 : Math.random(); this.anim.fps = cfg.walkFps;
      this.place();
    }
    get alive() { return this.hp > 0 && this.poolIndex >= 0; }
    get targetable() { return this.hp > 0 && this.s > 30 && this.state !== 'entering'; }
    place() {
      this.game.path.sample(this.s, tmp);
      this.x = tmp.x - tmp.dirY * this.lane; this.y = tmp.y + tmp.dirX * this.lane;
      if (Math.abs(tmp.dirX) > 0.12) this.flip = tmp.dirX < 0;
    }
    applySlow(amount, time) {
      if (this.cfg.boss) amount *= 1 - this.cfg.boss.slowResist;
      if (amount >= this.slow) this.slow = amount;
      this.slowTime = Math.max(this.slowTime, time);
    }
    takeDamage(amount, kind) {
      if (this.hp <= 0) return 0;
      const d = Math.max(1, Math.round(amount * (1 - this.cfg.armor)));
      this.hp -= d; this.flash = 0.12; this.showBar = 3;
      this.game.bus.emit('enemyHit', this, d, kind);
      if (this.hp <= 0) {
        this.hp = 0; this.state = 'dying'; this.stateTime = 0; this.engaged = false; this.anim.play('death', true);
        this.game.coins.add(this.cfg.reward); this.game.bus.emit('enemyKilled', this);
      } else if (this.hitCd <= 0 && this.state === 'walk') { this.anim.play('hit', true); this.hitCd = this.cfg.boss ? 2.2 : 0.7; }
      return d;
    }
    update(dt) {
      const g = this.game, cfg = this.cfg;
      this.stateTime += dt; this.hitCd -= dt; this.flash -= dt; this.showBar -= dt; this.anim.update(dt);
      if (this.slowTime > 0) { this.slowTime -= dt; if (this.slowTime <= 0) this.slow = 0; }
      if (this.state === 'dying') {
        const hold = cfg.boss ? 2.4 : 0.9; this.fade = Math.max(0, Math.min(1, (hold - this.stateTime) / 0.35));
        if (this.stateTime >= hold) { if (cfg.boss) g.bus.emit('bossGone'); g.enemies.pool.release(this); }
        return;
      }
      if (this.state === 'entering') {
        this.s += cfg.speed * 1.8 * dt; this.place();
        if (this.stateTime > cfg.boss.entrance * 0.45 && this.anim.name !== 'roar') { this.anim.play('roar', true); g.bus.emit('bossRoar', this, true); }
        if (this.stateTime >= cfg.boss.entrance) { this.state = 'walk'; this.anim.play('walk', true, cfg.walkFps); }
        return;
      }
      if (this.state === 'roar') {
        if (this.anim.done) { this.state = 'walk'; this.anim.play('walk', true, cfg.walkFps); }
        return;
      }
      if (cfg.boss && (this.summonTime -= dt) <= 0) { this.summon(); return; }
      if (this.anim.name === 'hit' && this.anim.done) this.anim.play('walk', true, cfg.walkFps);
      if (this.engaged) {
        this.attackCd -= dt;
        if (this.attackCd <= 0) { this.attackCd = 1; g.hero.takeDamage(cfg.attack); }
        if (!cfg.boss) return;
      }
      this.anim.fps = this.anim.name === 'walk' ? cfg.walkFps * (1 - this.slow) : 0;
      this.s += cfg.speed * (1 - this.slow) * dt; this.place();
      if (this.s >= g.path.length - 12) this.reachHeart();
    }
    summon() {
      const b = this.cfg.boss, g = this.game;
      this.summonTime = b.summonEvery; this.state = 'roar'; this.anim.play('roar', true);
      g.bus.emit('bossRoar', this, false);
      for (let i = 0; i < b.summonCount; i++) g.enemies.spawn(b.summonType, Math.max(0, this.s + 70 - i * 60), (i - 1) * 16);
      g.towers.stunAround(this.x, this.y, b.stunRadius, b.stunTime);
    }
    reachHeart() {
      this.game.bus.emit('enemyLeaked', this);
      this.game.health.damage(this.cfg.gardenDamage);
      if (!this.cfg.boss) this.game.enemies.pool.release(this);
    }
  }
  BD.EnemySpawner = class EnemySpawner {
    constructor(game) { this.game = game; this.pool = new BD.ObjectPool(() => new Enemy(), 32); this.boss = null; }
    get active() { return this.pool.active; }
    reset() { this.pool.releaseAll(); this.boss = null; }
    spawn(type, s = 0, lane) {
      const cfg = BD.data.enemies[type], e = this.pool.get();
      e.spawn(this.game, cfg, s, lane === undefined ? (cfg.boss ? 0 : (Math.random() - 0.5) * 30) : lane);
      if (cfg.boss) this.boss = e;
      this.game.bus.emit('enemySpawned', e);
      return e;
    }
    aliveCount() { let n = 0; for (const e of this.pool.active) if (e.hp > 0) n++; return n; }
    update(dt) { const a = this.pool.active; for (let i = a.length - 1; i >= 0; i--) if (a[i]) a[i].update(dt); }
    knockBack(fraction) { for (const e of this.pool.active) if (e.hp > 0) { e.s = Math.max(0, Math.min(e.s, this.game.path.length * fraction)); e.place(); } }
  };
})(globalThis.BD);
