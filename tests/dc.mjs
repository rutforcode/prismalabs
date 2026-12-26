// Run from repository root with node tests/dc.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const dc = vm.runInNewContext(readFileSync("labs/dc.js", "utf8") + "\nDC", {
  abs: Math.abs,
});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + " vs " + b);
const expected = {
  ohm: [10, 10],
  series: [5, 5],
  parallel: [10, 15],
  divider: [5, 5],
  kcl: [6, 6],
  kvl: [4, 2],
};
for (const { id, circuit, probe } of dc.lessons) {
  const { branches, supply } = dc.solve(circuit);
  near(branches[probe].v, expected[id][0]);
  near(-1000 * branches[supply].i, expected[id][1]);
  // Verify KCL at every node and total power balance for a range of values.
  for (const voltage of [-24, 0, 0.5, 10, 24])
    for (const resistance of [1, 20, 1000, 1e6])
      for (const closed of [0, 1]) {
        const net = JSON.parse(JSON.stringify(circuit));
        net.AD[1] = voltage;
        net.CF[1] = resistance;
        for (const p of Object.values(net)) if (p[0] === "S") p[1] = closed;
        const s = dc.solve(net);
        assert.ok(s.supply);
        const sums = Object.fromEntries([...dc.nodes].map((u) => [u, 0]));
        let power = 0;
        for (const [k, b] of Object.entries(s.branches)) {
          sums[k[0]] += b.i;
          sums[k[1]] -= b.i;
          power += b.p;
          if (net[k][0] === "R") near(b.i * net[k][1], b.v);
        }
        Object.values(sums).forEach((i) => near(i, 0));
        near(power, 0);
      }
}
const div = dc.lessons.find((l) => l.id === "divider").circuit;
const loaded = dc.solve({ ...div, BC: ["S", 1] });
near(loaded.volts.B, 10 / 3);
near(loaded.branches.AB.i, 1 / 150);
const circuit = { AD: ["V", 10], AB: ["W", 0], BE: ["R", 1000], DE: ["W", 0] };
const status = (net, text) => assert.equal(dc.solve(net).status, text);
status({}, "No supply");
status({ ...circuit, BE: ["S", 0] }, "Open circuit");
status({ ...circuit, BE: ["S", 1] }, "Short circuit");
status({ ...circuit, BE: ["V", 9] }, "Conflicting supplies");
status({ ...circuit, BE: ["V", 10] }, "Ideal loop");
status({ ...circuit, GH: ["R", 500] }, "Floating nodes");
status({ ...circuit, BE: ["R", 0] }, "Invalid circuit");
status({ ...circuit, BE: ["R", NaN] }, "Invalid circuit");
status({ ...circuit, BE: ["V", 25] }, "Invalid circuit");
status({ ...circuit, AZ: ["W", 0] }, "Invalid circuit");
near(dc.solve({ ...circuit, AB: ["V", 4] }).branches.BE.i, 0.006);
console.log(
  "6 DC reference circuits, 240 component variations and fault tests passed.",
);
