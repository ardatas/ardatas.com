import { alps, block, cirrus, dome, gradient, layer, noise, shoreline, sky, village } from "./horizon.js";
import { smooth } from "./cinema.js";

// The two airport stops share their skies with the film. The other palettes
// follow the light outside each room, from the lab to the studio at sunset.
const palettes = {
  research: ["#3487bf", "#6dbde0", "#a9e3ed", "#ffe4b2"],
  experience: ["#4863a2", "#799fda", "#f7bba7", "#ffdf96"],
  community: ["#171e58", "#4843a0", "#8962b9", "#f0999c"],
  projects: ["#1764be", "#58b4f1", "#acf1ff", "#fff4c9"],
  studio: ["#57428b", "#cc78a2", "#ff9866", "#ffe188"],
  trail: ["#131e58", "#153a89", "#698fce", "#f7b19d"],
};

function nightSky(ctx, w, h, id) {
  block(ctx, gradient(ctx, 0, h * 0.55, palettes[id]), -8, 0, w + 16, h);
  if (id === "trail") {
    // Layer two translucent curtains of northern lights behind the peaks.
    for (const phase of [0, 3]) {
      const curtain = gradient(ctx, h * 0.09, h * 0.42, ["#55e4ff00", "#5affd390", "#ccfcb9"]);
      for (let x = -8; x < w + 8; x++) {
        const y = Math.round(h * (0.32 + 0.056 * Math.cos(x / 32 + phase) + 0.025 * Math.sin(x / 13)));
        ctx.globalAlpha = 0.58 + noise(x) * 0.4;
        block(ctx, curtain, x, 0, 1, y);
        block(ctx, "#96ffda40", x, y, 1, 2);
      }
    }
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < w / 2; i++) {
    const x = noise(i) * w,
      y = noise(i * 3.2) * h * 0.45;
    block(ctx, "#fff9e6", x, y);
    if (i % 11 === 0) {
      block(ctx, "#fff8d67a", x - 1, y, 3);
      block(ctx, "#fff8d67a", x, y - 1, 1, 3);
    }
  }
  const x = Math.round(w * (id === "trail" ? (w < h ? 0.8 : 0.91) : w < h ? 0.23 : 0.286));
  const y = Math.round(h * (w < h ? 0.307 : 0.265));
  const r = Math.round(h * 0.039);
  for (let j = -r; j <= r; j++) {
    const left = Math.round(Math.sqrt(r * r - j * j));
    const cut = Math.sqrt(Math.max(0, r * r - (j + r * 0.35) ** 2));
    block(ctx, "#fff6be", x - left, y + j, Math.min(2 * left + 1, Math.max(0, left + r * 0.51 - cut)));
  }
}

function cableCar(ctx, w, x, y) {
  const cable = "#344477";
  for (let i = -22; i < w + 22; i++) block(ctx, cable, i, y + (x - i) * 0.18);
  block(ctx, cable, x - 2, y, 5, 2);
  block(ctx, cable, x, y, 1, 8);
  block(ctx, cable, x - 6, y + 7, 13, 12);
  block(ctx, "#d33935", x - 7, y + 8, 15, 10);
  block(ctx, "#ff9363", x - 6, y + 8, 13);
  for (const side of [-1, 1]) {
    block(ctx, "#3b4e79", x + side * 3 - 2, y + 10, 5, 5);
    block(ctx, "#a0d4f4", x + side * 3 - 1, y + 10, 3, 2);
  }
}

function crane(ctx, x, y, direction) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  const steel = "#42728a",
    orange = "#cb7549";
  block(ctx, orange, -1, -8, 3, ctx.canvas.height);
  block(ctx, steel, -2, 0, 1, ctx.canvas.height);
  for (let i = 0; i < 68; i += 4) {
    block(ctx, steel, -1, i, 3);
    block(ctx, steel, 0, i + 2);
  }
  for (let i = -16; i <= 36; i++) {
    block(ctx, steel, i, -11 + Math.abs(i) * (i < 0 ? 0.6 : 0.28));
    block(ctx, orange, i, -2 + (i % 2 === 0));
  }
  block(ctx, steel, -17, 0, 55);
  block(ctx, steel, -16, 1, 8, 4);
  block(ctx, "#ffb43b", 1, 1, 6, 5);
  block(ctx, steel, 3, 1, 4, 3);
  block(ctx, steel, 26, 0, 1, 16);
  block(ctx, orange, 25, 16, 3, 3);
  block(ctx, "#ffefe0", 0, -12);
  ctx.restore();
}

function tower(ctx, x, y) {
  const edge = "#494c82";
  block(ctx, edge, x, y - 28, 1, 30);
  for (let i = 0; i < 4; i++) block(ctx, "#ff8363", x, y - 28 + i * 4, 1, 2);
  block(ctx, "#fff09a", x, y - 29);
  block(ctx, edge, x - 1, y - 13, 3, ctx.canvas.height);
  for (const [dy, size] of [
    [-10, 3],
    [-7, 4],
    [-4, 5],
    [0, 7],
    [5, 6],
    [8, 4],
  ]) {
    block(ctx, edge, x - size, y + dy, 2 * size + 1, 2);
    block(ctx, "#ffce89", x, y + dy, size);
  }
  block(ctx, "#e29c84", x + 1, y + 10, 1, ctx.canvas.height);
}

// Light bulbs, spokes and gondolas on the festival skyline.
function wheel(ctx, x, y, r) {
  const steel = "#483880";
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    for (let j = 0; j < r; j++) block(ctx, "#493d89", x + dx * j, y + dy * j);
    for (let j = 0; j < r / 2; j++) {
      const t = a + (j * Math.PI) / (4 * r);
      block(ctx, j % 3 ? "#ffd79d" : "#ff93bd", x + Math.cos(t) * r, y + Math.sin(t) * r);
    }
    block(ctx, steel, x + dx * r - 1, y + dy * r, 3, 3);
    block(ctx, i % 2 ? "#fff093" : "#91ffff", x + dx * r - 1, y + dy * r, 3, 2);
  }
  for (let i = 0; i < ctx.canvas.height * 0.59 - y; i++) {
    for (const side of [-1, 1]) block(ctx, steel, x + i * side * 0.4 - 1, y + i, 3);
  }
  block(ctx, "#ffda82", x - 2, y - 2, 5, 5);
}

function skyline(ctx, w, h, id, right, top) {
  const night = id === "community";
  const [far, mid, front] = night
    ? ["#805298", "#4c4085", "#252c62"]
    : id === "research"
      ? ["#86adbd", "#5487a2", "#386378"]
      : ["#b77e96", "#735d86", "#494c76"];
  const base = Math.round(h * 0.59);
  for (let x = -24; x < w + 24; x += 5) {
    block(ctx, far, x, base - 21 - 21 * noise(x) - 7 * Math.sin(x / 18), 6, h);
  }
  if (id === "research") {
    if (w >= h) crane(ctx, Math.round(w * 0.25), top + 8, -1);
    crane(ctx, right, top, 1);
  } else if (night) {
    wheel(ctx, right, top, Math.round(Math.min(w * 0.082, h * 0.084)));
  } else tower(ctx, right, top);
  for (const row of [0, 1]) {
    for (let x = -24; x < w + 24; ) {
      const b = 6 + Math.round(11 * noise(x * 3));
      const y = Math.round(base + row * 14 - 10 - noise(x * 1.4) * 28);
      const color = row ? front : mid;
      block(ctx, color, x, y, b, h);
      block(ctx, color, x + 2, y - 2, b - 5, 2);
      block(ctx, row ? mid : far, x + b - 2, y, 2, 48);
      for (let i = 2; i < b - 2; i += 3) {
        for (let j = y + 2; j < base + 19; j += 4) {
          const light = noise((x + i) * 2.7 + j);
          if (light > 0.43)
            block(ctx, light > 0.81 ? "#ffdb86" : night ? "#9ba1fc" : "#b3d3de", x + i, j, 1, 2);
        }
      }
      x += b + row;
    }
  }
}

function balloon(ctx, x, y, r) {
  for (let j = -r; j <= r + 3; j++) {
    const d = Math.round(r * Math.sqrt(1 - (j / (j > 0 ? r + 4 : r)) ** 2));
    block(ctx, "#bb4860", x - d, y + j, 2 * d + 1);
    block(ctx, "#ffbe56", x - d * 0.58, y + j, d * 1.4);
    block(ctx, "#e4553a", x - d * 0.2, y + j, d * 0.6);
  }
  block(ctx, "#764d69", x - 2, y + r + 4, 5);
  block(ctx, "#764d69", x - 1, y + r + 6, 3, 2);
}

function forest(ctx, w, h, id) {
  const warm = id === "studio";
  const base = Math.round(h * 0.54);
  const colors = warm ? ["#c27075", "#88577c", "#493e6d"] : ["#6e9eb3", "#3a8186", "#1a5464"];
  block(
    ctx,
    gradient(ctx, base, h, warm ? ["#ffbe82", "#925691"] : ["#76dad9", "#27639b"]),
    -24,
    base,
    w + 48,
    h,
  );
  for (let i = 0; i < w; i++) {
    block(ctx, "#fff6be88", noise(i) * (w + 48) - 24, base + noise(i + 4) * h * 0.23, 1 + noise(i * 5) * 9);
  }
  for (const [j, color] of colors.entries()) {
    for (let x = -24; x < w + 24; x++) {
      const edge = Math.abs(x / w - (j % 2 ? 0.36 : 0.67));
      const y = Math.round(base + 16 + j * 13 - edge * h * 0.265 + 7 * Math.sin(x / 23 + j * 3));
      if (y > base + j * 13) continue;
      block(ctx, color, x, y, 1, base + j * 13 - y + 1);
      const height = Math.round(noise(x + 32 * j) * (7 + 7 * j));
      if (x % (j + 3)) continue;
      for (let k = 0; k < height; k++) {
        const d = Math.floor((k + (k % 5)) / 5);
        block(ctx, color, x - d, y - height + k, d * 2 + 1);
      }
    }
  }
}

function vista(id, w, h, scale) {
  const group = document.createElement("div");
  group.dataset.place = id;
  // Landscape leaves a gap to the right of the island. On phones, use
  // the strip of sky between the walk button and the zoom controls.
  const portrait = w < h;
  const compact = portrait && h * scale < 700;
  const x = Math.round(portrait ? w * 0.47 : w * 0.5 + Math.min(w * 0.35, h * 0.543));
  const y = Math.round(h * (compact ? 0.245 : portrait ? 0.285 : 0.32));
  const far = layer(w, h, 7, (ctx) => {
    if (id === "community" || id === "trail") nightSky(ctx, w, h, id);
    else {
      if (id === "studio") sky(ctx, w, h, "istanbul", palettes[id], w < h ? 0.8 : 0.94, 0.38);
      else if (id === "research") sky(ctx, w, h, id, palettes[id], 0.32, 0.25);
      else sky(ctx, w, h, id, palettes[id]);
      cirrus(ctx, w, h, id === "istanbul" || id === "studio");
    }
    if (id === "munich" || id === "projects" || id === "trail") alps(ctx, w, h);
    if (id === "studio") {
      balloon(ctx, x, y - (portrait ? 0 : 7), 9);
      balloon(ctx, Math.round(w * 0.25), Math.round(h * 0.33), 5);
    }
  });
  const near = layer(w, h, 22, (ctx) => {
    if (id === "istanbul") shoreline(ctx, w, h);
    else if (id === "munich") village(ctx, w, h);
    else if (["research", "experience", "community"].includes(id)) skyline(ctx, w, h, id, x, y);
    else {
      forest(ctx, w, h, id);
      if (id === "projects") cableCar(ctx, w, x, y - (portrait ? 10 : 16));
    }
    // Sunlit cloud tops break up the terrain below the floating bridges.
    for (let x = -40; x < w + 40; x += 6) {
      const y = Math.round(h * 0.75 + 6 * Math.sin(x / 17) + 3 * Math.cos(x / 8));
      const r = Math.round(4 + 9 * noise(x));
      dome(ctx, x, y, r, "#fff9e8");
      block(ctx, "#fff9e8", x - r, y, r * 2 + 1, h);
    }
  });
  for (const { canvas } of [far, near]) {
    canvas.style.width = canvas.width * scale + "px";
    canvas.style.height = h * scale + "px";
    group.append(canvas);
  }
  return { group, far, near };
}

// Cache only the scenes straddling the camera. Pan the two planes in whole
// screen pixels, with a short dissolve in the middle of each crossing.
export function createScenery(root, stops) {
  const scenes = new Map();
  let width, height;
  return (position, orbit, viewportWidth, viewportHeight) => {
    if (width !== viewportWidth || height !== viewportHeight) {
      width = viewportWidth;
      height = viewportHeight;
      scenes.clear();
      root.replaceChildren();
    }
    const scale = Math.max(1, Math.round(Math.max(height / 275, width / 720)));
    const w = Math.ceil(width / scale),
      h = Math.ceil(height / scale);
    const p = Math.max(0, Math.min(stops.length - 1, position));
    const i = Math.floor(p);
    const blend = smooth(0.31, 0.69, p - i);
    const left = blend === 1 ? i + 1 : i;
    const right = blend === 0 ? i : i + 1;
    for (const [k, scene] of scenes) {
      if (k < left || k > right) {
        scene.group.remove();
        scenes.delete(k);
      }
    }
    for (let k = left; k <= right; k++) {
      if (!scenes.has(k)) {
        const scene = vista(stops[k].id, w, h, scale);
        scenes.set(k, scene);
        root.insertBefore(scene.group, scenes.get(k + 1)?.group ?? null);
      }
      const { group, far, near } = scenes.get(k);
      group.style.opacity = k === left ? 1 : blend;
      const pan = Math.max(-1, Math.min(1, position - k + 0.5 * orbit));
      for (const { canvas, drift } of [far, near]) {
        canvas.style.translate = -Math.round((1 + pan) * drift * scale) + "px";
      }
    }
  };
}
