// A key such as AB means current is positive from A to B. Voltages use VA - VB.
// DC supplies and resistors store volts and ohms. Wires and switches are ideal.
const DC = (() => {
  const nodes = "ABCDEFGHI";
  const slots = [
    "AB",
    "BC",
    "AD",
    "BE",
    "CF",
    "DE",
    "EF",
    "DG",
    "EH",
    "FI",
    "GH",
    "HI",
  ];
  const parts = { V: "Supply", R: "Resistor", W: "Wire", S: "Switch" };
  function valid(circuit) {
    return (
      !!circuit &&
      typeof circuit === "object" &&
      !Array.isArray(circuit) &&
      Object.entries(circuit).every(
        ([key, p]) =>
          slots.includes(key) &&
          Array.isArray(p) &&
          p.length === 2 &&
          Number.isFinite(p[1]) &&
          typeof p[0] === "string" &&
          Object.hasOwn(parts, p[0]) &&
          {
            V: abs(p[1]) <= 24,
            R: p[1] >= 1 && p[1] <= 1000000,
            W: p[1] === 0,
            S: [0, 1].includes(p[1]),
          }[p[0]],
      )
    );
  }
  // Small dense augmented system with partial pivoting, one unknown per
  // non-reference potential plus one current per ideal voltage constraint.
  function eliminate(a) {
    const n = a.length;
    for (let i = 0; i < n; i++) {
      let pivot = i;
      for (let j = i + 1; j < n; j++)
        if (abs(a[j][i]) > abs(a[pivot][i])) pivot = j;
      if (abs(a[pivot][i]) < 1e-13) return null;
      [a[i], a[pivot]] = [a[pivot], a[i]];
      const d = a[i][i];
      for (let j = i; j <= n; j++) a[i][j] /= d;
      for (let row = 0; row < n; row++) {
        if (row === i) continue;
        const factor = a[row][i];
        for (let j = i; j <= n; j++) a[row][j] -= factor * a[i][j];
      }
    }
    return a.map((row) => row[n]);
  }
  function solve(circuit) {
    const fail = (status, message) => ({
      status,
      message,
      volts: {},
      branches: {},
      supply: null,
    });
    if (!valid(circuit))
      return fail(
        "Invalid circuit",
        "Choose resistances from 1 Ω to 1 MΩ and supplies from −24 to 24 V.",
      );
    const keys = slots.filter((k) => circuit[k]);
    const sources = keys.filter((k) => circuit[k][0] === "V");
    if (!sources.length)
      return fail("No supply", "Select a gap and add a DC supply to start.");
    const active = keys.filter((k) => circuit[k][0] !== "S" || circuit[k][1]);
    const ground = sources[0][1];
    const used = [...new Set(keys.join(""))];
    const reached = new Set([ground]);
    for (let step = 0; step < used.length; step++) {
      for (const [u, v] of active)
        if (reached.has(u) || reached.has(v)) {
          reached.add(u);
          reached.add(v);
        }
    }
    const floating = used.filter((u) => !reached.has(u));
    if (floating.length)
      return fail(
        "Floating nodes",
        "Connect " +
          floating.join(", ") +
          " to the powered network or remove the isolated parts.",
      );
    // Find inconsistent ideal-source loops before stamping. A consistent
    // loop still leaves its individual ideal branch currents undetermined.
    const graph = Object.fromEntries(used.map((t) => [t, []]));
    const links = active.filter((k) => circuit[k][0] !== "R");
    const wires = links.filter((k) => circuit[k][0] !== "V");
    let redundant = false;
    for (const k of [...wires, ...sources]) {
      const [u, v] = k,
        voltage = circuit[k][0] === "V" ? circuit[k][1] : 0;
      const seen = new Map([[u, 0]]);
      for (const [a, delta] of seen)
        for (const [b, d] of graph[a]) if (!seen.has(b)) seen.set(b, delta + d);
      if (seen.has(v)) {
        if (abs(seen.get(v) - voltage) > 1e-8) {
          const short =
            abs(seen.get(v)) < 1e-8 &&
            wires.length &&
            (() => {
              const connected = new Set([u]);
              for (const a of connected)
                for (const e of wires)
                  if (e.includes(a)) connected.add(e.replace(a, ""));
              return connected.has(v);
            })();
          return short
            ? fail(
                "Short circuit",
                "Remove the direct connection across supply " +
                  k +
                  " or insert a resistor.",
              )
            : fail(
                "Conflicting supplies",
                "Check the voltage and polarity of the sources forming a loop through " +
                  k +
                  ".",
              );
        }
        redundant = true;
      }
      graph[u].push([v, voltage]);
      graph[v].push([u, -voltage]);
    }
    if (redundant)
      return fail(
        "Ideal loop",
        "Replace one wire or source in the loop with a resistor to define its current.",
      );
    const vars = used.filter((u) => u !== ground),
      n = vars.length + links.length;
    const a = Array.from({ length: n }, () => Array(n + 1).fill(0));
    for (const k of active) {
      const [type, value] = circuit[k];
      const ends = [
        [vars.indexOf(k[0]), 1],
        [vars.indexOf(k[1]), -1],
      ].filter(([i]) => i >= 0);
      if (type === "R") {
        for (const [i, s] of ends)
          for (const [j, t] of ends) a[i][j] += (s * t) / value;
      } else {
        const j = vars.length + links.indexOf(k);
        for (const [i, s] of ends) a[i][j] = a[j][i] = s;
        a[j][n] = type === "V" ? value : 0;
      }
    }
    const x = eliminate(a);
    if (!x)
      return fail(
        "Undefined current",
        "Check the wiring and source connections.",
      );
    const clean = (v) => (abs(v) < 1e-12 ? 0 : v);
    const volts = { [ground]: 0 },
      branches = {};
    vars.forEach((u, i) => (volts[u] = clean(x[i])));
    for (const k of keys) {
      const [type, value] = circuit[k],
        v = clean(volts[k[0]] - volts[k[1]]);
      const i = clean(
        type === "R"
          ? v / value
          : links.includes(k)
            ? x[vars.length + links.indexOf(k)]
            : 0,
      );
      branches[k] = { v, i, p: v * i };
    }
    const open =
      sources.every((k) => branches[k].i === 0) &&
      sources.some((k) => circuit[k][1] !== 0);
    return {
      volts,
      branches,
      supply: sources[0],
      ground,
      status: open ? "Open circuit" : "Solved",
      message: open
        ? "No supply current. Close the switch or complete a return path through a resistor."
        : "",
    };
  }
  const base = {
    AD: ["V", 10],
    DG: ["W", 0],
    GH: ["W", 0],
    HI: ["W", 0],
    FI: ["W", 0],
    BC: ["S", 1],
    AB: ["W", 0],
    CF: ["R", 1000],
  };
  const fork = { ...base, BE: ["R", 1000], EH: ["W", 0] };
  const lessons = [
    {
      id: "ohm",
      title: "Ohm’s law",
      circuit: base,
      probe: "CF",
      formula: "V = IR",
      aim: "Test how voltage and resistance set the current in a closed loop.",
      steps:
        "Predict the current at 5 V. Select AD and change the voltage from 10 to 5 V. Double the resistance at CF and compare the two currents. Open BC to break the loop.",
      example:
        "10 V across 1 kΩ gives 10 mA. At 5 V the current falls to 5 mA, then to 2.5 mA with 2 kΩ.",
      question: "Does zero current imply zero voltage everywhere?",
      answer: "No. An open switch can have the full source voltage across it.",
    },
    {
      id: "series",
      title: "Resistors in series",
      circuit: { ...base, AB: ["R", 1000] },
      probe: "CF",
      formula: "Rₑq = R₁ + R₂",
      aim: "Check that resistors in a single loop carry equal currents.",
      steps:
        "Predict the voltage at C relative to F. Compare the currents in AB and CF. Increase AB to 2 kΩ and measure CF again.",
      example:
        "Two 1 kΩ resistors give 2 kΩ in series. At 10 V the current is 5 mA and each drops 5 V.",
      question: "Why is current the same through both resistors?",
      answer:
        "There is no alternative path and charge does not accumulate at the junction in steady state.",
    },
    {
      id: "parallel",
      title: "Resistors in parallel",
      circuit: { ...fork, CF: ["R", 2000] },
      probe: "BE",
      formula: "1/Rₑq = 1/R₁ + 1/R₂",
      aim: "Compare branch voltages and currents in a parallel network.",
      steps:
        "Predict which resistor draws more current. Probe BE and CF. Open BC and watch the supply current change while the voltage across BE stays fixed.",
      example:
        "At 10 V, 1 kΩ draws 10 mA and 2 kΩ draws 5 mA. The total is 15 mA and the equivalent resistance is about 667 Ω.",
      question: "Why do the branches have equal voltage?",
      answer:
        "Their ends connect to the same two electrical nodes through ideal conductors when BC is closed.",
    },
    {
      id: "divider",
      title: "Loaded voltage divider",
      circuit: { ...fork, AB: ["R", 1000], BC: ["S", 0] },
      probe: "BE",
      formula: "Vₒ = Vₛ R₂′ / (R₁ + R₂′)",
      aim: "See why attaching a load can reduce a voltage divider’s output.",
      steps:
        "Start with switch BC open. Predict the reading across BE when a 1 kΩ load is connected. Close BC, then increase CF to 10 kΩ. Compare both outputs.",
      example:
        "With BC open the output is 5 V. Closing BC puts CF in parallel with BE. The lower resistance R₂′ becomes 500 Ω, so the output is 10 × 500 / 1500 ≈ 3.33 V.",
      question: "When does a load barely affect the output?",
      answer:
        "When its resistance is much larger than the divider’s output resistance.",
    },
    {
      id: "kcl",
      title: "Kirchhoff’s current law",
      circuit: { ...fork, AB: ["R", 1000], BE: ["R", 2000] },
      probe: "AB",
      formula: "I(AB) = I(BE) + I(BC)",
      aim: "Verify charge conservation at junction B.",
      steps:
        "Predict how the current splits. Read AB, BE and BC in the table. Add the two outgoing currents, compare with AB and repeat after doubling CF.",
      example:
        "The parallel pair is 666.7 Ω. With the 1 kΩ series resistor, 6 mA enters B. The branches carry 2 mA through BE and 4 mA through BC.",
      question: "What does a negative branch current mean?",
      answer:
        "Conventional current flows opposite to the listed terminal order.",
    },
    {
      id: "kvl",
      title: "Kirchhoff’s voltage law",
      circuit: {
        ...base,
        AB: ["R", 1000],
        BC: ["R", 2000],
        CF: ["R", 2000],
        FI: ["S", 1],
      },
      probe: "BC",
      formula: "Σ ΔV = 0",
      aim: "Balance the potential rise and drops around one closed loop.",
      steps:
        "Predict the drop across BC. Sum the drops AB, BC and CF. Subtract the voltage AD, which the loop traverses in reverse. Change AD and repeat.",
      example:
        "The loop has 5 kΩ and carries 2 mA. The three drops are 2 V, 4 V and 4 V, balancing the 10 V supply.",
      question: "Why do we reverse the sign for the supply?",
      answer:
        "Walking from D to A crosses the supply from negative to positive, a potential rise.",
    },
  ];
  return { nodes, slots, parts, valid, solve, lessons };
})();
