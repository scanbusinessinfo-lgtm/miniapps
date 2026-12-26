// Процедурные модели: экскаватор, погрузчик, самосвал, платформа. Единицы — метры, +X вперёд, +Y вверх.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
export const paintMat = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, metalness: 0, clearcoat: .7, clearcoatRoughness: .22 });
const std = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
export const M = {
  dark: std('#26272a', .55, .3), black: std('#141416', .75, .1), rubber: std('#1d1d1f', .92, 0),
  steel: std('#7d8084', .42, .85), cast: std('#565a5e', .6, .6), chrome: std('#e8ebee', .1, 1),
  glass: new THREE.MeshPhysicalMaterial({ color: '#16262b', roughness: .05, metalness: .1, transparent: true, opacity: .62, clearcoat: 1 }),
  lamp: new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff4d8', emissiveIntensity: .9 }),
  red: std('#b3201a', .4, 0), seat: std('#34353a', .9, 0),
};

/* ---------- геометрические помощники ---------- */
const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
};
const box = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (r, h, s = 28, r2 = r) => new THREE.CylinderGeometry(r2, r, h, s);
const ext = (shape, depth, b = .02) => {
  if (Array.isArray(shape)) shape = new THREE.Shape(shape.map(p => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 20 });
  g.translate(0, 0, -(depth - 2 * b) / 2); return g;
};
const tube = (pts, r = .025, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .25), n, r, 8);
// балка с переменной толщиной вдоль кривой
const beam = (curve, th, n = 36) => {
  const a = [], b = [];
  for (let i = 0; i <= n; i++) {
    const s = i / n, p = curve.getPoint(s), t = curve.getTangent(s), h = th(s);
    a.push([p.x - t.y * h, p.y + t.x * h]); b.unshift([p.x + t.y * h, p.y - t.x * h]);
  }
  return [...a, ...b];
};
// сливаем неподвижные детали группы по материалам — меньше вызовов отрисовки
const fuse = g => {
  const by = new Map();
  for (const m of [...g.children]) {
    if (!m.isMesh || m.isInstancedMesh || m.userData.keep) continue;
    m.updateMatrix();
    let q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    q.applyMatrix4(m.matrix);
    if (!by.has(m.material)) by.set(m.material, []);
    by.get(m.material).push(q); g.remove(m);
  }
  for (const [mat, list] of by) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.castShadow = mat !== M.glass; m.receiveShadow = true; g.add(m); }
  return g;
};
const grp = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

const aim = (o, a, b) => { o.position.copy(a); o.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); return a.distanceTo(b); };
// гидроцилиндр: гильза у точки A, хромированный шток у точки B
const ram = (parent, r, lb, lr, mat) => {
  const g = grp(parent), rod = grp(g);
  add(g, cyl(r, lb), mat, 0, lb / 2); add(g, cyl(r * 1.18, .1), M.dark, 0, lb); add(g, cyl(r * 1.1, .06), M.dark, 0, .12);
  add(g, cyl(r * 1.15, r * 2.4), M.dark, 0, 0, 0, Math.PI / 2);
  add(rod, cyl(r * .52, lr), M.chrome, 0, -lr / 2); add(rod, cyl(r * .95, r * 2.4), M.dark, 0, 0, 0, Math.PI / 2);
  fuse(g); fuse(rod);
  return { set(a, b, u = 0) { rod.position.y = aim(g, a, b) + u; } };
};
const stick2 = (parent, geo, mat) => { const m = add(parent, geo, mat); m.castShadow = true; return { set(a, b) { m.scale.y = aim(m, a, b); } }; };
const at = (from, to, x, y, z) => to.worldToLocal(from.localToWorld(V(x, y, z)));

const decalMat = (text, color, font = 'Dela Gothic One') => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
  const x = c.getContext('2d'); x.fillStyle = color; x.font = `92px "${font}", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, 68, 1010);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 });
};
const decal = (g, mat, w, x, y, z, ry, rz = 0) => {
  const h = grp(g, x, y, z); h.rotation.z = rz;
  const m = add(h, new THREE.PlaneGeometry(w, w / 8), mat, 0, 0, 0, 0, ry); m.receiveShadow = true; return m;
};

/* ---------- колесо ---------- */
const wheelCache = {};
const wheel = (parent, R, W, rimMat, x, y, z, side, lugs = 22, deep = .06) => {
  const g = grp(parent, x, y, z), key = [R, W, lugs].join();
  if (!wheelCache[key]) {
    const r = R * .58, h = W / 2, p = [[r, -h * .8], [r * 1.12, -h * .95], [R * .86, -h], [R * .95, -h * .9], [R - deep, -h * .72], [R - deep, h * .72], [R * .95, h * .9], [R * .86, h], [r * 1.12, h * .95], [r, h * .8]].map(q => new THREE.Vector2(...q));
    const tyre = new THREE.LatheGeometry(p, 56).rotateX(Math.PI / 2).toNonIndexed(), list = [tyre];
    for (let i = 0; i < lugs * 2; i++) {
      const s = i % 2 ? 1 : -1, b = new THREE.BoxGeometry(R * .11, deep * 1.5, W * .55).toNonIndexed();
      b.rotateY(s * .42); b.translate(0, R - deep * .7, s * W * .24); b.rotateZ(i / lugs * Math.PI); list.push(b);
    }
    list.forEach(q => q.deleteAttribute('uv')); wheelCache[key] = mergeGeometries(list);
  }
  add(g, wheelCache[key], M.rubber);
  const r = R * .6, f = side * W * .5;
  add(g, new THREE.CylinderGeometry(r, r, W * .82, 40, 1, true).rotateX(Math.PI / 2), rimMat);
  add(g, new THREE.CylinderGeometry(r * .99, r * .6, W * .22, 40).rotateX(side * -Math.PI / 2), rimMat, 0, 0, f * .35);
  add(g, new THREE.TorusGeometry(r, R * .03, 8, 48), rimMat, 0, 0, f * .8);
  add(g, cyl(R * .2, W * .3, 24).rotateX(Math.PI / 2), M.dark, 0, 0, f * .6);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; add(g, cyl(R * .03, .05, 6).rotateX(Math.PI / 2), M.steel, Math.cos(a) * R * .33, Math.sin(a) * R * .33, f * .62); }
  return fuse(g);
};

/* ---------- кабина ---------- */
const cabin = (g, L, H, W, frame, slope = .22) => {
  const o = [[-L / 2, 0], [L / 2, 0], [L / 2 + .02, H * .42], [L / 2 - slope, H - .06], [L / 2 - slope - .1, H], [-L / 2 + .06, H], [-L / 2, H - .08]];
  const s = new THREE.Shape(o.map(p => new THREE.Vector2(...p)));
  const hole = pts => s.holes.push(new THREE.Path(pts.map(p => new THREE.Vector2(...p))));
  const e = .075, mid = -L * .12;
  hole([[mid + e / 2, .16], [L / 2 - e, .16], [L / 2 - e, H * .42], [L / 2 - slope - e, H - .16], [mid + e / 2, H - .16]]);
  hole([[-L / 2 + e, H * .4], [mid - e / 2, H * .4], [mid - e / 2, H - .16], [-L / 2 + e, H - .16]]);
  for (const z of [-1, 1]) add(g, ext(s, .07, .012), frame, 0, 0, z * (W / 2 - .035));
  const inner = o.map(([x, y]) => [x * .955, .05 + y * .94]);
  add(g, ext(inner, W - .1, 0), M.glass);
  add(g, box(L - slope + .02, .1, W + .04, .04), frame, -slope / 2, H + .01);
  add(g, box(L, .1, W, .02), frame, 0, .05); add(g, box(.06, H * .4, W - .05), frame, -L / 2 + .03, H * .2);
  add(g, box(.06, .08, W), frame, L / 2, H * .13);
  add(g, box(.5, .12, .5, .05), M.seat, -.12, .55); add(g, box(.13, .72, .48, .06), M.seat, -.38, .92); add(g, box(.1, .2, .28, .05), M.seat, -.4, 1.38);
  for (const z of [-.33, .33]) { add(g, cyl(.018, .3, 8), M.black, .18, .72, z); add(g, new THREE.SphereGeometry(.035, 10, 8), M.black, .18, .88, z); }
  add(g, box(.05, .3, .26), M.black, L / 2 - .2, .85, W / 2 - .2);
  add(g, box(.09, .03, .3), M.black, .1, H * .5, -W / 2 - .015);
};

/* ================= ЭКСКАВАТОР ================= */
export function makeExcavator() {
  const L1 = 5.6, L2 = 2.9, FOOT = V(.42, .78);
  const root = new THREE.Group();
  const P = Object.fromEntries(['under', 'house', 'boom', 'stick', 'bucket', 'hydro', 'cab', 'engine'].map(k => [k, paintMat('#f2a900')]));
  /* ходовая */
  const under = grp(root), y0 = .5, rT = .4, half = 1.72;
  add(under, box(1.7, .4, 1.9, .08), P.under, 0, .72); add(under, cyl(.78, .16, 48), M.dark, 0, .95);
  for (const s of [-1, 1]) for (const x of [-1, 1]) add(under, box(1.5, .3, .42, .06), P.under, x * .75, .62, s * .85, 0, x * s * -.5);
  const deep = [], piece = (k, par, dx, dy, dz) => { const g = grp(par); deep.push({ k, g, d: V(dx, dy, dz) }); return g; };
  for (const s of [-1, 1]) {
    const z = s * 1.2, rol = piece('under', under, 0, -.02, s * .75), idl = piece('under', under, .95, 0, s * .2), spk = piece('under', under, -.95, 0, s * .2);
    add(under, ext([[-1.5, -.17], [1.5, -.17], [1.62, 0], [1.4, .15], [-1.4, .15], [-1.62, 0]], .34, .03), P.under, 0, y0, z);
    for (let i = 0; i < 8; i++) { add(rol, cyl(.105, .44, 20), M.cast, -1.26 + i * .36, .22, z, Math.PI / 2); add(rol, cyl(.05, .5, 12), M.steel, -1.26 + i * .36, .22, z, Math.PI / 2); }
    for (const x of [-.7, .7]) add(under, cyl(.075, .4, 16), M.cast, x, .8, z, Math.PI / 2);
    add(idl, cyl(.33, .16, 36), P.under, half, y0, z, Math.PI / 2); add(idl, cyl(.13, .42, 20), M.dark, half, y0, z, Math.PI / 2);
    const sp = new THREE.Shape(); for (let i = 0; i <= 88; i++) { const a = i / 88 * Math.PI * 2, r = .32 + .045 * Math.sign(Math.sin(a * 22)); sp[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    add(spk, ext(sp, .1, .01), M.cast, -half, y0, z); add(spk, cyl(.2, .4, 28), P.under, -half, y0, z, Math.PI / 2);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; add(spk, cyl(.02, .44, 6), M.steel, -half + Math.cos(a) * .15, y0 + Math.sin(a) * .15, z, Math.PI / 2); }
    fuse(rol); fuse(idl); fuse(spk);
  }
  fuse(under);
  const N = 46, arc = Math.PI * rT, len = 4 * half + 2 * arc;
  const shoe = mergeGeometries([new THREE.BoxGeometry(.196, .035, .6), new THREE.BoxGeometry(.028, .06, .6).translate(-.07, .035, 0), new THREE.BoxGeometry(.028, .045, .6).translate(.02, .03, 0), new THREE.BoxGeometry(.17, .09, .07).translate(0, -.05, .1), new THREE.BoxGeometry(.17, .09, .07).translate(0, -.05, -.1)]);
  const shoes = new THREE.InstancedMesh(shoe, M.cast, N * 2); shoes.castShadow = shoes.receiveShadow = true; shoes.frustumCulled = false; under.add(shoes);
  const d = new THREE.Object3D();
  const tracks = (off, u = 0) => {
    for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) {
      let s = ((i / N * len + off) % len + len) % len, x, y, a;
      if (s < 2 * half) { x = -half + s; y = y0 + rT; a = 0; }
      else if ((s -= 2 * half) < arc) { a = -s / rT; x = half - Math.sin(a) * rT; y = y0 + Math.cos(a) * rT; }
      else if ((s -= arc) < 2 * half) { x = half - s; y = y0 - rT; a = Math.PI; }
      else { s -= 2 * half; a = Math.PI - s / rT; x = -half - Math.sin(a) * rT; y = y0 + Math.cos(a) * rT; }
      d.position.set(x * (1 + u * .5), y0 + (y - y0) * (1 + u * 1.05) + u * .42, (k ? 1.2 : -1.2) * (1 + u * .1)); d.rotation.set(0, 0, a); d.updateMatrix(); shoes.setMatrixAt(k * N + i, d.matrix);
    }
    shoes.instanceMatrix.needsUpdate = true;
  };
  tracks(0);

  /* поворотная платформа */
  const upper = grp(root, 0, 1.03, 0);
  const house = grp(upper);
  add(house, box(4.1, .2, 2.72, .05), M.dark, -.62, .14);
  const cw = new THREE.Shape(); cw.moveTo(0, -1.36); cw.lineTo(-.42, -1.36); cw.bezierCurveTo(-.85, -1.2, -.98, -.6, -.98, 0); cw.bezierCurveTo(-.98, .6, -.85, 1.2, -.42, 1.36); cw.lineTo(0, 1.36);
  const cwg = ext(cw, 1.12, .09); cwg.rotateX(-Math.PI / 2);
  add(house, cwg, P.house, -1.93, .78); add(house, box(.06, .06, 1.9), M.dark, -2.88, .42);
  for (const s of [-1, 1]) add(house, box(.05, .1, .34, .02), M.red, -2.9, .5, s * .72, 0, s * -.3);
  add(house, box(1.75, .82, .82, .09), P.house, .28, .66, .92); add(house, box(.8, .5, .8, .06), P.house, 1.33, .47, .92);
  add(house, box(.5, .03, .5, .01), M.black, .75, 1.09, .92); add(house, cyl(.09, .07, 20), M.black, -.1, 1.1, .95);
  for (const x of [1.38, 1.7]) add(house, box(.24, .04, .62, .01), M.black, x, x < 1.5 ? .74 : .3, .92);
  add(house, tube([[1.5, .75, 1.28], [1.45, 1.55, 1.28], [.9, 1.6, 1.28], [-.4, 1.6, 1.28], [-.5, 1.08, 1.28]], .022), M.black);
  add(house, tube([[1.5, .75, .56], [1.45, 1.55, .56], [.9, 1.6, .56], [.1, 1.6, .56], [0, 1.08, .56]], .022), M.black);
  for (const s of [-1, 1]) add(house, ext([[-.5, .2], [.75, .2], [.62, .85], [.45, 1.0], [.25, .95], [-.45, .35]], .07, .012), P.house, 0, 0, s * .36);
  add(house, box(.9, .7, .6), M.dark, -.42, .55, .1);
  add(house, cyl(.085, .95), M.cast, -1.15, 1.75, .78); add(house, cyl(.075, .3), M.cast, -1.19, 2.28, .78, 0, 0, .35);
  add(house, box(.32, .24, .32), M.black, -.65, 1.5, -.95);
  add(house, tube([[-.95, 1.38, 1.2], [-.95, 1.75, 1.2], [-1.85, 1.75, 1.2], [-1.85, 1.38, 1.2]], .02), M.black);
  fuse(house);
  { const m = decal(house, decalMat('БОЛЬШОЙ КОВШ', '#1b1a17'), 1.2, -3.03, .78, 0, -Math.PI / 2); m.geometry = new THREE.PlaneGeometry(1.2, .15, 24, 1); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.2 * (Math.abs(p.getX(i)) / .9) ** 2.3); }

  const doors = [-1, 1].map(s => {
    const g = grp(upper, -1.36, .76, s * 1.31);
    add(g, box(1.16, 1.02, .07, .04), P.house);
    for (let i = 0; i < 7; i++) add(g, box(.62, .045, .03, .01), M.black, -.12, -.28 + i * .095, s * .03, s * .5);
    add(g, box(.12, .04, .03), M.black, .45, .1, s * .04); return fuse(g);
  });
  const hood = grp(upper, -1.36, 1.3, 0);
  add(hood, box(1.2, .12, 2.68, .05), P.house); add(hood, box(.85, .14, 1.2, .06), P.house, 0, .1, -.2);
  for (let i = 0; i < 6; i++) add(hood, box(.6, .02, .05), M.black, 0, .175, -.6 + i * .15);
  fuse(hood);
  /* двигатель и насос */
  const engine = grp(upper, -1.36, .28, 0), eH = piece('engine', engine, 0, .62, 0), eT = piece('engine', engine, -.75, .25, 0), eF = piece('engine', engine, 0, .1, -.6), eR = piece('engine', engine, 0, .1, -1.35), eP = piece('engine', engine, 0, 0, .75), eO = piece('engine', engine, 0, -.4, 0);
  add(engine, box(.56, .55, 1.25, .06), P.engine, 0, .4, -.05); add(eH, box(.42, .16, 1.2, .05), M.cast, 0, .76, -.05); add(eO, box(.44, .18, 1.0, .05), M.black, 0, .08, -.05);
  for (let i = 0; i < 6; i++) { add(eH, cyl(.055, .1, 14), M.steel, 0, .88, -.55 + i * .2); add(eH, tube([[.05, .9, -.55 + i * .2], [.25, .98, -.5 + i * .18], [.34, .7, -.3 + i * .1]], .012, 12), M.chrome); add(eT, tube([[-.2, .72, -.55 + i * .2], [-.38, .74, -.55 + i * .2], [-.4, .6, -.4 + i * .14]], .035, 12), M.cast); }
  add(eT, cyl(.09, 1.0, 16), M.cast, -.4, .58, -.05, Math.PI / 2); add(eT, new THREE.TorusGeometry(.13, .07, 12, 24), M.steel, -.42, .82, .28, 0, .3); add(eT, cyl(.05, .24, 16), M.steel, -.42, .82, .28, Math.PI / 2);
  for (let i = 0; i < 7; i++) add(eF, box(.03, .34, .1, .01), M.black, Math.sin(i / 7 * 6.283) * .2, .42 + Math.cos(i / 7 * 6.283) * .2, -.86, 0, 0, -i / 7 * 6.283);
  add(eR, box(.9, .85, .1, .02), M.dark, 0, .45, -1.0);
  add(eP, cyl(.2, .4, 28), P.hydro, 0, .42, .82, Math.PI / 2); add(eP, box(.3, .3, .24), P.hydro, 0, .42, 1.08);
  add(eP, tube([[.12, .55, 1.05], [.4, .7, 1.05], [.55, .4, .7], [.55, .1, .2]], .03), M.black); add(eP, tube([[.12, .35, 1.1], [.45, .4, 1.12], [.6, .2, .7], [.6, .05, .2]], .03), M.black);
  for (let i = 0; i < 6; i++) { const q = piece('engine', engine, .85, -.1 + (i % 2) * .25, 0); add(q, cyl(.075, .13, 24), M.steel, .1, .55, -.55 + i * .2); add(q, box(.035, .26, .05, .01), M.cast, .1, .36, -.55 + i * .2); add(q, cyl(.05, .06, 16), M.cast, .1, .22, -.55 + i * .2, Math.PI / 2); fuse(q); }
  for (const q of [eH, eT, eF, eR, eP, eO]) fuse(q);
  fuse(engine);
  /* кабина */
  const cab = grp(upper, .72, .26, -.86); cabin(cab, 1.62, 1.72, 1.0, P.cab);
  add(cab, box(.08, .1, .2), M.lamp, .5, 1.85, -.28); add(cab, box(.08, .1, .2), M.lamp, .5, 1.85, .28);
  add(cab, tube([[.75, .7, -.5], [.98, .85, -.72], [.98, 1.3, -.72]], .018, 16), M.black); add(cab, box(.05, .36, .2), M.black, .98, 1.25, -.75);
  add(cab, tube([[.72, .25, -.53], [.74, .9, -.56], [.62, 1.35, -.53]], .016, 16), M.black);
  fuse(cab);

  /* рабочее оборудование */
  const boom = grp(upper), stick = grp(boom), bucket = grp(stick);
  const bc = new THREE.QuadraticBezierCurve(new THREE.Vector2(0, 0), new THREE.Vector2(2.35, 1.95), new THREE.Vector2(L1, 0));
  add(boom, ext(beam(bc, s => .19 + .24 * Math.sin(Math.PI * Math.min(1, s * 1.08)) ** .8), .46, .035), P.boom);
  for (const x of [0, L1]) add(boom, cyl(x ? .2 : .24, x ? .56 : .66, 28), M.dark, x, 0, 0, Math.PI / 2);
  for (const z of [-.12, .12]) add(boom, ext([[1.75, 1.2], [2.55, 1.3], [2.35, 1.68], [2.15, 1.68]], .05, .01), P.boom, 0, 0, z);
  add(boom, cyl(.12, .62, 20), M.dark, 2.05, .78, 0, Math.PI / 2);
  for (const z of [-.16, -.06, .06, .16]) add(boom, tube([[.25, .5, z], [1.2, 1.18, z], [1.7, 1.42, z], [2.6, 1.44, z], [3.6, 1.12, z], [4.9, .55, z], [5.35, .5, z]], .026, 60), M.black);
  for (const x of [1.1, 3.4, 4.4]) { const s = x / L1; add(boom, box(.1, .06, .44), M.dark, x, bc.getPoint(s).y + .43, 0, 0, 0, x < 2 ? .5 : -.4); }
  add(boom, box(.14, .14, .2), M.lamp, 2.55, .55, -.32);
  fuse(boom);
  const dm = decalMat('БОЛЬШОЙ КОВШ', '#1b1a17');
  decal(boom, dm, 1.9, 3.75, .72, -.238, Math.PI, -.36); decal(boom, dm, 1.9, 3.75, .72, .238, 0, -.36);

  add(stick, ext([[-.86, .1], [-.8, .3], [-.62, .36], [.35, .36], [L2 - .1, .15], [L2 + .14, .05], [L2 + .14, -.1], [L2, -.16], [.5, -.24], [0, -.28], [-.3, -.2], [-.8, -.02]], .34, .03), P.stick);
  add(stick, cyl(.17, .54, 24), M.dark, 0, 0, 0, Math.PI / 2); add(stick, cyl(.1, .5, 20), M.dark, L2, 0, 0, Math.PI / 2);
  for (const z of [-.11, .11]) add(stick, ext([[.1, .32], [.75, .3], [.5, .62], [.32, .62]], .05, .01), P.stick, 0, 0, z);
  add(stick, cyl(.07, .46, 16), M.dark, L2 - .52, .06, 0, Math.PI / 2);
  fuse(stick);

  const bw = 1.26, prof = new THREE.CatmullRomCurve3([V(.02, -.22), V(-.02, .12), V(.12, .58), V(.45, .92), V(.88, .98), V(1.2, .72), V(1.36, .3), V(1.46, -.08)], false, 'catmullrom', .5).getPoints(40).map(p => [p.x, p.y]);
  const inn = prof.map((p, i) => { const q = prof[Math.min(i + 1, 40)], r = prof[Math.max(i - 1, 0)], x = q[0] - r[0], y = q[1] - r[1], l = Math.hypot(x, y); return [p[0] + y / l * .04, p[1] - x / l * .04]; });
  add(bucket, ext([...prof, ...inn.reverse()], bw, .004), P.bucket);
  for (const s of [-1, 1]) { add(bucket, ext(prof, .045, .01), P.bucket, 0, 0, s * bw / 2); add(bucket, ext([[-.14, -.1], [.14, -.14], [.3, .3], [.12, .62], [-.12, .52]], .06, .01), P.bucket, 0, 0, s * .24); }
  for (const s of [-.4, 0, .4]) add(bucket, ext(prof.slice(10, 34).concat(prof.slice(10, 34).reverse().map(([x, y]) => [.55 + (x - .55) * 1.05, .3 + (y - .3) * 1.06])), .09, 0), M.steel, 0, 0, s);
  const bT = piece('bucket', bucket, .15, -.75, 0), bE = piece('bucket', bucket, .1, -.35, 0), bP = piece('bucket', bucket, -.1, 0, -.75), bS = [-1, 1].map(s => piece('bucket', bucket, .1, 0, s * .5)), bW = piece('bucket', bucket, .2, .55, 0);
  add(bE, box(.12, .16, bw + .08), M.steel, 1.46, -.05, 0, 0, 0, .15);
  for (let i = 0; i < 5; i++) add(bT, ext([[-.06, 0], [.06, 0], [.045, -.2], [.01, -.34], [-.02, -.34]], .11, .012), M.steel, 1.48, -.08, -.52 + i * .26, 0, 0, .1);
  for (const [x, y] of [[0, 0], [0, .42]]) add(bP, cyl(.075, .62, 18), M.dark, x, y, 0, Math.PI / 2);
  for (const [i, s] of [-1, 1].entries()) add(bS[i], ext([[1.05, -.12], [1.5, -.14], [1.46, .3], [1.3, .3]], .07, .01), M.steel, 0, 0, s * (bw / 2 + .02));
  for (const q of [bT, bE, bP, ...bS, bW]) fuse(q);
  fuse(bucket);
  const soil = new THREE.Mesh(new THREE.IcosahedronGeometry(.62, 4), std('#a06a10', .95, 0)); soil.scale.set(1.0, .62, .95); soil.position.set(.72, .22, 0); soil.castShadow = true; bucket.add(soil);
  { const p = soil.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), n = 1 + .09 * Math.sin(v.x * 9 + v.z * 7) + .07 * Math.sin(v.y * 13 + v.x * 5); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } soil.geometry.computeVertexNormals(); }

  const rb = [-.44, .44].map(() => ram(upper, .115, 1.55, 1.7, P.hydro)), rs = ram(upper, .125, 1.75, 1.9, P.hydro), rk = ram(upper, .1, 1.35, 1.3, P.hydro);
  const rock = [-.24, .24].map(() => stick2(upper, box(.09, 1, .05, .02).translate(0, .5, 0), M.dark)), tie = [-.13, .13].map(() => stick2(upper, box(.11, 1, .06, .02).translate(0, .5, 0), M.dark));

  let lastU = 0;
  /* поза: x,y — палец ковша в плоскости стрелы (мировые метры машины), k — абсолютный угол ковша, swing — поворот, e — разнос деталей */
  const pose = ({ x, y, k, swing = 0, e = 0, load = 0, u = {} }) => {
    for (const q of deep) q.g.position.copy(q.d).multiplyScalar(u[q.k] || 0); if (Math.abs((u.under || 0) - lastU) > .002) tracks(0, lastU = u.under || 0);
    const hy = (u.hydro || 0) * .85;
    upper.rotation.y = swing; upper.position.y = 1.03 + e * .75;
    let dx = x - FOOT.x, dy = y - 1.03 - FOOT.y, D = Math.hypot(dx, dy); const c = THREE.MathUtils.clamp(D, 3.0, 8.35); dx *= c / D; dy *= c / D; D = c;
    const a = Math.atan2(dy, dx) + Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D));
    const b = Math.atan2(dy - Math.sin(a) * L1, dx - Math.cos(a) * L1);
    boom.position.set(FOOT.x + e * 1.0, FOOT.y + e * .7, 0); boom.rotation.z = a;
    stick.position.set(L1 + e * .9, e * .1, 0); stick.rotation.z = b - a;
    bucket.position.set(L2 + e * .95, 0, 0); bucket.rotation.z = k - b;
    house.position.x = -e * .55; hood.position.y = 1.3 + e * 1.55; doors[0].position.z = -1.31 - e * 1.0; doors[1].position.z = 1.31 + e * 1.0;
    cab.position.set(.72 + e * .2, .26 + e * .5, -.86 - e * 1.35); engine.position.y = .28 + e * 1.0;
    soil.visible = load > .02; soil.scale.set(1.0 * load, .62 * load, .95 * load + .01);
    root.updateWorldMatrix(true, true);
    [-.44, .44].forEach((z, i) => rb[i].set(V(1.0 + e * .4, .3, z), at(boom, upper, 2.05, .78, z * .82), hy));
    rs.set(at(boom, upper, 2.25, 1.6, 0), at(stick, upper, -.74, .2, 0), hy);
    const S = V(L2 - .52, .06), E = V(0, .42).applyAxisAngle(V(0, 0, 1), k - b).add(V(L2, 0)), v = E.clone().sub(S), l = v.length(), r1 = .66, r2 = .62, q = THREE.MathUtils.clamp((r1 * r1 - r2 * r2 + l * l) / (2 * l), -r1, r1), h = Math.sqrt(Math.max(0, r1 * r1 - q * q)), n = v.clone().normalize();
    const H = S.clone().addScaledVector(n, q).add(V(-n.y * h, n.x * h));
    [-.24, .24].forEach((z, i) => rock[i].set(at(stick, upper, S.x, S.y, z), at(stick, upper, H.x, H.y, z)));
    [-.13, .13].forEach((z, i) => tie[i].set(at(stick, upper, H.x, H.y, z), at(bucket, upper, 0, .42, z)));
    rk.set(at(stick, upper, .42, .54, 0), at(stick, upper, H.x, H.y, 0), hy);
  };
  const anchors = { under: [under, 1.2, .6, -1.5], engine: [engine, 0, .8, -.3], hydro: [boom, 2.2, 1.5, -.1], boom: [boom, 3.0, 1.1, -.25], bucket: [bucket, .7, .5, -.65] };
  return {
    root, P, pose, tracks, soil, engine,
    anchor: k => { const [o, x, y, z] = anchors[k]; return o.localToWorld(V(x, y, z)); },
    // семь точек Большой Медведицы на стреле и ковше
    dipper: () => [[boom, 0, 0], [boom, 2.45, 1.0], [boom, L1, 0], [bucket, 0, 0], [bucket, .3, .86], [bucket, 1.22, .72], [bucket, 1.48, -.2]].map(([o, x, y]) => o.localToWorld(V(x, y, o === bucket ? -.68 : -.34))),
    tip: () => bucket.localToWorld(V(1.4, -.1, 0)),
  };
}

/* ================= ФРОНТАЛЬНЫЙ ПОГРУЗЧИК ================= */
export function makeLoader() {
  const root = new THREE.Group(), P = paintMat('#f2a900'), body = grp(root), R = .82;
  const hd = new THREE.Shape(); hd.moveTo(-.95, 1.0); hd.lineTo(-.95, 2.12); hd.lineTo(-2.7, 2.02); hd.bezierCurveTo(-3.3, 1.98, -3.5, 1.8, -3.52, 1.35); hd.lineTo(-3.5, .95); hd.lineTo(-2.4, .9);
  add(body, ext(hd, 1.5, .09), P); add(body, box(.45, .75, 2.3, .1), P, -3.32, .82);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) add(body, box(.8, .05, .03), M.black, -2.55, 1.35 + i * .1, s * .755, s * .4);
    const f = new THREE.Shape(); f.absarc(0, 0, 1.08, .25, 2.75, false); f.absarc(0, 0, 1.0, 2.75, .25, true); add(body, ext(f, .74, .015), P, -1.55, R, s * 1.08);
    add(body, box(.55, .06, .4), M.black, -.42, 1.15, s * 1.2); add(body, box(.5, .06, .36), M.black, -.36, .75, s * 1.25); add(body, box(.05, .5, .04), M.black, -.6, .95, s * 1.38);
    add(body, tube([[-.68, 1.2, s * 1.36], [-.7, 2.2, s * 1.36], [-.85, 2.6, s * 1.0]], .02, 20), M.black);
    add(body, box(.06, .14, .3), M.red, -3.56, 1.05, s * .85);
  }
  add(body, box(2.6, .4, .8, .05), M.dark, -1.9, .85); add(body, box(.05, .62, 1.05), M.black, -3.52, 1.45); add(body, cyl(.07, .7, 18), M.cast, -1.95, 2.35, .35); add(body, cyl(.14, .28, 20), M.black, -1.55, 2.25, -.3);
  add(body, box(1.5, .14, 1.5), M.dark, -.45, 1.42);
  fuse(body);
  const cab = grp(body, -.42, 1.48, 0); cabin(cab, 1.5, 1.78, 1.45, P, .12); for (const s of [-1, 1]) { add(cab, box(.08, .12, .22), M.lamp, .62, 1.72, s * .5); add(cab, tube([[.7, 1.2, s * .72], [.95, 1.3, s * .98]], .016, 8), M.black); add(cab, box(.05, .34, .2), M.black, .97, 1.2, s * 1.0); } fuse(cab);
  decal(body, decalMat('КОВШ 50', '#1b1a17'), 1.5, -1.75, 1.95, -.758, Math.PI);
  const front = grp(root);
  add(front, box(1.5, .55, .8, .06), P, .95, .85); add(front, ext([[.35, .9], [1.2, .9], [1.15, 1.7], [.95, 2.3], [.6, 2.3], [.35, 1.7]], .12, .02), P, 0, 0, -.34); add(front, ext([[.35, .9], [1.2, .9], [1.15, 1.7], [.95, 2.3], [.6, 2.3], [.35, 1.7]], .12, .02), P, 0, 0, .34);
  add(front, cyl(.11, 1.5, 20), M.dark, .8, 2.1, 0, Math.PI / 2);
  for (const s of [-1, 1]) { const f = new THREE.Shape(); f.absarc(0, 0, 1.04, .9, 2.7, false); f.absarc(0, 0, .97, 2.7, .9, true); add(front, ext(f, .66, .015), P, 1.55, R, s * 1.1); add(front, box(.12, .5, .1), M.dark, .72, 2.35, s * .85); add(front, box(.1, .18, .24, .04), M.lamp, .8, 2.6, s * .9); }
  add(front, cyl(.16, 2.0, 20), M.dark, 1.55, R, 0, Math.PI / 2); add(body, cyl(.16, 2.0, 20), M.dark, -1.55, R, 0, Math.PI / 2);
  fuse(front);
  const wheels = [[1.55, 1], [1.55, -1], [-1.55, 1], [-1.55, -1]].map(([x, s]) => wheel(x > 0 ? front : body, R, .6, P, x, R, s * 1.1, s, 20, .07));
  const LA = 2.72, arm = grp(front, .8, 2.1, 0), buck = grp(arm, LA, 0, 0);
  const ac = new THREE.QuadraticBezierCurve(new THREE.Vector2(0, 0), new THREE.Vector2(1.55, .75), new THREE.Vector2(LA, 0));
  for (const s of [-1, 1]) add(arm, ext(beam(ac, t => .15 + .13 * Math.sin(Math.PI * t)), .12, .02), P, 0, 0, s * .58);
  add(arm, box(.3, .34, 1.1, .05), P, 1.5, .34); add(arm, cyl(.09, 1.4, 18), M.dark, LA, 0, 0, Math.PI / 2); fuse(arm);
  const pr = new THREE.CatmullRomCurve3([V(1.12, -.3), V(.5, -.32), V(.12, -.24), V(-.06, .1), V(.0, .55), V(.3, .92)], false, 'catmullrom', .4).getPoints(30).map(p => [p.x, p.y]), W = 2.95;
  add(buck, ext([...pr, ...pr.map(([x, y]) => [x + (.45 - x) * .055, y + (.35 - y) * .055 + .012]).reverse()], W, .004), P);
  for (const s of [-1, 1]) { add(buck, ext(pr, .05, .01), P, 0, 0, s * W / 2); add(buck, ext([[-.16, -.12], [.1, -.14], [.05, .62], [-.14, .5]], .07, .01), P, 0, 0, s * .45); }
  add(buck, box(.2, .05, W + .06), M.steel, 1.12, -.3); add(buck, box(.06, .22, W * .94), P, .36, 1.0, 0, 0, 0, -.5);
  for (let i = 0; i < 8; i++) add(buck, ext([[0, -.045], [.26, -.01], [.26, .01], [0, .045]], .12, .01), M.steel, 1.18, -.29, -1.36 + i * .388);
  fuse(buck);
  const lift = [-.42, .42].map(() => ram(front, .095, 1.0, 1.2, P)), tilt = ram(front, .1, .95, 1.0, P), rk = stick2(front, box(.16, 1, .16, .04).translate(0, .5, 0), P), tie = stick2(front, box(.11, 1, .12, .03).translate(0, .5, 0), M.dark);
  const pose = t => {   // 0 — ковш у земли, 1 — разгрузка на высоте
    const a = THREE.MathUtils.lerp(-.655, .62, t), k = t < .12 ? THREE.MathUtils.lerp(0, .72, t / .12) : t < .8 ? .72 : THREE.MathUtils.lerp(.72, -.78, (t - .8) / .2);
    arm.rotation.z = a; buck.rotation.z = k - a; root.updateWorldMatrix(true, true);
    [-.42, .42].forEach((z, i) => lift[i].set(V(.75, 1.05, z), at(arm, front, 1.35, .22, z)));
    const c = V(1.5, .5), q = -.25 + (k - a) * .45, top = V(-Math.sin(q) * .5, Math.cos(q) * .5).add(c), bot = V(Math.sin(q) * .6, -Math.cos(q) * .6).add(c), F = (p, z = 0) => at(arm, front, p.x, p.y, z);
    rk.set(F(bot), F(top)); tilt.set(V(.8, 2.2, 0), F(top)); tie.set(F(bot), at(buck, front, -.08, .42, 0));
  };
  pose(.12);
  return { root, P: { all: P }, pose, roll: a => wheels.forEach(w => w.rotation.z = -a) };
}

/* ================= САМОСВАЛ ================= */
export function makeTruck() {
  const root = new THREE.Group(), P = paintMat('#f2a900'), R = .54, fr = grp(root);
  for (const s of [-1, 1]) add(fr, box(8.9, .28, .09, .02), M.dark, -.2, .98, s * .42);
  for (const x of [-4.3, -2.9, -1, .6, 2.6]) add(fr, box(.1, .22, .8), M.dark, x, .98);
  const tank = cyl(.33, 1.15, 32).rotateZ(Math.PI / 2); add(fr, tank, M.chrome, -.15, .78, -.86); add(fr, box(.9, .6, .5, .05), M.dark, -.1, .8, .85); for (const x of [-.5, .2]) add(fr, new THREE.TorusGeometry(.335, .02, 8, 36).rotateY(Math.PI / 2), M.black, x, .78, -.86);
  add(fr, box(.14, .3, 2.3), M.dark, -4.7, .85); for (const s of [-1, 1]) { add(fr, box(.05, .14, .4), M.red, -4.79, .88, s * .85); for (const x of [-2.15, -3.55]) { const f = new THREE.Shape(); f.absarc(0, 0, .68, .3, 2.84, false); f.absarc(0, 0, .65, 2.84, .3, true); add(fr, ext(f, .62, .005), M.black, x, R, s * .93); } }
  /* кабина */
  const cb = new THREE.Shape(); cb.moveTo(2.62, .75); cb.lineTo(2.62, 3.0); cb.quadraticCurveTo(2.64, 3.12, 2.8, 3.12); cb.lineTo(4.05, 3.06); cb.quadraticCurveTo(4.22, 3.03, 4.28, 2.85); cb.lineTo(4.62, 1.72); cb.lineTo(4.66, .75);
  cb.lineTo(4.18, .75); cb.absarc(3.55, R, .67, .32, Math.PI - .32, false); cb.lineTo(2.62, .75);
  add(fr, ext(cb, 2.42, .06), P);
  add(fr, ext([[4.3, 2.86], [4.36, 2.86], [4.7, 1.78], [4.64, 1.76]], 2.18, .01), M.glass); add(fr, box(.34, .05, 2.3, .02), M.black, 4.4, 2.98, 0, 0, 0, -.25);
  add(fr, box(.1, .72, 1.55, .04), M.black, 4.67, 1.32); for (let i = 0; i < 5; i++) add(fr, box(.05, .045, 1.5, .02), M.steel, 4.73, 1.08 + i * .13);
  add(fr, box(.34, .42, 2.46, .08), M.dark, 4.62, .66); for (const s of [-1, 1]) { add(fr, box(.1, .24, .38, .05), M.lamp, 4.76, .74, s * .92); add(fr, box(.06, .06, .3), M.lamp, 4.74, .53, s * .92); }
  for (const s of [-1, 1]) {
    add(fr, ext([[3.0, 1.95], [4.42, 1.95], [4.16, 2.78], [3.0, 2.78]], .03, .01), M.glass, 0, 0, s * 1.215); add(fr, box(.02, 1.75, .02, .005), M.black, 2.94, 1.95, s * 1.215); add(fr, box(.22, .05, .04), M.black, 3.12, 1.8, s * 1.23);
    add(fr, tube([[4.4, 2.7, s * 1.2], [4.62, 2.7, s * 1.42], [4.62, 2.0, s * 1.42]], .02, 14), M.black); add(fr, box(.08, .5, .22, .03), M.black, 4.6, 2.35, s * 1.46);
    add(fr, box(.42, .05, .22), M.black, 4.35, .62, s * 1.15); add(fr, box(1.0, .02, .015, .005), M.dark, 3.7, 1.72, s * 1.215);
  }
  add(fr, cyl(.09, 2.2, 20), M.chrome, 2.42, 2.1, .95); add(fr, box(.3, .7, .5), M.black, 2.4, 1.6, -.6);
  fuse(fr);
  const ax = [[3.55, 0], [1.72, 0], [-2.15, 1], [-3.55, 1]].map(([x, dual]) => { const g = grp(root, x, R, 0); add(g, cyl(.09, 1.9, 16), M.dark, 0, 0, 0, Math.PI / 2); fuse(g); for (const s of [-1, 1]) { wheel(g, R, .3, dual ? M.dark : M.steel, 0, 0, s * 1.05, s, 26, .035); if (dual) wheel(g, R, .3, M.dark, 0, 0, s * .72, s, 26, .035); } return g; });
  /* кузов */
  const PX = -4.35, bed = grp(root, PX, 1.2, 0), BL = 6.75, H = 1.5;
  add(bed, box(BL, .12, 2.42, .03), P, BL / 2 - .35, .12); for (const s of [-1, 1]) { add(bed, box(BL, H, .07, .02), P, BL / 2 - .35, .15 + H / 2, s * 1.2); add(bed, box(BL + .05, .14, .15, .03), P, BL / 2 - .35, .2 + H, s * 1.22); for (let i = 0; i < 8; i++) add(bed, box(.12, H, .1, .02), P, -.1 + i * .89, .15 + H / 2, s * 1.28); add(bed, box(BL - .2, .18, .1, .02), M.dark, BL / 2 - .35, 0, s * .42); }
  add(bed, box(.08, H + .35, 2.42, .02), P, BL - .35, .3 + H / 2); add(bed, ext([[BL - .4, H + .4], [BL + .75, H + .52], [BL + .75, H + .6], [BL - .4, H + .5]], 2.42, .01), P);
  for (const z of [-.7, 0, .7]) add(bed, box(.1, H, .1), P, BL - .29, .15 + H / 2, z);
  const gate = grp(bed, -.37, H + .2, 0); add(gate, box(.08, H + .05, 2.36, .02), P, 0, -H / 2); for (const z of [-.8, 0, .8]) add(gate, box(.1, H, .1), P, -.06, -H / 2, z); add(gate, cyl(.05, 2.6, 12), M.dark, 0, 0, 0, Math.PI / 2); fuse(gate);
  fuse(bed); decal(bed, decalMat('БОЛЬШОЙ КОВШ', '#1b1a17'), 3.2, 3.2, 1.1, -1.335, Math.PI);
  const rams = [.15, .12, .09, .06].map((r, i) => { const m = add(root, cyl(r, 1, 24).translate(0, .5, 0), i ? M.chrome : M.dark); m.castShadow = true; return m; });
  const pose = t => {
    const a = t * .82; bed.rotation.z = a; gate.rotation.z = -a * 1.0 - t * .25; root.updateWorldMatrix(true, true);
    const A = V(2.12, .85, 0), B = at(bed, root, BL - .22, 1.25, 0), L = A.distanceTo(B), q = Math.max(.9, L / 4) ;
    rams.forEach((m, i) => { aim(m, A, B); const e = Math.min(L, q * (i + 1)); m.scale.y = i === 3 ? L : e; });
  };
  pose(0);
  return { root, P: { all: P }, pose, axle2: v => { ax[1].visible = v; }, roll: a => ax.forEach(w => w.rotation.z = -a) };
}

/* ================= ЧЕЛОВЕК ДЛЯ МАСШТАБА, 1,8 м ================= */
export function makePerson() {
  const g = new THREE.Group(), cloth = std('#3a4147', .9, 0), vest = std('#e2571b', .8, 0), skin = std('#b98b6c', .8, 0), hat = std('#ffffff', .4, 0);
  for (const s of [-1, 1]) { add(g, new THREE.CapsuleGeometry(.085, .68, 6, 14), cloth, 0, .46, s * .11); add(g, box(.27, .1, .11, .04), M.black, .05, .05, s * .11); add(g, new THREE.CapsuleGeometry(.055, .5, 6, 12), cloth, .02, 1.14, s * .27, s * -.12); add(g, new THREE.SphereGeometry(.055, 12, 10), skin, .03, .82, s * .31); }
  add(g, new THREE.CapsuleGeometry(.17, .36, 8, 20).scale(.78, 1, 1.12), vest, 0, 1.17); add(g, box(.28, .05, .4, .02), hat, 0, 1.1); add(g, cyl(.05, .1, 12), skin, 0, 1.5); add(g, new THREE.SphereGeometry(.105, 20, 16).scale(1, 1.15, .9), skin, .01, 1.62);
  add(g, new THREE.SphereGeometry(.135, 24, 12, 0, 6.3, 0, 1.6).scale(1.1, .95, 1), hat, 0, 1.665); add(g, cyl(.15, .015, 24), hat, .03, 1.665);
  return fuse(g);
}

/* ================= Ж/Д ПЛАТФОРМА ================= */
export function makeFlatcar() {
  const g = new THREE.Group(), b = grp(g), m = std('#1d3f42', .7, .2);
  add(b, box(14, .2, 2.95, .03), m, 0, 1.2); for (const s of [-1, 1]) { add(b, ext([[-6.9, .1], [6.9, .1], [6.9, -.12], [3.2, -.5], [-3.2, -.5], [-6.9, -.12]], .12, .01), m, 0, 1.0, s * 1.2); for (let i = 0; i < 9; i++) add(b, box(.12, .22, .08), M.dark, -6.2 + i * 1.55, 1.18, s * 1.5); }
  for (const x of [-7.35, 7.35]) add(b, box(.7, .22, .3), M.dark, x, .98);
  for (const x of [-4.9, 4.9]) for (const s of [-1, 1]) add(b, ext([[-1.2, 0], [-.9, .2], [.9, .2], [1.2, 0], [.8, -.18], [.3, -.02], [-.3, -.02], [-.8, -.18]], .16, .02), M.dark, x, .52, s * .95);
  for (const x of [-2.55, 2.55]) for (const s of [-1, 1]) add(b, ext([[-.2, 0], [.2, 0], [x < 0 ? .2 : -.2, .3]], .5, .01), M.cast, x, 1.3, s * 1.2);
  fuse(b);
  const w = []; for (const x of [-5.8, -4.0, 4.0, 5.8]) { const q = grp(g, x, .475, 0); for (const s of [-1, 1]) { add(q, cyl(.475, .11, 40), M.steel, 0, 0, s * .76, Math.PI / 2); add(q, cyl(.3, .13, 6), M.dark, 0, 0, s * .77, Math.PI / 2); } add(q, cyl(.08, 1.9, 16), M.dark, 0, 0, 0, Math.PI / 2); w.push(fuse(q)); }
  return { root: g, roll: a => w.forEach(q => q.rotation.z = -a) };
}
export { ram, box, cyl, ext, add, fuse, std, V, grp };
