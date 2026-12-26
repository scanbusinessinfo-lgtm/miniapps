// Разборка и сборка каждой машины по прокрутке. Узлы вырезаны из её фотографии.
// full — машина целиком [x, y, ширина, высота], open — рамка разложенной схемы, parts — [ключ, рамка, сдвиг, подпись, место подписи]
const RIGS = {
  ev: { full: [29, 25, 1485, 1407], open: [-486, -345, 2575, 2273], parts: [
    ["track", [585, 1116, 929, 292], [120, 480], "Резиновая гусеница", "b"],
    ["frame", [644, 1220, 659, 135], [120, 230], "Рама гусеницы", "m"],
    ["drive", [1318, 1205, 173, 173], [500, 210], "Мотор хода", "r"],
    ["blade", [387, 1030, 418, 402], [-190, 300], "Отвал", "b"],
    ["stick", [29, 146, 180, 510], [-300, 0], "Рукоять", "t"],
    ["bcyl", [34, 316, 115, 326], [-480, 60], "Цилиндр ковша", "l"],
    ["bucket", [173, 472, 223, 300], [-300, 420], "Ковш", "b"],
    ["link", [109, 637, 94, 142], [-430, 300], "Рычаги ковша", "b"],
    ["boom", [97, 239, 709, 677], [-150, -90], "Стрела", "t"],
    ["bracket", [629, 876, 178, 203], [-40, 180], "Поворотный кронштейн", "b"],
    ["hcyl", [508, 527, 157, 446], [-190, 130], "Цилиндр стрелы", "b"],
    ["scyl", [110, 168, 453, 193], [-130, -260], "Цилиндр рукояти", "t"],
    ["side", [791, 964, 548, 169], [110, 90], "Боковая панель", "b"],
    ["cw", [1261, 933, 228, 202], [560, 150], "Противовес", "r"],
    ["hood", [1095, 719, 358, 274], [420, 30], "Капот батареи", "t"],
    ["floor", [828, 585, 273, 401], [70, -45], "Пол и рычаги хода", "b"],
    ["joy", [993, 541, 266, 258], [200, -190], "Пульт и джойстики", "t"],
    ["seat", [1206, 408, 217, 327], [470, -130], "Сиденье", "r"],
    ["rpost", [1198, 180, 174, 300], [330, -260], "Задние стойки", "r"],
    ["fpost", [772, 199, 161, 780], [-60, -190], "Передняя стойка", "t"],
    ["roof", [817, 25, 586, 206], [120, -330], "Крыша", "t"],
    ["mirror", [745, 143, 78, 211], [-130, -60], "Зеркало", "t"],
  ] },
  sl: { full: [25, 190, 1571, 834], open: [-268, -140, 2464, 1444], parts: [
    ["frame", [1185, 511, 271, 355], [290, 60], "Рама и лестница", "t"],
    ["far", [779, 651, 105, 199], [-110, 230], "Дальнее колесо", "b"],
    ["cw", [1543, 623, 53, 105], [560, 20], "Противовес", "r"],
    ["w2", [1342, 573, 227, 303], [440, 200], "Заднее колесо", "b"],
    ["rim2", [1467, 652, 79, 149], [560, 205], "Задний диск", "b"],
    ["w1", [866, 492, 375, 422], [110, 210], "Переднее колесо", "b"],
    ["rim1", [1055, 606, 131, 201], [330, 235], "Колёсный диск", "b"],
    ["hood", [1138, 406, 349, 175], [400, -150], "Капот двигателя", "t"],
    ["arm", [740, 401, 347, 317], [-10, -110], "Стрела", "t"],
    ["ff", [1008, 453, 203, 104], [130, -90], "Переднее крыло", "r"],
    ["cab", [958, 190, 368, 271], [120, -290], "Кабина", "t"],
    ["air", [1311, 371, 138, 84], [330, -330], "Воздушный фильтр", "t"],
    ["bucket", [32, 360, 773, 642], [-260, 40], "Ковш 3,5 м³", "t"],
    ["tcyl", [756, 338, 256, 117], [40, -330], "Цилиндр ковша", "t"],
    ["rocker", [685, 334, 80, 152], [-60, -240], "Коромысло", "t"],
    ["edge", [25, 843, 414, 181], [-230, 240], "Режущая кромка", "b"],
  ] },
  tr: { full: [288, 181, 1010, 795], open: [-150, -167, 1908, 1383], parts: [
    ["frame", [514, 493, 636, 311], [200, 60], "Рама и мост", "b"],
    ["far", [946, 784, 292, 113], [230, 230], "Дальнее колесо", "b"],
    ["w2", [288, 473, 275, 389], [-270, 120], "Заднее колесо", "b"],
    ["rim2", [310, 577, 75, 211], [-420, 130], "Задний диск", "b"],
    ["w1", [553, 552, 337, 424], [30, 200], "Переднее колесо", "b"],
    ["rim1", [601, 658, 113, 225], [-160, 280], "Передний диск", "b"],
    ["rfend", [388, 445, 170, 140], [-230, -90], "Заднее крыло", "t"],
    ["cab", [467, 260, 406, 289], [-90, -140], "Кабина", "b"],
    ["ffend", [561, 504, 417, 287], [30, -20], "Переднее крыло", "t"],
    ["hood", [668, 379, 431, 321], [120, -150], "Капот", "t"],
    ["grille", [887, 385, 390, 280], [270, -130], "Решётка радиатора", "t"],
    ["ballast", [1099, 630, 199, 175], [420, 110], "Передний балласт", "b"],
    ["lamps", [1012, 484, 178, 72], [420, -60], "Блок фар", "r"],
    ["roof", [458, 203, 395, 98], [60, -330], "Крыша кабины", "t"],
    ["intake", [849, 235, 83, 154], [170, -230], "Воздухозаборник", "t"],
    ["exh", [576, 181, 79, 334], [290, -270], "Выхлопная труба", "t"],
  ] },
  sw: { full: [12, 50, 1575, 1540], open: [-339, -52, 2449, 1932], parts: [
    ["deck", [189, 968, 771, 391], [-60, -10], "Площадка оператора", "t"],
    ["bump", [338, 1141, 764, 186], [-60, 90], "Бампер с фарами", "b"],
    ["b3", [899, 1179, 317, 307], [240, 240], "Боковая щётка", "b"],
    ["b2", [604, 1236, 402, 354], [60, 250], "Боковая щётка", "b"],
    ["fw", [333, 1298, 291, 176], [-130, 200], "Переднее колесо", "b"],
    ["b1", [11, 1154, 336, 238], [-310, 190], "Боковая щётка", "b"],
    ["arm", [104, 1051, 234, 267], [-340, -30], "Защитная дуга", "l"],
    ["rw", [1350, 1056, 220, 264], [500, 170], "Заднее колесо", "b"],
    ["body", [867, 321, 720, 850], [420, -110], "Корпус", "r"],
    ["skirt", [1098, 944, 487, 410], [330, 120], "Нижний кожух", "b"],
    ["base", [518, 547, 536, 514], [40, -60], "Аккумуляторный отсек", "b"],
    ["hop", [857, 318, 472, 293], [260, -330], "Мусорный бункер 160 л", "t"],
    ["seat", [596, 410, 415, 365], [90, -370], "Сиденье", "t"],
    ["col", [323, 454, 313, 641], [-190, -170], "Рулевая колонка", "l"],
    ["wheel", [460, 423, 238, 135], [-60, -330], "Руль", "t"],
    ["beacon", [1266, 50, 81, 275], [260, -60], "Проблесковый маяк", "r"],
  ] },
  av: { full: [112, 68, 1590, 1208], open: [-226, -246, 2298, 1799], parts: [
    ["frame", [345, 469, 896, 437], [10, 60], "Рама и мост", "l"],
    ["bc", [944, 951, 167, 282], [60, 280], "Цилиндр челюсти", "b"],
    ["bucket", [941, 688, 761, 588], [330, 130], "Челюстной ковш 4 в 1", "b"],
    ["w1", [503, 693, 282, 411], [-60, 190], "Переднее колесо", "b"],
    ["rim1", [523, 779, 161, 271], [-270, 250], "Передний диск", "l"],
    ["w2", [144, 571, 252, 390], [-200, 140], "Заднее колесо", "r"],
    ["rim2", [164, 647, 115, 257], [-350, 190], "Задний диск", "b"],
    ["cab", [182, 177, 636, 531], [-60, -150], "Кабина", "l"],
    ["hood", [589, 502, 305, 258], [150, 190], "Капот", "r"],
    ["fender", [120, 499, 260, 199], [-300, -60], "Заднее крыло", "l"],
    ["farm", [910, 405, 423, 450], [330, -170], "Дальняя стрела", "t"],
    ["arm", [484, 420, 578, 497], [70, -60], "Ближняя стрела", "t"],
    ["tcyl", [888, 426, 206, 491], [330, -150], "Цилиндр ковша", "b"],
    ["lcyl", [587, 554, 170, 81], [170, 500], "Цилиндр подъёма", "b"],
    ["roof", [156, 124, 525, 119], [90, -330], "Крыша кабины", "t"],
    ["exh", [328, 100, 127, 571], [420, -230], "Глушитель", "t"],
    ["intake", [766, 68, 107, 369], [170, -170], "Воздухозаборник", "r"],
    ["beacon", [112, 98, 91, 167], [-90, -190], "Маячок", "t"],
  ] },
};
// где лежит каждый узел в общем файле img/a-<машина>.webp
const ATLAS = {"ev": {"fpost": [0, 0], "boom": [165, 0], "stick": [878, 0], "hcyl": [1062, 0], "blade": [1223, 0], "floor": [1645, 0], "seat": [0, 784], "bcyl": [221, 784], "bucket": [340, 784], "rpost": [567, 784], "track": [745, 784], "hood": [1678, 784], "joy": [0, 1115], "mirror": [270, 1115], "roof": [352, 1115], "bracket": [942, 1115], "cw": [1124, 1115], "scyl": [1356, 1115], "drive": [1813, 1115], "side": [0, 1377], "link": [552, 1377], "frame": [650, 1377]}, "sl": {"bucket": [0, 0], "w1": [777, 0], "frame": [1156, 0], "arm": [1431, 0], "w2": [1782, 0], "cab": [0, 646], "rim1": [372, 646], "far": [507, 646], "edge": [616, 646], "hood": [1034, 646], "rocker": [1387, 646], "rim2": [1471, 646], "tcyl": [1554, 646], "cw": [1814, 646], "ff": [0, 921], "air": [207, 921]}, "tr": {"w1": [0, 0], "w2": [341, 0], "exh": [620, 0], "hood": [703, 0], "frame": [1138, 0], "cab": [0, 428], "ffend": [410, 428], "grille": [831, 428], "rim1": [1225, 428], "rim2": [1342, 428], "ballast": [1421, 428], "intake": [1624, 428], "rfend": [1711, 428], "far": [0, 721], "roof": [296, 721], "lamps": [695, 721]}, "sw": {"body": [0, 0], "col": [724, 0], "base": [1041, 0], "skirt": [0, 854], "deck": [491, 854], "seat": [1266, 854], "b2": [0, 1268], "b3": [406, 1268], "hop": [727, 1268], "beacon": [1203, 1268], "arm": [1288, 1268], "rw": [1526, 1268], "b1": [0, 1626], "bump": [340, 1626], "fw": [1108, 1626], "wheel": [1403, 1626]}, "av": {"bucket": [0, 0], "exh": [765, 0], "cab": [896, 0], "arm": [0, 592], "tcyl": [582, 592], "farm": [792, 592], "frame": [0, 1093], "w1": [900, 1093], "w2": [1186, 1093], "intake": [1442, 1093], "bc": [1553, 1093], "rim1": [1724, 1093], "hood": [0, 1534], "rim2": [309, 1534], "fender": [428, 1534], "beacon": [692, 1534], "roof": [787, 1534], "lcyl": [1316, 1534]}};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); }, lerp = (a, b, t) => a + (b - a) * t;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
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
const paint = (T, p, t) => {
  const { c, cv, parts, full, open } = T, w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio, 2);
  if (w !== T.W || h !== T.H) { T.W = w; T.H = h; cv.width = w * d; cv.height = h * d; T.lw = T.els.map(e => e.offsetWidth); }
  const port = w <= 860 || w < h, e0 = ss(.12, .36, p) * (1 - ss(.7, .92, p));
  // камера: собранная машина справа от текста, разложенная — во весь экран; на телефоне плывёт вдоль узлов
  const box = port ? [w * .04, h * .15, w * .92, h * .42] : [w * .43, h * .1, w * .53, h * .78], s0 = Math.min(box[2] / full[2], box[3] / full[3]);
  const s1 = port ? Math.min(h * .72 / open[3], w * 1.9 / open[2]) : Math.min((w - 150) / open[2], (h - 104) / open[3]), s = Math.exp(lerp(Math.log(s0), Math.log(s1), e0));
  const ow = open[2] * s1, slack = Math.max(0, ow + 40 - w) / 2, pan = lerp(slack, -slack, clamp((p - .32) / .38));
  const bx = lerp(box[0] + box[2] / 2, w / 2 + (port ? pan : 0), e0), by = lerp(box[1] + box[3] / 2, h / 2 + (port ? -h * .01 : 0), e0);
  const cx = lerp(full[0] + full[2] / 2, open[0] + open[2] / 2, e0), cy = lerp(full[1] + full[3] / 2, open[1] + open[3] / 2, e0), X = x => (x - cx) * s + bx, Y = y => (y - cy) * s + by;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.imageSmoothingQuality = 'high';
  const st = p < .13 || p > .9 ? 'shut' : p > .34 && p < .72 ? 'open' : 'move'; if (T.sec.dataset.s !== st) T.sec.dataset.s = st;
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
    const a = ss(.75, 1, e); el.style.opacity = a;
    if (a > .01) { const lw = T.lw[i] || 0; let lx = side === 'l' ? x - lw - 8 : side === 'r' ? x + bw + 8 : x + (bw - lw) / 2, ly = side === 't' ? y - 22 : side === 'b' ? y + bh + 6 : y + bh / 2 - 8; if (!port) lx = clamp(lx, 8, w - lw - 8); if (side === 'm') el.style.color = '#fff', el.style.textShadow = 'none', ly = y + bh * .74; el.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`; }
  });
};
const tick = t => {
  requestAnimationFrame(tick); mx += (tx - mx) * .06; my += (ty - my) * .06;
  for (const T of takes) {
    const r = T.sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { if (T.W) { T.cv.width = T.cv.height = 0; T.W = T.H = 0; } T.p = -1; continue; }
    const q = clamp(-r.top / (r.height - innerHeight)); T.p = T.p < 0 || still ? q : T.p + (q - T.p) * .14; if (Math.abs(q - T.p) < 1e-4) T.p = q; paint(T, T.p, t);
  }
};
requestAnimationFrame(tick);
self.__rig = async () => { for (const T of takes) { const r = T.sec.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) { await T.get(); while (!T.ready) await new Promise(r => setTimeout(r, 50)); T.p = clamp(-r.top / (r.height - innerHeight)); paint(T, T.p, 0); } } };
