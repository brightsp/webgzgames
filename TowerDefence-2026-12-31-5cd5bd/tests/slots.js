/* Every ring must be usable by every plant and must not sit on the path. */
const s = require('./sim.js'), BD = s.load(), L = BD.data.level1, P = new BD.LevelPath(L.path);
let bad = 0;
L.slots.forEach(([x, y], i) => { const row = [`ring ${i}`, `gap ${P.project(x, y).distance.toFixed(0)}`]; for (const id of BD.data.towerOrder) { const r = BD.data.towers[id].levels[0].range; let n = 0; for (let d = 0; d < P.length; d += 5) { const q = P.sample(d, {}); if (Math.hypot(q.x - x, q.y - y) <= r) n += 5; } row.push(`${id} ${n}`); if (n < 100) { bad++; row.push('<-- LOW'); } } if (P.project(x, y).distance < 125) { bad++; row.push('ON PATH'); } console.log(row.join('  ')); });
process.exit(bad ? 1 : 0);
