/* Plant picker for empty rings and the manage popup for planted defenders, both anchored to the ring. */
(function (BD) {
  const { el, icon, unit } = BD.ui;
  BD.Popups = class Popups {
    constructor(root, game, app) {
      this.root = root; this.game = game; this.app = app; this.node = null; this.slot = null;
      game.bus.on('coins', () => this.sync()); game.bus.on('state', s => { if (s !== 'playing') this.close(); });
    }
    close() { this.app.renderer.selected = null; this.app.renderer.preview = null; this.slot = null; if (this.node) { const n = this.node; this.node = null; n.classList.add('out'); n.inert = true; setTimeout(() => n.remove(), 140); } }
    open(slot) { this.close(); this.slot = slot; this.app.renderer.selected = slot; slot.tower ? this.manage(slot.tower) : this.choose(slot); }
    mount(n, slot, tall) {
      this.root.append(n); this.node = n;
      const p = this.app.renderer.toStage(slot.x, slot.y), W = this.root.clientWidth, H = this.root.clientHeight, w = n.offsetWidth, h = n.offsetHeight, k = this.app.renderer.cssScale, m = 6;
      let y = p.y - tall * k - h - m, below = false; if (y < m) { y = p.y + 72 * k; below = true; }
      const x = Math.max(m, Math.min(W - w - m, p.x - w / 2)); n.style.left = x + 'px'; n.style.top = Math.max(m, Math.min(H - h - m, y)) + 'px'; n.style.setProperty('--tail', p.x - x + 'px'); n.classList.toggle('below', below);
      n.addEventListener('pointerdown', e => e.stopPropagation()); this.sync();
    }
    choose(slot) {
      const g = this.game, n = el('<div class="popup picker" role="dialog" aria-label="Choose a defender"></div>');
      for (const id of BD.data.towerOrder) {
        const c = BD.data.towers[id], lock = !g.towers.isUnlocked(id), b = el(`<button class="pick" data-id="${id}" aria-label="${c.name}">${icon(unit[id], 'pic')}<small>${c.role}</small><span class="cost">${lock ? icon('ic_lock') + 'Wave ' + c.unlockWave : icon('ic_coin') + `<b>${g.towers.costOf(id) || 'Free'}</b>`}</span></button>`);
        if (lock) b.classList.add('locked'); const show = () => { if (!lock) this.app.renderer.preview = id; }; b.onpointerenter = show; b.onfocus = show;
        b.onclick = () => { if (g.towers.place(slot, id)) this.close(); else this.app.hud.deny(b); }; n.append(b);
      }
      this.app.renderer.preview = 'pea'; this.mount(n, slot, 60);
    }
    manage(t) {
      const g = this.game, st = t.stats, nx = t.next, stat = (name, a, b) => `<li><span>${name}</span><b>${a}</b>${b && b !== a ? `<i>${b}</i>` : ''}</li>`;
      const n = el(`<div class="popup manage" role="dialog" aria-label="${t.cfg.name}"><button class="x" aria-label="Close">${icon('ic_close')}</button>
        <h3>${t.cfg.name}</h3><div class="pips">${[0, 1, 2].map(i => icon(i <= t.level ? 'ic_star' : 'ic_star_empty')).join('')}</div>
        <ul>${stat('Power', st.damage, nx && nx.damage)}${stat('Speed', st.rate.toFixed(1), nx && nx.rate.toFixed(1))}${st.coins ? stat('Coins', st.coins, nx && nx.coins) : st.slow ? stat('Slow', Math.round(st.slow * 100) + '%', nx && Math.round(nx.slow * 100) + '%') : ''}</ul>
        <div class="row">${nx ? `<button class="btn green up">${icon('ic_up')}<span>${nx.cost}</span></button>` : '<span class="max">Max level</span>'}<button class="btn yellow sell" aria-label="Sell for ${t.sellValue} coins">${icon('ic_sell')}<span>+${t.sellValue}</span></button></div></div>`);
      n.querySelector('.x').onclick = () => { g.bus.emit('ui'); this.close(); };
      n.querySelector('.sell').onclick = () => { g.towers.sell(t); this.close(); };
      const up = n.querySelector('.up'); if (up) { up.setAttribute('aria-label', `Upgrade for ${nx.cost} coins`); up.onclick = () => { if (g.towers.upgrades.upgrade(t)) this.open(t.slot); else this.app.hud.deny(up); }; }
      this.mount(n, t.slot, 160);
    }
    sync() {
      if (!this.node) return; const g = this.game;
      for (const b of this.node.querySelectorAll('.pick:not(.locked)')) b.classList.toggle('poor', !g.coins.canAfford(g.towers.costOf(b.dataset.id)));
      const up = this.node.querySelector('.up'); if (up && this.slot && this.slot.tower) up.classList.toggle('poor', !g.towers.upgrades.canUpgrade(this.slot.tower));
    }
  };
})(globalThis.BD);
