// Одна сцена, свой мир у каждого вида товара: панели, профили, фанера, каркас, двери, лестница, маршрут. Каждый раздел страницы — окно в свой мир.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeRoller, makeFlatcar, std, V, box } from './models.js';

const $ = i => document.getElementById(i), { lerp, clamp } = THREE.MathUtils, sat = x => clamp(x, 0, 1), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(innerWidth, innerHeight) < 700;


const cv = $('gl'), R = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' });
R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2)); R.autoClear = false; R.setClearColor(0, 0);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .5, 400);
const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 60 }); S.add(sun, sun.target);
const rim = new THREE.DirectionalLight('#fff', 1); rim.position.set(8, 7, 14); S.add(rim);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .3 })); floor.receiveShadow = true; S.add(floor);
// мягкая контактная тень под машиной
const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.55, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .5 })); m.position.y = .012; S.add(m); return m; })();

await Promise.race([Promise.all([document.fonts.load('60px "Dela Gothic One"', 'Россия'), document.fonts.load('60px "Dela Gothic One"', '中国')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
const roller = makeRoller(), car = makeFlatcar(); S.add(roller.root, car.root);

/* ---------- панели заказчика: выпрямленные снимки как текстуры ---------- */
const TL = new THREE.TextureLoader(), an = R.capabilities.getMaxAnisotropy();
const tex = n => { const t = TL.load(`img/t-${n}.webp`, () => { t.ok = 1; t.kids.forEach(k => k.needsUpdate = true); }); t.kids = []; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t; };
const TX = {}; const T = n => TX[n] ||= tex(n);
// копия ждёт, пока загрузится снимок
const copy = t => { const m = t.clone(); if (!t.ok) { m.version = 0; t.kids.push(m); } return m; };
const gloss = (map, flip) => { const m = copy(map); m.repeat.set(.63, 1); m.offset.set(flip ? .185 + .63 : .185, 0); if (flip) m.repeat.x = -.63; return new THREE.MeshPhysicalMaterial({ map: m, roughness: .34, metalness: 0, clearcoat: 1, clearcoatRoughness: .06 }); };
const draw2 = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = an; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const grit = (n, a) => draw2(256, 256, (x) => { x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { const v = Math.random() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},${a})`; const s = 1 + Math.random() * 4; x.fillRect(Math.random() * 256, Math.random() * 256, s, s); } });
const mesh = (g, m, par, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
const group = par => { const g = new THREE.Group(); (par || S).add(g); return g; };

const edgeM = std('#cdb58c', .8, 0), slabG = new THREE.BoxGeometry(1.2, .036, 2.4).translate(0, .018, -1.2);
const fall = x => { x = sat(x); return x < .72 ? (x / .72) ** 2.2 : 1 - Math.sin((x - .72) / .28 * Math.PI) * .045; };

/* ---------- фасадная панель ---------- */
const facG = group(), ribs = draw2(8, 128, (x) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#6d6d6d' : '#8d8d8d'; x.fillRect(0, i * 8, 8, 8); } });
const metal = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, metalness: .35, bumpMap: ribs, bumpScale: .35, clearcoat: .25, clearcoatRoughness: .4 });
const mA = metal('#c3c6c9'), mB = metal('#8f959b'), foamM = new THREE.MeshStandardMaterial({ color: '#eadfb8', roughness: 1, bumpMap: grit(5000, .5), bumpScale: 1.6 }), backM = new THREE.MeshStandardMaterial({ color: '#f4f5f4', roughness: .55, bumpMap: grit(900, .4), bumpScale: .6 }), lockM = std('#6f757a', .4, .5), gapM = std('#1b1d1f', .9, 0);
const FW = 1.1, FH = .62, FD = .1;
const cassette = m => { const g = []; const p = (w, h, d, x, y, z) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y, z); g.push(q); }; p(FW, FH, .012, 0, 0, 0); p(FW, .01, .075, 0, FH / 2 - .005, .04); p(FW, .01, .075, 0, -FH / 2 + .005, .04); p(.01, FH, .075, FW / 2 - .005, 0, .04); p(.01, FH, .075, -FW / 2 + .005, 0, .04); return mergeGeometries(g); };
const casG = cassette(), one = group(facG);
const fc = [mesh(casG, mA, one), group(one), mesh(new THREE.BoxGeometry(FW - .05, FH - .05, FD), foamM, one), mesh(new THREE.BoxGeometry(FW - .03, FH - .03, .008), backM, one)];
for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(FW - .02, .012, .1), lockM, fc[1], 0, s * (FH / 2 - .02), 0); mesh(new THREE.BoxGeometry(FW - .02, .035, .008), lockM, fc[1], 0, s * (FH / 2 - .035), .05); mesh(new THREE.BoxGeometry(.012, FH - .04, .1), lockM, fc[1], s * (FW / 2 - .02), 0, 0); }
const FZ0 = [-.056, -.01, .0, .055], FZ1 = [-.86, -.3, .3, .86], fcells = [];
{ const full = new THREE.BoxGeometry(FW - .008, FH - .014, FD); for (let c = 0; c < 5; c++) for (let r = 0; r < 5; r++) { if (c === 1 && r === 2) continue; if (c === 3 && (r === 2 || r === 3)) continue; const m = mesh(full, c % 2 ? mA : mB, facG); { const g = new THREE.Mesh(new THREE.BoxGeometry(FW + .03, FH + .036, .02), gapM); g.position.z = .045; m.add(g); } m.userData = { x: (c - 1) * (FW + .012), y: (r - 2) * (FH + .018), d: ((c * 3 + r * 5) % 11) / 11 }; fcells.push(m); } }
const fwall = mesh(new THREE.BoxGeometry(5.7, 3.3, .16), new THREE.MeshStandardMaterial({ color: '#b9b4ab', roughness: 1, bumpMap: grit(7000, .5), bumpScale: 2 }), facG), fglass = group(facG);
mesh(new THREE.BoxGeometry(FW - .02, 2 * FH, .05), new THREE.MeshPhysicalMaterial({ color: '#2b3a44', roughness: .06, metalness: .2, clearcoat: 1 }), fglass); for (const x of [-FW / 2, 0, FW / 2]) mesh(new THREE.BoxGeometry(.05, 2 * FH + .04, .09), gapM, fglass, x); for (const y of [-FH, FH]) mesh(new THREE.BoxGeometry(FW + .04, .05, .09), gapM, fglass, 0, y);

/* ---------- стеновая панель ---------- */
const walG = group(), PW = 1.22, PH = 2.8, bamb = new THREE.MeshStandardMaterial({ color: '#d9bd8a', roughness: .9, map: null }), gold = new THREE.MeshStandardMaterial({ color: '#e9bd62', roughness: .32, metalness: .7, envMap: S.environment, envMapIntensity: 1.5 });
const decor = [0, 1].map(f => gloss(T('onyx'), f)), white = std('#f2f1ee', .9, 0);
{ const t = draw2(256, 256, x => { x.fillStyle = '#d8bb86'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { x.strokeStyle = `rgba(${i % 2 ? '110,78,34' : '250,232,190'},${Math.random() * .28})`; const a = Math.random() * 256, b = Math.random() * 256; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.random() * 8 - 4, b + 10 + Math.random() * 40); x.stroke(); } }); t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(3, 6); bamb.map = t; bamb.color.set('#fff'); }
const faceG = new THREE.BoxGeometry(PW, PH, .01), ff = m => [edgeM, edgeM, edgeM, edgeM, edgeM, m];
const wp = [mesh(faceG, new THREE.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .16, roughness: .03, clearcoat: 1 }), walG), mesh(faceG, ff(decor[0]), walG), mesh(new THREE.BoxGeometry(PW, PH, .05), bamb, walG), group(walG)];
wp[0].castShadow = false;
const prof = par => { const g = group(par); mesh(new THREE.BoxGeometry(.05, PH, .012), gold, g, 0, 0, -.05); mesh(new THREE.BoxGeometry(.012, PH, .1), gold, g); mesh(new THREE.BoxGeometry(.07, PH, .012), gold, g, 0, 0, .05); return g; };
const wpr = [prof(wp[3]), prof(wp[3])]; wpr[0].position.x = -PW / 2 - .01; wpr[1].position.x = PW / 2 + .01;
const WZ0 = [-.036, -.03, 0, 0], WZ1 = [-1.5, -.75, .15, 1.05], wcells = [-2, -1, 1, 2, 3].map(i => { const m = mesh(new THREE.BoxGeometry(PW, PH, .06), ff(decor[Math.abs(i) % 2]), walG), q = prof(walG); m.userData = { x: i * (PW + .02) }; return { m, q, i, x: i * (PW + .02) }; });
const wwall = mesh(new THREE.BoxGeometry(8.2, 3.2, .1), white, walG);
self.addEventListener('decor', e => decor.forEach((m, f) => { const o = T(e.detail), set = () => o.ok ? m.map = gloss(o, f).map : setTimeout(set, 40); set(); }));

/* ---------- фанера: 13 слоёв и две плёнки ---------- */
const plyG = group(), film = draw2(1024, 512, (x, w, h) => { x.fillStyle = '#0f5a37'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(235,245,238,.75)'; x.lineWidth = 1.6; for (let i = 0; i <= 32; i++) { x.setLineDash(i % 2 ? [5, 5] : []); x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } }); film.colorSpace = THREE.SRGBColorSpace;
const filmM = new THREE.MeshPhysicalMaterial({ map: film, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }), greenM = std('#17744a', .55, 0), side = std('#d9b48c', .95, 0), side2 = std('#c99d74', .95, 0);
const ven = [0, 1].map(k => { const t = copy(T('veneer')); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (k) { t.rotation = Math.PI / 2; t.repeat.set(1, 1); } else t.repeat.set(2, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: .85, color: k ? '#f0d6b6' : '#ffe9cf' }); });
const PL = 2.44, PD = 1.22, PT = .0125, plies = Array.from({ length: 15 }, (_, i) => { const f = i === 0 || i === 14, m = f ? [greenM, greenM, filmM, filmM, greenM, greenM] : [(i % 2 ? side : side2), (i % 2 ? side : side2), ven[i % 2], ven[i % 2], (i % 2 ? side2 : side), (i % 2 ? side2 : side)]; return mesh(new THREE.BoxGeometry(PL, f ? .005 : PT, PD), m, plyG); });
const sheetM = [greenM, greenM, filmM, greenM, greenM, greenM], pack = Array.from({ length: 14 }, (_, i) => mesh(new THREE.BoxGeometry(PL, .165, PD), sheetM, plyG));

const o3 = new THREE.Object3D();

/* ---------- профили: фигура из отрезков, вытянутая в длину; торец светлый, как на срезе ---------- */
const bar = (pts, th, len, m, cut, par) => { const g = [], c = []; for (let i = 1; i < pts.length; i++) { if (!pts[i] || !pts[i - 1]) continue; const [a, b] = pts[i - 1], [x, y] = pts[i], L = Math.hypot(x - a, y - b), q = (d, z, o) => { const k = new THREE.BoxGeometry(L + th * .9, th, d); k.rotateZ(Math.atan2(y - b, x - a)); k.translate((a + x) / 2, (b + y) / 2, z); o.push(k); }; q(len, 0, g); q(.004, len / 2 + .002, c); q(.004, -len / 2 - .002, c); }
  const o = group(par), z = new THREE.Group(); o.add(z); z.rotation.x = Math.PI / 2; for (const [k, t] of [[g, m], [c, cut]]) { const e = new THREE.Mesh(mergeGeometries(k), t); e.castShadow = e.receiveShadow = true; z.add(e); } return o; }; // сечение лежит в плоскости x–z, длина по y
const arc = (cx, cy, r, a, b, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = lerp(a, b, i / n); return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
const alu = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, metalness: .62, envMap: S.environment, envMapIntensity: 1.25, clearcoat: .3 }), cutM = new THREE.MeshStandardMaterial({ color: '#f1efea', roughness: .5, metalness: .2 });
const bronze = alu('#a8714a'), blackA = alu('#33363b'), goldA = alu('#dcab4d'), silver = alu('#c3c8cd'), PI = Math.PI;

/* ---------- профили к панелям ---------- */
const proG = group(), prA = group(proG), prB = group(proG), LN = 2.3;
{ const f = (n, w) => { const m = gloss(T(n), 0); m.map.repeat.set(.34, .42); m.map.offset.set(w, .2); return m; }, e = new THREE.MeshStandardMaterial({ color: '#d9bd8a', roughness: .9 });
  mesh(new THREE.BoxGeometry(1.7, LN, .16), [e, e, e, e, e, f('river', .1)], prA, 1.13, 0, .08); mesh(new THREE.BoxGeometry(.16, LN, 1.7), [e, f('river', .46), e, e, e, e], prB, .08, 0, 1.13); }
const CORN = [[.4, -.025], ...arc(.27, .27, .295, -PI / 2, -PI, 10), [-.025, .4], null, [.065, .065], [.2, .2], null, [.2, .2], [.95, .2], null, [.2, .2], [.2, .95]];
const prC = bar(CORN, .035, LN + .05, bronze, cutM, proG);
const KIND = [
  bar([...[[.42, -.18], ...arc(.1, .1, .28, -PI / 2, -PI, 9), [-.18, .42]], null, [-.1, -.1], [.04, .04], null, [.04, .5], [.04, .04], [.5, .04]], .035, LN, bronze, cutM, proG),
  bar([[.42, -.18], [-.18, -.18], [-.18, .42], null, [-.18, .04], [.5, .04], null, [.04, -.18], [.04, .5]], .035, LN, blackA, cutM, proG),
  bar([[-.42, -.12], [.42, -.12], null, [-.42, .14], [.42, .14], null, [0, -.12], [0, .14]], .035, LN, goldA, cutM, proG),
  bar([[.42, -.12], [-.16, -.12], [-.16, .16], [.42, .16]], .035, LN, silver, cutM, proG),
  bar([[-.42, .2], [-.18, .2], [-.18, -.14], null, [.18, -.14], [.18, .2], [.42, .2], null, [-.18, .2], [.18, .2]], .035, LN, blackA, cutM, proG)];
const glow = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffdf9e', emissiveIntensity: 1.1, roughness: .6 }); mesh(new THREE.BoxGeometry(.31, LN - .02, .05), glow, KIND[4], 0, 0, -.12);

/* ---------- металлический профиль: стойка 60 × 27 в направляющей 28 × 27, затем каркас ---------- */
const metG = group(), metOne = group(metG), zincT = draw2(256, 256, x => { x.fillStyle = '#c4cace'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { const v = 176 + Math.random() * 60 | 0; x.fillStyle = `rgba(${v},${v + 5},${v + 9},.5)`; const a = Math.random() * 256, b = Math.random() * 256, q = 6 + Math.random() * 18; x.beginPath(); for (let k = 0; k < 5; k++) x.lineTo(a + Math.cos(k * 1.26) * q * (.6 + Math.random() * .5), b + Math.sin(k * 1.26) * q * (.6 + Math.random() * .5)); x.fill(); } }), zn = new THREE.MeshStandardMaterial({ map: (zincT.colorSpace = THREE.SRGBColorSpace, zincT), roughness: .33, metalness: .72, envMap: S.environment, envMapIntensity: 1.3 }), znD = new THREE.MeshStandardMaterial({ color: '#e9edef', roughness: .4, metalness: .4 });
const rib = (a, b, z, d) => { const w = b - a, o = []; for (const k of [.24, .5, .76]) o.push([a + w * k - .035, z], [a + w * k - .018, z + d], [a + w * k + .018, z + d], [a + w * k + .035, z]); return o; };
const stud = bar([[-.23, .135], [-.3, .135], [-.3, -.135], ...rib(-.3, .3, -.135, .022), [.3, -.135], [.3, .135], [.23, .135]], .016, 2.1, zn, znD, metOne);
const track = new THREE.Group(); { const t = bar([[-.15, .27], [-.15, 0], [.15, 0], [.15, .27]], .016, 2.3, zn, znD, track); t.children[0].rotation.set(0, PI / 2, 0); metOne.add(track); }
const FW2 = 3, FH2 = 2.7, studs = [], tracks = [], gkl = std('#dfe3de', .95, 0), boards = [];
for (let i = 0; i < 6; i++) { const b = bar([[-.022, .0135], [-.03, .0135], [-.03, -.0135], [.03, -.0135], [.03, .0135], [.022, .0135]], .003, FH2 - .01, zn, znD, metG); b.position.set((i - 2.5) * .588, FH2 / 2, 0); b.userData.x = b.position.x; studs.push(b); }
for (const y of [0, FH2]) { const q = group(metG), t = bar([[-.016, .03], [-.016, 0], [.016, 0], [.016, .03]], .003, FW2, zn, znD, q); t.children[0].rotation.set(0, PI / 2, 0); if (y) t.rotation.z = PI; q.position.y = y; tracks.push(q); }
for (let i = 0; i < 1; i++) { const b = mesh(new THREE.BoxGeometry(1.17, FH2 - .02, .0125), gkl, metG); b.userData.x = 1.5 - .6 - i * 1.18; const s = new THREE.Mesh(new THREE.SphereGeometry(.011, 8, 6), znD), l = new THREE.InstancedMesh(s.geometry, std('#7d8588', .4, .6), 27); let n = 0; for (const x of [-.56, .0, .56]) for (let k = 0; k < 9; k++) { o3.position.set(x, -1.25 + k * .3125, -.007); o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, .4); o3.updateMatrix(); l.setMatrixAt(n++, o3.matrix); } b.add(l); boards.push(b); }

/* ---------- опалубка: рама, в ней фанера с тёмной плёнкой; щиты стянуты замками, между рядами бетон ---------- */
const opaG = group(), OW = 1.2, OH = 2.4, OD = .1, redM = new THREE.MeshPhysicalMaterial({ color: '#d5231a', roughness: .4, clearcoat: .5, clearcoatRoughness: .25, envMap: S.environment, envMapIntensity: .7 }), holeM = std('#4a0b07', .9, 0), nutM = new THREE.MeshStandardMaterial({ color: '#c6cdd0', roughness: .36, metalness: .62, envMap: S.environment, envMapIntensity: 1.3 });
const bx = (w, h, d, x, y, z, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); return g.translate(x, y, z); }, RIB = [.3, .72, 1.14, 1.56, 1.98].map(y => y + .06);
const opFrame = (() => { const g = [], b = .055, z = -OD / 2, o = []; for (const s of [-1, 1]) { g.push(bx(b, OH, OD, s * (OW - b) / 2, OH / 2, z), bx(.01, OH, .034, s * (OW - .01) / 2, OH / 2, .017)); } for (const y of [b / 2, OH - b / 2]) g.push(bx(OW - b * 2, b, OD, 0, y, z)); for (const y of [.005, OH - .005]) g.push(bx(OW - .02, .01, .034, 0, y, .017));
  for (const y of RIB) { g.push(bx(OW - b * 2, .05, OD - .012, 0, y, z)); for (let i = -4; i <= 4; i++) o.push(new THREE.CylinderGeometry(.011, .011, .003, 10).rotateX(PI / 2).translate(i * .11, y, -OD + .011), new THREE.CylinderGeometry(.011, .011, .003, 10).translate(i * .11, y + .0255, -OD * .5)); }
  for (const [y, h] of [[(.055 + .335) / 2, .28], [(2.065 + 2.345) / 2, .28]]) for (const x of [-.2, .2]) g.push(bx(.05, h, OD - .012, x, y, z)); for (const s of [-1, 1]) for (const y of [RIB[1], RIB[3]]) for (const q of [-1, 1]) g.push(bx(.17, .014, .06, s * .497, y + q * .072, z, -s * q * PI / 4));
  return [mergeGeometries(g), mergeGeometries(o)]; })();
const plyT = draw2(64, 256, (x, w, h) => { for (let i = 0; i < 13; i++) { x.fillStyle = i % 2 ? '#c08d5c' : '#e8c596'; x.fillRect(Math.round(i * w / 13), 0, Math.ceil(w / 13), h); } }); plyT.colorSpace = THREE.SRGBColorSpace; const plyT2 = plyT.clone(); plyT2.needsUpdate = true; plyT2.center.set(.5, .5); plyT2.rotation = PI / 2;
const darkF = new THREE.MeshPhysicalMaterial({ color: '#2b1f1d', roughness: .34, clearcoat: .7, clearcoatRoughness: .2, envMap: S.environment, envMapIntensity: .55 }), eX = new THREE.MeshStandardMaterial({ map: plyT, roughness: .9 }), eY = new THREE.MeshStandardMaterial({ map: plyT2, roughness: .9 }), plyGeo = new THREE.BoxGeometry(OW - .022, OH - .022, .032);
const nutGeo = (() => { const g = [new THREE.CylinderGeometry(.062, .066, .016, 24).rotateX(PI / 2), new THREE.CylinderGeometry(.022, .026, .05, 6).rotateX(PI / 2).translate(0, 0, -.03)]; for (let i = 0; i < 3; i++) g.push(bx(.12, .012, .026, 0, 0, -.018, i * PI / 3)); g.push(new THREE.CylinderGeometry(.0085, .0085, .2, 10).rotateX(PI / 2).translate(0, 0, -.1)); for (let i = 0; i < 8; i++) g.push(new THREE.TorusGeometry(.0092, .0028, 5, 10).translate(0, 0, -.07 - i * .017)); return mergeGeometries(g.map(q => q.index ? q.toNonIndexed() : q)); })();
const lockGeo = (() => { const g = [bx(.36, .055, .04, 0, 0, -.022), bx(.12, .085, .055, 0, 0, -.03), bx(.034, .27, .03, .0, .02, -.068), bx(.05, .02, .042, 0, .155, -.068), bx(.03, .075, .1, .15, 0, .02), bx(.03, .075, .1, -.15, 0, .02)]; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.push(bx(.009, .046, .01, s * (.08 + i * .021), 0, -.045)); return mergeGeometries(g); })();
const shieldO = (nuts = 1) => { const g = group(opaG), fr = group(g), pl = mesh(plyGeo, [eX, eX, eY, eY, darkF, darkF], g, 0, OH / 2, .017), nu = group(g); mesh(opFrame[0], redM, fr); mesh(opFrame[1], holeM, fr); if (nuts) for (const y of [RIB[0], RIB[2], RIB[4]]) mesh(nutGeo, nutM, nu, .28, y, -OD - .008); return { g, fr, pl, nu }; };
const opF = [0, 1, 2].map(() => shieldO()), opB = [0, 1, 2].map(() => shieldO()), opX = i => (1 - i) * OW, opT = .034 * 2 + .24, locks = [0, 1].map(k => { const g = group(opaG); for (const y of [.5, 1.26, 2.02]) mesh(lockGeo, nutM, g, 0, y, -OD - .002); return g; }), beton = mesh(new THREE.BoxGeometry(OW * 3 - .02, 1, .24), std('#a9aba7', .95, 0), opaG); beton.geometry.translate(0, .5, 0);

/* ---------- двустворчатая дверь: чёрный металл, золотые накладки ---------- */
const dorG = group(), blk = new THREE.MeshPhysicalMaterial({ color: '#2b2f35', roughness: .42, metalness: .45, envMap: S.environment, envMapIntensity: 1.1, clearcoat: .25, clearcoatRoughness: .5 }), blk2 = blk.clone(); blk2.color.set('#383d45');
const LW = .8, DH = 2.3, dFrame = group(dorG), brass = new THREE.MeshStandardMaterial({ color: '#c99a45', roughness: .42, metalness: .65, envMap: S.environment, envMapIntensity: 1.3 });
for (const s of [-1, 1]) { mesh(new THREE.BoxGeometry(.13, DH + .13, .05), blk, dFrame, s * (LW + .075), DH / 2 + .065, -.05); mesh(new THREE.BoxGeometry(.05, DH + .05, .2), blk, dFrame, s * (LW + .035), DH / 2 + .025, .05); }
mesh(new THREE.BoxGeometry(LW * 2 + .28, .13, .05), blk, dFrame, 0, DH + .075, -.05); mesh(new THREE.BoxGeometry(LW * 2 + .1, .05, .2), blk, dFrame, 0, DH + .035, .05); mesh(new THREE.BoxGeometry(LW * 2, .02, .16), silver, dFrame, 0, .01, .05);
const leaves = [1, -1].map(s => { const piv = group(dorG), b = group(piv); b.position.x = -s * LW / 2; const at = (x, y, w, h, z, d, m) => mesh(new THREE.BoxGeometry(w, h, d), m, b, s * x, y, z);
  at(0, DH / 2, LW - .008, DH - .02, 0, .05, blk); at(.17, 1.79, .44, .99, -.034, .02, blk2); at(-.2, 1.79, .25, .99, -.046, .045, blk); at(.17, .47, .44, .9, -.034, .02, blk); at(-.2, .47, .25, .9, -.046, .045, blk2); at(-.02, 1.1, .71, .3, -.032, .016, blk);
  const pl = group(b); mesh(new THREE.BoxGeometry(.24, .38, .03), brass, pl); pl.position.set(-s * .2, 1.12, -.09); const hg = []; for (const y of [.35, 1.2, 2]) hg.push(mesh(new THREE.CylinderGeometry(.013, .013, .13, 10), silver, piv, 0, y, -.035)); return { piv, b, pl, s }; });
const dLock = group(leaves[0].b); mesh(new THREE.BoxGeometry(.055, .2, .03), std('#0c0d0f', .25, .3), dLock); mesh(new THREE.CylinderGeometry(.014, .014, .012, 18).rotateX(PI / 2), glow, dLock, 0, .05, -.018); mesh(new THREE.CylinderGeometry(.011, .011, .14, 12).rotateZ(PI / 2), silver, dLock, .05, -.05, -.045);
const dWall = group(dorG); { const w = std('#eceae5', .95, 0), W2 = 3.2, x = LW + .1 + W2 / 2; for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(W2, 4, .16), w, dWall, s * x, 2, .06); mesh(new THREE.BoxGeometry(2 * LW + .2, 4 - DH - .06, .16), w, dWall, 0, (4 + DH + .06) / 2, .06); const r = std('#f6e7cb', .95, 0); r.emissive.set('#ffd79a'); r.emissiveIntensity = .32; mesh(new THREE.BoxGeometry(4.4, 3, .05), r, dWall, 0, 1.5, 2.3); mesh(new THREE.BoxGeometry(4.6, .02, 2.4), std('#b98a57', .7, 0), dWall, 0, .002, 1.2); }

/* ---------- винтовая лестница: две белые ленты и дубовые ступени ---------- */
const staG = group(), N = 17, SH = 3, A0 = -.6, A1 = 4.6, whiteM = new THREE.MeshPhysicalMaterial({ color: '#f3f3f1', roughness: .36, clearcoat: .35, side: THREE.DoubleSide }), oak = std('#d59a4b', .6, 0);
const ribbon = (r, th, lo, hi) => { const n = 120, P = [], I = [], C = [[r - th / 2, lo], [r + th / 2, lo], [r + th / 2, hi], [r - th / 2, hi]]; for (let f = 0; f < 4; f++) { const a = C[f], b = C[(f + 1) % 4], base = P.length / 3; for (let i = 0; i <= n; i++) { const u = i / n, t = lerp(A0, A1, u), y = u * SH; for (const [R0, dy] of [a, b]) P.push(R0 * Math.cos(t), Math.max(.0, y + dy), R0 * Math.sin(t)); if (i < n) { const k = base + i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const o = mesh(g, whiteM, staG); o.receiveShadow = false; return o; };
const rOut = ribbon(1.18, .035, -.2, .92), rIn = ribbon(.3, .03, -.2, .92);
const stepsG = Array.from({ length: N }, (_, i) => { const g = group(staG), da = (A1 - A0) / N, a = A0 + i * da, sh = new THREE.Shape(); const q = da * 1.12; sh.moveTo(.31 * Math.cos(0), .31 * Math.sin(0)); sh.absarc(0, 0, 1.16, 0, q, false); sh.absarc(0, 0, .31, q, 0, true);
  const tr = mesh(new THREE.ExtrudeGeometry(sh, { depth: .045, bevelEnabled: false, curveSegments: 8 }).rotateX(PI / 2), oak, g); tr.position.y = 0; const w = mesh(new THREE.BoxGeometry(.85, SH / N, .018), whiteM, g, .735, -SH / N / 2 - .03, .012); g.userData = { y: (i + 1) * SH / N, a }; g.rotation.y = -a; return g; });
/* ---------- маршрут ---------- */
const rt = new THREE.Group(), land = new THREE.Group(); S.add(rt); rt.add(land);
const seaM = std('#cfd6d6', .95, 0), seaD = std('#9aa7a8', .95, 0), seaL = std('#e4e9e9', .95, 0), snow = std('#ffffff', .95, 0);
const inst = (geo, mat, list, par = land) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0], i) => { o3.position.set(x, y, z); o3.rotation.set(0, ry, 0); o3.scale.set(sx, sy, sz); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); }); m.frustumCulled = false; m.receiveShadow = true; par.add(m); return m; };
const rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(77), TOTAL = 210;
{ const b = new THREE.BoxGeometry(1, 1, 1);
  for (const z of [-.76, .76]) { const r = new THREE.Mesh(b, std('#8b9698', .3, .7)); r.scale.set(400, .14, .07); r.position.set(0, -.07, z); r.receiveShadow = true; rt.add(r); }
  const bal = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.4, 1, 4, 1).rotateY(Math.PI / 4), seaD); bal.scale.set(200, .5, 1); bal.position.y = -.5; bal.receiveShadow = true; rt.add(bal);
  const cont = [], dark = [], light = [];
  for (let i = 0; i < 34; i++) { const h = 1 + (rnd() * 4 | 0), x = -14 + (i % 17) * 6.3, z = i < 17 ? 11 : 15.5; for (let k = 0; k < h; k++) (k + i) % 3 ? ((k + i) % 2 ? dark : cont).push([x, .8 + k * 2.6 - .4, z, 6.05, 2.55, 2.4]) : light.push([x, .8 + k * 2.6 - .4, z, 6.05, 2.55, 2.4]); }
  for (const x of [6, 52]) for (const [a, y, z, w, h, d] of [[-3, 9, 7, .7, 18, .7], [3, 9, 7, .7, 18, .7], [-3, 9, 20, .7, 18, .7], [3, 9, 20, .7, 18, .7], [0, 18, 10, 7, 1.4, 1], [0, 18, 18, 7, 1.4, 1], [0, 19, 11, 1.6, 1.4, 34], [0, 16.8, 8, 2, 1.6, 2]]) dark.push([x + a, y, z, w, h, d]);
  // граница: арка над путями
  for (const [y, z, w, h, d] of [[5, -4.6, 2.4, 11, 1.6], [5, 5.4, 2.4, 11, 1.6], [10.9, .4, 3.4, 2.2, 13]]) light.push([112, y, z, w, h, d]);
  for (let x = -20; x < TOTAL + 30; x += 17) { dark.push([x, 3.6, 3.6, .16, 8, .16], [x, 7.1, 1.7, .1, .1, 3.8]); }
  inst(b, seaM, cont).castShadow = true; inst(b, seaD, dark); inst(b, seaL, light);
  const wire = new THREE.Mesh(b, seaD); wire.scale.set(500, .03, .03); wire.position.set(100, 6.6, 0); land.add(wire);
  const cone = (r, h, y) => new THREE.ConeGeometry(r, h, 9).translate(0, y, 0), tree = mergeGeometries([cone(1.35, 2.2, 1.9), cone(1.05, 2, 3.1), cone(.7, 1.9, 4.3), new THREE.CylinderGeometry(.14, .18, 1, 6).translate(0, .4, 0)]);
  const t1 = [], t2 = []; for (let i = 0; i < 190; i++) { const x = 122 + rnd() * 120, z = 8 + rnd() ** 1.6 * 48, s = .8 + rnd() * 1.1; (z < 20 ? t1 : t2).push([x, -.6, z, s, s * (1 + rnd() * .4), s, rnd() * 6]); }
  inst(tree, seaD, t1); inst(tree, seaM, t2); inst(cone(1.36, .9, 2.6), snow, t1.map(a => [...a])); inst(cone(.72, 1.0, 4.78), snow, t1.map(a => [...a]));
  const hill = new THREE.SphereGeometry(1, 40, 16, 0, 6.3, 0, 1.5), hs = []; for (let i = 0; i < 16; i++) hs.push([-30 + i * 22, -3, 70 + rnd() * 30, 24 + rnd() * 14, 9 + rnd() * 12, 14]); inst(hill, seaL, hs);
}
const sl = inst(new THREE.BoxGeometry(.24, .16, 2.6), std('#6f7a7b', .9, 0), Array.from({ length: 90 }, (_, i) => [-27 + i * .6, -.22, 0]), rt);
const pts = (n, f, size, color) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => f(i)).flat(), 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, depthWrite: false, fog: false })); };
const flakes = pts(420, () => [rnd() * 30 - 15, rnd() * 14, rnd() * 24 - 9], .075, '#a9b8bb'); rt.add(flakes);

// груз на платформе: каток и пачки листов
const cargo = group(rt); { const wood = std('#d8b98c', .9, 0), strap = std('#16191a', .6, 0); [[2.0, 'g'], [4.75, 'p']].forEach(([x, k]) => { mesh(new THREE.BoxGeometry(2.5, 1.25, 2.3), k === 'g' ? [greenM, greenM, filmM, greenM, greenM, greenM] : wood, cargo, x, 2.03); for (const d of [-.7, 0, .7]) mesh(new THREE.BoxGeometry(.07, 1.27, 2.33), strap, cargo, x + d, 2.03); mesh(new THREE.BoxGeometry(2.5, .1, 2.2), wood, cargo, x, 1.36); }); const top = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1).rotateY(Math.PI), gloss(T('geo'), 0)); top.position.set(4.75, 2.03, -1.17); cargo.add(top); }

/* ---------- камера: направление, ширина и высота кадра в метрах, сдвиг кадра ---------- */
const frame = (c, w, h) => {
  const asp = w / h, port = asp < .95, th = Math.tan(cam.fov * Math.PI / 360), W = port && c.wp ? c.wp : c.w, use = port ? .96 : c.use || .66;
  const d = Math.max((c.h || 6) / 2 / th / (port ? .52 : .84), W / 2 / (th * asp * use));
  cam.aspect = asp; cam.position.set(Math.sin(c.az) * Math.cos(c.el), Math.sin(c.el), -Math.cos(c.az) * Math.cos(c.el)).multiplyScalar(d).add(c.t); cam.lookAt(c.t);
  const [ox, oy] = port ? c.op || [0, 0] : c.o || [0, 0]; cam.setViewOffset(w, h, -ox * w, -oy * h, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
const light = (x, y, z, i, env, sh, col = '#fff', rimI = 1) => { sun.position.set(x, y, z); sun.target.position.set(0, 1, 0); sun.intensity = i; S.environmentIntensity = env; floor.material.opacity = sh; floor.material.color.set(col); rim.intensity = rimI; };
const WORLD = [roller.root, car.root, facG, walG, plyG, opaG, proG, metG, dorG, staG, rt], only = (...g) => { for (const o of WORLD) o.visible = g.includes(o); };
const base = o => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); };
let mx = 0, my = 0, mxs = 0, mys = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });

/* ---------- разделы со сборкой: общий ход прокрутки и подписи ---------- */
const v3 = V(0, 0), asm = (id, setup, pose) => { const sec = $(id), st = { li: [...sec.querySelectorAll('.labels li')], p: -1 };
  return { el: sec.querySelector('.view'), sec, draw(q, t, dt, w, h) {
    st.p = st.p < 0 || calm ? q : damp(st.p, q, 9, dt); const p = st.p, e = ss(.09, .27, p) * (1 - ss(.47, .6, p)), f = ss(.6, .84, p), s = p < .15 ? 'a' : p < .56 ? 'b' : 'c';
    if (sec.dataset.s !== s) sec.dataset.s = s;
    mxs = damp(mxs, calm ? 0 : mx, 4, dt); mys = damp(mys, calm ? 0 : my, 4, dt);
    setup(); const port = w / h < .95, L = pose({ e, f, t, p, w, h, port }); cam.updateMatrixWorld();
    st.li.forEach((n, i) => { const a = L[i], o = n.dataset.f ? ss(.85, 1, f) : ss(.75, 1, e); n.style.opacity = o; if (!a || o < .01) return; v3.copy(a).project(cam); const X = (v3.x + 1) / 2 * w, sp = n.firstElementChild; if (n.dataset.d !== 'r') { const hw = (n.hw ||= sp.offsetWidth) / 2 + 8; sp.style.marginLeft = clamp(X, hw, w - hw) - X + 'px'; } n.style.transform = `translate(${X.toFixed(1)}px,${((1 - v3.y) / 2 * h).toFixed(1)}px)`; });
  } }; };
const mixF = (a, b, k) => { const o = {}; for (const n of ['az', 'el', 'w', 'wp', 'h', 'use']) o[n] = lerp(a[n], b[n], k); o.t = a.t.clone().lerp(b.t, k); for (const n of ['o', 'op']) o[n] = [lerp(a[n][0], b[n][0], k), lerp(a[n][1], b[n][1], k)]; return o; };
const camera = (A, B, C, e, f, w, h) => { const c = f > 0 ? mixF(A, C, f) : mixF(A, B, e); c.az += mxs * .22; c.el += mys * -.1; frame(c, w, h); };

const acts = [
  asm('fasad', () => { only(facG); light(-3, 6, -8, 2.7, .7, .12, '#000', .8); blob.material.opacity = 0; floor.visible = false; }, ({ e, f, w, h, port }) => {
    fc.forEach((o, i) => { o.position.z = lerp(FZ0[i], FZ1[i], e); }); one.rotation.set(0, 0, 0);
    fwall.visible = fglass.visible = f > .001; fwall.position.set(FW + .012, 0, lerp(3.2, .15, ss(0, .45, f))); fglass.position.set(2 * (FW + .012), (FH + .018) * .5, lerp(3.4, .02, ss(0, .45, f)));
    fcells.forEach(m => { const u = m.userData, k = ss(.18 + u.d * .45, .5 + u.d * .5, f); m.visible = k > .001; m.position.set(u.x, u.y + (1 - k) * .25, -(1 - k) * 2.1); m.rotation.set((1 - k) * .4, (1 - k) * -.6, 0); });
    camera({ t: V(0, 0), az: .72, el: .2, w: 2.0, wp: 1.7, h: 1.05, use: .72, o: [0, 0], op: [0, 0] }, { t: V(0, 0, 0), az: 1.02, el: .16, w: 2.7, wp: 2.35, h: 1.5, use: .86, o: [0, 0], op: [0, 0] }, { t: V(FW + .012, 0), az: .42, el: .04, w: 5.6, wp: 3.9, h: 3.7, use: .84, o: [0, 0], op: [0, 0] }, e, f, w, h);
    const z = FZ1.map((v, i) => lerp(FZ0[i], v, e)), y = FH / 2; return [V(0, y, z[0]), V(0, -y, z[1]), V(0, y, z[2]), V(0, -y, z[3])];
  }),
  asm('steny', () => { only(walG); light(-4, 7, -9, 2.5, .62, .14, '#000', .7); blob.material.opacity = 0; floor.visible = true; floor.position.y = -1.42; }, ({ e, f, w, h, port }) => {
    wp.forEach((o, i) => { o.position.z = lerp(WZ0[i], WZ1[i], e); }); wp[0].visible = e > .01; wpr[0].position.x = -PW / 2 - .01 - e * .12; wpr[1].position.x = PW / 2 + .01 + e * .12;
    wwall.visible = f > .001; wwall.position.set(.6, .12, lerp(4, .13, ss(0, .4, f)));
    wcells.forEach(({ m, q, i, x }, n) => { const d = Math.abs(i) * .13, k = ss(.12 + d, .5 + d, f), k2 = ss(.3 + d, .62 + d, f); m.visible = k > .001; m.position.set(x, 0, -(1 - k) * 4.5); m.rotation.y = (1 - k) * -.9; q.visible = k2 > .001; q.position.set(x + Math.sign(i) * (PW / 2 + .01), (1 - k2) * 3.4, 0); });
    camera({ t: V(0, 0), az: .62, el: .1, w: 2.4, wp: 2.6, h: 3.3, use: .72, o: [0, 0], op: [0, 0] }, { t: V(0, 0, -.2), az: .98, el: .1, w: 3.7, wp: 3.7, h: 3.9, use: .86, o: [0, 0], op: [0, 0] }, { t: V(.6, .05), az: .26, el: .05, w: 7.9, wp: 4.0, h: 3.5, use: .96, o: [0, 0], op: [0, 0] }, e, f, w, h);
    const z = WZ1.map((v, i) => lerp(WZ0[i], v, e)), y = PH / 2; return [V(0, y, z[0]), V(0, -y, z[1]), V(0, y, z[2]), V(PW / 2 + .1, -y, z[3])];
  }),
  asm('fanera', () => { only(plyG); light(-4, 11, -7, 2.7, .66, .16, '#000', .8); blob.material.opacity = 0; floor.visible = true; floor.position.y = 0; }, ({ e, f, t, w, h, port }) => {
    let y = .02; const top = f > 0 ? f * 14 * .172 : 0; plies.forEach((m, i) => { const k = ss(i / 30, .5 + i / 30, e); const c0 = .02 + i * PT; m.position.set(0, top + (f > 0 ? ss(0, .3, f) * .5 * (1 - ss(.55, 1, f)) : 0) + lerp(c0, .06 + i * .128, k), 0); m.rotation.y = 0; });
    pack.forEach((m, i) => { const d = i / 14 * .5, k = ss(d, d + .4, f); m.visible = k > .001; m.position.set((1 - k) * -5.5, .09 + i * .172, ((i * 7) % 5 - 2) * .006 * k); m.rotation.y = (1 - k) * .3; });
    camera({ t: V(0, .1), az: .55, el: .42, w: 3.4, wp: 3.1, h: 1.9, use: .72, o: [0, 0], op: [0, 0] }, { t: V(0, .98), az: .66, el: .24, w: 3.6, wp: 3.3, h: 2.9, use: .74, o: [-.06, 0], op: [0, -.03] }, { t: V(0, 1.2), az: .62, el: .26, w: 4.4, wp: 3.6, h: 3.7, use: .8, o: [0, 0], op: [0, 0] }, e, f, w, h);
    const Y = i => plies[i].position.y; return port ? [V(-.4, Y(14), -PD / 2), V(0, Y(9), -PD / 2), V(0, Y(4), -PD / 2), V(.4, Y(0), -PD / 2)] : [14, 10, 5, 0].map(i => V(-PL / 2, Y(i), -PD / 2));
  }),
  asm('opalubka', () => { only(opaG); light(-3.5, 8, -9, 3.2, .8, .18, '#000', .9); blob.material.opacity = 0; floor.visible = true; floor.position.y = 0; }, ({ e, f, w, h }) => {
    // крупно два щита: первый разбирается на раму, фанеру и крепёж
    const { g, fr, pl, nu } = opF[1]; fr.position.z = -e * .5; pl.position.z = .017 + e * .75; nu.position.z = -e * 1.0; g.position.set(0, 0, 0); opF[2].g.position.set(-OW - e * .75, 0, 0);
    const on = f > .001, a = ss(0, .28, f), c = ss(.12, .42, f), b = ss(.38, .66, f), o = ss(.7, .98, f);
    opF[0].g.visible = on && a > .001; opF[0].g.position.set(OW + (1 - a) * 4 + o * .25, 0, -o * 1.15); opF[0].g.rotation.y = o * .32;
    opB.forEach((s, i) => { const k = ss(.1 + i * .05, .34 + i * .05, f); s.g.visible = on && k > .001; s.g.rotation.y = PI; s.g.position.set(opX(i), 0, opT + (1 - k) * 4); });
    locks[0].position.set(-OW / 2 - e * .2, 0, -e * .95); locks[1].visible = on && c > .001 && o < .05; locks[1].position.set(OW / 2, 0, -(1 - c) * 2);
    beton.visible = b > .001; beton.scale.y = Math.max(.001, b * 2.3); beton.position.set(0, 0, .034 + .12);
    camera({ t: V(-.6, 1.2), az: .5, el: .12, w: 2.9, wp: 2.8, h: 2.8, use: .78, o: [0, 0], op: [0, 0] }, { t: V(-.55, 1.2, 0), az: .82, el: .16, w: 4.2, wp: 3.9, h: 3.35, use: .86, o: [0, 0], op: [0, 0] }, { t: V(.25, 1.02, -.1), az: .72, el: .34, w: 5, wp: 4.7, h: 4.1, use: .9, o: [0, 0], op: [0, 0] }, e, f, w, h);
    return [V(.1, OH, -.05 - e * .5), V(.1, OH, .017 + e * .75), V(.28, RIB[0], -OD - e), V(-OW / 2 - e * .2, .48, -OD - e * .95), V(OW, 2.3, .1)];
  }),
  asm('profili', () => { only(proG); light(-5, 9, -8, 2.6, .8, .16, '#000', .9); blob.material.opacity = 0; floor.visible = true; floor.position.y = -LN / 2 - .02; }, ({ e, f, w, h }) => {
    const g = ss(0, .42, f), off = f > .001, out = e * .62; prA.visible = prB.visible = prC.visible = g < .99;
    prA.position.set(out + g * 6, 0, 0); prB.position.set(0, 0, out + g * 6); prC.position.set(-e * .42, e * .3 - g * 5, -e * .42);
    KIND.forEach((o, i) => { const k = ss(.3 + i * .09, .62 + i * .09, f); o.visible = off && k > .001; o.position.set((2 - i) * 1.25, 0, (1 - k) * 5); o.rotation.y = .5 - (1 - k) * 2.6; });
    camera({ t: V(.35, 0, .35), az: -.74, el: .5, w: 3.4, wp: 3.2, h: 2.7, use: .72, o: [0, 0], op: [0, 0] }, { t: V(.55, .05, .55), az: -.74, el: .56, w: 4.4, wp: 4.1, h: 3.3, use: .78, o: [0, 0], op: [0, 0] }, { t: V(0, -.05, 0), az: 0, el: .5, w: 6.4, wp: 6.2, h: 3.3, use: .86, o: [0, 0], op: [0, 0] }, e, f, w, h);
    return [V(1.4 + out, LN / 2, .08), V(-e * .42 + .1, LN / 2 + e * .3, -e * .42 + .1), V(.08, LN / 2, 1.4 + out), ...KIND.map((_, i) => V((2 - i) * 1.25, -LN / 2, -.2))];
  }),
  asm('metall', () => { only(metG); light(-5, 9, -8, 2.6, .85, .2, '#000', .9); blob.material.opacity = 0; floor.visible = true; floor.position.y = 0; }, ({ e, f, w, h }) => {
    const g = ss(0, .3, f), big = f > .02; metOne.visible = g < .995; const k0 = lerp(1, .1, g); metOne.scale.setScalar(k0); metOne.position.set(studs[2].userData.x * g, 0, 0);
    stud.position.set(0, 1.07 + e * .75, 0); track.position.set(0, .01, 0);
    tracks.forEach((o, i) => { const k = ss(.18 + i * .06, .42 + i * .06, f); o.visible = big && k > .001; o.position.x = (1 - k) * (i ? -5 : 5); });
    studs.forEach((o, i) => { const d = Math.abs(i - 2) * .05, k = ss(.24 + d, .5 + d, f); o.visible = big && k > .001; o.position.y = FH2 / 2 + (1 - k) * 3.4; });
    boards.forEach((o, i) => { const k = ss(.62 + i * .12, .86 + i * .12, f); o.visible = k > .001; o.position.set(o.userData.x, FH2 / 2, -.024 - (1 - k) * 2.6); o.rotation.y = (1 - k) * .5; });
    camera({ t: V(0, 1.05, 0), az: .62, el: .3, w: 2.9, wp: 2.8, h: 2.5, use: .72, o: [0, 0], op: [0, 0] }, { t: V(0, 1.42, 0), az: .5, el: .34, w: 3.3, wp: 3.1, h: 3.3, use: .74, o: [0, 0], op: [0, 0] }, { t: V(0, 1.3, 0), az: .5, el: .16, w: 4.2, wp: 3.9, h: 3.1, use: .8, o: [0, 0], op: [0, 0] }, e, f, w, h);
    return [V(-.3, 1.9 + e * .3, -.135), V(-.75, 0, -.15), V(-studs[1].userData.x * -1, 0, 0)];
  }),
  asm('dveri', () => { only(dorG); light(-4, 7, -8, 2.6, .8, .2, '#000', .9); blob.material.opacity = 0; floor.visible = true; floor.position.y = 0; }, ({ e, f, w, h }) => {
    dFrame.position.z = e * .95; const op = ss(.42, 1, f); leaves.forEach(({ piv, b, pl, s }) => { piv.position.set(s * (LW + e * .16), 0, 0); piv.rotation.y = s * op * 1.32; pl.position.z = -.09 - e * .62; }); dLock.position.set(-.345, 1.18, -.075 - e * .62);
    const k = ss(0, .4, f); dWall.visible = k > .001; dWall.position.z = (1 - k) * 5;
    camera({ t: V(0, 1.2), az: .4, el: .06, w: 2.6, wp: 2.6, h: 2.6, use: .7, o: [0, 0], op: [0, 0] }, { t: V(0, 1.2, .1), az: .78, el: .1, w: 3.7, wp: 3.4, h: 2.9, use: .84, o: [0, 0], op: [0, 0] }, { t: V(0, 1.3), az: .26, el: .06, w: 3.2, wp: 2.9, h: 2.45, use: .86, o: [0, 0], op: [0, 0] }, e, f, w, h);
    return [V(.3, DH + .13, .95 * e), V(LW + .16 * e - .4, .02, -.03), V(-.33 - .16 * e, 1.12, -.09 - .62 * e), V(.03 + .16 * e, 1.08, -.075 - .62 * e)];
  }),
  asm('lestnica', () => { only(staG); light(-6, 11, -6, 2.6, .78, .2, '#000', .9); blob.material.opacity = 0; floor.visible = true; floor.position.y = 0; }, ({ e, f, t, w, h }) => {
    rOut.position.set(-e * 2.5, 0, 0); rIn.position.set(e * 1.75, 0, 0); stepsG.forEach((g, i) => { const { y } = g.userData, k = f > 0 ? Math.sin(sat((f - .1 - i / N * .55) / .3) * PI) : 0; g.position.y = y + k * .22; });
    staG.rotation.y = 0; const o = -.375 * e;
    camera({ t: V(0, 1.85), az: .5, el: .12, w: 3, wp: 3, h: 4.2, use: .72, o: [0, 0], op: [0, 0] }, { t: V(o, 1.85, 0), az: .22, el: .16, w: 6.4, wp: 6.2, h: 4.3, use: .9, o: [0, 0], op: [0, 0] }, { t: V(0, 1.9), az: 2.5, el: .72, w: 3.3, wp: 3.2, h: 4.2, use: .8, o: [0, 0], op: [0, 0] }, e, f, w, h);
    return [V(1.75 * e, 0, -.3), V(0, 0, -1.1), V(-2.5 * e, 0, -1.1)];
  }),
  { el: $('route').querySelector('.view'), sec: $('route'), draw(p, t, dt, w, h) {
    only(roller.root, car.root, rt); floor.position.y = 0; base(roller.root); const x = lerp(0, TOTAL, p), sway = calm ? 0 : Math.sin(x * .9) * .008;
    land.position.x = -x; sl.position.x = -(x % .6); car.roll(x / .475); car.root.rotation.x = cargo.rotation.x = sway; roller.root.position.set(-3.4, 1.3, 0); roller.root.rotation.x = sway; roller.roll(0);
    light(7, 15, -11, 2.8, .7, 0, '#000', .8); blob.material.opacity = 0; S.fog = new THREE.Fog('#f5f6f8', 34, 120);
    flakes.material.opacity = ss(.5, .75, p) * .95; if (!calm) { const a = flakes.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1 + i % 5 * .2), q = a.getX(i) - dt * .6; if (y < -.5) y += 14; if (q < -15) q += 30; a.setXY(i, q, y); } a.needsUpdate = true; }
    frame({ t: V(0, 2.3), az: lerp(-.42, .4, p), el: lerp(.1, .06, p), w: 15.5, wp: 15.2, h: 8.6, use: .8, o: [0, 0], op: [0, 0] }, w, h);
  }, after() { S.fog = null; } },
];
{ const rd = acts.at(-1).draw; acts.at(-1).draw = (...a) => { floor.visible = true; rd(...a); }; }

const prog = sec => { const r = sec.getBoundingClientRect(), pin = sec.querySelector('.pin'); return sat((parseFloat(getComputedStyle(pin).top) - r.top) / Math.max(1, r.height - pin.offsetHeight)); };
let W = 0, H = 0; const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w !== W || h !== H) { R.setSize(W = w, H = h, false); } };
let last = 0, clock = 0;
const tick = now => {
  const dt = clamp((now - last) / 1000 || .016, 0, .05); last = now; clock += dt; size(); const T0 = cv.getBoundingClientRect().top;
  R.setScissorTest(false); R.clear(); R.setScissorTest(true);
  for (const a of acts) {
    const q = a.el.getBoundingClientRect(), r = { left: q.left, width: q.width, height: q.height, top: q.top - T0, bottom: q.bottom - T0 }, top = Math.max(0, r.top), bot = Math.min(H, r.bottom); if (bot - top < 2 || a.skip?.()) continue;
    const p = a.sec ? prog(a.sec) : 0;
    R.setScissor(r.left, H - bot, r.width, bot - top);
    R.setViewport(r.left, H - r.bottom, r.width, r.height);
    if (a.bg !== 0) { R.setClearColor('#f5f6f8', 1); R.clear(); R.setClearColor(0, 0); } a.draw(p, clock, dt, r.width, r.height, r); R.clearDepth(); R.render(S, cam); a.after?.();
  }
  if (!cv.classList.contains('on')) cv.classList.add('on');
};
R.setAnimationLoop(tick); self.__stop = () => R.setAnimationLoop(null); self.__tick = tick; self.__info = R.info;
