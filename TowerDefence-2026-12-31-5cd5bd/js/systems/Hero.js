/* HeroController and HeroAbilityController. The hero only walks along the path and holds up one bug at a time. */
(function (BD) {
  const tmp = { x: 0, y: 0, dirX: 1, dirY: 0 };
  BD.HeroAbilityController = class HeroAbilityController {
    constructor(hero) { this.hero = hero; }
    reset() { this.cooldown = 0; this.active = 0; this.tick = 0; }
    get cfg() { return this.hero.cfg.ability; }
    get ready() { return this.cooldown <= 0 && !this.hero.dead; }
    activate() {
      if (!this.ready) return false;
      this.cooldown = this.cfg.cooldown; this.active = this.cfg.duration; this.tick = 0;
      this.hero.anim.play('storm', true); this.hero.game.bus.emit('leafStorm', this.hero); return true;
    }
    update(dt) {
      if (this.cooldown > 0) this.cooldown -= dt;
      if (this.active <= 0) return;
      this.active -= dt; this.tick -= dt;
      if (this.tick <= 0) {
        this.tick = this.cfg.duration / this.cfg.ticks; const h = this.hero, list = h.game.enemies.active;
        for (let i = list.length - 1; i >= 0; i--) { const e = list[i]; if (e.targetable && Math.hypot(e.x - h.x, e.y - h.y) <= this.cfg.radius) e.takeDamage(this.cfg.damage / this.cfg.ticks, 'leaf'); }
      }
    }
  };
  BD.HeroController = class HeroController {
    constructor(game) { this.game = game; this.anim = new BD.Animator(); this.ability = new BD.HeroAbilityController(this); this.cfg = BD.data.hero; }
    reset() {
      const c = this.cfg; this.hp = this.maxHp = c.hp; this.s = this.goal = this.game.path.length * c.startAt; this.dead = false; this.respawn = 0;
      this.cooldown = 0; this.pending = 0; this.target = null; this.targetUid = 0; this.sinceHurt = 99; this.flip = true; this.flash = 0;
      this.anim.reset(BD.clips.hero, 'idle'); this.ability.reset(); this.place(); this.game.bus.emit('heroHp', this);
    }
    place() { this.game.path.sample(this.s, tmp); this.x = tmp.x; this.y = tmp.y; }
    moveTo(s) { if (this.dead) return false; this.goal = Math.max(90, Math.min(this.game.path.length - 110, s)); return true; }
    takeDamage(n) {
      if (this.dead || this.ability.active > 0) return;
      this.hp = Math.max(0, this.hp - n); this.sinceHurt = 0; this.flash = 0.15; this.game.bus.emit('heroHp', this);
      if (this.hp === 0) { this.dead = true; this.respawn = this.cfg.respawn; this.release(); this.anim.play('dead', true); this.game.bus.emit('heroDown', this); }
      else if (this.anim.name === 'idle') this.anim.play('hit', true);
    }
    release() { if (this.target && this.target.uid === this.targetUid) this.target.engaged = false; this.target = null; this.pending = 0; }
    update(dt) {
      const c = this.cfg; this.anim.update(dt); this.flash -= dt; this.ability.update(dt); this.sinceHurt += dt;
      if (this.dead) {
        if ((this.respawn -= dt) <= 0) { this.dead = false; this.hp = this.maxHp; this.goal = this.s; this.anim.play('idle', true); this.game.bus.emit('heroHp', this); this.game.bus.emit('heroBack', this); }
        return;
      }
      if (this.sinceHurt > c.regenDelay && this.hp < this.maxHp) { this.hp = Math.min(this.maxHp, this.hp + c.regen * dt); this.game.bus.emit('heroHp', this); }
      if (this.ability.active > 0) return;
      const gap = this.goal - this.s;
      if (Math.abs(gap) > 3) {
        this.release(); const step = Math.min(Math.abs(gap), c.speed * dt) * Math.sign(gap), ox = this.x; this.s += step; this.place();
        if (Math.abs(this.x - ox) > 0.2) this.flip = this.x < ox; this.anim.play('walk'); return;
      }
      if (this.anim.name === 'walk' || (this.anim.name !== 'idle' && this.anim.done)) this.anim.play('idle', true);
      let t = this.target;
      if (t && (t.uid !== this.targetUid || t.hp <= 0 || Math.hypot(t.x - this.x, t.y - this.y) > c.range * 1.25)) { this.release(); t = null; }
      if (!t) {
        let bd = c.range; for (const e of this.game.enemies.active) { if (!e.targetable) continue; const d = Math.hypot(e.x - this.x, e.y - this.y); if (d < bd) { bd = d; t = e; } }
        if (t) { this.target = t; this.targetUid = t.uid; t.engaged = true; t.attackCd = 0.6; }
      }
      this.cooldown -= dt;
      if (this.pending > 0 && (this.pending -= dt) <= 0 && t) { this.game.bus.emit('heroSlash', this, t); t.takeDamage(c.damage, 'slash'); }
      if (t && t.hp > 0 && this.cooldown <= 0) { this.cooldown = c.attackInterval; this.pending = c.hitDelay; this.flip = t.x < this.x; this.anim.play('attack', true); }
    }
  };
})(globalThis.BD);
