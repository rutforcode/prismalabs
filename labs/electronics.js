// The same grid drives the board, the schematic and the solver.
function dcPoint(node) {
  const i = DC.nodes.indexOf(node);
  return [(i % 3) - 1, Math.floor(i / 3) - 1];
}
function dcBoard(circuit, solution, markers) {
  const position = (u) => {
    const [x, y] = dcPoint(u);
    return V(x * 4.35, -y * 2.68, 0.3);
  };
  box(V(0, 0, -0.32), 11.65, 7.05, 0.43, 0x1a4852);
  box(V(0, 0, -0.1), 11.4, 6.8, 0.08, 0x255965);
  // Repeated sockets are instanced to keep the board lightweight on mobile.
  const holes = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.052, 0.052, 0.05, 8),
    new THREE.MeshBasicMaterial({ color: 0x0b2633 }),
    39 * 23,
  );
  let count = 0;
  for (let y = -11; y <= 11; y++)
    for (let x = -19; x <= 19; x++) {
      const m = new THREE.Matrix4().makeRotationX(PI / 2);
      m.setPosition(x * 0.28, y * 0.275, -0.06);
      holes.setMatrixAt(count++, m);
    }
  holes.addEventListener("removed", () => holes.dispose());
  root.add(holes);
  for (const u of DC.nodes) {
    const q = position(u);
    rod(V(q.x, q.y, -0.05), q, 0.24, 0xd6a85f);
    rod(q, V(q.x, q.y, 0.34), 0.126, 0x132736);
    markers.push({ name: u, pos: q, offset: -14, color: "#fff4cf" });
  }
  const motion = [];
  for (const [k, [type, value]] of Object.entries(circuit)) {
    const a = position(k[0]),
      b = position(k[1]);
    const at = (t, z = 0) =>
      a
        .clone()
        .lerp(b, t)
        .add(V(0, 0, z));
    const lead = (from, to, r, color) => rod(at(from), at(to), r, color);
    if (type === "W") lead(0, 1, 0.072, blue);
    else {
      lead(0, 0.3, 0.045, white);
      lead(0.7, 1, 0.045, white);
      if (type === "R") {
        lead(0.27, 0.73, 0.185, 0xe9b979);
        // Neutral end caps rather than a fixed, misleading resistance code.
        for (const t of [0.28, 0.67]) lead(t, t + 0.05, 0.195, 0x956035);
      }
      if (type === "V") {
        lead(0.252, 0.748, 0.34, 0x132633);
        lead(value < 0 ? 0.6 : 0.25, value < 0 ? 0.75 : 0.4, 0.346, pink);
        lead(0.46, 0.51, 0.35, steel);
      }
      if (type === "S") {
        const s = box(at(0.5), 1.2, 0.6, 0.35, 0x152832);
        if (a.x === b.x) s.rotation.z = PI / 2;
        const toggle = box(
          at(value ? 0.58 : 0.42, 0.25),
          0.48,
          0.42,
          0.25,
          value ? mint : pink,
        );
        if (a.x === b.x) toggle.rotation.z = PI / 2;
      }
      markers.push({
        name:
          type === "S"
            ? value
              ? "Closed"
              : "Open"
            : value + (type === "V" ? " V" : " Ω"),
        pos: at(0.5, 0.34),
        offset: -23,
        color: "#d4fff5",
      });
    }
    const i = solution.branches[k]?.i;
    if (i) {
      const dot = ball(at(0, 0.4), 0.085, mint);
      motion.push((t) => dot.position.copy(at(i > 0 ? t : 1 - t, 0.42)));
    }
  }
  return motion;
}
function dcSimulation(state) {
  const { circuit, red, black, mode, branch, board, electrons } = state;
  const solved = DC.solve(circuit),
    { volts, branches, supply } = solved;
  const markers = [],
    motions = board ? dcBoard(circuit, solved, markers) : [];
  const voltage =
    red in volts && black in volts ? volts[red] - volts[black] : "—";
  const current = branches[branch]?.i;
  const readings = [
    mode === "V"
      ? ["Probe " + red + " − " + black, voltage, "V"]
      : ["Current " + branch, current == null ? "—" : 1000 * current, "mA"],
    [
      "Supply " + (supply || ""),
      supply ? -1000 * branches[supply].i : "—",
      "mA",
    ],
    [
      "Load power",
      supply
        ? Object.keys(branches).reduce(
            (p, k) => p + (circuit[k][0] === "R" ? 1000 * branches[k].p : 0),
            0,
          )
        : "—",
      "mW",
    ],
  ];
  const sim = run(
    4,
    (t) => {
      for (const move of motions) move(electrons ? 1 - (t % 1) : t % 1);
      return readings;
    },
    [-0.13, 0.34],
  );
  return { ...sim, markers, solved };
}
for (const lesson of DC.lessons) {
  examples[lesson.id] = lesson.example;
  lab(
    "Electronics",
    lesson.id,
    lesson.title,
    [
      ["Wire", blue],
      ["Resistor", amber],
      ["Supply +", pink],
    ],
    [],
    lesson.formula,
    lesson.aim + " " + lesson.steps,
    (_, state) =>
      dcSimulation(
        state ?? {
          circuit: lesson.circuit,
          red: lesson.probe[0],
          black: lesson.probe[1],
          mode: "V",
          board: true,
        },
      ),
  );
  labs.at(-1).lesson = lesson;
}
