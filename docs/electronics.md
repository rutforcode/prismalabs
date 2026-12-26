# Electronics lab plan

**Scope** — Undergraduate electronics, from the first closed circuit to a working digital counter. Release 1 is implemented. Releases 2–8 are planned.

## Release 1

[Ohm’s law](https://prismalabs-iota.vercel.app/#ohm) · [Series](https://prismalabs-iota.vercel.app/#series) · [Parallel](https://prismalabs-iota.vercel.app/#parallel) · [Divider](https://prismalabs-iota.vercel.app/#divider) · [KCL](https://prismalabs-iota.vercel.app/#kcl) · [KVL](https://prismalabs-iota.vercel.app/#kvl)

The starter board has nine labeled terminals. Its extra holes are decorative. Select a connection in the editor or tap a schematic gap. The voltage and current meter reads ideal steady-state values. Save stores a single setup in the current browser. See the [bench instructions](../README.md#shared-dc-circuit-bench).

## Design goals

Start from a guided experiment or an empty breadboard. Place parts, connect terminals, set component values and attach probes. Switch between a 3D breadboard and its schematic without changing connections. Use the schematic on small screens, with tap-to-connect wiring, undo and redo. Preserve existing physics lab links.

A single circuit model should drive the schematic, 3D view, instruments, tables and CSV export. Current arrows show conventional current, with electron motion available as a separate overlay. Indicate polarity, units and probe reference explicitly. Use simulation time for all electrical readings, independently of playback speed.

## Proposed sequence of 48 experiments

| Release | Six guided experiments per release | What the learner checks |
| --- | --- | --- |
| 1 · DC bench | Ohm’s law, series resistance, parallel resistance, loaded voltage divider, Kirchhoff’s current law, Kirchhoff’s voltage law | Predict branch currents and voltage drops, then verify them with probes. |
| 2 · Time and frequency | RC charging, RC discharging, RL step, series RLC resonance, low-pass filter, high-pass filter | Identify a time constant and measure cutoff and resonance from a sweep. |
| 3 · Diodes | PN junction I–V, LED limiting resistor, half-wave rectifier, bridge rectifier, smoothing capacitor, Zener regulator | Compare forward voltage, ripple and load regulation. |
| 4 · Transistors | NPN common emitter, PNP switch, emitter follower, JFET transfer curve, MOSFET switch, differential pair | Identify cutoff, bias, saturation, gain and common-mode response. |
| 5 · Operational amplifiers | Inverting, non-inverting, summing, subtractor, practical integrator, practical differentiator | Compare closed-loop gain and phase with predictions and observe supply clipping. |
| 6 · Waveforms and power | Comparator, Schmitt trigger, 555 astable, 555 monostable, PWM control, ideal buck converter | Measure thresholds, pulse duration, duty cycle and average output. |
| 7 · Combinational logic | Basic gates, NAND synthesis, half adder, full adder, multiplexer, decoder | Generate truth tables and check each input combination. |
| 8 · Sequential and mixed signals | SR latch, D flip-flop, JK flip-flop, binary counter, R–2R DAC, successive approximation ADC | Trace clock edges, stored state, binary weighting and quantization. |

## Build order and validation

1. **First usable release.** Add a searchable Electronics group, a shared circuit graph, 3D breadboard, schematic, DC supply, resistors, switches and multimeter. Solve DC networks using modified nodal analysis. Highlight open paths, floating nodes, shorted ideal supplies and conflicting sources. Explain how to fix errors and suppress stale readings.
2. **Reactive components.** Add capacitors, inductors, a function generator, two-channel oscilloscope and frequency response plots. Run the transient solver with bounded time steps independent of the rendering loop. Validate convergence as the time step decreases.
3. **Semiconductors.** Add nonlinear device models with explicit assumptions and convergence limits, I–V sweeps and a curve tracer. Distinguish simplified models from measured device curves. Check operating regions, rectifier ripple and regulated voltage.
4. **Analog systems.** Add finite supply rails, amplifier limits, comparators, timed switching and averaged power readings. Check clipping and switching events against hand calculations.
5. **Digital and mixed signals.** Add an event-driven logic engine, clock, logic analyzer, explicit unknown states and configurable analog thresholds. Test all gate inputs and clock sequences before integrating converters.

## Acceptance checks

- A 10 V source across two equal 1 kΩ series resistors gives 5 mA and 5 V at the midpoint relative to the negative terminal. A second 1 kΩ resistor across the lower resistor changes the midpoint to about 3.33 V. Both views and the CSV must agree.
- A 1 kΩ resistor charging 100 µF from 0 V reaches about 63.2% of the final voltage after 0.1 s. Changing playback speed must leave this time unchanged.
- Each experiment ships with a circuit diagram, aim, editable setup, prediction, procedure, graph or observation table, worked calculation, model limitations and viva questions.
- Test keyboard and touch input, narrow screens, paused edits, reset, sample export, saved-circuit round trips and offline loading. Keep the existing physics models and their links working.
- Release each group only after its reference calculations, failure cases and production smoke tests pass. Keep examples low-voltage and simulated.
