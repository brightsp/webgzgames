/* Arc-length lookup over the traced path, so speed is constant round every bend. */
(function (BD) {
  BD.LevelPath = class LevelPath {
    constructor(points) {
      this.p = points; this.cum = [0];
      for (let i = 1; i < points.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
      this.length = this.cum[this.cum.length - 1];
    }
    /* Writes x, y, dirX, dirY into out. */
    sample(s, out) {
      const c = this.cum; s = Math.max(0, Math.min(this.length - 0.01, s));
      let lo = 0, hi = c.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (c[m] <= s) lo = m; else hi = m; }
      const a = this.p[lo], b = this.p[hi], len = c[hi] - c[lo] || 1, t = (s - c[lo]) / len;
      out.x = a[0] + (b[0] - a[0]) * t; out.y = a[1] + (b[1] - a[1]) * t;
      out.dirX = (b[0] - a[0]) / len; out.dirY = (b[1] - a[1]) / len;
      return out;
    }
    /* Distance along the path closest to a world point, plus how far off it is. */
    project(x, y) {
      let best = 1e9, s = 0;
      for (let i = 1; i < this.p.length; i++) {
        const a = this.p[i - 1], b = this.p[i], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
        const d = Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y);
        if (d < best) { best = d; s = this.cum[i - 1] + Math.sqrt(l2) * t; }
      }
      return { s, distance: best };
    }
  };
})(globalThis.BD);
