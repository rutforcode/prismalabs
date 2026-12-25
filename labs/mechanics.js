{
  const group = "Mechanics";
  lab(
    group,
    "projectile",
    "Projectile motion",
    [
      ["Projectile", amber],
      ["Path", mint],
      ["Velocity", blue],
    ],
    [
      ["Launch speed", 5, 50, 1, 20, "m/s"],
      ["Angle", 10, 80, 1, 40, "°"],
      ["Gravity", 1.6, 25, 0.01, 9.81, "m/s²"],
    ],
    "y = v₀t sin θ − gt²/2",
    "Set two angles that sum to 90°. They give the same range on level ground without air resistance. The view scales to fit each flight.",
    ([v, a, g]) => {
      const vx = v * cos(a * rad),
        vy = v * sin(a * rad),
        D = (2 * vy) / g,
        R = vx * D,
        H = (vy * vy) / (2 * g),
        s = Math.min(9 / R, 5 / H);
      const pos = (t) =>
        V(s * (vx * t - R / 2), -2.34 + s * (vy * t - (g * t * t) / 2));
      tube(
        path(64, (u) => pos(u * D)),
        0.034,
        mint,
      );
      box(V(0, -2.6), 10, 0.13, 2, steel, 0.44);
      const b = ball(pos(0), 0.23),
        arr = arrow(pos(0), pos(D), blue);
      return run(
        D,
        (t) => {
          const p = pos(t);
          b.position.copy(p);
          point(arr, p, p.clone().addScaledVector(V(vx, vy - g * t), 1.3 / v));
          return [
            ["Distance", vx * t, "m"],
            ["Height", vy * t - (g * t * t) / 2, "m"],
            ["Range", R, "m"],
          ];
        },
        [0.19, 0.19],
      );
    },
  );
  lab(
    group,
    "pendulum",
    "Simple pendulum",
    [
      ["Bob", amber],
      ["Path", mint],
    ],
    [
      ["Length", 0.5, 3, 0.05, 2, "m"],
      ["Initial angle", 2, 15, 1, 12, "°"],
      ["Gravity", 1.6, 20, 0.01, 9.81, "m/s²"],
    ],
    "T ≈ 2π √(L / g)",
    "Watch how length changes the period. Small-angle approximation, no friction. Try the same length on Earth and on the Moon.",
    ([l, a, g]) => {
      const w = sqrt(g / l),
        p = V(0, 2.4),
        A = a * rad;
      const pos = (q) => V(1.52 * l * sin(q), p.y - 1.52 * l * cos(q));
      box(p, 3, 0.2, 0.7);
      const rope = rod(p, pos(A)),
        b = ball(pos(A), 0.29);
      tube(
        path(40, (u) => pos((2 * u - 1) * A)),
        0.025,
        mint,
      );
      return run((2 * TAU) / w, (t) => {
        let q = A * cos(w * t);
        b.position.copy(pos(q));
        aim(rope, p, b.position);
        return [
          ["Period", TAU / w, "s"],
          ["Angle", q / rad, "°"],
          ["Speed", abs(l * A * w * sin(w * t)), "m/s"],
        ];
      });
    },
  );
  lab(
    group,
    "spring",
    "Mass on a spring",
    [
      ["Mass", amber],
      ["Spring", mint],
    ],
    [
      ["Mass", 0.2, 3, 0.1, 1, "kg"],
      ["Stiffness", 2, 50, 0.5, 12, "N/m"],
      ["Amplitude", 0.1, 1.5, 0.1, 1, "m"],
    ],
    "F = −kx  ·  ω = √(k / m)",
    "Move through a full cycle. Potential energy is greatest at the turning points, where kinetic energy is zero. Displacement is relative to equilibrium.",
    ([m, k, A]) => {
      const w = sqrt(k / m),
        b = ball(V(0, 0), 0.29 + 0.09 * m);
      box(V(0, 2.9), 3, 0.18, 1.3);
      const spring = tube(
        path(180, (u) =>
          V(0.34 * cos(12 * TAU * u), -u, 0.34 * sin(12 * TAU * u)),
        ),
        0.045,
        mint,
      );
      spring.position.y = 2.9;
      ring(V(0, 0), 1.15, white);
      return run((3 * TAU) / w, (t) => {
        let x = A * cos(w * t);
        b.position.y = x;
        spring.scale.y = 2.9 - x;
        return [
          ["Displacement", x, "m"],
          ["Potential", 0.5 * k * x * x, "J"],
          ["Kinetic", 0.5 * k * (A * A - x * x), "J"],
        ];
      });
    },
  );
  lab(
    group,
    "atwood",
    "Atwood machine",
    [
      ["Mass 1", amber],
      ["Mass 2", mint],
    ],
    [
      ["First mass", 0.5, 5, 0.1, 1.5, "kg"],
      ["Second mass", 0.5, 5, 0.1, 2, "kg"],
      ["Gravity", 1.6, 20, 0.01, 9.81, "m/s²"],
    ],
    "a = g (m₂ − m₁) / (m₁ + m₂)",
    "Balance the two masses, then increase one. The pulley is massless and the string does not stretch. Positive acceleration means mass 2 moves down.",
    ([m, n, g]) => {
      const a = (g * (n - m)) / (m + n),
        D = a === 0 ? 5 : sqrt(3 / abs(a));
      disc(V(0, 1.6), 1, 0.35, steel).rotation.x = PI / 2;
      const masses = [m, n].map((v, i) =>
        box(V(i * 2 - 1, 0), 0.75, 0.4 + v * 0.11, 0.75, i ? mint : amber),
      );
      const ropes = masses.map((b) =>
        rod(b.position, V(b.position.x, 1.6), 0.033, white),
      );
      return run(
        D,
        (t) => {
          let d = 0.5 * a * t * t;
          masses.forEach((b, i) => {
            b.position.y = -0.6 + (i ? -d : d);
            aim(ropes[i], b.position, V(b.position.x, 1.6));
          });
          return [
            ["Acceleration", a, "m/s²"],
            ["Tension", (2 * m * n * g) / (m + n), "N"],
            ["Speed", abs(a * t), "m/s"],
          ];
        },
        [0.21, 0.14],
      );
    },
  );
  lab(
    group,
    "collision",
    "Linear collision",
    [
      ["Incoming", amber],
      ["Target", mint],
    ],
    [
      ["Incoming mass", 0.5, 5, 0.1, 2, "kg"],
      ["Target mass", 0.5, 5, 0.1, 1, "kg"],
      ["Initial speed", 1, 8, 0.1, 3, "m/s"],
      ["Restitution", 0, 1, 0.05, 0.9, ""],
    ],
    "m₁u₁ = m₁v₁ + m₂v₂",
    "Scrub through impact on the frictionless track. Set restitution to zero for a sticking collision or one for an elastic collision. Positive velocity is to the right.",
    ([m, n, v, e]) => {
      const a = ((m - e * n) * v) / (m + n),
        b = ((1 + e) * m * v) / (m + n),
        hit = 3.8 / v;
      const left = ball(V(0, 0), 0.55),
        right = ball(V(0, 0), 0.55, mint);
      box(V(0, -0.66), 10, 0.18, 1.8, steel, 0.7);
      return run(hit + 3.8 / Math.max(abs(a), b), (t) => {
        let before = t < hit,
          x = before ? v : a,
          y = before ? 0 : b;
        left.position.x = -0.55 + (t - hit) * x;
        right.position.x = 0.55 + (t - hit) * y;
        return [
          ["Velocity 1", x, "m/s"],
          ["Velocity 2", y, "m/s"],
          ["Kinetic energy", (m * x * x + n * y * y) / 2, "J"],
        ];
      });
    },
  );
  lab(
    group,
    "orbit",
    "Kepler orbit",
    [
      ["Star", amber],
      ["Planet", blue],
      ["Orbit", mint],
    ],
    [
      ["Semi-major axis", 0.5, 4, 0.05, 1, "AU"],
      ["Eccentricity", 0, 0.8, 0.01, 0.48, ""],
      ["Stellar mass", 0.3, 3, 0.1, 1, "M☉"],
    ],
    "P² = a³ / M  (AU, yr, M☉)",
    "The planet moves fastest near the star. The orbit fits the view and body sizes are exaggerated. Time in the player represents years.",
    ([a, e, M]) => {
      const P = sqrt(a ** 3 / M),
        pos = (E) => V(4 * cos(E), 0, 4 * sqrt(1 - e * e) * sin(E));
      tube(
        path(130, (u) => pos(TAU * u)),
        0.027,
        mint,
      );
      ball(V(e * 4, 0), 0.42);
      ball(V(e * 4, 0), 0.6, amber, 0.16);
      const b = ball(pos(0), 0.18, blue);
      return run(
        P,
        (t) => {
          let mean = (t * TAU) / P,
            E = mean;
          for (let i = 0; i < 9; i++)
            E -= (E - e * sin(E) - mean) / (1 - e * cos(E));
          b.position.copy(pos(E));
          let r = a * (1 - e * cos(E));
          return [
            ["Distance", r, "AU"],
            ["Speed", 29.785 * sqrt(M * (2 / r - 1 / a)), "km/s"],
            ["Period", P, "yr"],
          ];
        },
        [0.28, 0.82],
      );
    },
  );
}
