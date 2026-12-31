/* Frame animation state. Clips are lists of sheet frames (4 columns per row). */
(function (BD) {
  const row = (r, fps, loop, order) => ({ frames: (order || [0, 1, 2, 3]).map(c => r * 4 + c), fps, loop });
  const bug = { walk: row(0, 9, true), hit: row(1, 14, false), death: row(2, 7, false) };
  const plant = { idle: row(0, 4, true, [0, 1, 0, 3, 0, 1, 2, 3]), attack: row(1, 11, false), hit: row(2, 7, false) };
  BD.clips = {
    plant, bug,
    queen: { walk: row(0, 6, true), roar: row(1, 5, false), hit: row(2, 12, false), death: row(3, 3.2, false) },
    hero: {
      idle: row(0, 4, true, [0, 1, 0, 3, 0, 1, 2, 3]), walk: row(1, 10, true), attack: row(2, 12, false),
      hit: row(3, 6, false, [0]), dead: row(3, 1, true, [1]), storm: row(3, 6, false, [2, 3, 3, 3, 3, 3])
    }
  };
  BD.Animator = class Animator {
    constructor() { this.reset(BD.clips.plant, 'idle'); }
    reset(set, name) { this.set = set; this.name = name; this.time = 0; this.fps = 0; this.done = false; }
    play(name, restart, fps) {
      if (this.name === name && !restart) { if (fps) this.fps = fps; return; }
      this.name = name; this.time = 0; this.fps = fps || 0; this.done = false;
    }
    update(dt) {
      this.time += dt;
      const c = this.set[this.name];
      if (!c.loop && this.time * (this.fps || c.fps) >= c.frames.length) this.done = true;
    }
    get frame() {
      const c = this.set[this.name], i = Math.floor(this.time * (this.fps || c.fps));
      return c.frames[c.loop ? i % c.frames.length : Math.min(i, c.frames.length - 1)];
    }
  };
})(globalThis.BD);
