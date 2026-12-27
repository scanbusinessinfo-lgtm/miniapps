// Разборка и сборка катка и мозаичной панели по прокрутке. Узлы вырезаны из фотографий заказчика.
// full — машина целиком [x, y, ширина, высота], open — рамка разложенной схемы, parts — [ключ, рамка, сдвиг, подпись, место подписи]
const RIGS = {
  kt: { full: [31, 49, 1655, 1266], open: [-439, -321, 2565, 1908], parts: [
    ["frame", [421, 706, 741, 401], [60, 40], "Рама и шарнир", "t"],
    ["drum", [1136, 736, 454, 404], [430, 10], "Гладкий валец", "r"],
    ["side", [1225, 772, 461, 300], [400, 220], "Боковая плита рамы", "b"],
    ["step", [892, 877, 212, 232], [130, 220], "Подножка и бак", "b"],
    ["deck", [862, 719, 394, 166], [200, 70], "Площадка оператора", "b"],
    ["wheel", [416, 860, 448, 455], [-90, 150], "Ведущее колесо", "l"],
    ["rim", [554, 982, 215, 235], [-30, 330], "Колёсный диск", "b"],
    ["cw", [99, 834, 336, 364], [-440, 180], "Противовес", "b"],
    ["back", [31, 813, 121, 339], [-560, -40], "Решётка радиатора", "b"],
    ["hood", [70, 500, 831, 379], [-190, -130], "Капот", "t"],
    ["floor", [896, 499, 249, 289], [260, -20], "Рычаги и пол", "r"],
    ["console", [938, 454, 199, 301], [300, -190], "Руль и приборы", "r"],
    ["seat", [634, 301, 200, 215], [-10, -190], "Сиденье", "l"],
    ["post2", [646, 120, 181, 271], [-190, -190], "Задняя рама навеса", "l"],
    ["post", [815, 140, 160, 649], [150, -190], "Стойки навеса", "r"],
    ["roof", [568, 49, 673, 205], [60, -330], "Навес", "t"],
    ["mirror", [1125, 501, 85, 282], [560, -60], "Поручень", "r"],
    ["beacon", [847, 203, 47, 71], [260, -150], "Проблесковый маяк", "r"],
  ] },
  hx: { full: [1, 53, 1391, 1342], open: [-509, -317, 2417, 2172], parts: [
    ["back", [5, 151, 1387, 1133], [0, 0], "Чёрная подложка", "m"],
    ["h0", [403, 53, 594, 500], [0, -330], "Шестигранник", "t"],
    ["h1", [1, 349, 553, 434], [-470, -170], "", "b"],
    ["h2", [855, 293, 533, 430], [480, -190], "", "b"],
    ["h3", [452, 548, 509, 375], [0, 0], "", "b"],
    ["h4", [80, 772, 503, 341], [-480, 130], "Рисунок под дерево", "b"],
    ["h5", [842, 712, 458, 331], [490, 120], "", "b"],
    ["h6", [488, 914, 445, 305], [0, 330], "", "b"],
    ["h7", [159, 1104, 440, 291], [-330, 420], "", "b"],
    ["h8", [832, 1034, 408, 277], [340, 410], "", "b"],
  ] },
};
// где лежит каждый узел в общем файле img/a-<машина>.webp
const ATLAS = {"kt": {"post": [0, 0], "wheel": [163, 0], "drum": [614, 0], "frame": [1071, 0], "hood": [0, 652], "cw": [834, 652], "back": [1173, 652], "console": [1297, 652], "side": [1499, 652], "floor": [0, 1034], "mirror": [252, 1034], "post2": [340, 1034], "rim": [524, 1034], "step": [742, 1034], "seat": [957, 1034], "roof": [1160, 1034], "deck": [0, 1326], "beacon": [397, 1326]}, "hx": {"back": [0, 0], "h0": [1390, 0], "h1": [0, 1136], "h2": [556, 1136], "h3": [1092, 1136], "h4": [1604, 1136], "h5": [0, 1573], "h6": [461, 1573], "h7": [909, 1573], "h8": [1352, 1573]}};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }, lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
// доля прокрутки раздела: блок закреплён под шапкой
const prog = sec => { const r = sec.getBoundingClientRect(), pin = sec.querySelector('.pin'); return clamp((parseFloat(getComputedStyle(pin).top) - r.top) / Math.max(1, r.height - pin.offsetHeight)); };
let tx = 0, ty = 0, mx = 0, my = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; } }, { passive: true });
// мягкая тень: сильно уменьшенный силуэт при растягивании сам размывается
const shade = i => { if (!i) return null; const k = document.createElement('canvas'), w = Math.max(5, Math.round(i.width / 40)), h = Math.max(5, Math.round(i.height / 40)); k.width = w + 4; k.height = h + 4; const x = k.getContext('2d'); x.drawImage(i, 2, 2, w, h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1c2a2c'; x.fillRect(0, 0, w + 4, h + 4); return [k, w, h]; };

const takes = [...document.querySelectorAll('.take')].map(sec => {
  const k = sec.dataset.k, T = { sec, k, ...RIGS[k], cv: sec.querySelector('canvas'), p: -1, W: 0, H: 0, im: null };
  T.c = T.cv.getContext('2d'); const ul = sec.querySelector('.labels'); ul.innerHTML = T.parts.map(p => `<li>${p[3]}</li>`).join(''); T.els = [...ul.children]; T.lw = [];
  T.get = async () => { if (T.im) return; T.im = []; T.whole = await load(`img/m-${k}.webp`); const at = await load(`img/a-${k}.webp`); if (!at) return; const im = T.parts.map(p => { const q = document.createElement('canvas'), [x, y] = ATLAS[k][p[0]]; q.width = p[1][2]; q.height = p[1][3]; q.getContext('2d').drawImage(at, -x, -y); return q; }); T.sh = im.map(shade); T.wsh = shade(T.whole); T.im = im; T.ready = true; };
  new IntersectionObserver(e => e[0].isIntersecting && T.get(), { rootMargin: '150% 0px' }).observe(sec);
  return T;
});
const MAIN = ['roof', 'hood', 'drum', 'rim', 'cw', 'step']; // на узком экране подписываем только крупные узлы
const paint = (T, p, t) => {
  const { c, cv, parts, full, open } = T, w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio, 2);
  if (w !== T.W || h !== T.H) { T.W = w; T.H = h; cv.width = w * d; cv.height = h * d; T.lw = T.els.map(e => e.offsetWidth); }
  const port = w < 620, e0 = ss(.12, .36, p) * (1 - ss(.7, .92, p));
  // вся схема остаётся внутри своего блока; на узком экране разложенная плывёт вдоль узлов
  const top = port ? 26 : 34, s0 = Math.min(w * .84 / full[2], h * .84 / full[3]), s1 = port ? Math.min((h - 60) / open[3], w * 1.9 / open[2]) : Math.min((w - 190) / open[2], (h - 76) / open[3]), s = Math.exp(lerp(Math.log(s0), Math.log(s1), e0));
  const ow = open[2] * s1, slack = Math.max(0, ow + 40 - w) / 2, pan = lerp(slack, -slack, clamp((p - .32) / .38));
  const bx = w / 2 + (port ? pan * e0 : 0), by = h / 2 + (top - 30) * e0;
  const cx = lerp(full[0] + full[2] / 2, open[0] + open[2] / 2, e0), cy = lerp(full[1] + full[3] / 2, open[1] + open[3] / 2, e0), X = x => (x - cx) * s + bx, Y = y => (y - cy) * s + by;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = 'high';
  const st = p < .2 || p > .84 ? 'a' : 'b'; if (T.sec.dataset.s !== st) T.sec.dataset.s = st;
  if (!T.whole) return;
  // тень на полу под собранной машиной
  const gr = 1 - Math.min(1, e0 * 4); if (gr > 0) { c.save(); c.translate(X(full[0] + full[2] / 2), Y(full[1] + full[3] * .985)); c.scale(full[2] * s * .52, full[3] * s * .055); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(20,32,34,${.34 * gr})`); g.addColorStop(1, 'rgba(20,32,34,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
  const whole = e0 < .004 || !T.ready, n = parts.length;
  if (whole) c.drawImage(T.whole, X(full[0]), Y(full[1]), full[2] * s, full[3] * s);
  parts.forEach(([, b, o, , side], i) => {
    const j = (i * 7) % n / n, e = ss(.14 + j * .1, .31 + j * .1, p) * (1 - ss(.68 + (1 - j) * .08, .82 + (1 - j) * .08, p)), I = T.im[i], z = 1 + i / n * 1.2, el = T.els[i];
    const x = X(b[0] + o[0] * e) + (still ? 0 : e * (mx * -24 * z + Math.sin(t / 1700 + i * 1.7) * 2)), y = Y(b[1] + o[1] * e) + (still ? 0 : e * (my * -16 * z + Math.cos(t / 1500 + i * 2.3) * 2.4)), bw = b[2] * s, bh = b[3] * s;
    if (I && !whole) {
      if (e > .01) { const [k, kw, kh] = T.sh[i], u = bw / kw, v = bh / kh; c.globalAlpha = .26 * e; c.drawImage(k, x - 2 * u + 9 * e, y - 2 * v + 22 * e, k.width * u, k.height * v); c.globalAlpha = 1; }
      c.drawImage(I, x, y, bw, bh);
    }
    const a = port && T.k === 'kt' && !MAIN.includes(parts[i][0]) ? 0 : ss(.75, 1, e); el.style.opacity = a;
    if (a > .01) { const lw = T.lw[i] || 0; let lx = side === 'l' ? x - lw - 8 : side === 'r' ? x + bw + 8 : x + (bw - lw) / 2, ly = side === 't' ? y - 22 : side === 'b' ? y + bh + 6 : y + bh / 2 - 8; lx = clamp(lx, 8, Math.max(8, w - lw - 8)); if (side === 'm' && 1) el.style.color = '#fff', el.style.textShadow = 'none', ly = y + bh * .74; el.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`; }
  });
};
const tick = t => {
  requestAnimationFrame(tick); mx += (tx - mx) * .06; my += (ty - my) * .06;
  for (const T of takes) {
    const r = T.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { if (T.W) { T.cv.width = T.cv.height = 0; T.W = T.H = 0; } T.p = -1; continue; }
    const q = prog(T.sec); T.p = T.p < 0 || still ? q : T.p + (q - T.p) * .14; if (Math.abs(q - T.p) < 1e-4) T.p = q; paint(T, T.p, t);
  }
};
requestAnimationFrame(tick);
self.__rig = async () => { for (const T of takes) { const r = T.cv.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { await T.get(); while (!T.ready) await new Promise(r => setTimeout(r, 50)); T.p = prog(T.sec); paint(T, T.p, 0); } } };
