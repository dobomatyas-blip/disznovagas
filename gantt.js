/* Népi idővonal: a sávok festett virágszalagok, a végükön tulipán nyílik, amikor kész. */
(() => {
const D0 = new Date(2026, 11, 19), DAY = 864e5;
const T = [0, 1, 2, 3, 5, 14, 28, 42, 70, 99], WT = [1.5, 1, 1, 1, 1.2, 1.3, 1.2, 1.25, 1.35];
const LAB = ['dec. 19.', '20.', '21.', '22.', '24.', 'jan. 2.', 'jan. 16.', 'jan. 30.', 'febr. 27.', 'húsvét'], RITKA = [2, 3, 6, 8];
const CUM = [0]; WT.forEach(w => CUM.push(CUM.at(-1) + w)); const SUM = CUM.at(-1);
const pos = d => { d = Math.max(0, Math.min(99, d)); let i = 0; while (i < T.length - 2 && d > T[i + 1]) i++; return (CUM[i] + (d - T[i]) / (T[i + 1] - T[i]) * WT[i]) / SUM; };
const F = { munka: ['#c22518', 'munka, főzés'], so: ['#2a4a8c', 'só, pác'], fust: ['#d9772a', 'füst'], piheno: ['#3f7a3a', 'pihen, érik'] };
const R = [
  ['hurka', 'Hurka', 'megtöltik, 10–25 percig abálják', [['munka', 0, .8]]],
  ['porc', 'Pörc és zsír', 'kockázzák, lassan kisütik, még melegen kész', [['munka', .1, .95]]],
  ['kocsonya', 'Kocsonya', 'órákig főzik, éjjel a hidegben dermed', [['munka', .3, 1], ['piheno', 1, 1.6]]],
  ['disznosajt', 'Disznósajt', 'abálják, aztán 1–2 napig súly alatt áll', [['munka', .1, .9], ['piheno', .9, 2.6]]],
  ['kolbasz', 'Kolbász', '1–2 nap szikkadás, 2–3 nap hideg füst, legalább 2 hét érés', [['munka', .3, 1], ['piheno', 1, 2], ['fust', 2, 5], ['piheno', 5, 19]]],
  ['szalonna', 'Szalonna', '3–4 hét a sóban, 2–4 nap füst', [['munka', .3, 1], ['so', 1, 26], ['fust', 26, 30]]],
  ['csulok', 'Csülök', '18–20 nap só, 8–10 nap páclé, néhány nap füst', [['munka', .3, 1], ['so', 1, 29], ['fust', 29, 32]]],
  ['vastag', 'Vastagkolbász', 'akár 15 nap füst, aztán 2 hónap érés', [['munka', .5, 1], ['piheno', 1, 3], ['fust', 3, 18], ['piheno', 18, 78]]],
  ['sonka', 'Sonka', '4 hét só, 2 hét páclé, 6–7 nap füst, húsvétig szellőzik', [['munka', .5, 1], ['so', 1, 43], ['fust', 43, 50], ['piheno', 50, 98]]]];
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, j = a => (rnd() - .5) * a, f = n => n.toFixed(1);
const KR = '#fff6e2', INKC = '#2a1410';
/* kézzel húzott szalag */
const ribbon = (x0, x1, y, h) => { const n = Math.max(2, Math.round((x1 - x0) / 34)), up = [], dn = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, w = Math.sin(x / 26) * h * .05; up.push([x + j(1), y - h / 2 + w + j(1.6)]); dn.push([x + j(1), y + h / 2 + w + j(1.6)]); }
  const c = p => p.map((q, i) => i ? `Q${f((p[i - 1][0] + q[0]) / 2)} ${f(p[i - 1][1] + j(1))} ${f(q[0])} ${f(q[1])}` : `${f(q[0])} ${f(q[1])}`).join(' '); const k = Math.min(h * .35, (x1 - x0) / 3); return `M${c(up)} q${f(k)} ${f(h / 2)} ${f(dn.at(-1)[0] - up.at(-1)[0])} ${f(dn.at(-1)[1] - up.at(-1)[1])} L${c(dn.reverse())} q${f(-k * .5)} ${f(-h / 2)} ${f(up[0][0] - dn.at(-1)[0])} ${f(up[0][1] - dn.at(-1)[1])}Z`; };
const heart = (x, y, s) => `<path d="M${f(x)} ${f(y + s)}C${f(x - s * 1.7)} ${f(y - s * .2)} ${f(x - s * .7)} ${f(y - s * 1.3)} ${f(x)} ${f(y - s * .35)}C${f(x + s * .7)} ${f(y - s * 1.3)} ${f(x + s * 1.7)} ${f(y - s * .2)} ${f(x)} ${f(y + s)}Z" fill="${KR}"/>`;
const M = {
  munka: (x, y, s) => heart(x, y, s * .62),
  so: (x, y, s, i) => i % 2 ? [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([a, b]) => `<circle cx="${f(x + a * s * .55)}" cy="${f(y + b * s * .55)}" r="${f(s * .2)}" fill="${KR}"/>`).join('') : `<path d="M${f(x)} ${f(y - s * .85)}L${f(x + s * .6)} ${f(y)}L${f(x)} ${f(y + s * .85)}L${f(x - s * .6)} ${f(y)}Z" fill="${KR}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s * .22)}" fill="#2a4a8c"/>`,
  fust: (x, y, s, i) => { const m = i % 2 ? -1 : 1; return `<path d="M${f(x - s * 1.05)} ${f(y + m * s * .7)}C${f(x - s * .1)} ${f(y + m * s * .9)} ${f(x + s * 1.05)} ${f(y + m * s * .2)} ${f(x + s * .55)} ${f(y - m * s * .5)}C${f(x + s * .15)} ${f(y - m * s * .95)} ${f(x - s * .6)} ${f(y - m * s * .5)} ${f(x - s * .25)} ${f(y)}C${f(x - s * .05)} ${f(y + m * s * .22)} ${f(x + s * .25)} ${f(y)} ${f(x + s * .1)} ${f(y - m * s * .18)}" fill="none" stroke="${KR}" stroke-width="${f(s * .27)}" stroke-linecap="round"/>`; },
  piheno: (x, y, s) => `<path d="M${f(x - s * 1.05)} ${f(y)}h${f(s * 2.1)}" stroke="${KR}" stroke-width="${f(s * .16)}" stroke-linecap="round"/>` + [-1, 1].map(m => `<path d="M${f(x - s * .5)} ${f(y)}Q${f(x - s * .3)} ${f(y + m * s * .95)} ${f(x + s * .7)} ${f(y + m * s * .85)}Q${f(x + s * .45)} ${f(y + m * s * .05)} ${f(x - s * .5)} ${f(y)}Z" fill="${KR}"/>`).join('') };
/* tulipán: „kész” */
const tulip = (x, y, s) => { const p = (d, c) => `<path d="${d}" fill="${c}" stroke="${INKC}" stroke-width="1.6" stroke-linejoin="round"/>`, X = a => f(x + a * s), Y = a => f(y + a * s);
  return p(`M${X(-.1)} ${Y(.1)}C${X(-.1)} ${Y(-.9)} ${X(.9)} ${Y(-1.25)} ${X(1.75)} ${Y(-1.05)}C${X(1.35)} ${Y(-.55)} ${X(1.3)} ${Y(-.1)} ${X(.6)} ${Y(0)}Z`, '#c22518') + p(`M${X(-.1)} ${Y(-.1)}C${X(-.1)} ${Y(.9)} ${X(.9)} ${Y(1.25)} ${X(1.75)} ${Y(1.05)}C${X(1.35)} ${Y(.55)} ${X(1.3)} ${Y(.1)} ${X(.6)} ${Y(0)}Z`, '#c22518')
    + p(`M${X(0)} ${Y(0)}C${X(.5)} ${Y(-.75)} ${X(1.35)} ${Y(-.45)} ${X(1.95)} ${Y(0)}C${X(1.35)} ${Y(.45)} ${X(.5)} ${Y(.75)} ${X(0)} ${Y(0)}Z`, '#e9b13c') + `<circle cx="${X(.85)}" cy="${f(y)}" r="${f(s * .17)}" fill="${INKC}"/>`; };
const phase = (k, x0, x1, y, h) => { const s = h * .33, step = s * (k === 'fust' ? 2.3 : k === 'munka' ? 2.2 : 2.35), w = x1 - x0, n = Math.max(w > h * .55 ? 1 : 0, Math.floor((w - s * .7) / step)); let o = `<path d="${ribbon(x0, x1, y, h)}" fill="${F[k][0]}" stroke="${INKC}" stroke-width="1.8" stroke-linejoin="round"/>`; const st = w / Math.max(n, 1), z = Math.min(s, w * .42);
  for (let i = 0; i < n; i++) o += M[k](x0 + st * (i + .5), y + Math.sin((x0 + st * (i + .5)) / 26) * h * .05, z, i); return o; };
const $ = q => document.querySelector(q), ol = $('#gantt ol'), sk = $('.skala');
sk.innerHTML = LAB.map((l, i) => `<span class="${RITKA.includes(i) ? 'r' : ''}" style="left:${pos(T[i]) * 100}%">${l}</span>`).join('');
$('#jel').innerHTML = Object.entries(F).map(([k, [, n]]) => `<li><svg viewBox="0 0 74 30" aria-hidden="true">${phase(k, 3, 71, 15, 25)}</svg>${n}</li>`).join('') + `<li><svg viewBox="0 0 40 30" style="width:2.5rem" aria-hidden="true">${tulip(2, 15, 11)}</svg>kész</li>`;
ol.innerHTML = R.map(r => `<li><div class="nev"><img src="g/${r[0]}.webp" alt="" loading="lazy"><b>${r[1]}</b><small>${r[2]}</small></div><div class="sav"><svg aria-hidden="true"></svg></div></li>`).join('');
const draw = () => { seed = 7; [...ol.children].forEach((li, i) => { const b = li.querySelector('.sav'), W = b.clientWidth, H = b.clientHeight, h = Math.min(H * .46, 40), y = H / 2, ph = R[i][3], x = d => pos(d) * W; if (!W) return;
    let o = T.map(t => `<path d="M${f(x(t))} ${innerWidth <= 820 ? 6 : -8}V${H + 8}" stroke="${INKC}" stroke-opacity=".13" stroke-width="1.5"/>`).join('');
    const now = (Date.now() - D0) / DAY; const ma = now < 0 || now > 99 ? '' : `<path d="M${f(x(now))} ${innerWidth <= 820 ? 10 : -14}V${H + (innerWidth <= 820 ? 0 : 14)}" stroke="#c22518" stroke-width="3" stroke-dasharray="7 6"/>`;
    const end = x(ph.at(-1)[2]), s = h * .56, tx = Math.min(end, W - s * 1.95); ph.forEach(([k, a, c], q) => { const last = q === ph.length - 1; o += phase(k, x(a), Math.max(x(a) + 5, last ? Math.min(x(c), tx + 3) : x(c)), y, h); });
    li.querySelector('svg').innerHTML = o + tulip(tx, y, s) + ma; });
  const d = (Date.now() - D0) / DAY, m = $('.ma'); m.hidden = d < 0 || d > 99; if (!m.hidden) { const g = $('#gantt'), b = ol.querySelector('.sav').getBoundingClientRect(); m.style.left = b.left - g.getBoundingClientRect().left + pos(d) * b.width + 'px'; } };
draw(); new ResizeObserver(draw).observe(ol);
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('be'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }); [...ol.children].forEach(l => io.observe(l));
/* virágos szegély a rész tetején és alján */
seed = 3; const leaf = (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q8 -11 25 -6Q17 7 0 0Z" fill="#3f7a3a" stroke="${INKC}" stroke-width="1.4"/>`;
const bord = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 74" width="240" height="74"><path d="M0 37C30 12 60 12 90 37S150 62 180 37S225 25 240 37" fill="none" stroke="#3f7a3a" stroke-width="4"/>${leaf(18, 24, -50)}${leaf(100, 46, 60)}${leaf(140, 52, -20)}${leaf(205, 27, 40)}${leaf(224, 30, -60)}<g transform="rotate(-90 60 40)">${tulip(56, 40, 15)}</g><g transform="rotate(90 165 34)">${tulip(161, 34, 13)}</g>${[0, 72, 144, 216, 288].map(a => `<circle cx="${f(112 + 8 * Math.cos(a / 57.3))}" cy="${f(20 + 8 * Math.sin(a / 57.3))}" r="6" fill="#2a4a8c" stroke="${INKC}" stroke-width="1.3"/>`).join('')}<circle cx="112" cy="20" r="4.500" fill="#e9b13c" stroke="${INKC}"/><path d="M0 3H240M0 71H240" stroke="#c22518" stroke-width="3" stroke-dasharray="9 6"/></svg>`;
document.documentElement.style.setProperty('--sor', `url("data:image/svg+xml,${encodeURIComponent(bord)}")`);
})();
