// Rebuild the fallback walkers after changing the models or default camera.
// Uses the same PLAYWRIGHT_MODULE and CHROMIUM_PATH options as tests/world.mjs.
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "esbuild";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const bundle = await build({
  stdin: {
    contents: `
      export * as THREE from "three";
      export { makeArda, makeLuna } from "./characters.js";
      export { basket } from "./dimensions.js";
      export { makeMyRadl } from "./myradl.js";
      export { sheet, cycles } from "./sprites.js";`,
    resolveDir: resolve(import.meta.dirname, "../src/world"),
  },
  bundle: true,
  write: false,
  globalName: "walkers",
});

function render(name) {
  const { THREE, makeArda, makeLuna, makeMyRadl, basket } = window.walkers;
  const cycling = name !== "walkers";
  const sheet = cycling ? window.walkers.cycles : window.walkers.sheet;
  const arda = makeArda();
  const luna = makeLuna();
  let rows;
  if (name === "parked") {
    rows = [["parked", makeMyRadl(), 0.67]];
  } else if (cycling) {
    const bike = makeMyRadl();
    arda.ride(1, bike.update(0, true));
    bike.root.add(arda.root);
    const pair = bike.root.clone();
    luna.root.position.set(0, basket.y, basket.z);
    pair.add(luna.root);
    rows = [
      ["rider", bike, 0.67],
      ["together", { root: pair }, 0.67],
    ];
  } else {
    rows = [
      ["arda", arda, 0.41],
      ["luna", luna, 0.3],
    ];
  }
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const sun = new THREE.DirectionalLight("#fff5e3", 2.13);
  sun.position.set(-5, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00016;
  sun.shadow.radius = 2;
  scene.add(sun, new THREE.HemisphereLight("#fff7ec", "#ffe1d1", 1.94));
  const canvas = document.createElement("canvas");
  canvas.width = sheet.width * sheet.directions;
  canvas.height = rows.reduce((sum, [name]) => sum + sheet[name], 0);
  const ctx = canvas.getContext("2d");
  const pitch = 0.49;
  const yaw = 0.49;
  const half = sheet.width / (2 * sheet.unit);
  const bottom = -sheet.below / sheet.unit;
  let y = 0;
  for (const [name, actor, radius] of rows) {
    const height = sheet[name];
    renderer.setSize(sheet.width, height);
    const top = height / sheet.unit + bottom;
    const camera = new THREE.OrthographicCamera(-half, half, top, bottom, 0.1, 150);
    camera.position.setFromSphericalCoords(70, Math.PI / 2 - pitch, yaw);
    camera.lookAt(0, 0, 0);
    scene.add(actor.root);
    actor.root.position.y = cycling ? 0 : name === "arda" ? 0.026 : 0.027;
    for (let i = 0; i < sheet.directions; i++) {
      actor.root.rotation.y = (i * 2 * Math.PI) / sheet.directions;
      renderer.render(scene, camera);
      const x = i * sheet.width;
      // Short contact shadows stay on the path even beside raised scenery.
      const r = radius * sheet.unit;
      ctx.beginPath();
      ctx.ellipse(x + sheet.width / 2, y + height - sheet.below, r, r * Math.sin(pitch), 0, 0, 2 * Math.PI);
      ctx.fillStyle = "#291e3240";
      ctx.fill();
      ctx.drawImage(renderer.domElement, x, y);
    }
    scene.remove(actor.root);
    y += height;
  }
  renderer.dispose();
  return canvas.toDataURL("image/webp", 0.91);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  for (const name of ["walkers", "parked", "riding"]) {
    const data = await page.evaluate(render, name);
    const output = new URL("../public/world/" + name + ".webp", import.meta.url);
    await writeFile(output, Buffer.from(data.split(",")[1], "base64"));
  }
} finally {
  await browser.close();
}
