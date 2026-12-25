{
  const group = "Electromagnetism";
  lab(
    group,
    "helix",
    "Charged particle in a magnetic field",
    [
      ["Particle", amber],
      ["Trajectory", mint],
      ["Field B", blue],
    ],
    [
      ["Magnetic field", 0.5, 3, 0.1, 1.4, "T"],
      ["Transverse speed", 1, 5, 0.1, 2.6, "m/s"],
      ["Axial speed", 0.2, 2, 0.1, 0.55, "m/s"],
      ["Charge-to-mass ratio", 2, 6, 0.1, 4, "C/kg"],
    ],
    "r = v⊥ / ω  ·  ω = |q|B / m",
    "Increase B to tighten the helix. The field changes the direction of motion while speed stays constant. The view rescales at extreme settings.",
    ([B, v, u, q]) => {
      const w = q * B,
        r = v / w,
        P = TAU / w,
        s = Math.min(4.2, 2.4 / r, 9 / (2 * P * u)),
        D = Math.min(8 * P, 9 / (s * u));
      const pos = (t) =>
        V((t - D / 2) * u * s, r * s * cos(w * t), -r * s * sin(w * t));
      for (const y of [-2, 0, 2])
        for (const z of [-1.9, 1.9]) arrow(V(-4.7, y, z), V(4.7, y, z), blue);
      const track = path(220, (f) => pos(f * D));
      tube(track, 0.055, mint, 0.87);
      const b = ball(pos(0), 0.23),
        a = ball(pos(0), 0.39, amber, 0.19);
      return run(
        D,
        (t) => {
          b.position.copy(pos(t));
          a.position.copy(b.position);
          return [
            ["Radius", r, "m"],
            ["Pitch", P * u, "m"],
            ["Axial position", u * t, "m"],
          ];
        },
        [-0.49, 0.34],
      );
    },
  );
  lab(
    group,
    "wire",
    "Field around a wire",
    [
      ["Current", amber],
      ["Magnetic field", mint],
      ["Probe", white],
    ],
    [
      ["Current", -10, 10, 0.5, 5, "A"],
      ["Probe distance", 1, 8, 0.1, 5, "cm"],
    ],
    "B = μ₀ I / (2πr)",
    "Reverse the current to reverse the field. The dots mark field direction around a long straight wire. Their motion is a visual guide.",
    ([I, r]) => {
      rod(V(0, -3), V(0, 3), 0.13, amber);
      arrow(V(0.23, -Math.sign(I) * 1.2), V(0.23, Math.sign(I) * 1.2), amber);
      const marks = [];
      for (let j = 1; I !== 0 && j < 6; j++) {
        ring(V(0, 0), j * 0.65, mint, 0.2 + 0.07 * abs(I));
        marks.push(ball(V(0, 0), 0.12, mint));
      }
      ball(V(0.42 * r, 0), 0.15, white);
      arrow(V(0.42 * r, 0), V(0.42 * r, 0, -Math.sign(I) * 1.2), mint);
      return run(
        8,
        (t) => {
          marks.forEach((b, i) =>
            b.position.set(
              0.65 * (i + 1) * cos((t * I) / 3),
              0,
              -0.65 * (i + 1) * sin((t * I) / 3),
            ),
          );
          return [
            ["Field magnitude", (20 * abs(I)) / r, "µT"],
            ["Distance", r, "cm"],
            ["Current", I, "A"],
          ];
        },
        [0.36, 0.6],
      );
    },
  );
  lab(
    group,
    "capacitor",
    "Parallel plate capacitor",
    [
      ["Positive", pink],
      ["Negative", blue],
      ["Field", mint],
    ],
    [
      ["Voltage", 1, 50, 1, 20, "V"],
      ["Plate separation", 1, 8, 0.1, 4, "mm"],
      ["Plate area", 20, 100, 1, 60, "cm²"],
      ["Relative permittivity", 1, 6, 0.1, 1, ""],
    ],
    "C = ε₀ εᵣ A / d",
    "Increase separation at fixed voltage. Capacitance and field decrease. This uniform dielectric model neglects fringing. Plate spacing is exaggerated.",
    ([v, d, A, k]) => {
      const w = 0.59 * sqrt(A),
        y = 0.285 * d,
        C = (8.854 * k * A * 0.1) / d;
      for (let s of [-1, 1])
        box(V(0, y * s), w, 0.11, w, s === 1 ? pink : blue, 0.76);
      box(V(0, 0), w * 0.96, 2 * y, w * 0.96, white, k * 0.024);
      const dots = [];
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const x = i * w * 0.36,
            z = j * w * 0.36;
          arrow(V(x, y, z), V(x, -y, z), mint);
          dots.push(ball(V(x, 0, z), 0.055, white));
        }
      return run(5, (t) => {
        dots.forEach((b) => (b.position.y = y * (1 - 2 * (t % 1))));
        return [
          ["Capacitance", C, "pF"],
          ["Charge", C * v, "pC"],
          ["Field", v / d, "kV/m"],
        ];
      });
    },
  );
  lab(
    group,
    "motor",
    "DC motor torque",
    [
      ["Coil", amber],
      ["North", pink],
      ["South", blue],
    ],
    [
      ["Current", 0.5, 6, 0.1, 2, "A"],
      ["Magnetic field", 0.1, 1, 0.05, 0.5, "T"],
      ["Windings", 1, 50, 1, 12, "turns"],
      ["Driven speed", 5, 60, 1, 15, "rpm"],
    ],
    "τ = N I A B |sin θ|",
    "A split ring reverses current every half turn. Scrub to a dead point where torque vanishes. Speed is prescribed. Coil area is 0.02 m².",
    ([I, B, N, rpm]) => {
      box(V(-3.6, 0), 1.4, 4, 3, pink);
      box(V(3.6, 0), 1.4, 4, 3, blue);
      for (let y of [-1.65, 1.65]) arrow(V(-2.9, y), V(2.9, y), mint);
      const coil = new THREE.Group();
      root.add(coil);
      for (let s of [-1, 1]) {
        box(V(0, 1.35 * s), 0.14 + N * 0.004, 0.14, 3, amber, 1, coil);
        box(V(0, 0, s * 1.5), 0.14 + N * 0.004, 2.8, 0.14, amber, 1, coil);
      }
      rod(V(0, -2.5), V(0, 2.6), 0.09, steel);
      const D = 60 / rpm;
      return run(D, (t) => {
        let a = (TAU * t) / D;
        coil.rotation.y = a;
        return [
          ["Angle", a / rad, "°"],
          ["Torque", N * I * B * 0.02 * abs(sin(a)), "N·m"],
          ["Peak torque", N * I * B * 0.02, "N·m"],
        ];
      });
    },
  );
  lab(
    group,
    "induction",
    "Faraday induction",
    [
      ["Coil", amber],
      ["Field", blue],
      ["Normal", mint],
    ],
    [
      ["Frequency", 0.1, 2, 0.1, 0.5, "Hz"],
      ["Field strength", 0.1, 2, 0.1, 0.8, "T"],
      ["Area", 5, 100, 1, 50, "cm²"],
      ["Windings", 1, 200, 1, 60, "turns"],
    ],
    "ℰ = −N dΦ / dt",
    "Rotate a generator coil through a uniform field. The induced voltage peaks when flux crosses zero. Compare the signs over a full turn.",
    ([f, B, A, N]) => {
      const g = new THREE.Group();
      root.add(g);
      const r = 0.24 * sqrt(A);
      for (let i = -2; i <= 2; i++)
        tube(
          path(60, (u) => V(r * cos(TAU * u), i * 0.09, r * sin(TAU * u))),
          0.04,
          amber,
          1,
          g,
        );
      for (let i = -2; i <= 2; i++)
        arrow(V(i * 1.4, -2.6), V(i * 1.4, 2.6), blue);
      const n = arrow(V(0, 0), V(0, 2.6), mint),
        p = B * A * 1e-4;
      return run(2 / f, (t) => {
        let a = t * TAU * f;
        g.rotation.z = a;
        point(n, V(0, 0), V(-2.6 * sin(a), 2.6 * cos(a)));
        return [
          ["Flux per turn", 1e3 * p * cos(a), "mWb"],
          ["EMF", N * p * TAU * f * sin(a), "V"],
          ["Angular speed", TAU * f, "rad/s"],
        ];
      });
    },
  );
  lab(
    group,
    "pinning",
    "Superconductor levitation",
    [
      ["Ceramic", mint],
      ["Magnet", blue],
      ["Pinned flux", amber],
    ],
    [
      ["Temperature", 65, 110, 1, 77, "K"],
      ["Critical temperature", 80, 100, 1, 92, "K"],
      ["Pinning strength", 0, 100, 1, 72, "%"],
      ["Disturbance", 0, 2, 0.1, 1, "cm"],
    ],
    "x = x₀ e⁻ᵝᵗ cos(ωt)",
    "An illustrative damped model for a levitated type-II disc. Increase pinning to resist sideways motion. Above Tc the disc rests on the magnet. Heights are illustrative.",
    ([T, Tc, p, A]) => {
      const cold = T < Tc,
        h = cold ? 2.6 * sqrt(1 - T / Tc) : 0,
        w = sqrt(p) * 0.6;
      disc(V(0, -1.35), 2.65, 1, blue);
      const puck = disc(V(0, 0), 1.68, 0.43, cold ? mint : steel);
      let pins = Array.from({ length: cold ? Math.round(p * 0.1) : 0 }, () =>
        rod(V(0, 0), V(0, 1), 0.028, amber),
      );
      return run(8, (t) => {
        let x = cold ? A * exp(-0.34 * t) * cos(w * t) : 0;
        puck.position.set(x, h - 0.635, 0);
        pins.forEach((o, i) => {
          let a = (TAU * i) / pins.length;
          aim(o, V(cos(a), -0.85, sin(a)), V(x + cos(a), h + 0.58, sin(a)));
        });
        return [
          ["Gap", h, "cm"],
          ["Offset", x, "cm"],
          ["Tc − T", Tc - T, "K"],
        ];
      });
    },
  );
}
