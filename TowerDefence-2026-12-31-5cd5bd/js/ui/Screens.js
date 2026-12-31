/* MainMenu, LevelIntroUI, PauseUI, VictoryUI, DefeatUI and the development stand-in for a rewarded video. */
(function (BD) {
  const { el, icon, unit } = BD.ui;
  BD.Screens = class Screens {
    constructor(root, game, app) {
      this.root = root; this.game = game; this.app = app; this.node = null;
      game.bus.on('state', s => { this.clear(); const f = { menu: 'menu', intro: 'intro', paused: 'pause', victory: 'victory', defeat: 'defeat' }[s]; if (f) this[f](); });
    }
    clear() { if (this.node) { this.node.remove(); this.node = null; } }
    show(html, acts) {
      const n = this.node = el(html); this.root.append(n);
      for (const [sel, fn] of Object.entries(acts)) { const b = n.querySelector(sel); if (b) b.onclick = () => { this.game.bus.emit('ui'); fn(b); }; }
      const f = n.querySelector('.btn'); if (f) f.focus({ preventScroll: true }); return n;
    }
    soundBtn() { return `<button class="round mute" aria-label="Sound">${icon(this.app.audio.muted ? 'ic_mute' : 'ic_sound')}</button>`; }
    mute(b) { b.innerHTML = icon(this.app.audio.toggle() ? 'ic_mute' : 'ic_sound'); }
    menu() {
      const g = this.game;
      this.show(`<section class="screen menu"><div class="title"><h1><span>Bug</span> <span>Defense</span></h1><p>Garden Guardians</p></div>
        <button class="btn green play">${icon('ic_play')}<span>Play</span></button><div class="corner"><div class="plank coins">${icon('ic_coin')}<b>${BD.store.get('coins', 0)}</b></div>${this.soundBtn()}</div>
        <div class="cast">${icon('unit_sun')}${icon('unit_pea')}${icon('unit_hero', 'lead')}${icon('unit_ice')}${icon('unit_chomp')}</div></section>`, { '.play': () => g.loadLevel(), '.mute': b => this.mute(b) });
    }
    intro() {
      const E = BD.data.enemies;
      this.show(`<section class="screen dim"><div class="panel intro"><h2>Level 1</h2><p class="lead">Bug invasion detected! Protect the Garden Heart!</p>
        <div class="cols"><div><h3>Invaders</h3><div class="tiles">${['ant', 'redant', 'cater', 'beetle', 'queen'].map(k => `<figure>${icon('unit_' + k)}<figcaption>${E[k].name}</figcaption></figure>`).join('')}</div></div>
        <div><h3>Defenders</h3><div class="tiles">${BD.data.towerOrder.map(k => `<figure>${icon(unit[k])}<figcaption>${BD.data.towers[k].name}</figcaption></figure>`).join('')}</div></div></div>
        <button class="btn green start">${icon('ic_play')}<span>Start</span></button></div></section>`, { '.start': () => this.game.begin() });
    }
    pause() {
      const g = this.game;
      this.show(`<section class="screen dim"><div class="panel small"><h2>Paused</h2><div class="stack"><button class="btn green resume">${icon('ic_play')}<span>Resume</span></button><button class="btn yellow retry">${icon('ic_retry')}<span>Restart level</span></button><button class="btn red home">${icon('ic_home')}<span>Main menu</span></button></div>${this.soundBtn()}</div></section>`,
        { '.resume': () => g.resume(), '.retry': () => g.loadLevel(), '.home': () => g.toMenu(), '.mute': b => this.mute(b) });
    }
    bank(n) { BD.store.set('coins', BD.store.get('coins', 0) + n); }
    victory() {
      const g = this.game, r = g.result; this.bank(r.coins); BD.store.set('stars1', Math.max(r.stars, BD.store.get('stars1', 0)));
      const n = this.show(`<section class="screen win"><div class="rays"></div><div class="panel end"><div class="stars" role="img" aria-label="${r.stars} of 3 stars">${[1, 2, 3].map(i => `<span class="${i === 2 ? 'mid' : ''}">${icon('ic_star_empty')}${i <= r.stars ? icon('ic_star', 'on s' + i) : ''}</span>`).join('')}</div>
        <h2>Level complete</h2><p class="earned">${icon('ic_coin')}<b>+${r.coins}</b></p><button class="btn purple double">${icon('ic_video')}<span>Double coins</span></button>
        <div class="row"><button class="btn yellow retry">${icon('ic_retry')}<span>Retry</span></button><button class="btn green cont">${icon('ic_play')}<span>Continue</span></button></div></div>
        <div class="cheer">${icon('unit_sun')}${icon('unit_pea')}${icon('unit_hero')}${icon('unit_ice')}${icon('unit_chomp')}</div></section>`,
        { '.double': async b => { if (await g.ads.request('double_coins')) { this.bank(r.coins); n.querySelector('.earned b').textContent = '+' + r.coins * 2; b.remove(); BD.ui.replay(n.querySelector('.earned'), 'bump'); } }, '.retry': () => g.loadLevel(), '.cont': () => g.toMenu() });
    }
    defeat() {
      const g = this.game;
      this.show(`<section class="screen dim lost"><div class="panel end"><img class="broken" src="${BD.asset('assets/sprites/heart_bad.webp')}" alt=""><h2>Level failed</h2><p class="lead">The Garden Heart is damaged</p>
        ${g.revived ? '' : `<button class="btn purple revive">${icon('ic_video')}<span>Revive once</span></button>`}
        <div class="row"><button class="btn red home">${icon('ic_home')}<span>Main menu</span></button><button class="btn green retry">${icon('ic_retry')}<span>Retry</span></button></div></div></section>`,
        { '.revive': async () => { if (await g.ads.request('revive')) g.revive(); }, '.retry': () => g.loadLevel(), '.home': () => g.toMenu() });
    }
  };
  /* Development provider: a three second stand-in. Closing it early gives no reward. */
  BD.PlaceholderAdProvider = class PlaceholderAdProvider {
    constructor(root, seconds = 3) { this.root = root; this.seconds = seconds; }
    isReady() { return true; }
    show() {
      return new Promise(done => {
        const n = el(`<section class="screen ad" role="dialog" aria-label="Test video"><div class="adbox">${icon('ic_video')}<h2>Test video</h2><p>A real rewarded ad plays here later.</p><div class="meter"><i style="animation-duration:${this.seconds}s"></i></div><button class="btn yellow skip"><span>Close, no reward</span></button></div></section>`);
        this.root.append(n); let ended = false; const end = ok => { if (ended) return; ended = true; clearTimeout(t); n.remove(); done(ok); };
        const t = setTimeout(() => end(true), this.seconds * 1000); n.querySelector('.skip').onclick = () => end(false);
      });
    }
  };
})(globalThis.BD);
