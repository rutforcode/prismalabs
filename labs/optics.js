{
  const group = "Optics & Modern Physics";
  function lightRay(start, end, c) {
    rod(start, end, 0.028, c);
    const dot = ball(start, 0.094, c);
    return (phase) => dot.position.lerpVectors(start, end, phase);
  }
  lab(
    group,
    "refraction",
    "Refraction and total reflection",
    [
      ["Incident", amber],
      ["Reflected", pink],
      ["Refracted", mint],
    ],
    [
      ["Angle to normal", 0, 85, 1, 45, "°"],
      ["First index", 1, 2.5, 0.01, 1, ""],
      ["Second index", 1, 2.5, 0.01, 1.5, ""],
    ],
    "n₁ sin θ₁ = n₂ sin θ₂",
    "Increase the first index above the second, then increase incidence until the transmitted ray disappears. Ray markers show directions only.",
    ([a, n, m]) => {
      const q = a * rad,
        u = (n / m) * sin(q),
        O = V(0, 0),
        tir = u > 1;
      box(O, 9, 0.04, 5, blue, 0.23);
      line([V(0, -3), V(0, 3)], white);
      const incoming = lightRay(V(-3.35 * sin(q), 3.35 * cos(q)), O, amber);
      const reflected = lightRay(O, V(3.35 * sin(q), 3.35 * cos(q)), pink);
      const transmitted = tir
        ? null
        : lightRay(O, V(3.35 * u, -3.35 * sqrt(1 - u * u)), mint);
      return run(
        4,
        (t) => {
          let phase = (t % 2) / 2;
          incoming(Math.min(1, phase * 2));
          reflected(Math.max(0, phase * 2 - 1));
          transmitted?.(Math.max(0, phase * 2 - 1));
          return [
            ["Incidence", a, "°"],
            ["Reflection", a, "°"],
            tir
              ? ["Critical angle", Math.asin(m / n) / rad, "°"]
              : ["Refraction", Math.asin(u) / rad, "°"],
          ];
        },
        [0.21, 0.21],
      );
    },
  );
  lab(
    group,
    "lens",
    "Converging lens",
    [
      ["Object", amber],
      ["Real image", mint],
      ["Lens", blue],
    ],
    [
      ["Focal length", 5, 15, 0.5, 10, "cm"],
      ["Object distance", 20, 60, 1, 30, "cm"],
      ["Object height", 2, 10, 0.5, 8, "cm"],
    ],
    "1/f = 1/u + 1/v",
    "Slide the object toward twice the focal length. The inverted image becomes the same size as the object. Thin lens and paraxial rays, real images only.",
    ([f, u, h]) => {
      const v = (f * u) / (u - f),
        s = Math.min(9 / (v + u), 2.6 / (h * Math.max(1, v / u))),
        cx = (u - v) * s * 0.5;
      const O = V(cx, 0),
        P = V(cx - u * s, h * s),
        Q = V(cx + v * s, (-h * s * v) / u),
        F = V(cx, h * s);
      const lens = ball(O, 1, blue, 0.34);
      lens.scale.set(0.24, 2.7, 2.7);
      line([V(-5, 0), V(5, 0)], white, 0.7);
      for (let sign of [-1, 1]) ball(V(cx + sign * f * s, 0), 0.09, white);
      arrow(V(P.x, 0), P, amber);
      arrow(V(Q.x, 0), Q, mint);
      const rays = [
        lightRay(P, F, amber),
        lightRay(F, Q, mint),
        lightRay(P, Q, white),
      ];
      return run(
        4,
        (t) => {
          const q = (t % 2) / 2;
          rays[0](Math.min(1, q * 2));
          rays[1](Math.max(0, q * 2 - 1));
          rays[2](q);
          return [
            ["Image distance", v, "cm"],
            ["Magnification", -v / u, "×"],
            ["Image height", (-v * h) / u, "cm"],
          ];
        },
        [0.12, 0.22],
      );
    },
  );
  lab(
    group,
    "mirror",
    "Plane mirror",
    [
      ["Object", amber],
      ["Virtual image", blue],
      ["Reflection", mint],
    ],
    [
      ["Distance", 0.5, 4, 0.1, 2.5, "m"],
      ["Object height", 0.5, 2.5, 0.1, 1.5, "m"],
      ["Ray tilt", -20, 20, 1, -12, "°"],
    ],
    "dᵢ = −dₒ  ·  m = 1",
    "The pale extensions behind the mirror meet at a virtual image. Rotate the view to see the equal distances on opposite sides. Markers trace rays.",
    ([d, h, a]) => {
      box(V(0, 0), 0.035, 6.2, 4, blue, 0.24);
      const P = V(-d, h - 1),
        Q = V(d, h - 1),
        m = d * Math.tan(a * rad);
      arrow(V(-d, -1), P, amber);
      arrow(V(d, -1), Q, blue);
      const hit = V(0, h - 1 + m),
        exit = V(-d, h - 1 + 2 * m),
        inc = lightRay(P, hit, amber),
        out = lightRay(hit, exit, mint);
      line([hit, Q], white, 0.6);
      line([P, Q], white, 0.6);
      return run(
        4,
        (t) => {
          inc(Math.min(t % 2, 1));
          out(Math.max((t % 2) - 1, 0));
          return [
            ["Image distance", -d, "m"],
            ["Separation", 2 * d, "m"],
            ["Reflected angle", abs(a), "°"],
          ];
        },
        [-0.35, 0.16],
      );
    },
  );
  lab(
    group,
    "slits",
    "Double-slit interference",
    [
      ["Slits", amber],
      ["Intensity", mint],
      ["Detector", pink],
    ],
    [
      ["Wavelength", 400, 700, 5, 550, "nm"],
      ["Slit separation", 0.15, 0.6, 0.01, 0.3, "mm"],
      ["Screen distance", 1, 3, 0.1, 2, "m"],
    ],
    "Δy ≈ λL / d",
    "Look at the bright fringes on the screen. Doubling slit spacing halves the fringe interval. A probe scans ±10 mm. Narrow slits, small angles, schematic rays.",
    ([l, d, L]) => {
      const gap = (0.001 * l * L) / d,
        I = (y) => cos((PI * y) / gap) ** 2;
      const x = -3.3,
        screen = 3.3;
      for (let sign of [-1, 1]) {
        const p = V(x, 0, sign * d * 2);
        box(p, 0.2, 3, 0.07, amber);
        line([p, V(screen, 0, -3.8)], amber, 0.42);
        line([p, V(screen, 0, 3.8)], amber, 0.42);
      }
      const geometry = new THREE.PlaneGeometry(8, 4, 400, 1),
        attr = geometry.attributes.position,
        cols = [];
      for (let i = 0; i < attr.count; i++) {
        const v = I(attr.getX(i) * 2.5);
        cols.push(v * 0.13, v, 0.72 * v);
      }
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
      const panel = new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          vertexColors: true,
          side: THREE.DoubleSide,
        }),
      );
      panel.rotation.y = -PI / 2;
      panel.position.x = screen;
      root.add(panel);
      const probe = box(V(screen - 0.1, 0), 0.08, 4.3, 0.05, pink);
      return run(
        10,
        (t) => {
          const y = 2 * t - 10;
          probe.position.z = 0.4 * y;
          return [
            ["Fringe interval", gap, "mm"],
            ["Probe position", y, "mm"],
            ["Relative intensity", 100 * I(y), "%"],
          ];
        },
        [-0.8, 0.39],
      );
    },
  );
  lab(
    group,
    "bragg",
    "Bragg diffraction",
    [
      ["Lattice", blue],
      ["Incident", amber],
      ["Reflected", mint],
    ],
    [
      ["Glancing angle", 5, 75, 0.5, 30, "°"],
      ["Plane spacing", 0.1, 0.4, 0.01, 0.2, "nm"],
      ["Wavelength", 0.05, 0.4, 0.01, 0.2, "nm"],
    ],
    "2d sin θ = nλ",
    "Set the path difference to a whole number of wavelengths to maximize the two-plane signal. Ray markers are illustrative. Atomic spacing is magnified.",
    ([a, d, l]) => {
      const q = a * rad,
        delta = 2 * d * sin(q),
        rays = [];
      for (let s of [-1, 1]) {
        let y = s * d * 3 - 0.7;
        for (let i = -4; i <= 4; i++)
          for (let j = -1; j <= 1; j++) ball(V(i, y, j), 0.1, blue, 0.8);
        let p = V(0, y);
        rays.push([
          lightRay(V(-3.2 * cos(q), y + 3.2 * sin(q)), p, amber),
          lightRay(p, V(3.2 * cos(q), y + 3.2 * sin(q)), mint),
        ]);
      }
      return run(
        4,
        (t) => {
          rays.forEach(([inc, out]) => {
            inc(Math.min(t % 2, 1));
            out(Math.max((t % 2) - 1, 0));
          });
          return [
            ["Path difference", delta, "nm"],
            ["Order ratio", delta / l, ""],
            ["Intensity", 100 * cos((PI * delta) / l) ** 2, "%"],
          ];
        },
        [0.25, 0.28],
      );
    },
  );
  lab(
    group,
    "photoelectric",
    "Photoelectric effect",
    [
      ["Photon", amber],
      ["Electron", mint],
      ["Metal", steel],
    ],
    [
      ["Wavelength", 200, 700, 5, 380, "nm"],
      ["Work function", 1.5, 5, 0.1, 2.3, "eV"],
      ["Photon rate", 1, 8, 1, 4, "relative"],
    ],
    "Kₘₐₓ = hc / λ − Φ",
    "Try increasing photon rate below threshold. No electrons escape until each photon has enough energy. Particle times and speeds are illustrative.",
    ([l, W, n]) => {
      const e = 1239.841984 / l,
        K = Math.max(0, e - W);
      box(V(0, -1.7), 7, 0.3, 4, steel);
      const pairs = Array.from({ length: n }, () => [
        ball(V(0, 0), 0.115),
        ball(V(0, 0), 0.12, mint),
      ]);
      return run(6, (t) => {
        pairs.forEach(([p, b], i) => {
          const u = (t + (2 * i) / n) % 2,
            z = ((i % 3) - 1) * 0.9,
            x = 2 * (i / n - 0.5);
          p.visible = u < 1;
          b.visible = u >= 1 && K > 0;
          p.position.set(x - 3 * (1 - u), -1.5 + 4 * (1 - u), z);
          b.position.set(x + (u - 1) * 2, -1.5 + 2 * sqrt(K) * (u - 1), z);
        });
        return [
          ["Photon energy", e, "eV"],
          ["Max energy", K, "eV"],
          ["Threshold", 1239.841984 / W, "nm"],
        ];
      });
    },
  );
}
