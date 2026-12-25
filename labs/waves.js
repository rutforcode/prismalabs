{
  const group = "Waves & Oscillations";
  // The highlighted bead follows one material point, not a traveling crest.
  function stringScene(y, color, offset = 0) {
    const cord = line(
      path(240, (u) => V(10 * u - 5, 0, offset)),
      color,
    );
    const beads = path(40, (u) =>
      ball(
        V(10 * u - 5, 0, offset),
        u === 0.5 ? 0.15 : 0.071,
        u === 0.5 ? amber : color,
      ),
    );
    return (t) => {
      update(cord, (u) => V(10 * u - 5, y(10 * u, t), offset));
      beads.forEach((b, j) => (b.position.y = y(j / 4, t)));
    };
  }
  lab(
    group,
    "transverse",
    "Traveling wave",
    [
      ["String", mint],
      ["Tracer", amber],
    ],
    [
      ["Wavelength", 1, 8, 0.1, 3, "m"],
      ["Frequency", 0.1, 3, 0.1, 0.7, "Hz"],
      ["Amplitude", 0.1, 2, 0.1, 1, "m"],
    ],
    "y = A sin[2π(x / λ − ft)]",
    "The orange point moves vertically while the wave travels horizontally. Compare the speed of the point with the phase speed.",
    ([l, f, a]) => {
      const y = (x, t) => a * sin(TAU * (x / l - f * t)),
        draw = stringScene(y, mint);
      return run(
        3 / f,
        (t) => {
          draw(t);
          return [
            ["Phase speed", l * f, "m/s"],
            ["Displacement", y(5, t), "m"],
            ["Period", 1 / f, "s"],
          ];
        },
        [0.23, 0.24],
      );
    },
  );
  lab(
    group,
    "standing",
    "Standing wave",
    [
      ["String", mint],
      ["Nodes", pink],
    ],
    [
      ["Mode", 1, 8, 1, 3, ""],
      ["Wave speed", 2, 16, 0.5, 6, "m/s"],
      ["Amplitude", 0.2, 2, 0.1, 1.5, "m"],
    ],
    "fₙ = n v / (2L)",
    "Both ends of the 10 m string are fixed. Change the mode and count the stationary points, including the endpoints.",
    ([n, v, a]) => {
      const f = (n * v) / 20,
        y = (x, t) => a * sin((PI * n * x) / 10) * cos(TAU * f * t),
        draw = stringScene(y, mint);
      for (let i = 0; i <= n; i++) ball(V((10 * i) / n - 5, 0), 0.16, pink);
      return run(3 / f, (t) => {
        draw(t);
        return [
          ["Nodes", n + 1, ""],
          ["Frequency", f, "Hz"],
          ["Wavelength", 20 / n, "m"],
        ];
      });
    },
  );
  lab(
    group,
    "beats",
    "Acoustic beats",
    [
      ["Tone A", blue],
      ["Tone B", pink],
      ["Sum", mint],
    ],
    [
      ["First tone", 1, 6, 0.1, 3, "Hz"],
      ["Second tone", 1, 6, 0.1, 3.4, "Hz"],
      ["Amplitude", 0.1, 1, 0.1, 0.75, "Pa"],
    ],
    "fᵦ = |f₂ − f₁|",
    "The back traces show separate tones and the front trace their sum. These very low frequencies make the beat envelope visible. Time runs along each trace.",
    ([a, b, A]) => {
      const s = (t, f) => A * sin(TAU * f * t);
      const lines = [blue, pink, mint].map((c) =>
        line(
          path(250, (u) => V(0, 0)),
          c,
        ),
      );
      const p = ball(V(4.6, 0, 2), 0.13, mint);
      return run(
        10,
        (t) => {
          lines.forEach((l, i) =>
            update(l, (u) => {
              let q = t - 3 * (1 - u);
              return V(
                9.2 * u - 4.6,
                i === 0 ? s(q, a) : i === 1 ? s(q, b) : s(q, a) + s(q, b),
                2 * i - 2,
              );
            }),
          );
          p.position.y = s(t, a) + s(t, b);
          return [
            ["Beat rate", abs(a - b), "Hz"],
            ["Pressure", p.position.y, "Pa"],
            ["Envelope", 2 * A * abs(cos(PI * (a - b) * t)), "Pa"],
          ];
        },
        [0.14, 0.53],
      );
    },
  );
  lab(
    group,
    "sound",
    "Longitudinal sound wave",
    [
      ["Medium", blue],
      ["Tracer", amber],
    ],
    [
      ["Wavelength", 1.5, 5, 0.1, 2.7, "m"],
      ["Frequency", 0.2, 3, 0.1, 1, "Hz"],
      ["Amplitude", 0.02, 0.2, 0.01, 0.15, "m"],
    ],
    "ξ = A cos(kx − ωt)",
    "Follow the orange particles. They oscillate along the propagation direction. The displayed medium has a deliberately low sound speed.",
    ([l, f, A]) => {
      const points = [];
      for (let i = -24; i <= 24; i++)
        for (let j = 0; j < 6; j++) {
          const x = i * 0.19;
          points.push([
            ball(
              V(x, cos((j * PI) / 3), sin((j * PI) / 3)),
              0.072,
              i === 0 ? amber : blue,
            ),
            x,
          ]);
        }
      return run(3 / f, (t) => {
        for (let [b, x] of points)
          b.position.x = x + A * cos(TAU * (x / l - f * t));
        return [
          ["Phase speed", l * f, "m/s"],
          ["Tracer shift", A * cos(TAU * f * t), "m"],
          ["Peak speed", A * TAU * f, "m/s"],
        ];
      });
    },
  );
  lab(
    group,
    "ripple",
    "Two-source interference",
    [
      ["Wave surface", mint],
      ["Sources", amber],
    ],
    [
      ["Source separation", 1, 6, 0.1, 3, "m"],
      ["Wavelength", 0.8, 4, 0.1, 1.8, "m"],
      ["Phase difference", 0, 360, 5, 0, "°"],
    ],
    "y = A sin φ₁ + A sin φ₂",
    "Set the phase difference to 180° to cancel the waves along the centre line. Equal amplitudes are assumed, without distance attenuation.",
    ([d, l, p]) => {
      const a = p * rad;
      for (let x of [-d / 2, d / 2]) ball(V(x, 0.3), 0.16);
      const surface = mesh(
        new THREE.PlaneGeometry(9, 6, 80, 50),
        mint,
        V(0, 0),
        0.78,
      );
      surface.rotation.x = -PI / 2;
      surface.material.wireframe = true;
      const attr = surface.geometry.attributes.position;
      const phases = Array.from({ length: attr.count }, (_, i) =>
        [-1, 1].map(
          (s) =>
            (TAU * Math.hypot(attr.getX(i) + (s * d) / 2, attr.getY(i))) / l +
            (s === 1 ? a : 0),
        ),
      );
      return run(
        6,
        (t) => {
          phases.forEach(([m, n], i) =>
            attr.setZ(i, 0.32 * (sin(m - t * TAU) + sin(n - t * TAU))),
          );
          attr.needsUpdate = true;
          return [
            ["Centre amplitude", 0.64 * abs(cos(a / 2)), "m"],
            ["Wave speed", l, "m/s"],
            ["Phase lag", p, "°"],
          ];
        },
        [0.18, 0.82],
      );
    },
  );
  lab(
    group,
    "polarization",
    "Light through a polarizer",
    [
      ["Incident", amber],
      ["Transmitted", mint],
      ["Axis", white],
    ],
    [
      ["Axis angle", 0, 180, 1, 45, "°"],
      ["Incident intensity", 10, 100, 5, 75, "W/m²"],
    ],
    "I = I₀ cos² θ",
    "Rotate the analyser to block linearly polarized light. The two traces show the electric field before and after the filter. Propagation is slowed for viewing.",
    ([p, I]) => {
      const a = p * rad,
        A = 1.85 * sqrt(I / 100);
      box(V(0, 0), 0.08, 4.4, 4.4, blue, 0.24);
      rod(
        V(0, -2 * cos(a), -2 * sin(a)),
        V(0, 2 * cos(a), 2 * sin(a)),
        0.04,
        white,
      );
      const lines = [amber, mint].map((c) =>
        line(
          path(140, (u) => V(0, 0)),
          c,
        ),
      );
      return run(
        6,
        (t) => {
          lines.forEach((l, i) =>
            update(l, (u) => {
              let x = (u + i - 1) * 5,
                y = A * cos(TAU * (x / 2 - t));
              return i ? V(x, y * cos(a) ** 2, y * sin(a) * cos(a)) : V(x, y);
            }),
          );
          return [
            ["Transmission", 100 * cos(a) ** 2, "%"],
            ["Output", I * cos(a) ** 2, "W/m²"],
            ["Blocked", I * sin(a) ** 2, "W/m²"],
          ];
        },
        [0.52, 0.37],
      );
    },
  );
}
