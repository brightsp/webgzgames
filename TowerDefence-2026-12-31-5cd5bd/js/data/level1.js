/* Level configuration. Positions are in level-art pixels (2280x1283). */
(function (BD) {
  BD.data.level1 = {
    id: 1, name: 'Sunny Garden', path: BD.data.path, startCoins: 210, gardenHealth: 20, breakTime: 12,
    slots: [[338, 722], [540, 530], [690, 662], [980, 768], [1100, 602], [1212, 768], [1510, 662], [1618, 520], [1862, 668]],
    tunnel: { x: 150, y: 588, width: 232 }, heart: { x: 2108, y: 622, width: 204 },
    starThresholds: [0.5, 0.8], baseReward: 100, rewardPerHealth: 5
  };
})(globalThis.BD);
