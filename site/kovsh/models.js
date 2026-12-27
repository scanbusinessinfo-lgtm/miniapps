// Процедурные модели: каток и железнодорожная платформа. Единицы — метры, +X вперёд, +Y вверх.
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
// каток по фотографиям заказчика: гладкий валец впереди, салатовый капот, навес на двух стойках
export function makeRoller() {
  const g = new THREE.Group(), b = grp(g), G = paintMat('#b4d422'), D = std('#4b4f52', .55, .25), W = std('#e9e8e2', .5, 0);
  // капот и корма
  add(b, ext([[-2.34, 1.0], [-2.3, 1.34], [-1.95, 1.6], [-1.5, 1.82], [-.42, 1.98], [-.36, 1.3], [-.62, 1.42], [-1.0, 1.42], [-1.45, 1.28], [-1.75, 1.0]], 1.32, .05), G);
  for (const s of [-1, 1]) add(b, ext([[-1.72, 1.36], [-1.62, 1.55], [-.72, 1.76], [-.78, 1.64], [-1.4, 1.46]], .03, .006), M.black, 0, 0, s * .665);
  add(b, ext([[-2.42, .42], [-2.36, .98], [-1.62, .98], [-1.72, .4]], 1.4, .03), D); add(b, box(.06, .5, 1.0), M.black, -2.44, .74);
  for (const s of [-1, 1]) add(b, box(.03, .1, .26), M.lamp, -2.47, .92, s * .5);
  add(b, box(1.5, .42, .62), M.dark, -.95, .95); add(b, box(.5, .5, .5), M.dark, .12, .72); add(b, cyl(.13, .8), M.cast, .42, .72);
  // площадка, пульт, сиденье, поручни
  add(b, ext([[-.42, 1.02], [-.42, 1.24], [.62, 1.32], [.78, 1.2], [.6, 1.02]], 1.62, .02), D);
  for (const s of [-1, 1]) { add(b, box(.44, .52, .1), D, -.05, .74, s * .74); add(b, box(.3, .05, .16), M.dark, .02, .46, s * .82); }
  add(b, box(.46, .13, .5, .05), M.seat, -.12, 1.62); add(b, box(.13, .56, .48, .05), M.seat, -.36, 1.92, 0, 0, 0, .16); add(b, box(.3, .3, .36), M.dark, -.12, 1.42);
  add(b, box(.2, .62, .34, .06), M.dark, .5, 1.6, 0, 0, 0, .1); add(b, box(.24, .16, .4, .05), M.black, .47, 1.94, 0, 0, 0, .35);
  add(b, new THREE.TorusGeometry(.19, .018, 10, 36), M.black, .3, 2.06, 0, 0, Math.PI / 2, -.0).rotation.set(Math.PI / 2 - .0, .42, 0);
  for (const s of [-1, 1]) { add(b, tube([[.72, 1.25, s * .74], [.72, 1.9, s * .74], [.52, 2.02, s * .74], [.26, 1.98, s * .74]], .018), M.black); add(b, box(.03, .3, .18, .01), M.black, .86, 2.2, s * .84); add(b, cyl(.012, .34), M.black, .8, 2.06, s * .8); }
  // навес
  for (const s of [-1, 1]) add(b, ext([[-.62, 1.2], [-.6, 3.02], [-.44, 3.02], [-.42, 1.9], [-.26, 1.2]], .1, .015), D, 0, 0, s * .62);
  add(b, box(.12, .1, 1.3), D, -.52, 2.96); add(b, ext([[-.98, 3.02], [-.9, 3.16], [.98, 3.1], [1.06, 3.0]], 1.62, .03), W); add(b, box(1.7, .04, 1.4), M.black, .02, 3.01);
  for (const x of [-.86, .92]) for (const s of [-1, 1]) add(b, cyl(.065, .06, 20), M.lamp, x + Math.sign(x) * .06, 2.98, s * .6, 0, 0, Math.PI / 2);
  add(b, cyl(.05, .1, 16), new THREE.MeshStandardMaterial({ color: '#ff8a1c', emissive: '#ff7a00', emissiveIntensity: .7 }), -.52, 2.72, .7);
  // рама вальца
  for (const s of [-1, 1]) { add(b, ext([[.5, .62], [.52, .98], [1.32, 1.12], [2.2, 1.0], [2.2, .72], [1.95, .52], [.8, .44]], .09, .015), D, 0, 0, s * 1.0); add(b, box(.34, .3, .04), M.black, 1.36, .74, s * 1.05);
    for (const [x, y] of [[.72, .8], [.72, .62], [1.08, .92], [1.08, .7], [1.66, .92], [1.66, .7], [2.0, .88], [2.0, .74]]) add(b, cyl(.028, .03, 10), std('#b98a3c', .4, .6), x, y, s * 1.06, Math.PI / 2); }
  add(b, box(.2, .46, 2.08, .04), G, 2.24, .86); add(b, box(.16, .34, 1.95), D, .5, .8); add(b, box(.1, .06, 1.8), M.black, .74, 1.2);
  fuse(b);
  const drum = grp(g, 1.36, .64, 0), tex = document.createElement('canvas'); tex.width = 512; tex.height = 64; { const x = tex.getContext('2d'); x.fillStyle = '#b9bcbe'; x.fillRect(0, 0, 512, 64); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${i % 2 ? '255,255,255' : '60,64,66'},${Math.random() * .16})`; x.fillRect(Math.random() * 512, Math.random() * 64, 2 + Math.random() * 60, 1); } }
  const dt = new THREE.CanvasTexture(tex); dt.colorSpace = THREE.SRGBColorSpace; dt.rotation = Math.PI / 2; dt.wrapS = dt.wrapT = THREE.RepeatWrapping;
  const ds = new THREE.MeshStandardMaterial({ map: dt, roughness: .34, metalness: .75 });
  const cy = new THREE.Mesh(new THREE.CylinderGeometry(.64, .64, 1.82, 72, 1, true).rotateX(Math.PI / 2), ds); drum.add(cy);
  for (const s of [-1, 1]) { add(drum, new THREE.TorusGeometry(.6, .04, 10, 60), M.steel, 0, 0, s * .89); add(drum, new THREE.CircleGeometry(.6, 48), M.cast, 0, 0, s * .8, s < 0 ? Math.PI : 0); }
  const w = [], tread = []; for (let i = 0; i < 18; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / 18 * Math.PI * 2, q = new THREE.BoxGeometry(.12, .07, .24); q.rotateY(s * .5); q.translate(0, .6, s * .11); q.rotateZ(a); tread.push(q); }
  const tg = mergeGeometries(tread), prof = [[.3, -.2], [.42, -.23], [.55, -.22], [.6, -.17], [.6, .17], [.55, .22], [.42, .23], [.3, .2]].map(p => new THREE.Vector2(...p)), tyre = new THREE.LatheGeometry(prof, 48).rotateX(Math.PI / 2);
  for (const s of [-1, 1]) { const q = grp(g, -1.2, .64, s * .74); add(q, tyre, M.rubber); add(q, tg, M.rubber); add(q, cyl(.31, .3, 36), D, 0, 0, 0, Math.PI / 2); add(q, cyl(.16, .4, 24), M.dark, 0, 0, s * .02, Math.PI / 2); for (let i = 0; i < 8; i++) add(q, cyl(.022, .04, 8), M.steel, Math.cos(i * .785) * .22, Math.sin(i * .785) * .22, s * .16, Math.PI / 2); w.push(fuse(q)); }
  return { root: g, drum, roll: a => { drum.rotation.z = -a; w.forEach(q => q.rotation.z = -a); } };
}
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
