# Prisma Physics Labs

Explore 24 interactive 3D physics models with live readings, equations, worked examples and CSV export.

Open **index.html** in a recent WebGL-enabled browser. All dependencies are local, so the folder works offline after downloading and extracting it. For local web development, run `python -m http.server 8000` in this folder and visit http://localhost:8000/. Any static web host can serve the repository root.

## Try an experiment

Open **Lab library**, search for "induction", and vary the generator frequency. Double it and compare the peak voltage. Pause and scrub to inspect a single instant. Use **CSV** to compare both experiments in a spreadsheet.

Share individual experiments by adding the ID to the URL, for example `index.html#induction`.

| Area | Experiment IDs |
| --- | --- |
| Electromagnetism | helix, wire, capacitor, motor, induction, pinning |
| Mechanics | projectile, pendulum, spring, atwood, collision, orbit |
| Waves and oscillations | transverse, standing, beats, sound, ripple, polarization |
| Optics and modern physics | refraction, lens, mirror, slits, bragg, photoelectric |

Drag to orbit the camera and scroll or pinch to zoom. With the viewport focused, use left and right arrows to rotate, + and − to zoom and Space to pause. Scrubbing pauses the model. The CSV button exports 121 samples spanning one playback loop with input parameters. Time is measured in seconds except for the Kepler orbit, which uses years. Ray markers and illustrative field tracers use animation time.

### Editing and checking the models

- Edit the four topic files under `labs/`. Each registration includes a slug, legends, slider tuples (label, minimum, maximum, step, default, unit), formula, observation and scene builder.
- The builder creates Three.js objects once per parameter change. Its frame function evaluates the model at absolute time and returns three measurement tuples. This lets the timeline run backward and CSV export sample the same equations as the animation.
- Shared rendering is in `scene.js`, interface behavior in `app.js`, and solved examples in `examples.js`. Keep each slug unique and add its example to `examples.js`.
- Run `node tests/physics-labs.mjs` from the repository root to check every model and its reference calculation. This requires Node.js but no package installation. To check the UI, open the HTML file and exercise the controls in a WebGL-capable browser.
- The drawings are idealized. Particle sizes, field markers, motion of light, superconductor gap and flux pinning are illustrative. The explanatory notes specify the assumptions. These are teaching tools, not experimental calibration software.
- The offline build includes Three.js 0.160.1 and Manrope. See the licenses in `vendor/`.
