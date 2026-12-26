const circuitUI = (() => {
  let state,
    history = [],
    future = [],
    dots = [],
    pending = null,
    wiring = false,
    first = null;
  const savedKey = "prisma.dc.v1";
  const copy = (obj) => JSON.parse(JSON.stringify(obj));
  const describe = ([type, value]) =>
    type === "V"
      ? value + " V"
      : type === "R"
        ? value >= 1000
          ? value / 1000 + " kΩ"
          : value + " Ω"
        : type === "S"
          ? value
            ? "Closed"
            : "Open"
          : "Wire";
  function options(id, keys, selected) {
    const select = $(id);
    select.replaceChildren(...keys.map((key) => new Option(key, key)));
    select.value = selected;
  }
  function start(lesson) {
    document.body.classList.toggle("dc", !!lesson);
    for (const id of ["dcTools", "dcInspector", "dcData"])
      $(id).hidden = !lesson;
    $("params").hidden = !!lesson;
    $("paramHeading").textContent = lesson ? "Circuit editor" : "Parameters";
    $("dcDiagram").hidden = true;
    $("export").disabled = false;
    document.body.classList.remove("schematic");
    state = null;
    dots = [];
    pending = null;
    if (!lesson) return;
    history = [];
    future = [];
    wiring = false;
    first = null;
    state = {
      circuit: copy(lesson.circuit),
      slot: lesson.probe,
      branch: lesson.probe,
      board: false,
      mode: "V",
      red: lesson.probe[0],
      black: lesson.probe[1],
      electrons: false,
    };
    $("dcQuiz").open = false;
    $("dcQuestion").textContent = lesson.question;
    $("dcAnswer").textContent = lesson.answer;
    $("dcFlow").value = "current";
    $("dcMode").value = "V";
    options("dcSlot", DC.slots, state.slot);
    options("dcRed", [...DC.nodes], state.red);
    options("dcBlack", [...DC.nodes], state.black);
  }
  function remember() {
    history.push(copy(state.circuit));
    if (history.length > 100) history.shift();
    future = [];
  }
  function replace(circuit) {
    first = null;
    if (!DC.valid(circuit)) return;
    remember();
    state.circuit = copy(circuit);
    pending = null;
    build(false);
  }
  function change(k, p) {
    const next = copy(state.circuit);
    if (p) next[k] = p;
    else delete next[k];
    replace(next);
  }
  function travel(from, to) {
    first = null;
    if (!from.length) return;
    to.push(state.circuit);
    state.circuit = from.pop();
    pending = null;
    build(false);
  }
  $("undoDC").onclick = () => travel(history, future);
  $("redoDC").onclick = () => travel(future, history);
  $("blankDC").onclick = () => {
    state.slot = "AD";
    replace({});
  };
  $("saveDC").onclick = () => {
    try {
      localStorage.setItem(savedKey, JSON.stringify(state));
      notice(
        "Circuit saved in this browser. Save replaces the previous circuit.",
      );
    } catch {
      notice(
        "Browser storage unavailable. Enable local storage to save.",
        true,
      );
    }
  };
  $("loadDC").onclick = () => {
    try {
      const c = JSON.parse(localStorage.getItem(savedKey));
      if (
        !c ||
        !DC.valid(c.circuit) ||
        !DC.slots.includes(c.slot) ||
        ![...DC.nodes].includes(c.red) ||
        ![...DC.nodes].includes(c.black) ||
        !["I", "V"].includes(c.mode) ||
        (c.branch !== "" && !DC.slots.includes(c.branch))
      )
        return notice("No valid saved circuit found in this browser.", true);
      Object.assign(state, {
        slot: c.slot,
        mode: c.mode,
        branch: c.branch,
        red: c.red,
        black: c.black,
        electrons: c.electrons === true,
      });
      $("dcMode").value = state.mode;
      $("dcFlow").value = state.electrons ? "electron" : "current";
      replace(c.circuit);
    } catch {
      notice("Could not load the saved circuit.", true);
    }
  };
  function notice(message, warn = false) {
    $("dcNotice").textContent = message;
    $("dcNotice").classList.toggle("warning", warn);
  }
  function setBoard(board) {
    if (state.board === board) return;
    state.board = board;
    wiring = false;
    first = null;
    build(false);
    if (board) home();
  }
  $("boardMode").onclick = () => setBoard(true);
  $("diagramMode").onclick = () => setBoard(false);
  $("wireDC").onclick = () => {
    wiring = !wiring;
    first = null;
    build(false);
  };
  function selectNode(u) {
    if (!wiring) {
      state.red = u;
      build(false);
      return;
    }
    if (!first) {
      first = u;
      build(false);
      return;
    }
    if (first === u) {
      first = null;
      build(false);
      return;
    }
    const k = [first, u].sort().join("");
    if (!DC.slots.includes(k))
      return notice(
        "Choose a neighboring terminal in the same row or column.",
        true,
      );
    if (state.circuit[k])
      return notice(
        "That connection is occupied. Select its component to change it.",
        true,
      );
    state.slot = k;
    first = null;
    change(k, ["W", 0]);
  }
  function selectSlot(k) {
    wiring = false;
    first = null;
    state.slot = k;
    if (state.circuit[k]) state.branch = k;
    build(false);
  }
  $("dcSlot").onchange = (e) => selectSlot(e.target.value);
  $("dcType").onchange = (e) => {
    const type = e.target.value;
    if (type) state.branch = state.slot;
    change(
      state.slot,
      type ? [type, { R: 1000, V: 10, S: 1, W: 0 }[type]] : null,
    );
  };
  function toggle(k) {
    change(k, ["S", 1 - state.circuit[k][1]]);
  }
  $("dcToggle").onclick = () => toggle(state.slot);
  $("dcNumber").onchange = (e) => {
    const input = e.target,
      value = input.valueAsNumber;
    if (!Number.isFinite(value) || !input.validity.valid) {
      input.value = state.circuit[state.slot][1];
      return notice(
        "Enter a number between " + input.min + " and " + input.max + ".",
        true,
      );
    }
    change(state.slot, [state.circuit[state.slot][0], value]);
  };
  $("dcRange").oninput = (e) => {
    if (!pending) {
      remember();
      pending = true;
    }
    state.circuit[state.slot][1] = +e.target.value;
    build(false);
  };
  $("dcRange").onchange = () => (pending = null);
  for (const field of ["Red", "Black", "Mode", "Branch"]) {
    $("dc" + field).onchange = (e) => {
      state[field.toLowerCase()] = e.target.value;
      build(false);
    };
  }
  $("dcFlow").onchange = (e) => {
    state.electrons = e.target.value === "electron";
    build(false);
  };
  function ensureBranch() {
    if (!state.circuit[state.branch])
      state.branch = DC.slots.find((k) => state.circuit[k]) ?? "";
  }
  function inspector() {
    $("wireDC").hidden = state.board;
    $("wireDC").setAttribute("aria-pressed", wiring);
    const { circuit, slot } = state;
    const [type = "", value] = circuit[slot] ?? [];
    $("dcSlot").value = slot;
    $("dcType").value = type;
    $("undoDC").disabled = !history.length;
    $("redoDC").disabled = !future.length;
    $("dcValueField").hidden = !["V", "R"].includes(type);
    if (type === "V" || type === "R") {
      const resistor = type === "R";
      $("dcValueLabel").textContent = resistor
        ? "Resistance (Ω)"
        : "Voltage (V)";
      const input = $("dcNumber"),
        slider = $("dcRange");
      input.min = resistor ? 1 : -24;
      input.max = resistor ? 1000000 : 24;
      slider.min = resistor ? 1 : -24;
      slider.max = resistor ? Math.max(10000, value) : 24;
      slider.step = resistor ? 1 : 0.1;
      input.value = slider.value = value;
    }
    $("dcToggle").hidden = type !== "S";
    $("dcToggle").textContent = (value ? "Open" : "Close") + " switch " + slot;
    const switches = $("dcSwitches");
    switches.replaceChildren();
    for (const k of DC.slots) {
      if (circuit[k]?.[0] !== "S" || k === slot) continue;
      const el = document.createElement("button");
      el.textContent = "Switch " + k + " · " + describe(circuit[k]);
      el.setAttribute("aria-pressed", !!circuit[k][1]);
      el.onclick = () => toggle(k);
      switches.append(el);
    }
    $("probes").hidden = state.mode !== "V";
    $("ammeter").hidden = state.mode === "V";
    $("dcRed").value = state.red;
    $("dcBlack").value = state.black;
    const keys = DC.slots.filter((k) => circuit[k]);

    options("dcBranch", keys, state.branch);
  }
  const position = (u) => {
    const [x, y] = dcPoint(u);
    return [300 + 220 * x, 195 + 148 * y];
  };
  function symbol(type, value, L) {
    const m = L / 2;
    const ends = (r) => "M0 0H" + (m - r) + " M" + (m + r) + " 0H" + L;
    if (type === "R")
      return (
        ends(32) +
        " M" +
        (m - 32) +
        " 0l8 -10 8 20 8 -20 8 20 8 -20 8 20 8 -20 8 10"
      );
    if (type === "V") {
      const d = value < 0 ? -7 : 7;
      return ends(7) + " M" + (m - d) + " -20v40 M" + (m + d) + " -10v20";
    }
    if (type === "S")
      return ends(25) + " M" + (m - 25) + " 0l50 " + (value ? 0 : -25);
    return "M0 0H" + L;
  }
  function diagram(solved) {
    const { circuit, slot, red, black, mode } = state;
    const pieces = [],
      targets = [];
    const panel = $("dcDiagram");
    const focus = document.activeElement?.dataset.dcKey;
    dots = [];
    function target(key, x, y, w, h, label, action) {
      const el = document.createElement("button");
      el.style.cssText =
        "left:" +
        x / 6 +
        "%;top:" +
        y / 3.9 +
        "%;width:" +
        w / 6 +
        "%;height:" +
        h / 3.9 +
        "%";
      el.dataset.dcKey = key;
      el.title = label;
      el.setAttribute("aria-label", label);
      el.onclick = action;
      targets.push(el);
    }
    for (const k of DC.slots) {
      const [x, y] = position(k[0]),
        [xx, yy] = position(k[1]);
      const vertical = x === xx,
        L = vertical ? 148 : 220;
      const [type, value] = circuit[k] ?? [];
      const cx = (x + xx) / 2,
        cy = (y + yy) / 2;
      const color =
        {
          R: "#ffbe7a",
          W: "#7ac6fa",
          V: "#ff869c",
          S: value ? "#64ebc4" : "#ff869c",
        }[type] || "#53728a";
      if (slot === k)
        pieces.push(
          '<rect x="' +
            (cx - (vertical ? 30 : 75)) +
            '" y="' +
            (cy - (vertical ? 51 : 42)) +
            '" width="' +
            (vertical ? 60 : 150) +
            '" height="' +
            (vertical ? 102 : 84) +
            '" rx="13" fill="#3ff3bf15" stroke="#54c6ab" stroke-width="1.5"/>',
        );
      pieces.push(
        '<g transform="translate(' +
          x +
          " " +
          y +
          ") rotate(" +
          (vertical ? 90 : 0) +
          ')"><path d="' +
          symbol(type, value, L) +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="' +
          (type ? 4 : 2) +
          '" stroke-linejoin="round" ' +
          (type ? "" : 'stroke-dasharray="5 9"') +
          "/>",
      );
      if (type === "S")
        for (const dx of [-25, 25])
          pieces.push(
            '<circle cx="' +
              (L / 2 + dx) +
              '" cy="0" r="5" fill="' +
              color +
              '"/>',
          );
      if (type === "V")
        pieces.push(
          '<text x="' +
            (L / 2 - 25) +
            '" y="-9" fill="' +
            color +
            '" transform="rotate(' +
            (vertical ? -90 : 0) +
            " " +
            (L / 2 - 25) +
            ' -9)">' +
            (value < 0 ? "−" : "+") +
            "</text>",
        );
      pieces.push("</g>");
      if (type !== "W") {
        const tx = vertical && type ? cx + (x === 520 ? -37 : 37) : cx;
        const ty = vertical && type ? cy + 6 : cy + (type ? 34 : 6);
        const align =
          vertical && type ? (x === 520 ? "end" : "start") : "middle";
        pieces.push(
          '<text x="' +
            tx +
            '" y="' +
            ty +
            '" text-anchor="' +
            align +
            '" fill="' +
            (type ? color : "#87aabc") +
            '">' +
            (type ? describe(circuit[k]) : "+") +
            "</text>",
        );
      }
      const current = solved.branches[k]?.i;
      if (current) {
        dots.push({ x, y, xx, yy, forward: current > 0 !== state.electrons });
        pieces.push(
          '<path class="dcDot" d="M-7 -6 L8 0 -7 6 -4 0Z" fill="#89ffde" stroke="#143039" stroke-width="1.5"/>',
        );
      }
      target(
        k,
        cx,
        cy,
        vertical ? 72 : 155,
        vertical ? 94 : 65,
        "Edit " + k + " · " + (type ? DC.parts[type] : "empty"),
        () => selectSlot(k),
      );
    }
    for (const u of DC.nodes) {
      const [x, y] = position(u);
      const color = wiring
        ? first === u
          ? "#77ffbf"
          : "#acceea"
        : mode !== "V"
          ? "#acceea"
          : u === red
            ? "#ff8193"
            : u === black
              ? "#ffffff"
              : "#acceea";
      pieces.push(
        '<circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="18" fill="#102436" stroke="' +
          color +
          '" stroke-width="3"/><text x="' +
          x +
          '" y="' +
          (y + 6) +
          '" fill="' +
          color +
          '">' +
          u +
          "</text>",
      );
      if (mode === "V" || wiring) {
        const sign = wiring
          ? ""
          : u === red && u === black
            ? "±"
            : u === red
              ? "+"
              : u === black
                ? "−"
                : "";
        if (sign)
          pieces.push(
            '<text x="' +
              (x - 21) +
              '" y="' +
              (y - 17) +
              '" fill="' +
              color +
              '">' +
              sign +
              "</text>",
          );
        target(
          u,
          x,
          y,
          62,
          62,
          (wiring ? "Wire terminal " : "Place red probe at ") + u,
          () => selectNode(u),
        );
      }
    }
    panel.innerHTML =
      '<svg viewBox="0 0 600 390" aria-hidden="true">' +
      pieces.join("") +
      "</svg>";
    panel.append(...targets);
    panel.querySelectorAll(".dcDot").forEach((el, i) => (dots[i].el = el));
    if (focus)
      targets
        .find((el) => el.dataset.dcKey === focus)
        ?.focus({ preventScroll: true });
  }
  function animate(t) {
    dots.forEach(({ el, x, y, xx, yy, forward }) => {
      const f = forward ? t % 1 : 1 - (t % 1);
      const angle = (xx === x ? 90 : 0) + (forward ? 0 : 180);
      el.setAttribute(
        "transform",
        "translate(" +
          (x + (xx - x) * f) +
          " " +
          (y + (yy - y) * f) +
          ") rotate(" +
          angle +
          ")",
      );
    });
  }
  function rows(solved) {
    return DC.slots
      .filter((k) => state.circuit[k])
      .map((k) => {
        const b = solved.branches[k];
        return [
          k,
          describe(state.circuit[k]),
          b?.v ?? "—",
          b ? b.i * 1000 : "—",
          b ? b.p * 1000 : "—",
        ];
      });
  }
  function draw(model) {
    const { solved } = model;
    const custom = DC.slots.some(
      (k) => state.circuit[k]?.[0] !== current.lesson.circuit[k]?.[0],
    );
    if (custom) {
      model.formula = "V = IR   ·   P = VI";
      model.note =
        "Custom circuit. The worked example and viva question use the original setup. Reset to return to the guided experiment.";
    }
    $("diagramMode").setAttribute("aria-pressed", !state.board);
    $("boardMode").setAttribute("aria-pressed", state.board);
    document.body.classList.toggle("schematic", !state.board);
    $("dcDiagram").hidden = state.board;
    if (!state.board) diagram(solved);
    const [label, value, unit] = model.frame(0)[0];
    $("dcReading").textContent = num(value) + " " + unit;
    $("dcReading").setAttribute("aria-label", label);
    $("export").disabled = !solved.supply;
    $("dcReference").textContent = solved.supply
      ? "Reference " +
        solved.ground +
        " = 0 V. AB means A to B. Negative power indicates delivery."
      : "Readings unavailable until the circuit is defined.";
    $("dcRows").innerHTML = rows(solved)
      .map(
        (row) =>
          "<tr>" + row.map((v) => "<td>" + num(v) + "</td>").join("") + "</tr>",
      )
      .join("");
    notice(
      solved.message
        ? solved.status + " · " + solved.message
        : value === "—"
          ? "Select connected terminals for both probes."
          : state.board
            ? "Drag to rotate. Edit any connection using the circuit editor."
            : "Select a part or + to edit. Tap a letter to move the red probe.",
      !!solved.message || value === "—",
    );
    if (wiring)
      notice(
        first
          ? "Wire from " +
              first +
              " · Tap a neighboring letter across an empty gap."
          : "Wire tool · Tap two neighboring letters. Tap Wire again to finish.",
      );
    else if (!solved.message && !state.board && state.mode === "I")
      notice(
        "Select a part or + to edit. The meter reads the selected branch.",
      );
    inspector();
  }
  function csv() {
    const [label, v, unit] = sim.frame(0)[0];
    return [
      [
        "Path",
        "Component",
        "Voltage (V)",
        "Current (mA)",
        "Power (mW)",
        "Meter",
        "Reading (" + unit + ")",
        "Reference",
      ],
      ...rows(sim.solved).map((row) => [...row, label, v, sim.solved.ground]),
    ];
  }
  return {
    start,
    draw,
    animate,
    csv,
    get state() {
      if (state) ensureBranch();
      return state;
    },
  };
})();
