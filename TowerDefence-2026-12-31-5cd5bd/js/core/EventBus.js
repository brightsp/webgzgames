/* Decouples gameplay from UI, audio and VFX. */
(function (BD) {
  /* The single-file build embeds art in BD.inline; otherwise the path is used as is. */
  BD.asset = path => (BD.inline && BD.inline[path]) || path;
  BD.EventBus = class EventBus {
    constructor() { this.map = new Map(); }
    on(name, fn) { if (!this.map.has(name)) this.map.set(name, []); this.map.get(name).push(fn); return this; }
    emit(name, a, b, c) { const l = this.map.get(name); if (l) for (let i = 0; i < l.length; i++) l[i](a, b, c); }
  };
})(globalThis.BD);
