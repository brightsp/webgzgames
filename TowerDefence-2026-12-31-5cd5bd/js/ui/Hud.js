(function (BD) {
  const { el, icon, unit, text, replay } = BD.ui;
  BD.Hud = class Hud {
    constructor(root, game, app) {
      this.game = game; this.app = app; this.armed = null;
      this.node = el(`<div class="hud" hidden>
        <div class="plank tl"><span class="lvl" aria-label="Level 1">1</span>${icon('ic_heart')}<div class="meter hp" role="img" aria-label="Garden health"><i></i><b></b></div></div>
        <div class="plank tc"><div class="wave"><b class="wnum"></b><div class="meter prog"><i></i>${icon('ic_bug', 'crawler')}</div></div><span class="status" aria-live="polite"></span></div>
        <div class="tr"><div class="plank coins">${icon('ic_coin')}<b></b></div><button class="round speed" aria-label="Game speed">${icon('ic_play')}<small>1×</small></button><button class="round pause" aria-label="Pause">${icon('ic_pause')}</button></div>
        <div class="boss" hidden><span>Ant Queen</span>${icon('ic_skull')}<div class="meter"><i></i></div></div>
        <div class="hero plank"><button class="face" aria-label="Find Leaf Knight">${icon('unit_hero')}<em></em></button><div class="meter hhp" role="img" aria-label="Leaf Knight health"><i></i></div></div>
        <button class="storm" aria-label="Leaf Storm">${icon('ic_storm')}<i class="cool"></i><b></b></button>
        <div class="cards plank"></div>
        <div class="right"><div class="rv"><button class="rvb free" aria-label="Watch a video for a free Pea Shooter">${icon('unit_pea')}${icon('ic_video', 'badge')}<small>Free</small></button><button class="rvb heal" aria-label="Watch a video to restore 30% garden health">${icon('ic_heart')}${icon('ic_video', 'badge')}<small>+30%</small></button></div>
        <button class="btn green go">${icon('ic_bug')}<span></span></button></div>
        <div class="banner" aria-live="assertive"></div><div class="tip" aria-live="polite"></div></div>`);
      root.append(this.node); const q = s => this.node.querySelector(s); this.q = q;
      this.r = { hpI: q('.hp i'), hpB: q('.hp b'), wnum: q('.wnum'), prog: q('.prog i'), crawl: q('.crawler'), status: q('.status'), coins: q('.coins b'), speed: q('.speed small'), boss: q('.boss'), bossI: q('.boss i'), face: q('.face'), faceEm: q('.face em'), hhp: q('.hhp i'), storm: q('.storm'), cool: q('.cool'), stormB: q('.storm b'), go: q('.go'), goT: q('.go span'), banner: q('.banner'), tip: q('.tip'), free: q('.free'), heal: q('.heal') };
      this.cards = BD.data.towerOrder.map(id => {
        const c = BD.data.towers[id], n = el(`<button class="card" data-id="${id}" aria-label="${c.name}">${icon(unit[id], 'pic')}<span class="cost">${icon('ic_coin')}<b></b></span><span class="lock">${icon('ic_lock')}<small>Wave ${c.unlockWave}</small></span></button>`);
        n.onclick = () => this.pick(id); q('.cards').append(n); return { id, n, cost: n.querySelector('.cost b'), was: null };
      });
      q('.pause').onclick = () => { this.ui(); game.pause(); }; q('.speed').onclick = () => { this.ui(); game.toggleSpeed(); };
      this.r.storm.onclick = () => { if (!game.hero.ability.activate()) this.deny(this.r.storm); }; this.r.face.onclick = () => { this.ui(); app.vfx.setMarker(game.hero.x, game.hero.y); };
      this.r.go.onclick = () => { this.ui(); game.waves.startNext(true); };
      this.r.free.onclick = async () => { if (await game.ads.request('free_defender')) { game.grantFreeDefender(); this.arm('pea'); this.tip('Tap a stone ring for your free Pea Shooter', 5); } };
      this.r.heal.onclick = async () => { if (game.health.ratio >= 1) { this.tip('The garden is already at full health', 2.5); this.deny(this.r.heal); return; } if (await game.ads.request('restore_health')) game.restoreGarden(); };
      const b = game.bus;
      b.on('coins', (n, d) => { text(this.r.coins, n); if (d > 0) replay(q('.coins'), 'bump'); });
      b.on('garden', (h, m, d) => { text(this.r.hpB, h); this.r.hpI.style.transform = `scaleX(${h / m})`; this.r.hpI.className = h / m <= 0.5 ? (h / m <= 0.25 ? 'low' : 'mid') : ''; if (d < 0) { replay(q('.tl'), 'shake'); } if (d > 0) replay(q('.tl'), 'bump'); });
      b.on('speed', s => { text(this.r.speed, s + '×'); q('.speed').classList.toggle('on', s > 1); q('.speed img').src = BD.asset(`assets/ui/${s > 1 ? 'ic_fast' : 'ic_play'}.webp`); });
      b.on('heroHp', h => { this.r.hhp.style.transform = `scaleX(${h.hp / h.maxHp})`; });
      b.on('waveStarted', (n, w) => { this.banner(w.boss ? 'Ant Queen' : 'Wave ' + n, w.boss ? 'boss' : ''); this.tip(w.tip, 5); });
      b.on('waveCleared', n => { if (n < game.waves.total) this.banner('Wave cleared', 'good'); });
      b.on('waveWaiting', () => { this.refreshLocks(); });
      b.on('earlyBonus', n => this.tip(`Early start: +${n} coins`, 2)); b.on('heroDown', () => this.tip('Leaf Knight needs a rest', 3));
      b.on('freeGranted', () => this.refreshCards()); b.on('freeUsed', () => this.refreshCards());
      b.on('state', s => { this.node.hidden = !['playing', 'paused', 'celebrate'].includes(s); if (s === 'playing') this.refresh(); if (s === 'intro') { this.arm(null); this.r.tip.className = 'tip'; this.r.banner.className = 'banner'; this.refreshLocks(true); } });
    }
    ui() { this.game.bus.emit('ui'); }
    deny(n) { replay(n, 'shake'); this.game.bus.emit('denied'); }
    banner(t, cls) { const b = this.r.banner; b.textContent = t; b.className = 'banner ' + (cls || ''); replay(b, 'show'); }
    tip(t, secs) { const n = this.r.tip; n.textContent = t; n.classList.add('show'); clearTimeout(this.tipT); this.tipT = setTimeout(() => n.classList.remove('show'), secs * 1000); }
    arm(id) { this.armed = id; this.app.renderer.placing = !!id; for (const c of this.cards) c.n.classList.toggle('sel', c.id === id); }
    pick(id) {
      const g = this.game, card = this.cards.find(c => c.id === id);
      if (!g.towers.isUnlocked(id)) { this.deny(card.n); this.tip(`${BD.data.towers[id].name} joins at wave ${BD.data.towers[id].unlockWave}`, 2.5); return; }
      if (!g.coins.canAfford(g.towers.costOf(id))) { this.deny(card.n); this.tip('Not enough coins', 1.6); return; }
      this.ui(); this.app.popups.close(); this.arm(this.armed === id ? null : id); if (this.armed) this.tip(`Tap a stone ring to plant: ${BD.data.towers[id].role}`, 3);
    }
    refreshLocks(silent) { for (const c of this.cards) { const u = this.game.waves.waves ? this.game.towers.isUnlocked(c.id) : false; if (u && c.was === false && !silent) { replay(c.n, 'unlock'); this.tip(`New defender: ${BD.data.towers[c.id].name}`, 4); } c.was = u; c.n.classList.toggle('locked', !u); } }
    refreshCards() { for (const c of this.cards) { const p = this.game.towers.costOf(c.id); text(c.cost, p || 'Free'); c.n.classList.toggle('poor', c.was && !this.game.coins.canAfford(p)); } }
    /* Called a few times a second, not every frame. */
    refresh() {
      const g = this.game, w = g.waves, r = this.r, a = g.hero.ability; if (!w.waves) return; this.refreshCards();
      text(r.wnum, `${w.number}/${w.total}`); const p = Math.max(0, Math.min(1, w.progress)); r.prog.style.transform = `scaleX(${p})`; r.crawl.style.left = p * 100 + '%';
      const wait = w.state === 'waiting', left = Math.ceil(w.countdown);
      text(r.status, wait ? (isFinite(w.countdown) ? `Next wave in ${left}` : 'Get ready') : w.current.boss ? 'Boss fight' : `${Math.max(0, w.size - w.spawned) + g.enemies.aliveCount()} bugs left`);
      r.go.hidden = !wait; if (wait) text(r.goT, isFinite(w.countdown) ? `Start +${left}` : 'Start');
      r.go.classList.toggle('big', w.index < 0);
      const boss = g.enemies.boss, on = !!boss && boss.hp > 0; r.boss.hidden = !on; if (on) r.bossI.style.transform = `scaleX(${boss.hp / boss.maxHp})`;
      const cd = Math.max(0, a.cooldown), dead = g.hero.dead; r.cool.style.setProperty('--p', (cd / a.cfg.cooldown * 100).toFixed(1)); text(r.stormB, cd > 0 ? Math.ceil(cd) : ''); r.storm.classList.toggle('ready', a.ready);
      r.face.classList.toggle('dead', dead); text(r.faceEm, dead ? Math.ceil(g.hero.respawn) : '');
      r.free.hidden = !g.ads.available('free_defender'); r.heal.hidden = !g.ads.available('restore_health'); r.heal.classList.toggle('dim', g.health.ratio >= 1);
    }
  };
})(globalThis.BD);
