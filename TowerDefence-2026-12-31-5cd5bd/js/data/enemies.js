/* Enemy configuration. armor = fraction of incoming damage ignored. gardenDamage = health lost at the Garden Heart. */
(function (BD) {
  BD.data.enemies = {
    ant:    { id: 'ant', name: 'Tiny Ant', sheet: 'ant', hp: 32, speed: 92, armor: 0, reward: 7, gardenDamage: 1, attack: 4, height: 74, walkFps: 9, radius: 26 },
    redant: { id: 'redant', name: 'Red Ant', sheet: 'redant', hp: 30, speed: 158, armor: 0, reward: 8, gardenDamage: 1, attack: 5, height: 76, walkFps: 14, radius: 26 },
    cater:  { id: 'cater', name: 'Caterpillar', sheet: 'cater', hp: 150, speed: 56, armor: 0, reward: 14, gardenDamage: 2, attack: 7, height: 92, walkFps: 6, radius: 34 },
    beetle: { id: 'beetle', name: 'Armored Beetle', sheet: 'beetle', hp: 230, speed: 48, armor: 0.35, reward: 22, gardenDamage: 3, attack: 11, height: 104, walkFps: 6, radius: 38 },
    queen:  { id: 'queen', name: 'Ant Queen', sheet: 'queen', hp: 3500, speed: 30, armor: 0.15, reward: 150, gardenDamage: 99, attack: 22, height: 214, walkFps: 6, radius: 70,
              boss: { entrance: 2.6, slowResist: 0.6, summonEvery: 8.5, summonType: 'ant', summonCount: 3, stunRadius: 330, stunTime: 1.6 } }
  };
})(globalThis.BD);
