/* Runs the waves in the level data: waiting -> spawning -> clearing -> waiting ... */
(function (BD) {
  BD.WaveManager = class WaveManager {
    constructor(game) { this.game = game; this.timers = []; }
    reset(waves, breakTime) {
      this.waves = waves; this.breakTime = breakTime; this.index = -1; this.state = 'waiting'; this.countdown = Infinity;
      this.game.bus.emit('waveWaiting', 0, this.countdown);
    }
    get number() { return Math.max(1, this.index + 1 + (this.state === 'waiting' ? 1 : 0)); }
    get total() { return this.waves.length; }
    get current() { return this.waves[Math.max(0, this.index)]; }
    get upcoming() { return this.waves[this.index + 1]; }
    /* 0..1 of the current wave spawned and beaten */
    get progress() {
      if (this.state === 'waiting') return 0;
      const boss = this.game.enemies.boss;
      if (this.waves[this.index].boss) return boss ? 1 - boss.hp / boss.maxHp : 0;
      return Math.max(0, (this.spawned - this.game.enemies.aliveCount()) / this.size);
    }
    startNext(early) {
      if (this.state !== 'waiting') return;
      if (early && isFinite(this.countdown) && this.countdown > 1) { const b = Math.ceil(this.countdown); this.game.coins.add(b); this.game.bus.emit('earlyBonus', b); }
      this.index++; this.state = 'spawning'; this.spawned = 0; this.size = 0; this.timers.length = 0;
      for (const g of this.waves[this.index].groups) { this.timers.push({ g, left: g.count, t: g.delay }); this.size += g.count; }
      this.game.bus.emit('waveStarted', this.index + 1, this.waves[this.index]);
    }
    update(dt) {
      if (this.state === 'waiting') { this.countdown -= dt; if (this.countdown <= 0) this.startNext(false); return; }
      if (this.state === 'spawning') {
        let left = 0;
        for (const q of this.timers) {
          if (q.left > 0 && (q.t -= dt) <= 0) { this.game.enemies.spawn(q.g.type); q.left--; q.t += q.g.interval; this.spawned++; }
          left += q.left;
        }
        if (!left) this.state = 'clearing';
        return;
      }
      if (this.state === 'clearing' && this.game.enemies.active.length === 0) {
        this.game.bus.emit('waveCleared', this.index + 1);
        if (this.index + 1 >= this.waves.length) { this.state = 'done'; this.game.bus.emit('allWavesCleared'); return; }
        this.state = 'waiting'; this.countdown = this.breakTime;
        this.game.bus.emit('waveWaiting', this.index + 1, this.countdown);
      }
    }
  };
})(globalThis.BD);
