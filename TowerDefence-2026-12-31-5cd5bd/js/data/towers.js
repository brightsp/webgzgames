/* Tower configuration. World unit = 1 px of the 2280x1280 level art. Rates are attacks per second. */
(function (BD) {
  BD.data = BD.data || {};
  BD.data.towerOrder = ['pea', 'sunflower', 'ice', 'chomper'];
  BD.data.sellRefund = 0.7;
  BD.data.towers = {
    pea: {
      id: 'pea', name: 'Pea Shooter', role: 'Steady shooter', unlockWave: 1, targeting: 'first',
      attackType: 'projectile', projectile: 'pea', height: 128, muzzle: { x: 48, y: -84 }, fireDelay: 0.17,
      levels: [
        { cost: 70, damage: 12, rate: 1.15, range: 265, sheet: 'pea1' },
        { cost: 60, damage: 20, rate: 1.3, range: 280, sheet: 'pea1' },
        { cost: 120, damage: 33, rate: 1.55, range: 300, sheet: 'pea2' }
      ]
    },
    sunflower: {
      id: 'sunflower', name: 'Sunflower Cannon', role: 'Makes coins', unlockWave: 2, targeting: 'first',
      attackType: 'projectile', projectile: 'sun', height: 138, muzzle: { x: 36, y: -88 }, fireDelay: 0.17,
      levels: [
        { cost: 100, damage: 13, rate: 0.7, range: 245, coins: 10, coinInterval: 9, sheet: 'sun1' },
        { cost: 80, damage: 20, rate: 0.8, range: 255, coins: 15, coinInterval: 8.5, sheet: 'sun1' },
        { cost: 130, damage: 32, rate: 0.95, range: 270, coins: 22, coinInterval: 8, sheet: 'sun2' }
      ]
    },
    ice: {
      id: 'ice', name: 'Ice Flower', role: 'Slows bugs', unlockWave: 3, targeting: 'unslowed',
      attackType: 'projectile', projectile: 'ice', height: 130, muzzle: { x: 34, y: -76 }, fireDelay: 0.17,
      levels: [
        { cost: 90, damage: 8, rate: 0.9, range: 255, slow: 0.45, slowTime: 1.8, sheet: 'ice1' },
        { cost: 75, damage: 13, rate: 1.05, range: 270, slow: 0.52, slowTime: 2.1, sheet: 'ice1' },
        { cost: 120, damage: 21, rate: 1.25, range: 285, slow: 0.6, slowTime: 2.4, sheet: 'ice2' }
      ]
    },
    chomper: {
      id: 'chomper', name: 'Chomper Plant', role: 'Big close bite', unlockWave: 4, targeting: 'strongest',
      attackType: 'melee', height: 142, muzzle: { x: 50, y: -80 }, fireDelay: 0.26,
      levels: [
        { cost: 130, damage: 70, rate: 0.6, range: 178, sheet: 'chomp1' },
        { cost: 100, damage: 110, rate: 0.68, range: 188, sheet: 'chomp1' },
        { cost: 170, damage: 175, rate: 0.78, range: 200, sheet: 'chomp2' }
      ]
    }
  };
  BD.data.projectiles = {
    pea: { sprite: 'fx_pea', size: 34, speed: 620, impact: 'fx_splat', trail: '#b6ff4a', spin: 6 },
    sun: { sprite: 'fx_sun', size: 48, speed: 520, impact: 'fx_sunburst', trail: '#ffd23e', spin: 8 },
    ice: { sprite: 'fx_ice', size: 46, speed: 560, impact: 'fx_snow', trail: '#8df0ff', spin: 0 }
  };
})(globalThis.BD = globalThis.BD || {});
