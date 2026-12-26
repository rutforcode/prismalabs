// One ideal element in air. Abscissae are in cm, with the vertex at x = 0.
// Positive image distance follows the outgoing light, even on reflection.
{
  // Each face's sag is schematic. Optical power is set by the focal length.
  const elements = [
    { name: "Biconvex lens", sign: 1, faces: [1, -1] },
    { name: "Plano-convex lens", sign: 1, faces: [0, -1] },
    { name: "Positive meniscus lens", sign: 1, faces: [1, 0.46] },
    { name: "Biconcave lens", sign: -1, faces: [-1, 1] },
    { name: "Plano-concave lens", sign: -1, faces: [0, 1] },
    { name: "Negative meniscus lens", sign: -1, faces: [0.46, 1] },
    { name: "Plane mirror", sign: 0, mirror: true },
    { name: "Concave mirror", sign: 1, mirror: true },
    { name: "Convex mirror", sign: -1, mirror: true },
  ];
  const sources = [
    "Luminous arrow",
    "Point source",
    "Parallel rays",
    "Laser beam",
  ];
  const choice = (label, labels) => [
    label,
    0,
    labels.length - 1,
    1,
    0,
    "",
    labels,
  ];

  // This purely numerical model is shared by the readings and the drawing.
  function traceBench([element, source, focal, distance, height, angle]) {
    const optic = elements[element];
    const parallel = source >= 2;
    const dir = optic.mirror ? -1 : 1;
    const power = optic.sign / focal;
    const slope = parallel ? Math.tan(angle * rad) : -height / distance;
    const inverseV = power - (parallel ? 0 : 1 / distance);
    const v =
      inverseV === 0
        ? null
        : parallel
          ? optic.sign * focal
          : (focal * distance) / (optic.sign * distance - focal);
    const image = v === null ? null : { x: dir * v, y: slope * v };
    const hits = [
      [-6, 0, height],
      [-8, -4, 0, 4, 8],
      [-8, -4, 0, 4, 8],
      [3, 4, 5],
    ][source];
    const rays = hits.map((y) => {
      const incoming = parallel ? slope : (y - height) / distance;
      return { y, incoming, outgoing: incoming - power * y };
    });
    return { optic, parallel, dir, power, v, image, rays };
  }

  // Revolve a cross section around the optical axis to make the glass or mirror.
  function glass(optic, center, radius, focal) {
    const { mirror, faces, sign } = optic;
    const sag = radius * (12 / focal) * (mirror ? 0.23 : 0.155);
    const [front, back] = mirror ? [-sign, -sign] : faces;
    const thickness =
      radius * (mirror ? 0.055 : 0.085) + Math.max(0, front - back) * sag;
    const face = (side, k) =>
      path(
        36,
        (t) =>
          new THREE.Vector2(
            t * radius,
            (side * thickness) / 2 + k * sag * t * t,
          ),
      );
    const a = face(-1, front),
      b = face(1, back);
    const profile = a.concat(b.reverse());
    const body = mesh(
      new THREE.LatheGeometry(profile, 72),
      mirror ? 0xbad7e8 : blue,
      center,
      mirror ? 0.58 : 0.26,
    );
    body.rotation.z = -PI / 2;
    const tint = mirror ? white : blue;
    for (const p of [a[36], b[0]]) {
      tube(
        path(80, (t) =>
          V(center.x + p.y, radius * cos(TAU * t), radius * sin(TAU * t)),
        ),
        0.019,
        tint,
      );
    }
    for (const side of [-1, 1]) {
      line(
        profile.map((p) => V(center.x + p.y, side * p.x)),
        tint,
        0.92,
      );
    }
  }

  function buildBench(p) {
    const [, source, focal, distance, height, angle] = p;
    const { optic, parallel, dir, power, v, image, rays } = traceBench(p);
    const { mirror, sign } = optic;
    const arrowSource = source === 0;
    const real = v > 0,
      virtual = v < 0;
    const tint = virtual ? pink : mint;
    const start = parallel ? 36 : distance;
    const onBench = image && abs(v) <= 75 && abs(image.y) <= 23;
    const fx = sign * dir * focal;
    const far = onBench ? image.x : 0;
    // Keep the instrument at a useful scale near the singularity u = f.
    const left = Math.min(-start - 3, fx - 3, far - 5, mirror ? -36 : -12);
    const right = Math.max(mirror ? 7 : 38, fx + 3, far + 5);
    const limit = Math.max(16, onBench ? abs(image.y) + 4 : 0);
    const scale = Math.min(11.6 / (right - left), 3.35 / limit);
    const xy = (x, y = 0) => V((x - (left + right) / 2) * scale, y * scale);
    const markers = [],
      motion = [];
    const mark = (name, pos, offset, color = "#d2e6f2") =>
      markers.push({ name, pos, offset, color });
    const axis = line([xy(left), xy(right)], white, 0.46);
    axis.position.z = -0.03;
    for (let i = Math.ceil(left / 5); i <= right / 5; i++) {
      line([xy(5 * i, -0.36), xy(5 * i, 0.36)], white, 0.48);
    }
    glass(optic, xy(0), 10.5 * scale, focal);
    if (sign) {
      ball(xy(fx), 0.071, white);
      mark("F", xy(fx), 16);
    }
    if (arrowSource) {
      arrow(xy(-start), xy(-start, height), amber);
      mark("Object", xy(-start, height), -17, "#ffca8c");
    } else if (!parallel) {
      ball(xy(-start, height), 0.28, amber, 0.25);
      ball(xy(-start, height), 0.115, amber);
      mark("Source", xy(-start, height), -18, "#ffca8c");
    } else {
      const laser = source === 3;
      const origin = xy(-start, (laser ? 4 : 0) - start * rays[0].incoming);
      const emitter = box(
        origin,
        laser ? 0.66 : 0.2,
        (laser ? 3 : 18) * scale,
        0.45,
        steel,
      );
      if (laser) emitter.rotation.z = angle * rad;
      mark(
        laser ? "Laser" : "Beam",
        xy(-start, (laser ? 2 : -9) - start * rays[0].incoming),
        18,
      );
    }
    if (onBench) {
      const tip = xy(image.x, image.y);
      if (arrowSource) arrow(xy(image.x), tip, tint);
      else ball(tip, 0.11, tint);
      // For an axial parallel bundle the focus and image coincide.
      if (!parallel || angle !== 0) {
        const overlap =
          abs(image.x + start) * scale < 1.1 &&
          image.y > 0 &&
          abs(image.y - height) * scale < 1;
        mark(
          virtual ? "Virtual" : "Real",
          tip,
          image.y < 0 ? 19 : -17,
          virtual ? "#ff9ab1" : "#84ffe4",
        );
        if (overlap && !parallel) markers.at(-1).offset = -37;
      }
    }
    for (const ray of rays) {
      // Choose the surface height first. Draw the reflection on the
      // curved face, keeping the ideal image point and source location.
      const y = ray.y;
      const x = mirror
        ? (-sign * 0.23 * (12 / focal) * y * y) / 10.5 - (10.5 * 0.055) / 2
        : 0;
      const A = xy(-start, parallel ? y - (start + x) * ray.incoming : height);
      const B = xy(x, y);
      const outgoing = image ? (image.y - y) / (v - dir * x) : ray.outgoing;
      const extent = Math.min(
        dir > 0 ? right - x : x - left,
        outgoing === 0
          ? Infinity
          : (Math.sign(outgoing) * limit - y) / outgoing,
      );
      const C = xy(x + dir * extent, y + outgoing * extent);
      for (const [from, to, color] of [
        [A, B, amber],
        [B, C, mint],
      ]) {
        const ray = rod(from, to, 0.021, color);
        ray.material.emissiveIntensity = 0.46;
      }
      if (virtual) {
        const back = Math.min(
          -v + dir * x,
          dir > 0 ? x - left : right - x,
          outgoing === 0
            ? Infinity
            : (Math.sign(outgoing) * limit + y) / outgoing,
        );
        const extension = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            B,
            xy(x - dir * back, y - outgoing * back),
          ]),
          new THREE.LineDashedMaterial({
            color: pink,
            dashSize: 0.13,
            gapSize: 0.085,
          }),
        );
        extension.computeLineDistances();
        root.add(extension);
      }
      const dot = ball(A, 0.068, white);
      motion.push((t) => {
        if (t < 0.46) dot.position.lerpVectors(A, B, t / 0.46);
        else dot.position.lerpVectors(B, C, (t - 0.46) / 0.54);
      });
    }
    const mag = v === null || parallel ? null : -v / distance;
    const result =
      v === null ? "Parallel output" : virtual ? "Virtual image" : "Real image";
    const size =
      abs(abs(mag) - 1) < 1e-9
        ? "same size"
        : abs(mag) > 1
          ? "enlarged"
          : "smaller";
    const detail =
      arrowSource && image
        ? (real ? "inverted" : "upright") + " · " + size
        : v === null
          ? "image at infinity"
          : real
            ? "rays converge"
            : "rays diverge";
    const action = mirror ? "reflects" : "refracts";
    const behavior = !image
      ? "The outgoing rays are parallel, so no finite screen can catch a sharp image."
      : virtual
        ? "Trace the dashed extensions back to the virtual image. Light never travels along the dashed lines."
        : "The outgoing rays meet " +
          (mirror ? "in front of the mirror" : "beyond the lens") +
          ". A screen there can catch the image.";
    const measurements = [
      ["Image distance", v ?? "∞", "cm"],
      ...(parallel
        ? [
            ["Beam angle", angle, "°"],
            ["Focus height", image?.y ?? "—", "cm"],
          ]
        : arrowSource
          ? [
              ["Magnification", mag ?? "—", "×"],
              ["Image height", image?.y ?? "—", "cm"],
            ]
          : [
              ["Source height", height, "cm"],
              ["Image height", image?.y ?? "—", "cm"],
            ]),
    ];
    const sim = run(
      4,
      (t) => {
        motion.forEach((move) => move((t % 2) / 2));
        return measurements;
      },
      [0.22, 0.105],
    );
    sim.outcome = result + " · " + detail;
    sim.markers = markers;
    sim.hidden = [...(!sign ? [2] : []), ...(parallel ? [3, 4] : [5])];
    sim.formula = !sign
      ? parallel
        ? "θᵢ = θᵣ"
        : "v = −u   ·   m = 1"
      : (parallel ? "v = f" : "1/f = 1/u + 1/v") +
        "   ·   f = " +
        (sign > 0 ? "+" : "−") +
        focal +
        " cm";
    sim.note =
      "The " +
      optic.name.toLowerCase() +
      " " +
      action +
      " the light. " +
      behavior +
      (image && !onBench ? " The image is beyond the displayed area." : "") +
      (power ? " F marks the focus for axial parallel rays." : "") +
      " Ideal paraxial model. The shapes and pulse speeds are illustrative.";
    return sim;
  }
  lab(
    "Optics & Modern Physics",
    "optics",
    "Mirrors, lenses & light sources",
    [
      ["Incident", amber],
      ["Outgoing", mint],
      ["Virtual", pink],
      ["Focus", white],
    ],
    [
      choice(
        "Optical element",
        elements.map((e) => e.name),
      ),
      choice("Light source", sources),
      ["Focal length |f|", 10, 24, 1, 12, "cm"],
      ["Source distance", 8, 50, 1, 36, "cm"],
      ["Source height", 1, 8, 0.5, 6, "cm"],
      ["Beam angle", -8, 8, 1, 0, "°"],
    ],
    "1/f = 1/u + 1/v",
    "Optics bench with converging and diverging lenses, mirrors, laser and ray tracing.",
    buildBench,
  );
}
