# Prisma Physics Labs

Explore 31 interactive 3D physics models with live readings, equations, worked examples and CSV export.

Open **index.html** in a recent WebGL-enabled browser. All dependencies are local, so the folder works offline after downloading and extracting it. For local web development, run `python -m http.server 8000` in this folder and visit http://localhost:8000/. Any static web host can serve the repository root.

## Try an experiment

Open **Lab library**, search for "induction", and vary the generator frequency. Double it and compare the peak voltage. Pause and scrub to inspect a single instant. Use **CSV** to compare both experiments in a spreadsheet.

Share individual experiments by adding the ID to the URL, for example `index.html#induction`.

| Area | Experiment IDs |
| --- | --- |
| Electromagnetism | helix, wire, capacitor, motor, induction, pinning |
| Mechanics | projectile, pendulum, spring, atwood, collision, orbit |
| Waves and oscillations | transverse, standing, beats, sound, ripple, polarization |
| Optics and modern physics | refraction, lens, mirror, slits, bragg, photoelectric, optics |
| Electronics | ohm, series, parallel, divider, kcl, kvl |

Drag to orbit the camera and scroll or pinch to zoom. With the viewport focused, use left and right arrows to rotate, + and − to zoom and Space to pause. Scrubbing pauses the model. For the DC labs, CSV exports the current branch table and meter reading. Other experiments export 121 samples spanning one playback loop with input parameters. Time is measured in seconds except for the Kepler orbit, which uses years. Ray markers and illustrative field tracers use animation time.

### Optics bench

Open [Mirrors, lenses & light sources](https://prismalabs-iota.vercel.app/#optics). Choose a lens or mirror, then change the source. With the default 12 cm convex lens, move the arrow from 36 cm to 12 cm to 8 cm. Watch the image change from real to infinitely distant to virtual. Try the same distances with the concave mirror.

Distance v is positive along the outgoing beam. F is the image-side focus for axial parallel light. Pink dashes show the backward extensions of diverging rays. The six lens profiles illustrate shape. At the same signed focal length they have the same ideal paraxial power in air. A laser is represented by a narrow collimated bundle. The model omits diffraction, aberrations and finite thickness.

### Shared DC circuit bench

Open [Loaded voltage divider](https://prismalabs-iota.vercel.app/#divider). The red probe starts on B, the black probe on E. The meter reads 5 V. Close switch BC to connect the load and the reading falls to about 3.33 V. Switch to **3D board** to see the same network.

- Select a component or empty gap in the schematic, then choose its type. Edit its value by typing a number or moving the slider. Set a component to Empty to remove it. The board supports nine terminals and twelve adjacent connections.
- Choose **Blank** to start fresh. For a basic loop, add a 10 V supply at AD and a 1 kΩ resistor at BE. Select **Wire** and tap A then B, followed by D then E. Leave Wire mode to use the probes. The loop current is 10 mA.
- The voltage meter reads red minus black. The current meter reads in the order of the two terminal letters. Supply current in Measurements is positive when leaving the first terminal. Negative branch power means the part delivers energy. Electron motion reverses the animation without changing the meter sign convention.
- **Save** stores one circuit and its meter settings locally, replacing the previous save. **Load** restores them. The default setup returns on a reset or when reopening a lesson. Browser storage can be restricted for local files.
- The solver uses modified nodal analysis for ideal DC sources, wires, switches and linear resistors. Unused terminal readings are unavailable. Redundant loops of ideal conductors have undefined individual currents, so the solver asks you to break the loop.

See the [electronics roadmap](docs/electronics.md) for the remaining 42 experiments.

### Editing and checking the models

- Edit the topic files under `labs/`. Each registration includes a slug, legends, slider tuples (label, minimum, maximum, step, default, unit, optional list of choices), formula, observation and scene builder.
- The builder creates Three.js objects once per parameter change. Its frame function evaluates the model at absolute time and returns three measurement tuples. This lets the timeline run backward and CSV export sample the same equations as the animation.
- Shared rendering is in `scene.js`, interface behavior in `app.js`, and solved examples in `examples.js`. Keep each slug unique and add its example to `examples.js`.
- Run `node tests/physics-labs.mjs` and `node tests/dc.mjs` from the repository root to check every model and its reference calculation. This requires Node.js but no package installation. For the optional browser check use `node tests/circuit-ui.cjs` with Playwright and Chromium installed. Set CHROMIUM_PATH if using a system browser.
- The drawings are idealized. Particle sizes, field markers, motion of light, superconductor gap and flux pinning are illustrative. The explanatory notes specify the assumptions. These are teaching tools, not experimental calibration software.
- The offline build includes Three.js 0.160.1 and Manrope. See the licenses in `vendor/`.
