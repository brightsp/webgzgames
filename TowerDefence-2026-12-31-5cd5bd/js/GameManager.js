/* LevelManager loads a level; GameManager owns the game state and update order. No DOM or drawing in here. */
(function (BD) {
  BD.LevelManager = class LevelManager {
    constructor(game) { this.game = game; this.level = null; }
    load(level) {
      const g = this.game; this.level = level; g.path = new BD.LevelPath(level.path);
      g.enemies.reset(); g.projectiles.reset(); g.towers.reset(level.slots); g.coins.reset(level.startCoins); g.health.reset(level.gardenHealth);
      g.waves.reset(BD.data.waves, level.breakTime); g.hero.reset(); g.ads.resetRun();
    }
    stars() { const r = this.game.health.ratio, t = this.level.starThresholds; return r > t[1] ? 3 : r > t[0] ? 2 : 1; }
    reward() { return this.level.baseReward + this.game.health.hp * this.level.rewardPerHealth; }
  };
  BD.GameManager = class GameManager {
    constructor(adProvider) {
      this.bus = new BD.EventBus(); this.state = 'menu'; this.speed = 1; this.revived = false; this.endDelay = 0;
      this.coins = new BD.CoinManager(this.bus); this.health = new BD.GardenHealth(this.bus); this.ads = new BD.RewardedAdManager(this.bus, adProvider);
      this.enemies = new BD.EnemySpawner(this); this.projectiles = new BD.ProjectileManager(this); this.towers = new BD.TowerManager(this);
      this.hero = new BD.HeroController(this); this.waves = new BD.WaveManager(this); this.levels = new BD.LevelManager(this);
      this.bus.on('gardenDestroyed', () => { this.result = null; this.setState('defeat'); });
      this.bus.on('allWavesCleared', () => { this.setState('celebrate'); this.endDelay = 1.6; });
    }
    setState(s) { const prev = this.state; this.state = s; this.bus.emit('state', s, prev); }
    loadLevel() { this.revived = false; this.result = null; this.levels.load(BD.data.level1); this.setState('intro'); }
    begin() { this.setState('playing'); }
    toMenu() { this.setState('menu'); }
    pause() { if (this.state === 'playing') this.setState('paused'); }
    resume() { if (this.state === 'paused') this.setState('playing'); }
    toggleSpeed() { this.speed = this.speed === 1 ? 2 : 1; this.bus.emit('speed', this.speed); }
    revive() {
      if (this.state !== 'defeat' || this.revived) return false;
      this.revived = true; this.health.heal(Math.ceil(this.health.max * 0.5)); this.enemies.knockBack(0.35); this.setState('playing'); return true;
    }
    grantFreeDefender() { this.towers.freeId = 'pea'; this.bus.emit('freeGranted', 'pea'); }
    restoreGarden() { this.health.heal(Math.ceil(this.health.max * 0.3)); }
    /* dt in real seconds. Fast speed runs extra steps, so hits stay exact. */
    update(dt) {
      if (this.ads.busy) return;
      if (this.state === 'celebrate') {
        this.hero.anim.update(dt); for (const t of this.towers.towers) t.anim.update(dt);
        if ((this.endDelay -= dt) <= 0) { this.result = { stars: this.levels.stars(), coins: this.levels.reward() }; this.setState('victory'); }
        return;
      }
      if (this.state !== 'playing') return;
      for (let i = 0; i < this.speed && this.state === 'playing'; i++) this.step(dt);
    }
    step(dt) { this.waves.update(dt); this.enemies.update(dt); this.towers.update(dt); this.projectiles.update(dt); this.hero.update(dt); }
  };
})(globalThis.BD);
