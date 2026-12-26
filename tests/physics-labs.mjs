// Run from the repository root with node tests/physics-labs.mjs.
// Execute the same classic scripts as index.html, replacing only GPU and DOM setup.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
const file = (name) => readFileSync(name, "utf8");
const ctx = vm.createContext({
  console,
  devicePixelRatio: 1,
  document: { getElementById: () => ({ append() {} }) },
});
const evaluate = (source) => vm.runInContext(source, ctx);
evaluate(file("vendor/three.min.js"));
evaluate("THREE.WebGLRenderer = class {setPixelRatio(){}}");
for (const name of [
  "scene",
  "examples",
  "labs/fields",
  "labs/mechanics",
  "labs/waves",
  "labs/optics",
  "labs/bench",
  "labs/dc",
  "labs/electronics",
])
  evaluate(file(name + ".js"));
const labs = evaluate("labs");

assert.equal(new Set(labs.map((l) => l.id)).size, 31);
function create(lab, params) {
  evaluate("clearScene()");
  const s = lab.build(params ?? lab.controls.map((c) => c[4]));
  assert.ok(Number.isFinite(s.duration) && s.duration > 0, lab.id);
  return s;
}
for (const l of labs) {
  assert.ok(evaluate("examples")[l.id], l.id);
  for (const key of [1, 2, 4]) {
    const s = create(
      l,
      l.controls.map((c) => c[key]),
    );
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const readings = s.frame(t * s.duration);
      assert.equal(readings.length, 3);
      for (const [, value] of readings) assert.ok(Number.isFinite(value), l.id);
      evaluate("root").traverse((o) => {
        for (const v of [o.position, o.quaternion, o.scale])
          assert.ok(v.toArray().every(Number.isFinite), l.id);
      });
    }
  }
}
function read(id, t = 0, p) {
  const s = create(
    labs.find((l) => l.id === id),
    p,
  );
  return s.frame(t * s.duration).map((m) => m[1]);
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + " vs " + b);
near(read("helix")[0], 2.6 / 5.6);
near(read("wire")[0], 20);
near(read("capacitor")[0], 13.281);
near(read("motor", 0.25)[1], 0.24);
near(read("induction", 0.125)[1], 0.24 * Math.PI);
near(read("pinning", 0, [93, 92, 80, 1])[0], 0);
near(read("projectile", 1)[1], 0);
near(read("pendulum")[0], 2 * Math.PI * Math.sqrt(2 / 9.81));
near(
  read("spring", 0.32)
    .slice(1)
    .reduce((a, b) => a + b),
  6,
);
near(read("atwood")[0], 9.81 / 7);
const [a, b] = read("collision", 1);
near(2 * a + b, 6);
near(read("orbit")[0], 0.52);
near(read("transverse")[0], 2.1);
near(read("standing")[1], 0.9);
near(read("beats")[0], 0.4);
near(read("sound")[2], 0.3 * Math.PI);
near(read("ripple", 0, [3, 2, 180])[0], 0);
near(read("polarization")[1], 37.5);
near(
  read("refraction", 0, [60, 1.5, 1])[2],
  (Math.asin(2 / 3) * 180) / Math.PI,
);
near(read("lens")[0], 15);
near(read("mirror")[1], 5);
near(read("slits")[0], 11 / 3);
near(read("bragg")[2], 100);
near(read("photoelectric", 0, [700, 3, 4])[1], 0);
// Bench uses real-positive distance for both transmitted and reflected rays.
const bench = labs.find((l) => l.id === "optics");
assert.deepEqual(Array.from(read("optics")), [18, -0.5, -3]);
near(read("optics", 0, [6, 0, 12, 36, 6, 0])[0], -36);
near(read("optics", 0, [7, 0, 12, 36, 6, 0])[0], 18);
near(read("optics", 0, [8, 0, 12, 36, 6, 0])[0], -9);
near(read("optics", 0, [0, 0, 12, 8, 6, 0])[1], 3);
near(read("optics", 0, [3, 0, 12, 36, 6, 0])[1], 0.25);
assert.equal(read("optics", 0, [7, 1, 12, 12, 6, 0])[0], "∞");
assert.equal(read("optics", 0, [6, 2, 12, 36, 6, 0])[0], "∞");
near(
  read("optics", 0, [3, 3, 12, 36, 6, 5])[2],
  -12 * Math.tan((5 * Math.PI) / 180),
);
for (let element = 0; element < 9; element++) {
  for (let source = 0; source < 4; source++) {
    for (const distance of [8, 11, 12, 13, 36, 50]) {
      const p = [element, source, 12, distance, 5, 6];

      const { rays, v, dir, image } = evaluate(
        "traceBench(" + JSON.stringify(p) + ")",
      );
      assert.equal(dir, element < 6 ? 1 : -1);
      for (const ray of rays) {
        if (source < 2) near(ray.y - distance * ray.incoming, 5);
        if (image) {
          near(ray.y + v * ray.outgoing, image.y);
          near(image.x, dir * v);
        } else near(ray.outgoing, rays[0].outgoing);
      }
      if (distance !== 8) continue;
      create(bench, p).frame(1.75);
      evaluate("root").traverse((o) => {
        if (o.geometry)
          assert.ok(
            o.geometry.attributes.position.array.every(Number.isFinite),
          );
      });
    }
  }
}
console.log(
  "31 labs passed examples, bounds, transforms and reference calculations.",
);
