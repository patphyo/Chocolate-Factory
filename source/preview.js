import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import candy from "./caps.bin";
const canvas = document.querySelector("#model"),
  stage = canvas.parentElement;
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, canvas);
controls.minZoom = 0.38;
controls.maxZoom = 10;
const draw = () => renderer.render(scene, camera);
controls.addEventListener("change", draw);
const key = new T.DirectionalLight(0xfff3e3, 2.1);
key.position.set(-170, -220, 460);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { near: 1, far: 1200 });
key.shadow.normalBias = 0.08;
key.shadow.bias = -0.00015;
const rim = new T.DirectionalLight(0xffffff, 1.45);
rim.position.set(100, 200, 150);
scene.add(key, rim, new T.HemisphereLight(0xfffaf5, 0xe9b3a0, 1.65));
const ground = new T.Mesh(
  new T.PlaneGeometry(1800, 1800),
  new T.ShadowMaterial({ opacity: 0.14, color: 0x48261e }),
);
ground.receiveShadow = true;
ground.position.z = -0.16;
scene.add(ground);
const group = new T.Group();
scene.add(group);
function mat(color) {
  return new T.MeshStandardMaterial({ color, roughness: 0.54 });
}
const palette = [
  ["#572317", "#39a8c3", "#f5b528"],
  ["#62301d", "#fff0c8"],
  ["#a04b29", "#f7b18a"],
  ["#814328", "#f9c477"],
  ["#4c1b11", "#ff7b9c"],
  ["#693020", "#f8a442"],
];
function geometries() {
  const data = new DataView(candy.buffer, candy.byteOffset, candy.byteLength);
  let offset = 0;
  return palette.map((colors) => {
    const nv = data.getUint32(offset, true),
      nt = data.getUint32(offset + 4, true);
    offset += 8;
    const coords = new Float32Array(nv * 3);
    for (let i = 0; i < coords.length; i++, offset += 2)
      coords[i] = data.getInt16(offset, true) / 100;
    const indices = colors.map(() => []);
    for (let i = 0; i < nt; i++, offset += 8) {
      const a = indices[data.getUint16(offset + 6, true)] || indices[0];
      for (let j = 0; j < 3; j++) a.push(data.getUint16(offset + j * 2, true));
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(coords, 3));
    g.setIndex(indices.flat());
    let start = 0;
    indices.forEach((a, i) => {
      g.addGroup(start, a.length, i);
      start += a.length;
    });
    g.computeVertexNormals();
    return [g, colors.map(mat)];
  });
}
const caps = geometries();
function geo(m) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(m.positions, 3));
  g.setIndex(new T.BufferAttribute(m.indices, 1));
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  g.dispose();
  return flat;
}
let size = 180,
  current;
function fit() {
  const ratio = stage.clientWidth / stage.clientHeight;
  const { width, height } = current;
  const span = Math.max(width / ratio, height) * 1.11;
  camera.left = (-span * ratio) / 2;
  camera.right = -camera.left;
  camera.top = span / 2;
  camera.bottom = -span / 2;
  camera.updateProjectionMatrix();
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  draw();
}
export function resetView() {
  if (!current) return;
  camera.zoom = 1;
  controls.target.set(0, 0, 0);
  camera.position.set(68, -235, 477);
  controls.update();
  fit();
}
new ResizeObserver(() => {
  if (current) fit();
}).observe(stage);
export function zoomBy(x) {
  camera.zoom = T.MathUtils.clamp(camera.zoom * x, 0.38, 10);
  camera.updateProjectionMatrix();
  draw();
}
export function preview(data, state, reset = true) {
  const disposable = new Set();
  for (const obj of group.children)
    if (!obj.userData.cap) {
      disposable.add(obj.geometry);
      disposable.add(obj.material);
    }
  group.clear();
  for (const item of disposable) item.dispose();
  function add(g, material, x = 0, y = 0, z = 0) {
    const obj = new T.Mesh(g, material);
    obj.position.set(x, y, z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    group.add(obj);
    return obj;
  }
  const [w, h] = data.size,
    [cx, cy] = data.center;
  const both = state.view === "Set",
    closed = state.view === "Closed",
    onlyLid = state.view === "Lid";
  const wide = both && w / h < 1.95;
  const gap = 12;
  const bx = wide ? -(w + gap) / 2 : 0,
    by = both && !wide ? -(h + gap) / 2 : 0;
  if (!onlyLid) {
    add(geo(data.base), mat(state.boxColour), bx - cx, by - cy);
    const wrapper = data.liner ? geo(data.liner) : null;
    const cocoa = mat("#50291e");
    data.pts.forEach(([x, y], i) => {
      if (wrapper) add(wrapper, cocoa, x + bx - cx, y + by - cy, 1.8);
      if (state.caps && !closed) {
        const [geometry, materials] = caps[i % caps.length];
        const o = add(
          geometry,
          materials,
          x + bx - cx,
          y + by - cy,
          data.liner ? 16 : 15.9,
        );
        o.userData.cap = true;
        if (i % 6 === 1) o.rotation.z = 0.6;
      }
    });
  }
  if (state.view !== "Box") {
    const x = -bx - cx,
      y = -by - cy,
      z = closed ? 29.8 : 17.8;
    const lid = add(geo(data.lid), mat(state.lidColour), x, y, z);
    lid.rotation.x = Math.PI;
    if (data.ink) add(geo(data.ink), mat(state.artColour), x, y, z + 0.005);
  }
  const bounds = new T.Box3().setFromObject(group);
  const mid = bounds.getCenter(new T.Vector3());
  for (const o of group.children) o.position.sub(mid);
  ground.position.z = bounds.min.z - mid.z - 0.12;
  const delta = bounds.getSize(new T.Vector3());
  current = {
    width: delta.x + 0.27 * delta.y,
    height: delta.y * 0.94 + 0.24 * delta.x + delta.z * 0.52,
  };
  size = Math.max(delta.x, delta.y) * 0.83;
  Object.assign(key.shadow.camera, {
    left: -size,
    right: size,
    top: size,
    bottom: -size,
  });
  key.shadow.camera.updateProjectionMatrix();
  if (reset) resetView();
  else draw();
}
