const fs = require("fs"),
  esbuild = require("esbuild");
const read = (f) => fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "");
const bundle = (f, define = {}) =>
  esbuild.buildSync({
    entryPoints: [f],
    target: "es2020",
    bundle: true,
    format: "iife",
    platform: "browser",
    loader: { ".bin": "binary", ".wasm": "binary" },
    minify: true,
    write: false,
    define,
    external: ["node:*", "module", "fs", "path", "url"],
  }).outputFiles[0].text;
const fontData = {},
  fontPackages = Object.keys(require("./package.json").dependencies).filter(
    (p) => p.startsWith("@fontsource/"),
  );
for (let pkg of fontPackages) {
  const root = "node_modules/" + pkg + "/";
  const { family, id } = JSON.parse(read(root + "metadata.json"));
  fontData[family] = fs
    .readFileSync(root + "files/" + id + "-latin-400-normal.woff2")
    .toString("base64");
}
const worker = bundle("geometry.js");
const app = bundle("app.js", {
  WORKER_CODE: JSON.stringify(worker),
  FONT_DATA: JSON.stringify(fontData),
});
fs.mkdirSync("Chocolate-Factory", { recursive: true });
fs.writeFileSync(
  "Chocolate-Factory/index.html",
  read("page.html")
    .replace("/*STYLE*/", () => read("style.css"))
    .replace("/*CODE*/", () => app.replace(/<\/script/gi, "<\\/script")),
);

const notices = [
  ...fontPackages,
  "three",
  "manifold-3d",
  "d3-contour",
  "d3-array",
  "internmap",
  "lucide",
  "fflate",
]
  .map((n) => n + "\n" + read("node_modules/" + n + "/LICENSE"))
  .join("\n\n");
fs.writeFileSync("Chocolate-Factory/NOTICES.txt", notices);
fs.appendFileSync(
  "Chocolate-Factory/index.html",
  "\n<!--\n" + notices.replace(/--/g, "- -") + "\n-->",
);
