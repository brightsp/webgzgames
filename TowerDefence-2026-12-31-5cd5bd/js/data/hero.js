(function (BD) {
  BD.data.hero = {
    name: 'Leaf Knight', sheet: 'hero', height: 118, hp: 130, speed: 235, damage: 13, attackInterval: 0.75, range: 92, hitDelay: 0.16,
    regen: 6, regenDelay: 3, respawn: 11, startAt: 0.55,
    ability: { name: 'Leaf Storm', radius: 185, damage: 48, cooldown: 18, duration: 1.1, ticks: 4 }
  };
})(globalThis.BD);
