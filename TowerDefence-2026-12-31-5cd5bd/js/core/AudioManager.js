/* All sound is synthesised, so there are no audio files to load. */
(function (BD) {
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  BD.AudioManager = class AudioManager {
    constructor(bus) {
      this.ctx = null; this.last = {}; this.muted = BD.store.get('muted', false);
      const on = (e, s, gap = 0.05) => bus.on(e, () => this.play(s, gap));
      bus.on('towerFired', t => this.play(t.cfg.id, 0.06)); on('towerBite', 'chomper'); on('enemyKilled', 'pop', 0.07); on('towerPlaced', 'plant'); on('towerUpgraded', 'upgrade');
      on('towerSold', 'coin'); on('bonusCoins', 'coin', 0.1); on('earlyBonus', 'coin'); on('enemyLeaked', 'hurt', 0.2); on('waveStarted', 'horn'); on('bossRoar', 'roar'); on('leafStorm', 'storm');
      on('heroSlash', 'slash'); on('heroDown', 'hurt'); on('ui', 'click'); on('denied', 'no'); on('waveCleared', 'clear');
      bus.on('state', s => { if (s === 'victory') this.play('win'); if (s === 'defeat') this.play('lose'); });
    }
    unlock() {
      if (!this.ctx) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.5; this.master.connect(this.ctx.destination);
        this.music = this.ctx.createGain(); this.music.gain.value = 0.2; this.music.connect(this.master);
        const b = this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.6, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this.step = 0; this.nextNote = this.ctx.currentTime + 0.1; setInterval(() => this.schedule(), 120);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }
    suspend(on) { if (this.ctx) on ? this.ctx.suspend() : this.ctx.resume(); }
    toggle() { this.muted = !this.muted; BD.store.set('muted', this.muted); if (this.ctx) this.master.gain.value = this.muted ? 0 : 0.5; return this.muted; }
    tone(f, len, type = 'sine', vol = 0.3, to = f, at = 0, dest = this.master) {
      const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + len + 0.02);
    }
    noise(len, vol, freq, to = freq, at = 0) {
      const t = this.ctx.currentTime + at, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = this.noiseBuf; s.loop = true;
      f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + len); f.Q.value = 1.2;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + len);
    }
    play(name, gap = 0) {
      if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime; if (now - (this.last[name] || -1) < gap) return; this.last[name] = now;
      const T = this.tone.bind(this), Z = this.noise.bind(this);
      ({
        pea: () => T(520, 0.1, 'sine', 0.22, 190), sunflower: () => { T(330, 0.16, 'triangle', 0.24, 660); }, ice: () => { T(1500, 0.14, 'sine', 0.12, 2300); T(2100, 0.12, 'sine', 0.07, 2900, 0.03); },
        chomper: () => { Z(0.09, 0.5, 900, 300); T(150, 0.14, 'square', 0.14, 70); }, pop: () => { T(300, 0.12, 'triangle', 0.26, 760); Z(0.06, 0.15, 2000); },
        plant: () => { T(200, 0.14, 'sine', 0.3, 420); Z(0.16, 0.2, 500, 1200); }, upgrade: () => [72, 76, 79, 84].forEach((n, i) => T(N(n), 0.2, 'triangle', 0.2, N(n), i * 0.06)),
        coin: () => { T(N(88), 0.08, 'square', 0.07); T(N(93), 0.24, 'square', 0.07, N(93), 0.07); }, hurt: () => { T(260, 0.3, 'sawtooth', 0.16, 90); }, no: () => { T(180, 0.1, 'square', 0.09); T(150, 0.14, 'square', 0.09, 140, 0.1); },
        horn: () => { T(N(60), 0.22, 'sawtooth', 0.1); T(N(67), 0.4, 'sawtooth', 0.1, N(67), 0.2); }, roar: () => { T(130, 0.9, 'sawtooth', 0.26, 55); Z(0.8, 0.45, 700, 220); }, storm: () => { Z(1, 0.45, 500, 2600); T(300, 0.8, 'sine', 0.12, 900); },
        slash: () => Z(0.09, 0.2, 3200, 1200), click: () => T(620, 0.06, 'sine', 0.2, 880), clear: () => [76, 79, 84].forEach((n, i) => T(N(n), 0.22, 'triangle', 0.17, N(n), i * 0.09)),
        win: () => [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => T(N(n), 0.32, 'triangle', 0.22, N(n), i * 0.13)), lose: () => [67, 64, 60, 55].forEach((n, i) => T(N(n), 0.4, 'triangle', 0.22, N(n) * 0.97, i * 0.2))
      })[name]();
    }
    /* A small marimba loop, scheduled slightly ahead of time. */
    schedule() {
      if (this.ctx.state !== 'running' || this.muted) { this.nextNote = this.ctx.currentTime + 0.1; return; }
      const mel = [76, 0, 79, 0, 81, 79, 76, 0, 74, 0, 76, 79, 74, 0, 0, 0, 72, 0, 76, 0, 79, 76, 72, 0, 74, 76, 74, 72, 69, 0, 0, 0], bass = [48, 55, 53, 55, 45, 52, 53, 55];
      while (this.nextNote < this.ctx.currentTime + 0.35) {
        const i = this.step % 32, at = this.nextNote - this.ctx.currentTime, n = mel[i];
        if (n) this.tone(N(n), 0.32, 'sine', 0.42, N(n), at, this.music); if (i % 4 === 0) this.tone(N(bass[i / 4]), 0.5, 'triangle', 0.5, N(bass[i / 4]), at, this.music);
        if (i % 4 === 2) this.tone(N(bass[i >> 2] + 19), 0.16, 'sine', 0.2, N(bass[i >> 2] + 19), at, this.music);
        this.nextNote += 0.19; this.step++;
      }
    }
  };
  const mem = {};
  BD.store = {
    get(k, d) { try { const v = localStorage.getItem('bugdefense.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem('bugdefense.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };
})(globalThis.BD);
