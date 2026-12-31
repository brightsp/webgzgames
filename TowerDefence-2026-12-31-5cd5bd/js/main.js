(function (BD) {
  const stage = document.getElementById('stage'), ui = document.getElementById('ui'), canvas = document.getElementById('view');
  const game = new BD.GameManager(new BD.PlaceholderAdProvider(ui)), app = { game };
  app.audio = new BD.AudioManager(game.bus); app.vfx = new BD.Vfx(game); app.renderer = new BD.Renderer(canvas, game, app.vfx);
  app.popups = new BD.Popups(ui, game, app); app.hud = new BD.Hud(ui, game, app); app.screens = new BD.Screens(ui, game, app); BD.app = app;

  /* The stage keeps an aspect ratio between 16:9 and 19:6; anything outside that gets a leafy border, never a stretch. */
  function layout() {
    const W = innerWidth, H = innerHeight; let w = W, h = H; const a = W / H, max = 19 / 6, min = 16 / 9;
    if (a > max) w = H * max; else if (a < min) h = W / min;
    stage.style.width = w + 'px'; stage.style.height = h + 'px'; stage.style.setProperty('--u', Math.min(w / 17.6, h / 7.2) + 'px'); app.popups.close(); app.renderer.resize();
    if (H > W && game.state === 'playing') game.pause();
  }
  addEventListener('resize', layout);
  document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); app.audio.suspend(document.hidden); });
  addEventListener('pointerdown', () => app.audio.unlock(), true); addEventListener('contextmenu', e => e.preventDefault());

  canvas.addEventListener('pointerdown', e => {
    if (game.state !== 'playing') return; const p = app.renderer.toWorld(e.clientX, e.clientY), slot = game.towers.slotAt(p.x, p.y), id = app.hud.armed;
    if (slot) {
      if (id && !slot.tower) { if (game.towers.place(slot, id)) { app.hud.arm(null); return; } }
      app.hud.arm(null); if (app.popups.slot === slot) app.popups.close(); else { game.bus.emit('ui'); app.popups.open(slot); } return;
    }
    if (app.popups.node) { app.popups.close(); return; }
    if (id) { app.hud.arm(null); return; }
    const hit = game.path.project(p.x, p.y); if (hit.distance < 85 && game.hero.moveTo(hit.s)) { const o = game.path.sample(game.hero.goal, {}); app.vfx.setMarker(o.x, o.y); }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (app.popups.node) app.popups.close(); else if (game.state === 'playing') game.pause(); else game.resume(); }
    if (game.state !== 'playing' || e.target.closest && e.target.closest('button')) return;
    if (e.key === ' ') { e.preventDefault(); game.hero.ability.activate(); }
  });

  let last = 0, hudTime = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    game.update(dt); if (game.state !== 'paused' && !game.ads.busy) { app.vfx.update(dt * (game.state === 'playing' ? game.speed : 1)); app.renderer.draw(dt); } else app.renderer.draw(0);
    if ((hudTime += dt) > 0.1) { hudTime = 0; if (game.state === 'playing') app.hud.refresh(); }
    requestAnimationFrame(frame);
  }
  const loader = new BD.AssetLoader(), bar = BD.ui.el(`<section class="screen load"><h2>Watering the garden</h2><div class="meter"><i></i></div></section>`); ui.append(bar); layout();
  loader.load(p => { bar.querySelector('i').style.transform = `scaleX(${p})`; }).then(() => {
    bar.remove(); game.levels.load(BD.data.level1); app.renderer.setSprites(loader.sprites); game.toMenu(); requestAnimationFrame(frame);
  }).catch(err => { bar.innerHTML = '<h2>The garden did not load</h2><p>Check your connection, then reload the page.</p>'; console.error(err); });
})(globalThis.BD);
