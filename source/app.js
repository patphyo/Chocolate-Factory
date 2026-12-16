import { preview, zoomBy, resetView } from "./preview.js";
import { zipSync, strToU8 } from "fflate";
import {
  createIcons,
  Candy,
  BookOpen,
  Download,
  RotateCcw,
  RectangleHorizontal,
  Square,
  Circle,
  Triangle,
  Hexagon,
  Grid2x2,
  CupSoda,
  Scan,
  Eye,
  EyeOff,
  Upload,
  X,
  Move3d,
  Heart,
  Minus,
  FileUp,
} from "lucide";
const icons = {
  Candy,
  BookOpen,
  Download,
  RotateCcw,
  RectangleHorizontal,
  Square,
  Circle,
  Triangle,
  Hexagon,
  Grid2x2,
  CupSoda,
  Scan,
  Eye,
  EyeOff,
  Upload,
  X,
  Move3d,
  Heart,
  Minus,
  FileUp,
};
const $ = (id) => document.getElementById(id);
const defaults = {
  shape: "Rectangle",
  count: 6,
  cols: 3,
  wrapper: true,
  design: "Hearts",
  scale: 76,
  view: "Set",
  caps: true,
  boxColour: "#b62e50",
  lidColour: "#ffd4d9",
  artColour: "#c32146",
};
let state = { ...defaults },
  data,
  worker,
  timer;
const workerUrl = URL.createObjectURL(
  new Blob([WORKER_CODE], { type: "text/javascript" }),
);
function button(label, icon) {
  return (icon ? '<i data-lucide="' + icon + '"></i>' : "") + label;
}
function choose(id, options, key, fn) {
  for (const [label, icon] of options) {
    const el = document.createElement("button");
    el.innerHTML = button(label, icon);
    el.dataset.value = label;
    el.onclick = () => {
      state[key] = label;
      fn();
    };
    $(id).append(el);
  }
}
function update() {
  for (const [id, key] of [
    ["shapes", "shape"],
    ["views", "view"],
    ["patterns", "design"],
  ]) {
    for (const btn of $(id).children)
      btn.setAttribute("aria-pressed", btn.dataset.value === state[key]);
  }
  $("count").value = state.count;
  $("minus").disabled = state.count <= 1;
  $("plus").disabled = state.count >= 24;
  $("columnRow").hidden = state.shape !== "Rectangle";
  $("cols").replaceChildren(
    ...Array.from(
      { length: state.count },
      (_, i) => new Option(String(i + 1), String(i + 1)),
    ),
  );
  $("cols").value = state.cols;
  $("wrapped").setAttribute("aria-pressed", state.wrapper);
  $("compact").setAttribute("aria-pressed", !state.wrapper);
  $("uploadPane").hidden = state.design !== "SVG";
  $("resize").hidden = !state.svg;
  $("filename").textContent = state.fileName || "Choose SVG file";
  $("percent").textContent = state.scale + "%";
  $("scale").value = state.scale;
  $("depth").hidden = state.design === "Plain";
  $("showCaps").hidden = ["Lid", "Closed"].includes(state.view);
  $("showCaps").innerHTML = button(
    "Chocolates",
    state.caps ? "eye" : "eye-off",
  );
  $("showCaps").setAttribute("aria-pressed", state.caps);
  for (const key of ["boxColour", "lidColour", "artColour"])
    $(key).value = state[key];
  createIcons({ icons });
}
function show(reset = true) {
  update();
  if (data) preview(data, state, reset);
}
function error(text) {
  $("message").textContent = text;
  $("download").disabled = true;
}
function dimensions(v) {
  return v.map((x) => x.toFixed(1)).join(" x ") + " mm";
}
function generate() {
  update();
  clearTimeout(timer);
  worker?.terminate();
  $("download").disabled = true;
  const waiting = state.design === "SVG" && !state.svg;
  $("message").textContent = "Building model…";
  timer = setTimeout(() => {
    worker = new Worker(workerUrl);
    worker.onerror = (e) => error("Model could not load. " + e.message);
    worker.onmessage = ({ data: output }) => {
      worker.terminate();
      if (output.error) return error(output.error);
      data = output;
      $("measure").textContent =
        state.count +
        " slot" +
        (state.count === 1 ? "" : "s") +
        " · " +
        (state.wrapper ? "Paper wrappers" : "Compact");
      $("dimensions").textContent =
        "Box " + data.boxSize.map((x) => x.toFixed(1)).join(" × ") + " mm";
      $("message").textContent = waiting
        ? "Choose an SVG to engrave the lid."
        : "";
      $("download").disabled = waiting;
      show();
    };
    worker.postMessage({ ...state, design: waiting ? "Plain" : state.design });
  }, 100);
}
choose(
  "shapes",
  [
    ["Rectangle", "rectangle-horizontal"],
    ["Square", "square"],
    ["Round", "circle"],
    ["Triangle", "triangle"],
    ["Hexagon", "hexagon"],
  ],
  "shape",
  generate,
);
choose(
  "patterns",
  [
    ["Hearts", "heart"],
    ["Plain", "minus"],
    ["SVG", "file-up"],
  ],
  "design",
  () => {
    if (state.design === "SVG") state.view = "Lid";
    generate();
  },
);
choose("views", [["Set"], ["Box"], ["Lid"], ["Closed"]], "view", () => show());
$("wrapped").onclick = () => {
  state.wrapper = true;
  generate();
};
$("compact").onclick = () => {
  state.wrapper = false;
  generate();
};
function count(n) {
  state.count = Math.max(1, Math.min(24, Math.round(n) || 1));
  state.cols = Math.min(state.count, Math.ceil(Math.sqrt(state.count * 1.45)));
  generate();
}
$("minus").onclick = () => count(state.count - 1);
$("plus").onclick = () => count(state.count + 1);
$("count").onchange = (e) => count(Number(e.target.value));
$("count").onkeydown = (e) => {
  if (e.key === "Enter") e.target.blur();
};
$("cols").onchange = (e) => {
  state.cols = Number(e.target.value);
  generate();
};
$("scale").oninput = (e) => {
  state.scale = Number(e.target.value);
  generate();
};
$("reset").onclick = () => {
  state = { ...defaults };
  $("upload").value = "";
  generate();
};
$("fit").onclick = resetView;
$("zoomIn").onclick = () => zoomBy(1.18);
$("zoomOut").onclick = () => zoomBy(1 / 1.18);
$("showCaps").onclick = () => {
  state.caps = !state.caps;
  show(false);
};
for (const key of ["boxColour", "lidColour", "artColour"])
  $(key).oninput = (e) => {
    state[key] = e.target.value;
    if (data) preview(data, state, false);
  };
async function loadSvg(file) {
  if (file.size > 2000000) throw Error("Choose an SVG under 2 MB.");
  const xml = new DOMParser().parseFromString(
    await file.text(),
    "image/svg+xml",
  );
  const svg = xml.documentElement;
  if (svg.localName !== "svg" || xml.querySelector("parsererror"))
    throw Error("Please select a valid SVG.");
  if (
    svg.querySelector(
      "script,foreignObject,image,animate,animateTransform,set,iframe",
    )
  )
    throw Error("Use a static SVG with paths and shapes only.");
  for (const el of [svg, ...svg.querySelectorAll("*")]) {
    for (const attr of [...el.attributes]) {
      if (
        /^on/i.test(attr.name) ||
        (attr.localName === "href" && !attr.value.startsWith("#"))
      )
        el.removeAttribute(attr.name);
    }
  }
  const vb = svg.getAttribute("viewBox")?.trim().split(/[ ,]+/).map(Number);
  const w = vb?.[2] || parseFloat(svg.getAttribute("width")) || 500,
    h = vb?.[3] || parseFloat(svg.getAttribute("height")) || 500;
  if (!vb) svg.setAttribute("viewBox", "0 0 " + w + " " + h);
  const scale = 1000 / Math.max(w, h);
  const width = Math.max(1, Math.round(w * scale)),
    height = Math.max(1, Math.round(h * scale));
  svg.setAttribute("width", width);
  svg.setAttribute("height", height);
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    }),
  );
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width + 4;
  canvas.height = height + 4;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 2, 2, width, height);
  const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const pixels = new Uint8Array(rgba.length / 4);
  const opaque = [
    2 * canvas.width + 2,
    3 * canvas.width - 3,
    (height + 1) * canvas.width + 2,
    (height + 2) * canvas.width - 3,
  ].every(
    (i) =>
      rgba[i * 4 + 3] > 230 &&
      rgba[i * 4] + rgba[i * 4 + 1] + rgba[i * 4 + 2] > 735,
  );
  for (let i = 0; i < pixels.length; i++) {
    let a = i * 4;
    pixels[i] = opaque
      ? rgba[a + 3] * (1 - (rgba[a] + rgba[a + 1] + rgba[a + 2]) / 765)
      : rgba[a + 3];
  }
  return { pixels, width: canvas.width, height: canvas.height };
}
$("upload").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  try {
    state.svg = await loadSvg(file);
    state.fileName = file.name;
    state.view = "Lid";
    generate();
  } catch (err) {
    error(err.message);
  }
};
function stl({ positions: p, indices: t }) {
  const raw = new Uint8Array(84 + (50 * t.length) / 3),
    dv = new DataView(raw.buffer);
  dv.setUint32(80, t.length / 3, true);
  let offset = 84;
  function put(x) {
    dv.setFloat32(offset, x, true);
    offset += 4;
  }
  for (let i = 0; i < t.length; i += 3) {
    let a = 3 * t[i],
      b = 3 * t[i + 1],
      c = 3 * t[i + 2];
    const x = p[b] - p[a],
      y = p[b + 1] - p[a + 1],
      z = p[b + 2] - p[a + 2];
    const u = p[c] - p[a],
      v = p[c + 1] - p[a + 1],
      w = p[c + 2] - p[a + 2];
    const nx = y * w - z * v,
      ny = z * u - x * w,
      nz = x * v - y * u,
      l = Math.hypot(nx, ny, nz) || 1;
    put(nx / l);
    put(ny / l);
    put(nz / l);
    for (const j of [a, b, c]) {
      put(p[j]);
      put(p[j + 1]);
      put(p[j + 2]);
    }
    offset += 2;
  }
  return raw;
}
function save(name, bytes) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([bytes], { type: "application/octet-stream" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}
const dialog = $("modal");
dialog.querySelector(".close").onclick = () => dialog.close();
$("download").onclick = () => {
  const prefix =
    "Chocolate-Factory-" +
    state.shape +
    "-" +
    state.count +
    "-" +
    (state.wrapper ? "wrapped" : "compact");
  const files = [
    ["Box", data.base],
    ["Lid", data.lid],
  ];
  if (data.liner) files.push(["Wrapper", data.liner]);
  $("body").innerHTML =
    "<h2>Download parts</h2><p>STL files in millimetres. The lid is face down for printing. Preview colours and chocolate tops are excluded.</p>";
  $("body").innerHTML +=
    "<p>Box " +
    dimensions(data.boxSize) +
    "<br>Lid " +
    dimensions(data.size) +
    "<br>Check both against your print bed.</p>";
  for (let [name, geometry] of files) {
    const btn = document.createElement("button");
    btn.className = "file";
    btn.innerHTML = button(
      name +
        (name === "Wrapper" ? " · print " + state.count : "") +
        "<span>STL ↓</span>",
    );
    btn.onclick = () => save(prefix + "-" + name + ".stl", stl(geometry));
    $("body").append(btn);
  }
  const all = document.createElement("button");
  all.className = "primary";
  all.textContent = "Download all parts (.zip)";
  all.onclick = () => {
    const items = {};
    for (const [name, geo] of files)
      items[prefix + "-" + name + ".stl"] = stl(geo);
    items["Print notes.txt"] = strToU8(
      "Chocolate Factory — " +
        state.count +
        " MX switches. Print 1 box and 1 lid. " +
        (state.wrapper
          ? "Print " + state.count + " copies of the wrapper."
          : "Switch mounts are built into the box.") +
        " Use matching chocolate keycaps. Print at 100% scale in mm. Lid artwork faces the bed.",
    );
    save(prefix + ".zip", zipSync(items, { level: 3 }));
  };
  $("body").append(all);
  dialog.showModal();
};
$("help").onclick = () => {
  $("body").innerHTML =
    "<h2>Print guide</h2><p>Choose 1–24 slots. Check the box and lid dimensions against your printer’s bed before slicing.</p><ul><li><b>Paper wrappers</b> use one separate liner per switch. Print the wrapper STL once for each slot.</li><li><b>Compact</b> mounts MX switches directly in the base.</li><li>Both styles need one MX switch per chocolate. Trim or fold the metal pins before fitting.</li><li>Print the box upright and the lid face down at 100% scale in millimetres. Test the fit with your filament first.</li><li>Use simple filled SVG artwork with a transparent background. The preview shows the outside of the lid. The STL includes 0.05 mm outlines and is flipped for printing. Check small details and use the slicer paint tool for colour.</li><li>Chocolates are shown for scale. Use your existing chocolate keycaps.</li></ul>";
  dialog.showModal();
};
generate();
