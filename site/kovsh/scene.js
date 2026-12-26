// Одна сцена, четыре мира. Каждый раздел страницы — окно в свой мир: камера, свет и поза задаются перед отрисовкой окна.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeExcavator, makeFlatcar, std, V, box } from './models.js';

const $ = i => document.getElementById(i), { lerp, clamp } = THREE.MathUtils, sat = x => clamp(x, 0, 1), ss = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(innerWidth, innerHeight) < 700;

await Promise.race([document.fonts.load('92px "Dela Gothic One"', 'БОЛЬШОЙ КОВШ'), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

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

const ex = makeExcavator(), car = makeFlatcar();
S.add(ex.root, car.root);
const setPaint = (o, c) => { for (const k in o.P) o.P[k].color.set(c); };
const YEL = new THREE.Color('#2fb3a6'), RED = new THREE.Color('#d9dcda'), tmp = new THREE.Color();

/* ---------- карьер на первом экране ---------- */
const heroG = new THREE.Group(); S.add(heroG);
const clay = std('#b9b2a6', 1, 0);
{ const g = new THREE.PlaneGeometry(13, 11, 110, 90).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x / 4.6, z / 4.2), n = Math.sin(x * 2.1 + z) * .12 + Math.sin(z * 3.3 - x * 1.7) * .09 + Math.sin(x * 6.1 + z * 5.3) * .035; p.setY(i, 2.1 * Math.max(0, 1 - d) ** 1.25 + (d < 1 ? n * (1 - d) * 1.8 : 0) - .03); } { const ix = [...g.index.array], ok = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].some(k => p.getY(ix[i + k]) > 0)) ok.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(ok); } g.computeVertexNormals(); const m = new THREE.Mesh(g, clay); m.position.set(9, 0, 1.4); m.scale.set(.74, .9, .74); m.castShadow = m.receiveShadow = true; heroG.add(m); }
const NC = 70, clods = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.09, 0), clay, NC); clods.castShadow = true; clods.frustumCulled = false; heroG.add(clods);
const cl = Array.from({ length: NC }, (_, i) => ({ p: V(9 + Math.sin(i * 7) * 4, .04, Math.cos(i * 5) * 3.6), v: V(0, 0), s: .5 + (i * 37 % 10) / 8, live: 0 })); let ci = 0; const o3 = new THREE.Object3D();
const stepClods = dt => { cl.forEach((c, i) => { if (c.live) { c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt); if (c.p.y < .05) { c.p.y = .05; c.live = 0; } } o3.position.copy(c.p); o3.scale.setScalar(c.s); o3.rotation.set(c.p.y * 3 + i, i, c.p.x * 2); o3.updateMatrix(); clods.setMatrixAt(i, o3.matrix); }); clods.instanceMatrix.needsUpdate = true; };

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

/* ---------- ночь ---------- */
const nt = new THREE.Group(); S.add(nt);
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.2, '#fff'); g.addColorStop(.23, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
const dots = Array.from({ length: 7 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: '#16191a', depthTest: false, transparent: true, fog: false })); s.renderOrder = 9; nt.add(s); return s; });
const lines = Array.from({ length: 7 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 8).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#16191a', depthTest: false, transparent: true, fog: false })); m.renderOrder = 8; nt.add(m); return m; });

/* ---------- камера: направление, ширина и высота кадра в метрах, сдвиг кадра ---------- */
const frame = (c, w, h) => {
  const asp = w / h, port = asp < .95, th = Math.tan(cam.fov * Math.PI / 360), W = port && c.wp ? c.wp : c.w, use = port ? .96 : c.use || .66;
  const d = Math.max((c.h || 6) / 2 / th / (port ? .52 : .84), W / 2 / (th * asp * use));
  cam.aspect = asp; cam.position.set(Math.sin(c.az) * Math.cos(c.el), Math.sin(c.el), -Math.cos(c.az) * Math.cos(c.el)).multiplyScalar(d).add(c.t); cam.lookAt(c.t);
  const [ox, oy] = port ? c.op || [0, 0] : c.o || [0, 0]; cam.setViewOffset(w, h, -ox * w, -oy * h, w, h); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
};
const light = (x, y, z, i, env, sh, col = '#fff', rimI = 1) => { sun.position.set(x, y, z); sun.target.position.set(0, 1, 0); sun.intensity = i; S.environmentIntensity = env; floor.material.opacity = sh; floor.material.color.set(col); rim.intensity = rimI; };
const only = (...g) => { for (const o of [ex.root, car.root, heroG, rt, nt]) o.visible = g.includes(o); };
const base = o => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); };

/* ---------- первый экран: цикл копания или управление указателем ---------- */
const KEY = [[0, 7.0, 3.3, -62, 0, 0], [1.3, 7.3, 2.1, -72, 0, 0], [3.0, 5.6, 1.75, -112, 0, .5], [4.2, 4.8, 2.5, -178, 0, 1], [5.6, 5.4, 4.3, -188, 0, 1], [7.2, 6.0, 4.5, -186, .62, 1], [8.3, 6.5, 4.3, -78, .66, 0], [9.2, 6.5, 4.3, -72, .6, 0], [10.6, 7.0, 3.3, -62, 0, 0]];
const cyc = t => { t %= 10.6; let i = 0; while (KEY[i + 1][0] < t) i++; const a = KEY[i], b = KEY[i + 1], k = ss(a[0], b[0], t); return a.map((v, j) => lerp(v, b[j], k)); };
const cur = { x: 7, y: 3.3, k: -62, swing: 0, load: 0 }, ptr = { on: 0, x: 0, y: 0 }, ray = new THREE.Raycaster(), pl = new THREE.Plane(V(0, 0, 1), 0), hit = V(0, 0), v2 = new THREE.Vector2();
const hero = $('hero'), setPtr = e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = 3.2; };
hero.addEventListener('pointermove', e => e.pointerType === 'mouse' && setPtr(e)); hero.addEventListener('pointerdown', setPtr);

const focus = { under: { t: V(0, .7), az: .5, el: .12, w: 8.2, h: 4.6 }, engine: { t: V(-1.3, 2.5), az: -1.02, el: .4, w: 6.2, h: 4.4 }, hydro: { t: V(3.2, 4.6), az: .2, el: .06, w: 9, h: 6 }, boom: { t: V(4.6, 4.7), az: .42, el: -.02, w: 9.5, h: 6 }, bucket: { t: V(8.3, 2.1), az: .95, el: .16, w: 5.5, h: 4 } };
const wide = { t: V(2.4, 2.9), az: .42, el: .13, w: 14, h: 7.5 }, arts = [...document.querySelectorAll('#check article')], F = { ...wide, t: wide.t.clone() }, lit = {}, dp = {};

const acts = [
  { el: hero, draw(p, t, dt, w, h) {
    only(ex.root, heroG); base(ex.root); setPaint(ex, YEL); light(5, 15, -9, 2.9, .65, .2, '#000', 1.2); blob.material.opacity = .4; blob.scale.set(6.4, 1, 5); blob.position.set(0, .012, 0);
    frame({ t: V(3.7, 2.7), az: .34, el: .075, w: 14.6, wp: 13, h: 7.3, use: .8, o: [.09, .15], op: [.0, .07] }, w, h);
    let q; if (ptr.on > 0) { ptr.on -= dt; ray.setFromCamera(v2.set(ptr.x / w * 2 - 1, 1 - ptr.y / h * 2), cam); if (ray.ray.intersectPlane(pl, hit)) { const lo = clamp((7.5 - hit.x) / 4, 0, 1); q = [0, clamp(hit.x + .2, 3.8, 8), clamp(hit.y + .7, 1.75, 7.4), lerp(-72, -165, lo), 0, 0]; } }
    q ||= cyc(calm ? 5.6 : t); const k = ptr.on > 0 ? 5 : 7;
    cur.x = damp(cur.x, q[1], k, dt); cur.y = damp(cur.y, q[2], k, dt); cur.k = damp(cur.k, q[3], k, dt); cur.swing = damp(cur.swing, q[4], k, dt);
    if (q[5] < cur.load - .1 && cur.load > .15 && !calm) for (let i = 0; i < 2; i++) { const c = cl[ci++ % NC]; c.p.copy(ex.tip()); c.p.x += rnd() * .6 - .3; c.p.z += rnd() * .9 - .4; c.v.set(rnd() * .6 - .3, -.5, rnd() * .6 - .3); c.live = 1; }
    cur.load = damp(cur.load, q[5], 5, dt); ex.soil.material.color.set('#b9b2a6');
    ex.pose({ ...cur, k: cur.k * Math.PI / 180 }); stepClods(dt);
  } },
  { el: $('check'), draw(p, t, dt, w, h) {
    only(ex.root); base(ex.root); light(6, 14, -10, 2.7, .65, .15, '#000', 1.6); blob.material.opacity = .38; blob.scale.set(6.4, 1, 5); blob.position.set(0, .012, 0);
    let best = null, bd = .62; for (const a of arts) { const r = a.getBoundingClientRect(), d = Math.abs((r.top + r.height / 2) / h - .5); if (d < bd) { bd = d; best = a.dataset.k; } }
    const f = best ? focus[best] : wide, k = calm ? 99 : 3.2; F.t.lerp(f.t, 1 - Math.exp(-k * dt)); for (const n of ['az', 'el', 'w', 'h']) F[n] = damp(F[n], f[n], k, dt);
    const e = ss(.05, .2, p) * (1 - ss(.9, 1, p)), bare = ss(.0, .13, p);
    for (const n in ex.P) { const on = best && (n === best || (best === 'boom' && n === 'stick')); lit[n] = damp(lit[n] || 0, on ? 1 : 0, 5, dt); ex.P[n].color.copy(YEL).lerp(tmp.copy(RED), bare).lerp(YEL, lit[n]); }
    for (const n of ['under', 'engine', 'hydro', 'bucket']) dp[n] = damp(dp[n] || 0, best === n ? e : 0, calm ? 99 : 3.4, dt);
    ex.pose({ x: 6.6, y: 3.0, k: -1.75, swing: 0, e: e * .85, u: dp });
    frame({ ...F, az: F.az + (calm ? 0 : Math.sin(t * .25) * .06), use: .54, o: best ? [.19, .0] : [.1, .17], op: best ? [0, -.17] : [0, .16] }, w, h);
  } },
  { el: $('route'), draw(p, t, dt, w, h) {
    only(ex.root, car.root, rt); base(ex.root); setPaint(ex, YEL); const x = lerp(0, TOTAL, p), sway = calm ? 0 : Math.sin(x * .9) * .008;
    land.position.x = -x; sl.position.x = -(x % .6); car.roll(x / .475); car.root.rotation.x = sway; ex.root.position.set(-1.2, 1.3, 0); ex.root.rotation.x = sway; ex.pose({ x: 6.1, y: 1.7, k: -3.25 });
    light(7, 15, -11, 2.8, .7, 0, '#000', .8); blob.material.opacity = 0; S.fog = new THREE.Fog('#ffffff', 34, 120);
    flakes.material.opacity = ss(.5, .75, p) * .95; if (!calm) { const a = flakes.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * (1 + i % 5 * .2), q = a.getX(i) - dt * .6; if (y < -.5) y += 14; if (q < -15) q += 30; a.setXY(i, q, y); } a.needsUpdate = true; }
    frame({ t: V(.4, 2.3), az: lerp(-.42, .4, p), el: lerp(.1, .06, p), w: 16.5, wp: 11, h: 9, use: .8, o: [0, .085], op: [0, .03] }, w, h);
  }, after() { S.fog = null; } },
  { el: $('order'), draw(p, t, dt, w, h, r) {
    only(ex.root, nt); base(ex.root); setPaint(ex, YEL); light(5, 15, -9, 2.8, .65, .22, '#000', 1); blob.material.opacity = .35; blob.scale.set(6.4, 1, 5); blob.position.set(0, .012, 0);
    ex.pose({ x: 6.9, y: 3.9, k: -2.95 });
    // машина держится за «небо» между заголовком и формой
    const s = $('sky').getBoundingClientRect(), cy = (s.top + s.height / 2) / h - .5; frame({ t: V(3.0, 2.75), az: .16, el: .02, w: 12.6, wp: 12.2, h: 6.4 * h / s.height * .84, use: .9, o: [0, cy], op: [0, cy] }, w, h);
    const d = ex.dipper(), g = calm ? 1 : ss(.95, .35, s.top / h + .1), px = cam.position.distanceTo(cam.position.clone().setZ(0)) * .5;
    dots.forEach((q, i) => { const a = ss(i / 8, i / 8 + .2, g), tw = calm ? 1 : 1 + Math.sin(t * 2 + i * 1.9) * .1; q.position.copy(d[i]); q.scale.setScalar(Math.max(.01, (.95 + (i === 6 ? .35 : 0)) * a * tw)); });
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]].forEach(([a, b], i) => { const m = lines[i], q = ss(i / 8 + .08, i / 8 + .24, g), v = d[b].clone().sub(d[a]); m.visible = q > .01; m.position.copy(d[a]); m.quaternion.setFromUnitVectors(V(0, 1, 0), v.clone().normalize()); m.scale.set(1, v.length() * q, 1); });
  } },
];

let W = 0, H = 0; const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w !== W || h !== H) { R.setSize(W = w, H = h, false); } };
let last = 0, clock = 0;
const tick = now => {
  const dt = clamp((now - last) / 1000 || .016, 0, .05); last = now; clock += dt; size();
  R.setScissorTest(false); R.clear(); R.setScissorTest(true);
  for (const a of acts) {
    const r = a.el.getBoundingClientRect(), top = Math.max(0, r.top), bot = Math.min(H, r.bottom); if (bot - top < 2 || a.skip?.()) continue;
    const p = sat(-r.top / Math.max(1, r.height - innerHeight));
    R.setScissor(a.box ? r.left : 0, H - bot, a.box ? r.width : W, bot - top);
    if (a.box) R.setViewport(r.left, H - r.bottom, r.width, r.height); else R.setViewport(0, 0, W, H);
    a.draw(p, clock, dt, a.box ? r.width : W, a.box ? r.height : H, r); R.clearDepth(); R.render(S, cam); a.after?.();
  }
  if (!cv.classList.contains('on')) cv.classList.add('on');
};
R.setAnimationLoop(tick); self.__stop = () => R.setAnimationLoop(null); self.__tick = tick; self.__info = R.info;
