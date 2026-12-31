(function (BD) {
  BD.AssetLoader = class AssetLoader {
    constructor() { this.sprites = {}; }
    load(onProgress) {
      const list = Object.entries(BD.data.sprites); let done = 0;
      const fonts = document.fonts ? document.fonts.load('40px "Garden Round"').catch(() => {}) : Promise.resolve();
      return Promise.all([fonts, ...list.map(([name, m]) => new Promise((ok, fail) => {
        const img = new Image();
        img.onload = () => { this.sprites[name] = Object.assign({ img }, m); onProgress(++done / list.length); ok(); };
        img.onerror = () => fail(new Error('Could not load ' + m.src)); img.src = BD.asset(m.src);
      }))]);
    }
  };
})(globalThis.BD);
