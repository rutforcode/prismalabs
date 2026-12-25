// World units are diagram coordinates. Each experiment defines its physical scale.
const $ = (id) => document.getElementById(id),
  labs = [],
  { PI, sin, cos, sqrt, abs, exp } = Math,
  TAU = 2 * PI,
  rad = PI / 180;
const mint = 0x57efcb,
  amber = 0xffac59,
  blue = 0x61baff,
  pink = 0xff7191,
  white = 0xe2f3ff,
  steel = 0x839caf;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const scene = new THREE.Scene(),
  root = new THREE.Group(),
  camera = new THREE.PerspectiveCamera(38, 1, 0.05, 200);
const renderer = new THREE.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: false,
});
const canvas = renderer.domElement;
$("view").append(canvas);
renderer.setPixelRatio(Math.min(1.75, devicePixelRatio));
scene.add(root, new THREE.HemisphereLight(0xf0fcff, 0x527aa1, 1.85));
for (const [x, y, z, w] of [
  [4, 8, 4, 2.3],
  [-6, 4, -4, 1.7],
]) {
  const light = new THREE.DirectionalLight(0xffffff, w);
  light.position.set(x, y, z);
  scene.add(light);
}
const grid = new THREE.GridHelper(32, 32, 0x436680, 0x315168);
grid.material.transparent = true;
grid.material.opacity = 0.38;
grid.position.y = -2.6;
scene.add(grid);
scene.fog = new THREE.FogExp2(0x0c1e30, 0.018);
function clearScene() {
  root.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  root.clear();
}
function lab(group, id, title, legend, controls, formula, note, build) {
  labs.push({ group, id, title, legend, controls, formula, note, build });
}
function mesh(geometry, color, p, alpha = 1, parent = root) {
  const m = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.34,
      metalness: 0.16,
      emissive: color,
      emissiveIntensity: 0.13,
      transparent: alpha < 1,
      opacity: alpha,
      depthWrite: alpha === 1,
      side: THREE.DoubleSide,
    }),
  );
  m.position.copy(p);
  parent.add(m);
  return m;
}
function ball(p, r = 0.18, c = amber, a = 1, parent = root) {
  return mesh(new THREE.SphereGeometry(r, 24, 16), c, p, a, parent);
}
function box(p, w, h, d, c = steel, a = 1, parent = root) {
  return mesh(new THREE.BoxGeometry(w, h, d), c, p, a, parent);
}
function disc(p, r, h, c = steel, a = 1) {
  return mesh(new THREE.CylinderGeometry(r, r, h, 64), c, p, a);
}
function path(n, fn) {
  return Array.from({ length: n + 1 }, (_, i) => fn(i / n, i));
}
function line(pts, c = mint, a = 1) {
  const l = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: c, transparent: a < 1, opacity: a }),
  );
  l.frustumCulled = false;
  root.add(l);
  return l;
}
function update(l, fn) {
  const attr = l.geometry.attributes.position;
  for (let j = 0; j < attr.count; j++) {
    let p = fn(j / (attr.count - 1), j);
    attr.setXYZ(j, p.x, p.y, p.z);
  }
  attr.needsUpdate = true;
}
function tube(pts, r = 0.04, c = mint, a = 1, parent = root) {
  return mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(pts),
      Math.max(12, pts.length * 2),
      r,
      8,
    ),
    c,
    V(0, 0),
    a,
    parent,
  );
}
function rod(start, end, r = 0.04, c = steel) {
  let o = disc(V(0, 0), r, 1, c);
  return aim(o, start, end);
}
function aim(o, start, end) {
  const v = end.clone().sub(start);
  o.position.lerpVectors(start, end, 0.5);
  o.scale.y = v.length();
  o.quaternion.setFromUnitVectors(V(0, 1), v.normalize());
  return o;
}
function arrow(start, end, c = mint) {
  const o = new THREE.Group();
  root.add(o);
  mesh(new THREE.CylinderGeometry(0.032, 0.032, 1, 10), c, V(0, 0.5), 1, o);
  mesh(new THREE.ConeGeometry(0.12, 0.3, 16), c, V(0, 1), 1, o);
  return point(o, start, end);
}
function point(o, start, end) {
  const v = end.clone().sub(start),
    l = v.length();
  o.visible = l > 0.01;
  o.position.copy(start);
  o.quaternion.setFromUnitVectors(V(0, 1), v.normalize());
  o.children[0].scale.y = l * 0.88;
  o.children[0].position.y = l * 0.44;
  o.children[1].position.y = l * 0.9;
  o.children[1].scale.setScalar(Math.min(1, (l * 2) / 3));
  return o;
}
function ring(p, r, c, opacity = 1) {
  return line(
    path(100, (u) => V(p.x + r * cos(TAU * u), p.y, p.z + r * sin(TAU * u))),
    c,
    opacity,
  );
}
function run(duration, frame, angle = [0.42, 0.31]) {
  return { duration, frame, angle };
}
