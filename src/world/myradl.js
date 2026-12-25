import { batch, box, group, sign } from "./kit.js";

// Like the character rigs, the bicycle faces +Z. Keep the crank, shoes and
// basket passenger in the same coordinate system, including during jumps.
export const saddle = { z: -0.215, y: 0.99 };
export const crank = { z: -0.065, y: 0.35, radius: 0.147 };
export const basket = { z: 0.72, y: 0.85 };
const tire = "#182033";
const metal = "#bfcedc";
const steel = "#677e98";
const blue = "#063ac8";
const sides = [-1, 1];
const radius = 0.36;

function wheel(parent, z) {
  const rim = group(parent, 0, radius, z);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    for (const [color, r, width, thickness] of [
      [tire, 0.334, 0.078, 0.052],
      [metal, 0.296, 0.043, 0.024],
    ]) {
      box(rim, color, 0, r * Math.cos(a), r * Math.sin(a), width, thickness, r * 0.404).rotation.x = a;
    }
    if (i < 8) box(rim, steel, 0, 0, 0, 0.014, 0.58, 0.014).rotation.x = a;
  }
  box(rim, steel, 0, 0, 0, 0.17, 0.086, 0.086);
  box(rim, "#ffb630", 0, 0.215, 0, 0.035, 0.077, 0.044);
  return batch(rim);
}

export function makeMyRadl(parent) {
  const root = group(parent);
  root.name = "MyRadl";
  const wheels = sides.map((s) => wheel(root, s * 0.54));
  const frame = group(root);
  function tube(color, x, z0, y0, z1, y1, size) {
    box(frame, color, x, (y0 + y1) / 2, (z0 + z1) / 2, size, size, Math.hypot(z1 - z0, y1 - y0)).rotation.x =
      Math.atan2(y0 - y1, z1 - z0);
  }
  // Silver step-through frame, seat post and swept handlebars.
  tube(metal, 0, crank.z, crank.y, -0.19, 0.824, 0.088);
  tube(tire, 0, -0.19, 0.824, saddle.z, 0.94, 0.054);
  tube(metal, 0, crank.z, crank.y, 0.32, 0.86, 0.112);
  tube(blue, 0, 0.198, 0.7, 0.328, 0.872, 0.118);
  tube(steel, 0, -0.1, 0.51, 0.085, 0.51, 0.034);
  tube(steel, 0, 0.36, 0.754, 0.282, 1.194, 0.077);
  tube(tire, 0, 0.28, 1.19, 0.38, 1.23, 0.075);
  box(frame, tire, 0, 0.932, saddle.z, 0.248, 0.082, 0.297);
  box(frame, tire, 0, 1.23, 0.38, 0.88, 0.048, 0.048);
  box(frame, blue, 0, 1.239, 0.38, 0.16, 0.063, 0.095);
  box(frame, tire, 0, 0.755, -0.55, 0.174, 0.091, 0.61);
  box(frame, "#ff3b32", 0, 0.746, -0.866, 0.126, 0.07, 0.033);
  for (const s of sides) {
    box(frame, tire, s * 0.368, 1.23, 0.38, 0.182, 0.079, 0.079);
    tube(metal, s * 0.07, 0.54, radius, 0.355, 0.79, 0.046);
    tube(metal, s * 0.076, -0.54, radius, crank.z, crank.y, 0.053);
    tube(tire, s * 0.07, -0.54, radius, -0.168, 0.761, 0.061);
    // Stepped skirt guards taper toward the rear hub.
    for (let i = 0; i < 6; i++) {
      const length = 0.442 + i * 0.055;
      box(frame, blue, s * 0.087, 0.39 + 0.061 * i, -0.18 - length / 2, 0.043, 0.062, length);
    }
    const label = sign(frame, "MyRadl", s * 0.111, 0.603, -0.506, 0.514, 0.153, null, "white");
    label.rotation.y = (s * Math.PI) / 2;
  }
  // Wire basket with a solid blue name plate and a lamp underneath.
  box(frame, tire, 0, basket.y - 0.022, basket.z, 0.574, 0.044, 0.612);
  box(frame, tire, 0, 0.761, 0.847, 0.144, 0.11, 0.16);
  box(frame, "#fff5c3", 0, 0.761, 0.931, 0.113, 0.083, 0.02);
  for (const s of sides) {
    tube(tire, s * 0.1, 0.32, 0.935, 0.556, 0.827, 0.037);
    for (const y of [0.94, 1.16]) {
      box(frame, tire, s * 0.28, y, basket.z, 0.028, 0.027, 0.63);
      box(frame, tire, 0, y, basket.z + s * 0.302, 0.56, 0.027, 0.028);
    }
    for (const dz of [-0.302, -0.107, 0.107, 0.302])
      box(frame, tire, s * 0.28, 1, basket.z + dz, 0.024, 0.322, 0.024);
  }
  box(frame, blue, 0, 1.04, 1.03, 0.563, 0.211, 0.028);
  sign(frame, "MyRadl", 0, 1.04, 1.046, 0.513, 0.157, null, "white");
  batch(frame);

  const stand = box(root, tire, 0.116, 0.18, -0.15, 0.038, 0.419, 0.038);
  stand.rotation.z = 0.49;
  const pedals = group(root, 0, crank.y, crank.z);
  box(pedals, tire, 0, 0, 0, 0.25, 0.156, 0.156);
  for (const s of sides) {
    box(pedals, metal, s * 0.133, (s * crank.radius) / 2, 0, 0.03, crank.radius, 0.035);
  }
  batch(pedals);
  const feet = sides.map((s) => box(pedals, tire, s * 0.221, s * crank.radius, 0, 0.182, 0.042, 0.102));
  function update(distance, riding) {
    stand.visible = !riding;
    for (const rim of wheels) rim.rotation.x = distance / radius;
    const phase = distance * 1.64 + 0.9;
    pedals.rotation.x = phase;
    for (const pedal of feet) pedal.rotation.x = -phase;
    return phase;
  }
  update(0, false);
  return { root, update };
}
