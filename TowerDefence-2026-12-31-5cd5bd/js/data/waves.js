/* Wave configuration. Each group: enemy type, count, seconds between spawns, seconds before the group starts.
   toughness multiplies enemy HP for that wave. */
(function (BD) {
  BD.data.waves = [
    { name: 'First bugs', tip: 'Tap a stone ring to plant a defender', groups: [{ type: 'ant', count: 8, interval: 1.9, delay: 0 }] },
    { name: 'More ants', tip: 'Tap a plant to upgrade it', groups: [{ type: 'ant', count: 12, interval: 1.35, delay: 0 }] },
    { name: 'Fast ones', toughness: 1.1, tip: 'Red Ants are fast. Ice Flowers slow them', groups: [{ type: 'ant', count: 10, interval: 1.2, delay: 0 }, { type: 'redant', count: 5, interval: 1.5, delay: 6 }] },
    { name: 'Tough skin', toughness: 1.25, tip: 'Caterpillars are tough. Try a Chomper', groups: [{ type: 'ant', count: 8, interval: 1.2, delay: 0 }, { type: 'cater', count: 3, interval: 3.5, delay: 3 }, { type: 'redant', count: 4, interval: 1.3, delay: 11 }] },
    { name: 'Mixed swarm', toughness: 1.45, tip: 'Mix plants to cover every bug', groups: [{ type: 'ant', count: 10, interval: 1.1, delay: 0 }, { type: 'cater', count: 5, interval: 2.8, delay: 4 }, { type: 'redant', count: 8, interval: 1.2, delay: 9 }] },
    { name: 'Hard shells', toughness: 1.65, tip: 'Beetle armor blocks damage. Hit them hard', groups: [{ type: 'ant', count: 8, interval: 1, delay: 0 }, { type: 'beetle', count: 4, interval: 4, delay: 3 }, { type: 'cater', count: 5, interval: 2.6, delay: 7 }] },
    { name: 'Heavy attack', toughness: 1.9, tip: 'Save Leaf Storm for a big crowd', groups: [{ type: 'cater', count: 8, interval: 2.2, delay: 0 }, { type: 'redant', count: 12, interval: 1, delay: 5 }, { type: 'beetle', count: 5, interval: 3.4, delay: 9 }] },
    { name: 'Ant Queen', boss: true, tip: 'Her scream stuns nearby plants', groups: [{ type: 'queen', count: 1, interval: 1, delay: 1 }] }
  ];
})(globalThis.BD);
