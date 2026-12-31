/* Development art: draws glossy vector characters pose by pose and writes SVG sheets. Run through tools/dev-art/build.py. */
const fs = require('fs'), out = process.argv[2];
let defs = '', n = 0;
const OUT = '#2a1410';
function rad(a, b, c, cx = 36, cy = 26, r = 82) { const id = 'g' + n++; defs += `<radialGradient id="${id}" cx="${cx}%" cy="${cy}%" r="${r}%"><stop offset="0" stop-color="${a}"/><stop offset=".48" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`; return `url(#${id})`; }
function lin(a, b, c) { const id = 'g' + n++; defs += `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c || b}"/></linearGradient>`; return `url(#${id})`; }
const el = (x, y, rx, ry, f, s = OUT, w = 5, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${ex}/>`;
const pa = (d, f, s = OUT, w = 5, ex = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const gl = (x, y, rx, ry, rot = -25, o = .75) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${x} ${y})"/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
/* round glossy volume: outline, body, rim light, highlight */
const ball = (x, y, rx, ry, f, rim, s = OUT) => el(x, y, rx, ry, f, s) + `<path d="M${x - rx * .66} ${y + ry * .5}Q${x} ${y + ry * 1.12} ${x + rx * .7} ${y + ry * .42}" fill="none" stroke="${rim}" stroke-width="5" stroke-linecap="round" opacity=".55"/>` + gl(x - rx * .32, y - ry * .48, rx * .3, ry * .17) + gl(x + rx * .08, y - ry * .68, rx * .08, ry * .07);
const limb = (p, c, w = 9, s = OUT) => { const d = 'M' + p.map(q => q.join(' ')).join('L'); return `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
function eye(x, y, r, mood, o = {}) {
  const ir = o.iris || '#1a0f0c';
  if (mood === 'shut') return pa(`M${x - r * .8} ${y - r * .5}L${x + r * .6} ${y + r * .1}L${x - r * .8} ${y + r * .6}`, 'none', OUT, 5);
  if (mood === 'blink') return pa(`M${x - r * .8} ${y}Q${x} ${y + r * .7} ${x + r * .8} ${y}`, 'none', OUT, 5);
  let s = el(x, y, r, r * 1.12, '#fff', OUT, 4);
  if (mood === 'dizzy') return s + pa(`M${x} ${y}q${r * .3} ${-r * .3} ${r * .4} ${r * .1}q0 ${r * .55} ${-r * .55} ${r * .4}q${-r * .55} ${-r * .3} ${-r * .3} ${-r * .8}q${r * .4} ${-r * .5} ${r * .8} ${-r * .2}`, 'none', OUT, 3.4);
  const pr = mood === 'shock' ? r * .32 : r * .58, px = x + (mood === 'shock' ? 0 : r * .24);
  s += el(px, y + r * .08, pr, pr * 1.15, ir, 'none', 0) + `<circle cx="${px - pr * .3}" cy="${y - pr * .4}" r="${pr * .36}" fill="#fff"/>`;
  if (mood === 'angry') s += pa(`M${x - r * 1.05} ${y - r * 1.25}L${x + r * .95} ${y - r * .55}`, 'none', o.brow || OUT, r * .42);
  return s;
}
const legY = (ph, lift) => Math.max(0, Math.sin(ph)) * lift;
function legs(xs, y0, base, c, dark, ph, o = {}) { // hexapod gait
  let far = '', near = ''; const st = o.stride || 16, lf = o.lift || 13, sp = o.spread || 1, w = o.w || 8;
  xs.forEach((x, i) => {
    const k = (i - 1) * 26 * sp;
    [[0, dark, -9], [1, c, 0]].forEach(([nr, col, dy]) => {
      const p = ph + (i + nr) % 2 * Math.PI, fx = x + k * 1.35 + Math.cos(p) * st, fy = base + dy - legY(p, lf);
      const s = limb([[x, y0], [x + k * .9 + (k === 0 ? 5 : 0), y0 + (base - y0) * .3 + dy], [fx, fy], [fx + 7, fy + 1]], col, w);
      if (nr) near += s; else far += s;
    });
  });
  return [far, near];
}
const stars = (x, y) => [[-34, 0], [0, -13], [34, 2]].map(([a, b]) => pa(`M${x + a} ${y + b - 11}l3.4 7.2 7.8 1-5.8 5.4 1.6 7.8-7-3.9-7 3.9 1.6-7.8-5.8-5.4 7.8-1z`, '#ffd93b', '#7a4a00', 3)).join('');

/* ---------- ants ---------- */
const AP = {
  ant: { hi: '#e0895f', mid: '#a8442a', lo: '#5d1c12', leg: '#9c3f27', legd: '#5d2015', rim: '#ff9f70' },
  redant: { hi: '#ff9a72', mid: '#ee2b1c', lo: '#8a0808', leg: '#e23322', legd: '#8a120d', rim: '#ffb08a' },
  queen: { hi: '#f08ab4', mid: '#a62058', lo: '#4d0a33', leg: '#a02456', legd: '#5a1236', rim: '#ff9ccd' }
};
function ant(kind, p) {
  const c = AP[kind], fast = kind === 'redant', q = kind === 'queen', B = rad(c.hi, c.mid, c.lo), ph = p.ph || 0, m = p.mood || 'angry';
  const bob = p.bob || 0, hx = 214 + (p.hx || 0), hy = (fast ? 176 : 160) + (p.hy || 0) + bob, ty = 190 + bob, ax = fast ? 84 : 86, ay = (fast ? 170 : 172) + bob * .5;
  const [far, near] = p.legsUp ? ['', ''] : legs([128, 150, 172], ty + 8, 250, c.leg, c.legd, ph, { stride: fast ? 27 : 17, lift: fast ? 20 : 13, spread: fast ? 1.25 : 1, w: q ? 10 : 8 });
  let s = far;
  const back = fast ? -26 : 0;
  s += limb([[hx - 6, hy - 34], [hx - 4 + back, hy - 66], [hx + 14 + back * 1.6, hy - 82 + (p.ant || 0)]], c.legd, 5);
  if (q) s += g(`rotate(${p.wing || 0} 140 165)`, pa('M138 165C70 60 20 70 34 108C44 136 100 160 138 165Z', 'rgba(215,240,255,.8)', '#54406e', 4) + pa('M138 168C100 40 60 30 62 64C66 110 110 150 138 168Z', 'rgba(235,250,255,.85)', '#54406e', 4) + pa('M130 158C100 130 70 105 50 100M132 154C110 110 90 78 74 62', 'none', '#a9c6e8', 3));
  s += q ? ball(74, ay - 6, 68, 54, B, c.rim) + pa(`M52 ${ay - 55}Q34 ${ay - 6} 56 ${ay + 43}M84 ${ay - 57}Q66 ${ay - 6} 88 ${ay + 45}M112 ${ay - 48}Q98 ${ay - 6} 114 ${ay + 36}`, 'none', '#ffc545', 8, 'opacity=".95"') + gl(48, ay - 34, 17, 8)
    : fast ? ball(ax, ay, 56, 32, B, c.rim) + pa(`M86 ${ay - 23}L68 ${ay - 2}H82L74 ${ay + 18}L102 ${ay - 8}H87L98 ${ay - 23}Z`, '#ffe24a', '#8a4a00', 3) : ball(ax, ay, 52, 40, B, c.rim);
  s += ball(150, ty, fast ? 32 : 31, fast ? 22 : 26, B, c.rim);
  if (q) s += pa(`M120 ${ty - 30}Q150 ${ty - 48} 186 ${ty - 26}L194 ${ty + 6}Q180 ${ty - 2} 172 ${ty + 14}Q160 ${ty + 2} 150 ${ty + 18}Q138 ${ty + 4} 124 ${ty + 14}Z`, lin('#a970ff', '#6a2fc4', '#451a8c')) + el(176, ty - 14, 9, 9, '#4af0c8', '#7a4a00', 4);
  s += near;
  s += ball(hx, hy, fast ? 45 : 48, fast ? 38 : 44, B, c.rim);
  s += limb([[hx + 12, hy - 36], [hx + 20 + back, hy - 68], [hx + 40 + back * 1.4, hy - 78 + (p.ant || 0)]], c.leg, 5) + el(hx + 42 + back * 1.4, hy - 79 + (p.ant || 0), 6, 6, c.mid, OUT, 4);
  const mo = q ? { iris: '#6b1140' } : {};
  s += eye(hx + 2, hy - 6, 17, m, mo) + eye(hx + 32, hy - 5, 13, m, mo);
  if (q && m !== 'shut') s += pa(`M${hx - 14} ${hy - 16}l-10 -7M${hx - 16} ${hy - 7}l-11 -2`, 'none', OUT, 4);
  const my = hy + 23, mx = hx + 18;
  s += p.roar ? pa(`M${mx - 20} ${my - 8}Q${mx + 4} ${my - 16} ${mx + 24} ${my - 9}Q${mx + 22} ${my + 26} ${mx} ${my + 26}Q${mx - 18} ${my + 22} ${mx - 20} ${my - 8}Z`, '#5a0a20', OUT, 4) + pa(`M${mx - 9} ${my + 17}Q${mx} ${my + 6} ${mx + 12} ${my + 16}Q${mx} ${my + 26} ${mx - 9} ${my + 17}Z`, '#ff6f8c', 'none', 0) + pa(`M${mx - 13} ${my - 9}l5 10 6-11zM${mx + 8} ${my - 11}l5 10 6-9z`, '#fff', 'none', 0)
    : m === 'angry' || m === 'blink' ? pa(`M${mx - 13} ${my - 2}Q${mx + 2} ${my + 9} ${mx + 17} ${my - 5}`, 'none', OUT, 4.5) + pa(`M${mx + 3} ${my + 2}l4 8 5-10z`, '#fff', OUT, 2)
      : m === 'shock' || m === 'dizzy' ? el(mx + 2, my + 3, 8, m === 'shock' ? 10 : 6, '#5a0a10', OUT, 3.5) : pa(`M${mx - 9} ${my + 4}Q${mx + 1} ${my - 6} ${mx + 12} ${my + 4}`, 'none', OUT, 4.5);
  if (q && !p.noCrown) s += crown(hx - 6 + (p.cx || 0), hy - 44 + (p.cy || 0), p.cr || -8);
  if (p.legsUp) s += [122, 140, 158, 176].map((x, i) => limb([[x, ty + 8], [x + (i - 1.5) * 9, ty + 36 - p.legsUp * 4], [x + (i - 1.5) * 9 + 9, ty + 50 - p.legsUp * 10]], c.leg, q ? 10 : 8)).join('');
  return s;
}
const crown = (x, y, r) => g(`translate(${x} ${y}) rotate(${r})`, pa('M-31 4L-37 -30L-17 -14L0 -42L17 -14L37 -30L31 4Q0 13 -31 4Z', lin('#fff29a', '#ffc21f', '#d98200'), '#7a4400', 5) + el(0, -10, 6.5, 8, '#ff3d7a', '#7a4400', 3) + el(-19, -5, 4.5, 5, '#42d9ff', '#7a4400', 2.5) + el(19, -5, 4.5, 5, '#42d9ff', '#7a4400', 2.5) + `<circle cx="0" cy="-43" r="6" fill="#ffe98a" stroke="#7a4400" stroke-width="4"/>` + gl(-21, -19, 3, 7, -10, .8));

/* ---------- caterpillar ---------- */
function cater(p) {
  const m = p.mood || 'angry', B = rad('#d6ff7a', '#6cc22c', '#23700f'), arch = p.arch || 0, st = p.stretch || 0, y0 = 214; let s = '', feet = '';
  const xs = [0, 1, 2, 3].map(i => 62 + i * (40 - st)), ys = [0, 1, 2, 3].map(i => y0 - Math.sin((i + .35) / 3.7 * Math.PI) * arch), rs = [28, 33, 36, 35];
  const hx = xs[3] + 50 - st * .3 + (p.hx || 0), hy = 178 + (p.hy || 0);
  xs.forEach((x, i) => { const up = p.feetUp, fy = up ? ys[i] - rs[i] - 4 : Math.min(248, ys[i] + rs[i] + 2); feet += el(x - 9, fy, 9, 8, '#ff9a2e', OUT, 4) + el(x + 11, fy, 9, 8, '#ffb14f', OUT, 4); });
  s += feet; xs.forEach((x, i) => { s += ball(x, ys[i], rs[i], rs[i] * .98, B, '#eaffa0', '#173d0c') + el(x - 4, ys[i] - 2, 7, 8, '#ffe54a', '#5f8a12', 3); });
  s += limb([[hx - 14, hy - 40], [hx - 22, hy - 66]], '#4c9a1f', 5) + el(hx - 23, hy - 69, 9, 9, rad('#ffd08a', '#ff8a1c', '#b84d00'), OUT, 4) + limb([[hx + 12, hy - 42], [hx + 18, hy - 70]], '#4c9a1f', 5) + el(hx + 19, hy - 73, 9, 9, rad('#ffd08a', '#ff8a1c', '#b84d00'), OUT, 4);
  s += ball(hx, hy, 49, 47, B, '#eaffa0', '#173d0c') + el(hx + 33, hy + 14, 8, 5, '#ff9b7a', 'none', 0, 'opacity=".7"') + eye(hx + 4, hy - 7, 17, m) + eye(hx + 34, hy - 6, 13, m);
  s += m === 'dizzy' || m === 'shock' ? el(hx + 20, hy + 26, 8, 8, '#1f3a08', OUT, 3.5) : pa(`M${hx + 4} ${hy + 27}Q${hx + 19} ${hy + 15} ${hx + 33} ${hy + 25}`, 'none', '#173d0c', 5);
  return s;
}
/* ---------- beetle ---------- */
function beetle(p) {
  const m = p.mood || 'angry', b = p.bob || 0, sh = rad('#8fb4ff', '#2c4a9e', '#0b1440', 34, 18, 95), hd = rad('#7f95d8', '#2b3a78', '#0e1638'), hx = 226 + (p.hx || 0), hy = 188 + b + (p.hy || 0);
  const [far, near] = p.legsUp ? ['', ''] : legs([92, 132, 176], 214 + b, 252, '#3a4a86', '#1c2654', p.ph || 0, { stride: 14, lift: 13, spread: .8, w: 13 });
  let s = far;
  s += pa(`M${hx + 14} ${hy - 26}C${hx + 30} ${hy - 58} ${hx + 26} ${hy - 86} ${hx - 2} ${hy - 104}C${hx + 46} ${hy - 104} ${hx + 66} ${hy - 58} ${hx + 42} ${hy - 14}Z`, lin('#a9b8e8', '#53639f', '#2a366c'), '#0a0f28') + pa(`M${hx + 32} ${hy - 66}Q${hx + 36} ${hy - 84} ${hx + 26} ${hy - 92}`, 'none', '#e4ecff', 5, 'opacity=".8"');
  s += ball(hx, hy, 42, 38, hd, '#9fb6ff', '#0a0f28') + eye(hx + 8, hy - 2, 14, m) + eye(hx + 31, hy - 1, 10.5, m);
  s += m === 'dizzy' || m === 'shock' ? el(hx + 22, hy + 23, 7, 6, '#0a0f28', 'none', 0) : pa(`M${hx + 6} ${hy + 25}Q${hx + 19} ${hy + 15} ${hx + 32} ${hy + 22}`, 'none', '#0a0f28', 5);
  s += pa(`M30 ${222 + b}C18 ${120 + b} 78 ${88 + b} 128 ${90 + b}C184 ${92 + b} 214 ${140 + b} 210 ${222 + b}Q120 ${242 + b} 30 ${222 + b}Z`, sh, '#0a0f28', 6);
  s += pa(`M168 ${101 + b}Q150 ${160 + b} 160 ${229 + b}M104 ${92 + b}Q86 ${160 + b} 96 ${232 + b}`, 'none', '#0a0f28', 5) + pa(`M36 ${212 + b}Q120 ${230 + b} 206 ${210 + b}`, 'none', '#7fa4ff', 5, 'opacity=".6"');
  s += gl(74, 128 + b, 25, 11, -38, .8) + gl(130, 112 + b, 17, 7, -4, .75) + gl(184, 134 + b, 10, 5, 48, .6);
  if (p.crack) s += pa(`M118 ${92 + b}l10 24-14 18 18 20-8 22 14 16`, 'none', '#050818', 6) + pa(`M122 ${94 + b}l10 22-14 18 18 20`, 'none', '#8fb4ff', 2);
  s += near;
  if (p.legsUp) s += [70, 104, 138, 172].map((x, i) => limb([[x, 226], [x + (i - 1.5) * 8, 252 - p.legsUp * 3], [x + (i - 1.5) * 8 + 9, 266 - p.legsUp * 9]], '#3a4a86', 12)).join('');
  return s;
}
/* ---------- hero ---------- */
const leafy = (x, y, l, w, r, f, s = '#134a16') => g(`translate(${x} ${y}) rotate(${r})`, pa(`M0 0C${l * .3} ${-w} ${l * .75} ${-w * .9} ${l} 0C${l * .75} ${w * .9} ${l * .3} ${w} 0 0Z`, f, s, 4.5) + pa(`M${l * .08} 0L${l * .88} 0`, 'none', s, 2.6, 'opacity=".55"') + gl(l * .45, -w * .35, l * .2, w * .12, -8, .55));
function hero(p) {
  const m = p.mood || 'brave', b = p.bob || 0, G = lin('#c8ff6a', '#5ec52b', '#23851a'), G2 = lin('#8ee04a', '#2f9a26', '#11601a'), skin = rad('#ffeccb', '#ffcf99', '#e09a5e'), cx = 156 + (p.dx || 0), hy = 124 + b, by = 204 + b; let s = '';
  s += pa(`M${cx - 22} ${by - 22}Q${cx - 74 + (p.cape || 0)} ${by + 4} ${cx - 62 + (p.cape || 0)} ${by + 42}Q${cx - 42} ${by + 30} ${cx - 30} ${by + 44}Q${cx - 14} ${by + 30} ${cx - 4} ${by + 36}L${cx + 10} ${by - 20}Z`, G2, '#134a16');
  const f = p.feet || [[-16, 0], [18, 0]], brown = '#8a5426';
  f.forEach(([x, y], i) => { s += limb([[cx + (i ? 10 : -10), by + 20], [cx + x, 246 + y - 8]], '#3f8f2c', 13, '#134a16') + el(cx + x + 6, 246 + y, 17, 10, lin('#c98a4a', brown, '#5a3210'), OUT, 4.5); });
  s += pa(`M${cx - 28} ${by - 24}Q${cx} ${by - 36} ${cx + 28} ${by - 24}L${cx + 32} ${by + 22}Q${cx} ${by + 38} ${cx - 32} ${by + 22}Z`, G, '#134a16') + pa(`M${cx - 31} ${by + 8}Q${cx} ${by + 20} ${cx + 31} ${by + 8}`, 'none', '#6b3d14', 9) + el(cx + 6, by + 13, 7, 7, '#ffd23e', '#7a4400', 3.5);
  const sw = p.sword || [34, -6, -58], [sx, sy, sr] = sw, hx2 = cx + sx, hy2 = by + sy;
  const sword = leafy(hx2, hy2, 104, 17, sr, lin('#eaffb0', '#7fe03a', '#2f9a26')) + g(`translate(${hx2} ${hy2}) rotate(${sr})`, pa('M3 -16Q12 0 3 16L-4 16Q2 0 -4 -16Z', '#ffcf3a', '#7a4400', 4) + limb([[-14, 0], [-1, 0]], brown, 7)) + limb([[cx + 22, by - 10], [hx2, hy2]], '#4faa30', 11, '#134a16') + el(hx2, hy2, 10, 10, skin, OUT, 4);
  if (p.swordBack) s = sword + s; 
  const [shx, shy] = p.shield || [-24, 6];
  s += el(cx + shx, by + shy, 29, 31, rad('#f0bd7a', '#b8763a', '#6d3d15'), OUT, 5) + el(cx + shx, by + shy, 20, 22, 'none', '#6d3d15', 3.5) + leafy(cx + shx - 11, by + shy + 9, 28, 9, -42, G) + gl(cx + shx - 12, by + shy - 17, 7, 4, -30, .6);
  s += el(cx, hy, 57, 51, skin, OUT, 5) + el(cx + 38, hy + 19, 9, 6, '#ff9478', 'none', 0, 'opacity=".65"') + el(cx - 10, hy + 21, 9, 6, '#ff9478', 'none', 0, 'opacity=".5"');
  const ey = hy + 5;
  if (m === 'brave' || m === 'shout') s += eye(cx + 4, ey, 13, 'n', { iris: '#1c5a20' }) + eye(cx + 34, ey, 11, 'n', { iris: '#1c5a20' }) + pa(`M${cx - 8} ${ey - 21}L${cx + 14} ${ey - 16}M${cx + 26} ${ey - 16}L${cx + 44} ${ey - 21}`, 'none', '#4a2a10', 6);
  else s += eye(cx + 4, ey, 13, m) + eye(cx + 34, ey, 11, m);
  s += m === 'shout' ? pa(`M${cx + 8} ${hy + 25}Q${cx + 20} ${hy + 22} ${cx + 33} ${hy + 25}Q${cx + 30} ${hy + 42} ${cx + 20} ${hy + 42}Q${cx + 10} ${hy + 41} ${cx + 8} ${hy + 25}Z`, '#8a1f1f', OUT, 4) : m === 'brave' || m === 'blink' ? pa(`M${cx + 9} ${hy + 27}Q${cx + 21} ${hy + 37} ${cx + 32} ${hy + 25}`, 'none', OUT, 4.5) : pa(`M${cx + 10} ${hy + 33}Q${cx + 20} ${hy + 25} ${cx + 31} ${hy + 33}`, 'none', OUT, 4.5);
  s += pa(`M${cx - 61} ${hy + 24}C${cx - 76} ${hy - 44} ${cx - 28} ${hy - 74} ${cx + 8} ${hy - 68}C${cx + 48} ${hy - 62} ${cx + 66} ${hy - 32} ${cx + 60} ${hy - 6}Q${cx + 42} ${hy - 26} ${cx + 20} ${hy - 14}Q${cx + 4} ${hy - 34} ${cx - 16} ${hy - 14}Q${cx - 34} ${hy - 12} ${cx - 36} ${hy + 28}Q${cx - 50} ${hy + 40} ${cx - 61} ${hy + 24}Z`, G, '#134a16', 5.5) + pa(`M${cx + 6} ${hy - 66}Q${cx - 24} ${hy - 48} ${cx - 30} ${hy - 8}M${cx + 8} ${hy - 66}Q${cx + 30} ${hy - 46} ${cx + 36} ${hy - 22}`, 'none', '#1f7a1c', 3.5, 'opacity=".7"') + gl(cx - 26, hy - 45, 16, 8, -36, .7);
  s += leafy(cx + 4, hy - 64, 42, 13, -128 + (p.sprout || 0), G) + leafy(cx + 6, hy - 64, 46, 14, -52 + (p.sprout || 0), G);
  if (!p.swordBack) s += sword;
  if (p.slash) s += pa(p.slash, '#d8ff7a', '#fff', 3, 'opacity=".85"');
  if (p.stars) s += stars(cx + 4, hy - 74);
  return s;
}
/* ---------- sheets ---------- */
const P = Math.PI / 2;
const turn = (r, x, y, s) => g(`rotate(${r} ${x} ${y})`, s);
const bugRows = (f, o) => {
  const w = [0, 1, 2, 3].map(i => f({ ph: i * P, bob: [0, -4, 0, -4][i], ant: [0, 5, 0, -4][i], ...o.walk?.(i) }));
  return [...w,
    g('translate(-10 0)', f({ mood: 'shut', hx: -13, hy: 3, ph: .6 })), g('translate(-20 57) scale(1.12 .78)', f({ mood: 'shut', ph: 1 })), g('rotate(-5 150 250)', f({ mood: 'dizzy', ph: 2 })), f({ mood: 'angry', ph: 0 }),
    g('translate(0 -26) rotate(-13 150 190)', f({ mood: 'shock', ph: 1.2, ...o.d0 })), g(`translate(0 ${-10 + (o.dy1 || 0)})`, turn(-108, 150, 176, f({ mood: 'shut', ph: 2.2, ...o.d1 }))),
    g(`translate(0 ${o.dy}) translate(0 400) scale(1 -1)`, f({ mood: 'dizzy', legsUp: 1, ...o.d2 })), g(`translate(0 ${o.dy2}) translate(-14 0) scale(1.1 .62) translate(0 400) scale(1 -1)`, f({ mood: 'shut', legsUp: 2.4, ...o.d3 }))];
};
const sheets = {
  ant: bugRows(p => ant('ant', p), { dy: -24, dy2: 80 }),
  redant: bugRows(p => ant('redant', p), { dy: -20, dy2: 80, walk: i => ({ bob: [2, -7, 2, -7][i] }) }),
  cater: bugRows(cater, { dy: -22, dy2: 78, walk: i => [{ stretch: -3 }, { arch: 26, stretch: 5 }, { arch: 46, stretch: 11, hy: 3 }, { arch: 24, stretch: 5 }][i], d0: { hy: -20, arch: 10 }, d2: {}, d3: {} }),
  beetle: bugRows(beetle, { dy: -30, dy2: 76, d0: { crack: 1 }, d1: { crack: 1 }, d2: { crack: 1 }, d3: { crack: 1 } }),
  queen: (() => {
    const f = p => g('translate(0 6)', ant('queen', p)), b = bugRows(f, { walk: i => ({ wing: [0, -5, 0, 5][i] }) , dy: -14, dy2: 78, dy1: -40, d0: { cy: -34, cx: -22, cr: -34 }, d1: { noCrown: 1 }, d2: { noCrown: 1 }, d3: { noCrown: 1 } });
    const roar = [f({ mood: 'shut', hy: 7, ph: .4 }), turn(-9, 100, 250, f({ mood: 'angry', roar: 1, hy: -8, wing: -14, ph: 1.4 })), turn(-13, 100, 250, f({ mood: 'angry', roar: 1, hy: -12, wing: -22, ph: 1.8 })), f({ mood: 'angry', ph: 0 })];
    b[9] += crown(262, 50, 48); b[10] += crown(276, 236, 20); b[11] += crown(276, 244, 20);
    return [...b.slice(0, 4), ...roar, ...b.slice(4)];
  })(),
  hero: [
    hero({}), hero({ bob: 3, sprout: 4, sword: [34, -4, -55] }), hero({ mood: 'blink', bob: 3 }), hero({ bob: 1, sprout: -4, sword: [34, -6, -61] }),
    hero({ feet: [[-46, -16], [40, -2]], cape: -18, bob: -12, sword: [30, 2, -28] }), hero({ feet: [[-4, -24], [4, 0]], cape: -9, bob: -5, sword: [32, 0, -36] }), hero({ feet: [[40, -2], [-46, -16]], cape: -18, bob: -12, sword: [34, 2, -28] }), hero({ feet: [[4, 0], [-4, -24]], cape: -9, bob: -5, sword: [32, 0, -36] }),
    hero({ sword: [-2, -40, -148], swordBack: 1, dx: -8, mood: 'brave' }), hero({ sword: [44, -14, -30], dx: 6, mood: 'shout', feet: [[-26, 0], [28, 0]], slash: 'M150 62C230 50 292 110 286 186C268 128 220 92 150 62Z' }), hero({ sword: [44, 10, 28], dx: 12, mood: 'shout', feet: [[-32, 0], [28, 0]], cape: -8, slash: 'M218 84C300 116 300 214 238 250C268 196 262 132 218 84Z' }), hero({ sword: [38, 0, -30], dx: 5 }),
    g('rotate(-9 150 250)', hero({ mood: 'shut', cape: 14, bob: 4 })), g('translate(0 40) scale(1 .85)', hero({ mood: 'dizzy', bob: 14, feet: [[-34, 2], [38, 2]], sword: [58, 28, 8], stars: 1 })), g('translate(-6 34) scale(1.04 .87)', hero({ mood: 'shut', bob: 6, feet: [[-24, 0], [26, 0]], sword: [30, 10, -20] })), g('translate(0 14)', hero({ mood: 'shout', bob: -8, feet: [[-22, -8], [24, -2]], sword: [24, -44, -78], cape: -20 }))
  ]
};
const CW = 340, CH = 370;
function write(name, w, h, body) { fs.writeFileSync(`${out}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`); defs = ''; }
// gradients are created while drawing, so keep them all in each file
const all = defs;
for (const [k, f] of Object.entries(sheets)) { defs = all; write(k, CW * 4, CH * Math.ceil(f.length / 4), f.map((s, i) => g(`translate(${i % 4 * CW + 14} ${Math.floor(i / 4) * CH + 60})`, s)).join('')); }

/* ---------- structures ---------- */
defs = '';
function platform(gold) {
  const st = gold ? ['#fff3b0', '#ffc933', '#b87408'] : ['#d9d6d2', '#a19c9a', '#615c60'], ln = gold ? '#5f3a05' : '#34303a'; let s = '', N = 12;
  s += el(200, 150, 184, 100, '#4d484f', ln, 6);
  for (let i = 0; i < N; i++) {
    const a = (i + .5) / N * Math.PI * 2, d = Math.PI / N * .97, q = (t, rx, ry, oy = 0) => [200 + Math.cos(t) * rx, 128 + Math.sin(t) * ry + oy], front = Math.sin(a) > -.05;
    const A = q(a - d, 180, 96), Bb = q(a + d, 180, 96), C = q(a + d, 136, 66), D = q(a - d, 136, 66), M1 = q(a, 188, 102), M2 = q(a, 130, 62);
    if (front) { const A2 = [A[0], A[1] + 38], B2 = [Bb[0], Bb[1] + 38], m = [M1[0], M1[1] + 38]; s += pa(`M${A}L${A2}Q${m} ${B2}L${Bb}Q${M1} ${A}Z`, lin(st[1], st[1], st[2]), ln, 5); if (gold && i % 2 == 0) s += el(M1[0] * .5 + (A[0] + Bb[0]) / 4, (M1[1] + (A[1] + Bb[1]) / 2) / 2 + 20, 9, 9, rad('#b8ffd8', '#1fc97a', '#0a6a3c'), ln, 3.5); }
    s += pa(`M${A}Q${M1} ${Bb}L${C}Q${M2} ${D}Z`, lin(st[0], i % 2 ? st[1] : st[0], st[1]), ln, 5); const h = q(a - .05, 164, 86); s += gl(h[0], h[1], 14, 4.5, 0, .5);
  }
  s += el(200, 128, 132, 63, rad('#a8e04a', '#6fb52a', '#3f7d18', 45, 35), '#2c4a12', 5);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 22), x = 200 + Math.cos(a) * 112 * r, y = 130 + Math.sin(a) * 50 * r; s += pa(`M${x - 6} ${y}l-3 -9M${x} ${y}l1 -11M${x + 6} ${y}l4 -8`, 'none', i % 2 ? '#c6f060' : '#4c8f1c', 3, 'opacity=".8"'); }
  return s;
}
write('platform', 400, 270, platform(false)); write('platform_gold', 400, 270, platform(true));
{
  const bark = lin('#c98a50', '#8f5428', '#55290f'); let s = '';
  s += pa('M40 330C10 338 0 352 16 360L120 366L330 366C370 364 376 344 340 334C322 270 326 170 336 96C300 70 100 64 70 96C78 180 76 280 40 330Z', bark, OUT, 7);
  s += pa('M98 120Q92 220 74 318M130 112Q126 170 120 210M112 236Q106 290 100 340M300 110Q296 130 298 150', 'none', '#55290f', 7, 'opacity=".75"') + pa('M88 112Q86 200 66 306', 'none', '#eab37a', 7, 'opacity=".7"');
  s += el(228, 246, 88, 106, lin('#e9b57c', '#a5662f', '#6b3914'), OUT, 7) + el(234, 252, 68, 88, rad('#120806', '#1d0d08', '#3f1f10', 50, 45, 60), OUT, 6) + pa('M176 300Q168 238 192 196', 'none', '#ffe0b0', 6, 'opacity=".55"');
  s += el(203, 96, 134, 34, lin('#7ed13c', '#4a9c22', '#2c6a14'), '#163f0c', 6);
  for (let i = 0; i < 9; i++) s += pa(`M${80 + i * 28} ${104 + Math.sin(i) * 6}q14 ${26 + i % 3 * 9} 28 0z`, '#4a9c22', '#163f0c', 5);
  s += pa('M78 100Q200 128 328 100', 'none', '#6cc030', 16);
  s += leafy(120, 78, 96, 24, -118, lin('#b8f25a', '#4fb52a', '#1f7a18')) + leafy(160, 74, 110, 26, -82, lin('#b8f25a', '#4fb52a', '#1f7a18')) + leafy(210, 76, 104, 26, -48, lin('#b8f25a', '#4fb52a', '#1f7a18')) + leafy(262, 84, 84, 22, -22, lin('#b8f25a', '#4fb52a', '#1f7a18'));
  const mush = (x, y, k) => g(`translate(${x} ${y}) scale(${k})`, pa('M-13 0Q-9 -28 -12 -38L12 -38Q9 -28 14 0Q0 8 -13 0Z', lin('#fff6e0', '#f0dcb8', '#c9a878'), OUT, 5) + pa('M-42 -34Q-40 -80 0 -82Q40 -80 42 -34Q0 -20 -42 -34Z', rad('#ff9a90', '#ee3340', '#96101e'), OUT, 5.5) + el(-14, -58, 8, 7, '#fff', 'none', 0) + el(14, -48, 6, 5, '#fff', 'none', 0) + el(8, -70, 5, 4, '#fff', 'none', 0));
  s += mush(58, 362, .95) + mush(22, 366, .62) + mush(344, 364, .72) + leafy(330, 366, 50, 13, -30, lin('#b8f25a', '#4fb52a', '#1f7a18')) + leafy(60, 370, 54, 13, -160, lin('#b8f25a', '#4fb52a', '#1f7a18'));
  write('tunnel', 400, 440, g('translate(6 54)', s));
}
function heart(bad) {
  const st = lin('#d9d6d2', '#a19c9a', '#615c60'), L = bad ? lin('#c9b96a', '#94833a', '#5d4d1c') : lin('#c8ff6a', '#5ec52b', '#23851a'); let s = '';
  s += pa('M60 330Q60 372 200 376Q340 372 340 330Z', st, '#34303a', 6) + el(200, 326, 142, 36, lin('#e8e5e0', '#bdb8b4', '#8f8a88'), '#34303a', 6) + pa('M110 340v28M168 348v28M236 348v28M294 340v28', 'none', '#34303a', 5);
  if (bad) s += pa('M252 344l14 12-8 16', 'none', '#34303a', 5);
  s += leafy(200, 318, 150, 34, -166 + (bad ? -24 : 0), L) + leafy(200, 318, 150, 34, -14 + (bad ? 24 : 0), L) + leafy(196, 322, 112, 28, -190 + (bad ? -10 : 0), L) + leafy(204, 322, 112, 28, 10 + (bad ? 10 : 0), L);
  const H = bad ? rad('#d9a3b8', '#a65a7c', '#5c2844') : rad('#ffd6f0', '#ff4fa0', '#b80d62'), ln = bad ? '#3a1830' : '#6a0a3c', d = 'M200 312C80 226 70 160 92 118C116 74 176 78 200 126C224 78 284 74 308 118C330 160 320 226 200 312Z';
  if (!bad) s += `<path d="${d}" fill="none" stroke="#ff9ad0" stroke-width="30" opacity=".35" stroke-linejoin="round"/>`;
  s += pa(d, H, ln, 8) + gl(134, 130, 25, 14, -42, bad ? .35 : .85) + gl(254, 112, 13, 7, -20, bad ? .25 : .7) + pa('M118 212Q150 262 200 292Q254 258 286 204', 'none', bad ? '#c98aa8' : '#ffa6d4', 8, 'opacity=".6"');
  if (bad) s += pa('M206 128l-20 32 26 22-18 30 14 20', 'none', '#2a0f22', 7) + eye(160, 192, 15, 'n') + eye(240, 192, 15, 'n') + pa('M140 170l30 -10M260 170l-30 -10', 'none', ln, 6) + pa('M178 240Q200 220 222 240', 'none', ln, 7) + pa('M150 212q-14 24 0 30q14 -6 0 -30zM250 212q-14 24 0 30q14 -6 0 -30z', '#7fdcff', '#2c7fb0', 3.5);
  else s += eye(160, 186, 17, 'n') + eye(240, 186, 17, 'n') + pa('M176 216Q200 246 224 216Q200 224 176 216Z', '#8a0a40', ln, 5) + el(134, 214, 14, 8, '#ff9ac8', 'none', 0) + el(266, 214, 14, 8, '#ff9ac8', 'none', 0);
  const V = bad ? '#9a8648' : '#ffc933', V2 = bad ? '#4e3f1c' : '#7a4a00';
  s += `<path d="M98 320C60 280 60 236 92 230C116 228 114 254 98 252M302 320C340 280 340 236 308 230C284 228 286 254 302 252" fill="none" stroke="${V2}" stroke-width="19" stroke-linecap="round"/><path d="M98 320C60 280 60 236 92 230C116 228 114 254 98 252M302 320C340 280 340 236 308 230C284 228 286 254 302 252" fill="none" stroke="${V}" stroke-width="10" stroke-linecap="round"/>`;
  const fl = (x, y, k, c) => g(`translate(${x} ${y}) scale(${k})`, [0, 72, 144, 216, 288].map(r => `<g transform="rotate(${r})">${el(0, -15, 10, 13, c, ln, 4)}</g>`).join('') + el(0, 0, 8, 8, '#ffd23e', '#7a4400', 3.5));
  s += fl(92, 336, 1, bad ? '#c9b3bc' : '#fff') + fl(308, 336, 1, bad ? '#b08a9c' : '#ff8ac4') + fl(200, 346, .85, bad ? '#c9b3bc' : '#ffb0da');
  return s;
}
write('heart', 400, 390, g('translate(0 -4)', heart(false))); write('heart_bad', 400, 390, g('translate(0 -4)', heart(true)));

/* ---------- fx ---------- */
const burst = (k, r1, r2, f, s, w = 5, tw = 0) => { let d = ''; for (let i = 0; i < k * 2; i++) { const a = i / k * Math.PI + tw, r = i % 2 ? r2 : r1 * (1 - (i % 4 ? .18 : 0)); d += (i ? 'L' : 'M') + (100 + Math.cos(a) * r).toFixed(1) + ' ' + (100 + Math.sin(a) * r).toFixed(1); } return pa(d + 'Z', f, s, w); };
const FX = {
  pea: () => ball(100, 100, 62, 62, rad('#eaff9a', '#7ed321', '#2f7d0c'), '#d4ff80', '#1c4d08'),
  sun: () => burst(11, 92, 62, rad('#fff6a8', '#ffb01f', '#ff6a00', 50, 50, 60), '#b84a00') + ball(100, 100, 54, 54, rad('#fffbd0', '#ffd93b', '#f08a00'), '#fff3a0', '#b85a00'),
  ice: () => pa('M194 100L112 62L20 82L46 100L20 118L112 138Z', lin('#e4fdff', '#6fdcff', '#2a96e6'), '#1457a8', 6) + pa('M112 62L104 100L112 138M194 100H46', 'none', '#fff', 4, 'opacity=".8"') + gl(84, 82, 26, 5, -10, .9),
  leaf: () => leafy(22, 100, 156, 48, 0, lin('#d8ff7a', '#62c92c', '#1f8018')),
  splat: () => burst(9, 92, 48, rad('#eaff9a', '#8fe02a', '#3f9a10', 50, 50, 60), '#235c08', 6, .2) + gl(84, 80, 18, 10, -30, .8) + [[22, 40], [176, 36], [170, 168], [34, 164]].map(([x, y]) => el(x, y, 9, 9, '#8fe02a', '#235c08', 4)).join(''),
  sunburst: () => burst(12, 96, 46, rad('#fffde0', '#ffd23e', '#ff7a00', 50, 50, 60), '#c25400', 5) + burst(8, 52, 26, '#fffbe0', 'none', 0, .3),
  snow: () => burst(8, 92, 34, rad('#ffffff', '#a4f0ff', '#3fb4f5', 50, 50, 60), '#1c6fc0', 5) + [0, 60, 120].map(r => g(`rotate(${r} 100 100)`, pa('M100 30V170M86 46L100 60L114 46M86 154L100 140L114 154', 'none', '#fff', 7))).join(''),
  bite: () => pa('M24 40Q100 -8 176 40L160 74L142 48L124 82L100 50L76 82L58 48L40 74Z', '#fff', '#5a1a80', 7) + pa('M24 160Q100 208 176 160L160 126L142 152L124 118L100 150L76 118L58 152L40 126Z', '#fff', '#5a1a80', 7),
  puff: () => [[64, 112, 40], [134, 114, 42], [100, 82, 46], [100, 128, 40]].map(([x, y, r]) => el(x, y, r, r, '#e4d5b8', '#a08a64', 9)).join('') + [[64, 112, 38], [134, 114, 40], [100, 82, 44], [100, 126, 38]].map(([x, y, r]) => el(x, y, r, r, rad('#fff', '#fbf4e4', '#e0d0b0'), 'none', 0)).join(''),
  slash: () => pa('M40 20C150 20 200 110 150 184C156 110 118 58 40 20Z', lin('#ffffff', '#d2ff70', '#6fd22c'), '#2f8a1c', 4),
  spark: () => pa('M100 8Q108 88 192 100Q108 112 100 192Q92 112 8 100Q92 88 100 8Z', rad('#fff', '#fff3a0', '#ffc21f', 50, 50, 60), '#e09000', 4),
  petal: () => pa('M100 184C24 140 40 40 100 16C108 44 112 40 122 22C170 60 172 144 100 184Z', rad('#fff0f8', '#ff9ccb', '#e8559a'), '#b03070', 5)
};
for (const [k, f] of Object.entries(FX)) { defs = ''; write('fx_' + k, 200, 200, f()); }

/* ---------- icons ---------- */
const W = lin.bind(null, '#ffffff', '#f4ead6', '#d6c4a0'), IO = '#4a2a10';
const spk = '<path d="M36 82H66L108 44V156L66 118H36Z" fill="F" stroke="#4a2a10" stroke-width="9" stroke-linejoin="round"/>';
const IC = {
  coin: () => el(100, 100, 82, 82, lin('#fff3a0', '#ffc42a', '#d98200'), '#7a4400', 9) + el(100, 100, 58, 58, lin('#e89a10', '#ffcf3a', '#ffe680'), '#b86a00', 6) + leafy(64, 136, 100, 27, -45, lin('#d8ff7a', '#62c92c', '#1f8018')) + gl(62, 52, 20, 9, -40, .9),
  heart: () => pa('M100 178C10 112 10 68 32 42C56 18 88 28 100 58C112 28 144 18 168 42C190 68 190 112 100 178Z', rad('#ffb0b8', '#f5304a', '#9c0a24'), '#5a0614', 9) + gl(56, 64, 17, 10, -40, .85),
  pause: () => ['M50 34h30v132h-30z', 'M120 34h30v132h-30z'].map(d => pa(d, W(), IO, 12)).join(''),
  play: () => pa('M56 30L166 100L56 170Z', W(), IO, 12),
  fast: () => pa('M22 40L96 100L22 160Z', W(), IO, 11) + pa('M104 40L180 100L104 160Z', W(), IO, 11),
  lock: () => pa('M62 96V66a38 38 0 0 1 76 0V96', 'none', '#5f3a05', 32) + pa('M62 96V66a38 38 0 0 1 76 0V96', 'none', '#cfd3dc', 15) + pa('M38 90H162V168Q162 180 150 180H50Q38 180 38 168Z', lin('#fff0a0', '#ffc42a', '#cf7d00'), '#5f3a05', 9) + el(100, 126, 13, 13, '#5f3a05', 'none', 0) + pa('M100 128V152', 'none', '#5f3a05', 11),
  star: () => pa('M100 12L127 68L188 76L143 118L155 180L100 150L45 180L57 118L12 76L73 68Z', lin('#fff6a0', '#ffcb2e', '#f08a00'), '#8a4a00', 10) + gl(76, 82, 18, 9, -35, .85),
  star_empty: () => pa('M100 12L127 68L188 76L143 118L155 180L100 150L45 180L57 118L12 76L73 68Z', lin('#6b5a4c', '#54453a', '#7d6a58'), '#33271e', 10),
  up: () => pa('M100 18L176 100H130V178H70V100H24Z', lin('#e4ff8a', '#6fd22c', '#2a8a18'), '#134a16', 10) + gl(78, 72, 20, 7, -46, .8),
  sell: () => pa('M70 58Q30 96 28 136Q26 182 100 182Q174 182 172 136Q170 96 130 58Z', lin('#d99a58', '#a5662f', '#6d3d15'), IO, 9) + pa('M62 26Q100 44 138 26L128 58H72Z', '#c98a4a', IO, 9) + pa('M66 58H134', 'none', '#ffcf3a', 11) + el(100, 126, 33, 33, lin('#fff3a0', '#ffc42a', '#d98200'), '#7a4400', 7) + gl(88, 112, 9, 5, -35, .9),
  close: () => pa('M52 52L148 148M148 52L52 148', 'none', '#6a0a14', 46) + pa('M52 52L148 148M148 52L52 148', 'none', '#ff4a55', 28) + pa('M54 48L70 64M146 48L134 60', 'none', '#ffc0c0', 8),
  home: () => pa('M100 22L184 98H158V172H118V126H82V172H42V98H16Z', W(), IO, 11),
  retry: () => `<path d="M156 66A66 66 0 1 0 166 112" fill="none" stroke="${IO}" stroke-width="40" stroke-linecap="round"/>` + pa('M176 20V88H108Z', '#fff', IO, 11) + `<path d="M156 66A66 66 0 1 0 166 112" fill="none" stroke="#fff6e4" stroke-width="20" stroke-linecap="round"/>`,
  video: () => pa('M18 50Q18 34 34 34H166Q182 34 182 50V150Q182 166 166 166H34Q18 166 18 150Z', lin('#d79aff', '#9040e8', '#5a18ac'), '#320a68', 9) + pa('M78 66L138 100L78 134Z', '#fff', '#320a68', 8) + gl(56, 52, 24, 6, 0, .6),
  bug: () => limb([[74, 52], [52, 18]], '#a8442a', 8) + limb([[126, 52], [148, 18]], '#a8442a', 8) + ball(100, 108, 74, 66, rad('#ef9a70', '#b8452a', '#5d1c12'), '#ff9f70') + eye(74, 104, 22, 'angry') + g('translate(200 0) scale(-1 1)', eye(74, 104, 22, 'angry')) + pa('M74 146Q100 132 126 146', 'none', OUT, 7),
  storm: () => { let s = ''; for (let i = 0; i < 9; i++) { const a = i * .92, r = 24 + i * 7.2; s += leafy(100 + Math.cos(a) * r * .8, 100 + Math.sin(a) * r * .8, 46 + i, 17, a * 57.3 + 72, lin('#e4ff8a', '#6fd22c', '#1f8018')); } return s; },
  sound: () => spk.replace('F', '#fff6e4') + pa('M130 74Q148 100 130 126M152 52Q184 100 152 148', 'none', IO, 24) + pa('M130 74Q148 100 130 126M152 52Q184 100 152 148', 'none', '#fff6e4', 10),
  mute: () => spk.replace('F', '#fff6e4') + pa('M132 76L176 124M176 76L132 124', 'none', IO, 26) + pa('M132 76L176 124M176 76L132 124', 'none', '#ff5a5a', 12),
  skull: () => g('translate(100 104) scale(.62) translate(-214 -160)', ant('queen', {}).split('</g>').length ? '' : '') + ball(100, 116, 70, 60, rad('#f08ab4', '#a62058', '#4d0a33'), '#ff9ccd') + eye(74, 112, 21, 'angry', { iris: '#6b1140' }) + g('translate(200 0) scale(-1 1)', eye(74, 112, 21, 'angry', { iris: '#6b1140' })) + pa('M76 152Q100 138 124 152', 'none', OUT, 7) + g('translate(100 62) scale(1.25)', crown(0, 0, 0)),
  hand: () => pa('M84 178Q46 150 36 118Q34 100 52 104L72 122V36Q74 18 90 18Q106 18 106 36V86Q132 80 160 98Q174 108 168 134L156 178Z', lin('#fff', '#fff1dc', '#ecc9a0'), IO, 9)
};
for (const [k, f] of Object.entries(IC)) { defs = ''; write('ic_' + k, 200, 200, f()); }
