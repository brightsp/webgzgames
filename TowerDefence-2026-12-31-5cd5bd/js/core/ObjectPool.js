/* Reuses objects; `active` is a dense array so iteration never allocates. */
(function (BD) {
  let uid = 1;
  BD.ObjectPool = class ObjectPool {
    constructor(create, prewarm = 0) {
      this.create = create; this.free = []; this.active = []; this.created = 0;
      for (let i = 0; i < prewarm; i++) { this.free.push(create()); this.created++; }
    }
    get() {
      let o = this.free.pop();
      if (!o) { o = this.create(); this.created++; }
      o.uid = uid++; o.poolIndex = this.active.length; this.active.push(o);
      return o;
    }
    release(o) {
      const i = o.poolIndex; if (i < 0 || this.active[i] !== o) return;
      const last = this.active.pop();
      if (last !== o) { this.active[i] = last; last.poolIndex = i; }
      o.poolIndex = -1; o.uid = 0; this.free.push(o);
    }
    releaseAll() { while (this.active.length) this.release(this.active[this.active.length - 1]); }
  };
})(globalThis.BD);
