import * as THREE from "three";

// Every rigid part shares the same geometry. Build in local coordinates and
// collapse blocks into a single draw call per moving part, leaving decals alone.
const cube = new THREE.BoxGeometry();
const paint = new THREE.MeshLambertMaterial();
const palette = new Map();

export function group(parent, x = 0, y = 0, z = 0) {
  const part = new THREE.Group();
  part.position.set(x, y, z);
  parent?.add(part);
  return part;
}

export function box(parent, color, x, y, z, width, height, depth) {
  if (!palette.has(color)) palette.set(color, new THREE.MeshLambertMaterial({ color }));
  const mesh = new THREE.Mesh(cube, palette.get(color));
  mesh.position.set(x, y, z);
  mesh.scale.set(width, height, depth);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Specify shared elevations directly so stacked slabs meet without drawing
// two different colors on the same vertical face.
export function slab(parent, color, x, z, width, depth, bottom, top) {
  return box(parent, color, x, (bottom + top) / 2, z, width, top - bottom, depth);
}

export function batch(parent) {
  const parts = [];
  parent.traverse((node) => {
    if (node.geometry === cube && !node.isInstancedMesh) parts.push(node);
  });
  if (!parts.length) return parent;
  parent.updateWorldMatrix(true, true);
  const inverse = parent.matrixWorld.clone().invert();
  const transform = new THREE.Matrix4();
  const mesh = new THREE.InstancedMesh(cube, paint, parts.length);
  parts.forEach((part, i) => {
    mesh.setMatrixAt(i, transform.multiplyMatrices(inverse, part.matrixWorld));
    mesh.setColorAt(i, part.material.color);
    part.removeFromParent();
  });
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return parent;
}

export function sign(parent, text, x, y, z, width, height, background, foreground) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(1024, Math.ceil((96 * width) / height));
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.fillStyle = foreground;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.font = "bold 77px Menlo, monospace";
  ctx.fillText(text, canvas.width / 2, 51, canvas.width * 0.92);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map, alphaTest: 0.5 }),
  );
  panel.position.set(x, y, z);
  parent.add(panel);
  return panel;
}

export function tree(parent, x, y, z, size = 1) {
  const plant = group(parent, x, y, z);
  plant.scale.setScalar(size);
  box(plant, "#81503a", 0, 0.74, 0, 0.24, 1.48, 0.24);
  box(plant, "#27685a", 0, 1.48, 0, 1.2, 0.75, 1.04);
  box(plant, "#459159", -0.05, 1.87, 0, 1.1, 0.78, 1.16);
  box(plant, "#80b957", -0.08, 2.26, -0.05, 0.83, 0.67, 0.86);
  box(plant, "#62a851", -0.45, 1.82, 0.18, 0.64, 0.62, 0.8);
  box(plant, "#539447", 0.48, 1.79, -0.09, 0.54, 0.76, 0.77);
  box(plant, "#b4cf59", -0.33, 2.45, 0.29, 0.41, 0.32, 0.39);
  return plant;
}
