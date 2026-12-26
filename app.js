const icons = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  mesh: "M3 3h18v18H3z M9 3v18m6-18v18M3 9h18M3 15h18",
  cube: "M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10",
  expand: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  play: "M6 4l13 8-13 8z",
  pause: "M8 5v14M16 5v14",
  tune: "M3 6h4m4 0h10M3 17h10m4 0h4M7 3h4v6H7zM13 14h4v6h-4z",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  pulse: "M2 12h5l3-8 4 16 3-8h5",
  close: "M5 5l14 14M19 5 5 19",
};
const icon = (n) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  icons[n] +
  '"/></svg>';
document
  .querySelectorAll("[data-icon]")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
let current,
  index,
  params,
  sim,
  time = 0,
  playing = true,
  yaw,
  pitch,
  zoom,
  last = 0,
  dirty = true;
const num = (n) =>
    typeof n === "string"
      ? n
      : Number((abs(n) < 1e-10 ? 0 : n).toPrecision(4)).toString(),
  pad = (n) => String(n).padStart(2, "0");
function displayLab() {
  index = Math.max(
    0,
    labs.findIndex((l) => l.id === location.hash.slice(1)),
  );
  current = labs[index];
  $("title").textContent = current.title;
  document.title = current.title + " · Prisma Physics";
  $("category").textContent = current.group.toUpperCase();
  $("number").textContent = pad(index + 1) + " / " + labs.length;
  $("total").textContent = labs.length;
  $("legend").innerHTML = current.legend
    .map(
      ([name, c]) =>
        '<span style="--c:#' +
        c.toString(16).padStart(6, "0") +
        '">' +
        name +
        "</span>",
    )
    .join("");
  circuitUI.start(current.lesson);
  params = current.controls.map((c) => c[4]);
  $("params").replaceChildren();
  current.controls.forEach(([label, min, max, step, v, unit, choices], i) => {
    const el = document.createElement("label");
    if (choices) {
      el.textContent = label;
      const select = document.createElement("select");
      select.setAttribute("aria-label", label);
      choices.forEach((item, j) => select.add(new Option(item, j)));
      select.value = v;
      select.onchange = () => {
        params[i] = +select.value;
        build(false);
      };
      el.append(select);
      $("params").append(el);
      return;
    }
    el.innerHTML =
      '<span class="row">' +
      label +
      "<output>" +
      v +
      " " +
      unit +
      '</output></span><input type="range" aria-label="' +
      label +
      '" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      v +
      '">';
    el.lastChild.oninput = (e) => {
      params[i] = +e.target.value;
      el.querySelector("output").textContent = params[i] + " " + unit;
      build(false);
    };
    $("params").append(el);
  });
  $("example").textContent = examples[current.id];
  $("solution").open = false;
  build(true);
  home();
}
function build(reset) {
  let fraction = reset ? 0 : time / sim.duration;
  clearScene();
  sim = current.build(params, circuitUI.state);
  if (current.lesson) circuitUI.draw(sim);
  $("formula").textContent = sim.formula ?? current.formula;
  $("note").textContent = sim.note ?? current.note;
  $("outcome").hidden = !sim.outcome;
  $("outcome").textContent = sim.outcome ?? "";
  $("markers").replaceChildren();
  for (const marker of sim.markers ?? []) {
    marker.el = document.createElement("span");
    marker.el.textContent = marker.name;
    marker.el.style.color = marker.color;
    $("markers").append(marker.el);
  }
  Array.from($("params").children).forEach((el, i) => {
    el.hidden = sim.hidden?.includes(i) ?? false;
  });
  time = sim.duration * fraction;
  dirty = true;
  $("values").innerHTML = sim
    .frame(time)
    .map(
      ([name, v, u]) =>
        "<div><span>" +
        name +
        "</span><b>" +
        num(v) +
        "</b><em>" +
        u +
        "</em></div>",
    )
    .join("");
}
function home() {
  [yaw, pitch] = sim.angle;
  zoom = 1;
  dirty = true;
}
function refresh() {
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  const dist = (15 * Math.max(1, 1.42 / camera.aspect)) / zoom;
  camera.position.set(
    dist * sin(yaw) * cos(pitch),
    dist * sin(pitch),
    dist * cos(yaw) * cos(pitch),
  );
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  if (sim.markers) {
    camera.updateMatrixWorld();
    for (const { el, pos, offset } of sim.markers) {
      const projected = pos.clone().project(camera);
      const x = ((1 + projected.x) * canvas.clientWidth) / 2;
      const y = ((1 - projected.y) * canvas.clientHeight) / 2 + offset;
      el.hidden =
        x < 20 ||
        x > canvas.clientWidth - 20 ||
        y < 76 ||
        y > canvas.clientHeight - 47;
      el.style.left = x + "px";
      el.style.top = y + "px";
    }
  }
  const m = sim.frame(time);
  $("values")
    .querySelectorAll("b")
    .forEach((b, i) => (b.textContent = num(m[i][1])));
  $("time").value = (10000 * time) / sim.duration;
  $("clock").textContent =
    time.toFixed(2) + (current.id === "orbit" ? " yr" : " s");
  if (current.lesson && !circuitUI.state.board) circuitUI.animate(time);
  else renderer.render(scene, camera);
  dirty = false;
}
function tick(now) {
  const dt = Math.min(0.06, (now - last) / 1000);
  if (dt >= 0.032 || dirty) {
    last = now;
    if (playing) time = (time + dt * Number($("rate").value)) % sim.duration;
    if (playing || dirty) refresh();
  }
  requestAnimationFrame(tick);
}
function pause(state) {
  playing = !state;
  $("status").textContent = playing ? "RUNNING" : "PAUSED";
  $("play").innerHTML = icon(playing ? "pause" : "play");
  $("play").setAttribute("aria-label", playing ? "Pause" : "Play");
}
$("time").oninput = (e) => {
  pause(true);
  time = (e.target.value / 10000) * sim.duration;
  dirty = true;
};
$("play").onclick = () => pause(playing);
$("restart").onclick = () => {
  time = 0;
  dirty = true;
};
$("grid").onclick = () => {
  grid.visible = !grid.visible;
  dirty = true;
};
$("home").onclick = home;
$("expand").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : $("stage").requestFullscreen();
$("defaults").onclick = displayLab;
$("prev").onclick = () =>
  (location.hash = labs[(index + labs.length - 1) % labs.length].id);
$("next").onclick = () => (location.hash = labs[(index + 1) % labs.length].id);
function list() {
  const q = $("search").value.toLowerCase().trim();
  let group = "";
  $("list").replaceChildren();
  labs.forEach((l, i) => {
    if (
      !(
        l.title +
        " " +
        l.group +
        " " +
        l.note +
        " " +
        l.controls
          .flat(2)
          .filter((v) => typeof v === "string")
          .join(" ")
      )
        .toLowerCase()
        .includes(q)
    )
      return;
    if (l.group !== group) {
      group = l.group;
      const h = document.createElement("div");
      h.className = "over";
      h.textContent = group.toUpperCase();
      $("list").append(h);
    }
    const btn = document.createElement("button");
    btn.innerHTML = "<span>" + pad(i + 1) + "</span>" + l.title;
    if (i === index) btn.className = "active";
    btn.onclick = () => {
      location.hash = l.id;
      $("library").close();
    };
    $("list").append(btn);
  });
  if (!$("list").children.length)
    $("list").textContent = "No matching labs. Try another keyword.";
}
$("browse").onclick = () => {
  $("search").value = "";
  list();
  $("library").showModal();
  $("search").focus();
};
$("search").oninput = list;
$("close").onclick = () => $("library").close();
$("export").onclick = () => {
  if (current.lesson) return downloadCSV(circuitUI.csv());
  const samples = 120,
    rows = [
      [
        current.id === "orbit" ? "Time (yr)" : "Time (s)",
        ...sim.frame(0).map(([name, _, u]) => name + " (" + u + ")"),
        ...current.controls.map((c) => c[0] + (c[5] ? " (" + c[5] + ")" : "")),
      ],
    ];
  for (let j = 0; j <= samples; j++) {
    const t = (j * sim.duration) / samples;
    rows.push([
      t,
      ...sim.frame(t).map((m) => m[1]),
      ...params.map((v, i) =>
        sim.hidden?.includes(i) ? "" : (current.controls[i][6]?.[v] ?? v),
      ),
    ]);
  }
  dirty = true;
  downloadCSV(rows);
};
function downloadCSV(rows) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\r\n")], {
      type: "text/csv",
    }),
  );
  a.download = current.id + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const touches = new Map();
function stretch(v) {
  zoom = Math.max(0.55, Math.min(3.8, zoom * v));
  dirty = true;
}
function span() {
  const [a, b] = touches.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  touches.set(e.pointerId, e);
};
canvas.onlostpointercapture = (e) => touches.delete(e.pointerId);
canvas.onpointermove = (e) => {
  const p = touches.get(e.pointerId);
  if (!p) return;
  const old = touches.size === 2 ? span() : 0;
  touches.set(e.pointerId, e);
  if (old > 1) stretch(span() / old);
  else {
    yaw -= (e.x - p.x) * 0.009;
    pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.y - p.y) * 0.009));
    dirty = true;
  }
};
canvas.onwheel = (e) => {
  e.preventDefault();
  stretch(exp(-e.deltaY * 0.001));
};
$("view").onkeydown = (e) => {
  if (e.target !== $("view")) return;
  switch (e.key) {
    case "ArrowLeft":
      yaw -= 0.1;
      break;
    case "ArrowRight":
      yaw += 0.1;
      break;
    case "+":
      stretch(1.1);
      break;
    case "-":
      stretch(0.9);
      break;
    case " ":
      pause(playing);
      break;
    default:
      return;
  }
  e.preventDefault();
  dirty = true;
};
new ResizeObserver(() => {
  $("dcDiagram").style.maxWidth = $("view").clientHeight * 1.33 + "px";
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  dirty = true;
}).observe(canvas);
window.onhashchange = displayLab;
displayLab();
pause(false);
requestAnimationFrame(tick);
