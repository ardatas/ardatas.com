// Render the transparent intro pose without loading the rest of the map.
// Uses the same PLAYWRIGHT_MODULE and CHROMIUM_PATH options as render-walkers.mjs.
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const bundle = await build({
  stdin: {
    contents: 'export * as THREE from "three"; export { makeArda } from "./characters.js";',
    resolveDir: resolve(import.meta.dirname, "../src/world"),
  },
  bundle: true,
  write: false,
  globalName: "hero",
});

function render() {
  const { THREE, makeArda } = window.hero;
  const scene = new THREE.Scene();
  const arda = makeArda();
  arda.root.rotation.y = 0.3;
  arda.update(0.6, 0, 0, 0, 0, { wave: 1, fall: 0, crouch: 0 });
  scene.add(arda.root);

  const center = new THREE.Vector3(0, 1.25, 0);
  const camera = new THREE.OrthographicCamera(-1.6, 1.6, 1.6, -1.6, 0.1, 100);
  camera.position.setFromSphericalCoords(36, Math.PI / 2 - 0.12, 0.55).add(center);
  camera.lookAt(center);

  const sun = new THREE.DirectionalLight("#fff5e3", 2.13);
  sun.position.set(-5, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00016;
  sun.shadow.radius = 2;
  scene.add(sun, new THREE.HemisphereLight("#fff7ec", "#ffe1d1", 1.94));

  // Supersample the fine jacket stitching and the silhouette at the same scale.
  const size = 768;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(size * 2, size * 2);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.render(scene, camera);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d").drawImage(renderer.domElement, 0, 0, size, size);
  renderer.dispose();
  return canvas.toDataURL("image/webp", 0.94);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const data = await page.evaluate(render);
  const output = new URL("../public/world/hero.webp", import.meta.url);
  await writeFile(output, Buffer.from(data.split(",")[1], "base64"));
} finally {
  await browser.close();
}
