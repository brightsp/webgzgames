/* TowerTargeting, TowerController, TowerUpgradeSystem and TowerManager. */
(function (BD) {
  BD.TowerTargeting = {
    first: (e, b) => e.s > b.s,
    strongest: (e, b) => e.hp > b.hp || (e.hp === b.hp && e.s > b.s),
    unslowed: (e, b) => (e.slowTime < 0.5) !== (b.slowTime < 0.5) ? e.slowTime < 0.5 : e.s > b.s,
    find(tower, enemies) {
      const r2 = tower.stats.range * tower.stats.range, better = this[tower.cfg.targeting]; let best = null;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i]; if (!e.targetable) continue;
        const dx = e.x - tower.x, dy = e.y - tower.y;
        if (dx * dx + dy * dy <= r2 && (!best || better(e, best))) best = e;
      }
      return best;
    }
  };
  class Tower {
    constructor(game, slot, cfg, paid) {
      this.game = game; this.slot = slot; this.cfg = cfg; this.level = 0; this.invested = paid;
      this.x = slot.x; this.y = slot.y; this.cooldown = 0.3; this.pending = 0; this.target = null; this.targetUid = 0;
      this.stun = 0; this.flip = false; this.age = 0; this.lunge = 0; this.lx = 0; this.ly = 0; this.coinTime = 0;
      this.anim = new BD.Animator(); this.anim.reset(BD.clips.plant, 'idle'); this.anim.time = Math.random() * 2;
    }
    get stats() { return this.cfg.levels[this.level]; }
    get next() { return this.cfg.levels[this.level + 1] || null; }
    get sellValue() { return Math.floor(this.invested * BD.data.sellRefund); }
    update(dt) {
      const g = this.game, st = this.stats; this.age += dt; this.anim.update(dt); this.lunge = Math.max(0, this.lunge - dt * 3.2);
      if (st.coins && g.waves.state !== 'waiting' && (this.coinTime += dt) >= st.coinInterval) { this.coinTime = 0; g.coins.add(st.coins); g.bus.emit('bonusCoins', this, st.coins); }
      if (this.stun > 0) { this.stun -= dt; if (this.stun <= 0) this.anim.play('idle', true); return; }
      if (this.anim.name !== 'idle' && this.anim.done) this.anim.play('idle', true);
      if (this.pending > 0) {
        this.pending -= dt;
        if (this.pending <= 0) this.release(st);
      }
      this.cooldown -= dt;
      if (this.cooldown <= 0) {
        const t = BD.TowerTargeting.find(this, g.enemies.active);
        if (!t) { this.cooldown = 0.08; return; }
        this.cooldown = 1 / st.rate; this.pending = this.cfg.fireDelay; this.target = t; this.targetUid = t.uid;
        this.flip = t.x < this.x; this.anim.play('attack', true);
      }
    }
    release(st) {
      const g = this.game; let t = this.target;
      if (!t || t.uid !== this.targetUid || t.hp <= 0) t = BD.TowerTargeting.find(this, g.enemies.active);
      this.target = null; if (!t) return;
      this.flip = t.x < this.x;
      if (this.cfg.attackType === 'melee') {
        const d = Math.hypot(t.x - this.x, t.y - this.y) || 1, reach = Math.min(d * 0.6, 92);
        this.lunge = 1; this.lx = (t.x - this.x) / d * reach; this.ly = (t.y - this.y) / d * reach;
        g.bus.emit('towerBite', this, t); t.takeDamage(st.damage, 'bite');
      } else {
        g.projectiles.fire(this, t, st); g.bus.emit('towerFired', this);
      }
    }
    applyStun(time) { this.stun = Math.max(this.stun, time); this.pending = 0; this.anim.play('hit', true); }
  }
  BD.TowerUpgradeSystem = class TowerUpgradeSystem {
    constructor(game) { this.game = game; }
    canUpgrade(t) { return !!t.next && this.game.coins.canAfford(t.next.cost); }
    upgrade(t) {
      if (!t.next || !this.game.coins.spend(t.next.cost)) return false;
      t.invested += t.next.cost; t.level++; t.age = 0; this.game.bus.emit('towerUpgraded', t); return true;
    }
  };
  BD.TowerManager = class TowerManager {
    constructor(game) { this.game = game; this.slots = []; this.towers = []; this.freeId = null; this.upgrades = new BD.TowerUpgradeSystem(game); }
    reset(slots) { this.towers.length = 0; this.freeId = null; this.slots = slots.map((p, i) => ({ index: i, x: p[0], y: p[1], tower: null })); }
    costOf(id) { return this.freeId === id ? 0 : BD.data.towers[id].levels[0].cost; }
    isUnlocked(id) { return this.game.waves.number >= BD.data.towers[id].unlockWave; }
    place(slot, id) {
      if (slot.tower || !this.isUnlocked(id)) return null;
      const cost = this.costOf(id); if (!this.game.coins.spend(cost)) return null;
      if (this.freeId === id) { this.freeId = null; this.game.bus.emit('freeUsed'); }
      const t = new Tower(this.game, slot, BD.data.towers[id], cost); slot.tower = t; this.towers.push(t);
      this.game.bus.emit('towerPlaced', t); return t;
    }
    sell(t) {
      const v = t.sellValue; t.slot.tower = null; this.towers.splice(this.towers.indexOf(t), 1);
      this.game.coins.add(v); this.game.bus.emit('towerSold', t, v);
    }
    stunAround(x, y, r, time) { for (const t of this.towers) if (Math.hypot(t.x - x, t.y - y) <= r) t.applyStun(time); }
    slotAt(x, y) { let best = null, bd = 88; for (const s of this.slots) { const d = Math.hypot(s.x - x, (s.y - (s.tower ? 45 : 5) - y) * 0.9); if (d < bd) { bd = d; best = s; } } return best; }
    update(dt) { for (let i = 0; i < this.towers.length; i++) this.towers[i].update(dt); }
  };
})(globalThis.BD);
