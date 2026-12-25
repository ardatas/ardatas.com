// Paint the distant scenery once on a coarse grid. The camera moves whole
// layers in screen pixels so even a slow pan keeps the stepped edges crisp.
export function layer(width, height, drift, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width + drift * 2;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.translate(drift, 0);
  paint(ctx, width, height);
  return { canvas, drift };
}

export function gradient(ctx, top, bottom, colors) {
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

// All shapes use integer edges, including curves and diagonal rooflines.
export function block(ctx, color, x, y, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export const noise = (i) => {
  const n = Math.sin(i * 42.39 + 0.3) * 46183;
  return n - Math.floor(n);
};

export function dome(ctx, x, y, radius, lit, shade = lit, depth = radius) {
  for (let i = 0; i < depth; i++) {
    const d = Math.round(radius * Math.sqrt(1 - (i / depth) ** 2));
    block(ctx, lit, x - d, y - i, d * 2 + 1);
    if (shade !== lit) block(ctx, shade, x - d, y - i, Math.round(d * 1.52));
  }
}

export function sky(ctx, w, h, city, palette, sunX = w > h * 1.2 ? 0.91 : 0.8, sunY = 0.29) {
  const dusk = city === "istanbul";
  const colors = dusk
    ? ["#375b99", "#818ac9", "#f0978a", "#ffc170", "#fff3c4"]
    : city === "munich"
      ? ["#2873ba", "#59b6e2", "#acdeef", "#ffdfb1", "#fff1bd"]
      : ["#163e98", "#397de1", "#6dbbea", "#ffceb5", "#ffac8a"];
  block(ctx, gradient(ctx, 0, h * (city ? 0.57 : 0.74), palette ?? colors), -24, 0, w + 48, h);
  const x = Math.round(w * sunX),
    y = Math.round(h * sunY);
  const r = Math.round(Math.min(w * 0.095, h * 0.062));
  const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 5);
  glow.addColorStop(0, "#ffffdd");
  glow.addColorStop(0.25, dusk ? "#ffcf69dc" : "#ffefd2b5");
  glow.addColorStop(1, "#ffcb7600");
  block(ctx, glow, x - r * 5, y - r * 5, r * 10, r * 10);
  dome(ctx, x, y, r, "#fffde2");
  ctx.save();
  ctx.translate(0, 2 * y);
  ctx.scale(1, -1);
  dome(ctx, x, y, r, "#fffde2");
  ctx.restore();
  for (let i = 1; i < w / 6; i++) {
    const sx = noise(i) * w,
      sy = noise(i * 2.45 + 9) * h * 0.3;
    if (i % 9 === 0) {
      block(ctx, "#fffac766", sx - 1, sy, 3);
      block(ctx, "#fffac766", sx, sy - 1, 1, 3);
    }
    block(ctx, "#fcfaff99", sx, sy);
  }
}

// High streaks, with a bright lip on the underside facing the sun.
export function cirrus(ctx, w, h, sunset) {
  for (let i = 0; i < Math.max(6, w / 39); i++) {
    const x = Math.round(noise(i * 3.27) * w);
    const y = Math.round((0.11 + 0.31 * noise(i + 4)) * h);
    const r = Math.round(8 + 22 * noise(i + 9));
    const bright = sunset ? "#ffe39bde" : "#fff3d4d9";
    block(ctx, bright, x - r, y, r * 2);
    block(ctx, bright, x - r + 9, y + 2, r * 0.6);
    for (let j = 0; j < 5; j++) {
      const n = Math.round(1 + r * 0.22 * noise(i + j * 3));
      block(ctx, sunset ? "#ffb08bbe" : "#e5f4ffae", x - r * 0.96 + (r * j) / 3, y - n, r * 0.48, n);
    }
  }
}

function mosque(ctx, x, y, wall, roof, gold) {
  for (const sign of [-1, 1]) {
    for (const i of [0, 1]) {
      const tx = x + sign * (16 + i * 7),
        top = y - 33 - i * 5;
      block(ctx, wall, tx - 1, top, 3, y - top);
      for (const dy of [1, 6, 11]) block(ctx, roof, tx - 2, top + dy, 5);
      block(ctx, roof, tx, top - 8, 1, 8);
      block(ctx, roof, tx - 1, top - 4, 3, 5);
      block(ctx, gold, tx, top - 9);
    }
  }
  block(ctx, wall, x - 19, y - 8, 39, 13);
  for (const off of [-11, 11, 0]) {
    const base = off ? y - 11 : y - 17;
    block(ctx, wall, x + off - 8, base, 17, 12);
    dome(ctx, x + off, base, off ? 6 : 9, wall, roof, off ? 5 : 8);
    block(ctx, roof, x + off - 8, base + 1, 17);
    for (let i = -6; i <= 6; i += 3) block(ctx, gold, x + off + i, base + 3, 1, 2);
  }
  block(ctx, roof, x, y - 30, 1, 6);
  block(ctx, gold, x, y - 31);
}

export function shoreline(ctx, w, h) {
  const y = Math.round(h * 0.57);
  const near = "#80557c",
    far = "#b36b7d";
  const x = Math.max(30, Math.round(w * 0.14));
  for (let i = -24; i < w + 24; i++) {
    const land = Math.round(y - 20 - 6 * Math.cos(i / 35) - 2 * Math.cos(i * 0.13));
    block(ctx, "#e2907a", i, land, 1, y - land);
    block(ctx, "#cc7778", i, land - 4 * noise(i), 1, 9);
    if (i % 37 === 0) block(ctx, "#cc7778", i, land - 8, 1, 9);
  }
  // Suspension bridge across the strait.
  const a = Math.round(w * 0.69),
    span = Math.round(w * 0.235);
  for (const p of [a, a + span]) block(ctx, far, p - 1, y - 41, 3, 36);
  for (let i = -Math.round(span / 2); i < span * 1.5; i++) {
    const u = (i / span + 1) % 1;
    const cable = Math.round(60 * u * (1 - u));
    const next = Math.round(60 * (u + 1 / span) * (1 - u - 1 / span));
    block(
      ctx,
      far,
      a + i,
      y - 39 + Math.min(next, cable),
      1,
      i % 4 ? Math.abs(next - cable) + 1 : 19 - Math.min(next, cable),
    );
  }
  block(ctx, far, a - span / 2, y - 20, span * 2, 2);
  for (let i = -24; i < w + 24; i++) {
    const hill = Math.round(8 + 12 * Math.exp(-(((i - x) / 63) ** 2)) + 6 * Math.sin(i / 14));
    block(ctx, far, i, y - hill, 1, hill);
  }
  mosque(ctx, x, y - 15, near, "#604c74", "#ffd074");
  // A terraced strip of houses along the waterfront.
  for (let i = -24; i < w + 24; i += 5) {
    const row = Math.round(y - 6 - 8 * noise(i + 4) - 4 * Math.cos(i / 5));
    block(ctx, i % 2 ? near : "#935779", i, row, 5, y - row);
    block(ctx, "#694975", i + 1, row - 1, 3);
    for (let j = row + 2; j < y; j += 3) {
      block(ctx, noise(i + j) > 0.5 ? "#ffbd73" : "#684975", i + 1, j, 2);
    }
  }
  block(ctx, "#534773", -24, y - 2, w + 48, 2);
  block(ctx, gradient(ctx, y, h, ["#ef957c", "#ad799a", "#716fa2", "#435d88"]), -24, y, w + 48, h - y);
  for (let i = 0; i < w * 1.8; i++) {
    const dy = noise(i * 2.3) * (h - y);
    const size = 1 + (dy / h) * 5;
    block(
      ctx,
      i % 3 ? "#ffcca356" : "#5c447e65",
      noise(i) * (w + 48) - 24,
      y + dy,
      size * (1 + noise(i + 8) * 4),
    );
  }
  for (let i = 0; i < h; i++) {
    const dy = noise(i) * (h - y);
    const glint = (noise(i * 5.1) - 0.5) * (27 + dy * 0.65);
    block(ctx, i % 3 ? "#ffbd66ab" : "#fff4ac", 0.8 * w + glint - 4, y + dy, 1 + 9 * noise(i * 2));
  }
}

export function alps(ctx, w, h) {
  // Overlap serrated, snow-covered peaks. The sun catches only the faces
  // on the right of each crest, with streaks of snow running into shadow.
  for (const [px, py, slope, far] of [
    [0.27, 0.375, 0.66, true],
    [0.54, 0.32, 0.91, true],
    [0.7, 0.4, 0.81, true],
    [0.1, 0.335, 1.06],
    [0.2, 0.425, 0.89],
    [0.88, 0.355, 1.16],
    [0.98, 0.42, 0.87],
  ]) {
    const summit = Math.round(w * px);
    const radius = Math.ceil(((0.66 - py) * h) / slope);
    for (let dx = -radius; dx <= radius; dx++) {
      const x = summit + dx;
      const crag = Math.round(3 * Math.sin(x / 4) + 1.7 * Math.cos(x / 2.6) + 2 * noise(x));
      const y = Math.round(py * h + Math.abs(dx) * slope) + crag;
      const snow = Math.max(
        0,
        Math.round(h * 0.077 - 0.46 * Math.abs(dx) + 4 * Math.sin(x / 1.6) + noise(x) * 4),
      );
      const shade = far ? "#b0bedd" : "#6b84b6";
      const ridge = y + Math.max(0, dx * 3 + crag * 2);
      block(ctx, shade, x, y, 1, h);
      if (snow) block(ctx, "#dce6fc", x, y, 1, snow);
      if (ridge > y) {
        block(ctx, far ? "#d4cde1" : "#93acd5", x, y, 1, ridge - y);
        block(ctx, "#ffefd7", x, y, 1, Math.min(ridge - y, snow));
      }
    }
  }
}

export function village(ctx, w, h) {
  for (const i of [0, 1, 2]) {
    const hill = ["#6e97a8", "#4b808d", "#367375"][i];
    for (let x = -24; x < w + 24; x++) {
      const y = Math.round(h * (0.53 + 0.059 * i) + 10 * Math.sin(x / 43 + i * 2) + 2 * Math.cos(x / 16));
      block(ctx, hill, x, y - noise(x) * 4, 1, h);
      if (x % 5 === 0) block(ctx, hill, x, y - 5, 1, 7);
    }
  }
  const base = Math.round(h * 0.73);
  for (let x = -24; x < w + 24; x += 8) {
    if (noise(x) < 0.34) continue;
    const y = Math.round(base - 9 - 3 * Math.sin(x / 16) - 6 * noise(x * 1.3));
    block(ctx, x % 3 ? "#edbc88" : "#c69789", x, y, 7, 24);
    block(ctx, "#bc8470", x, y, 2, 24);
    for (let r = 0; r < 4; r++) block(ctx, x % 5 ? "#aa534b" : "#da7952", x + r - 1, y - r, 9 - r * 2);
    for (let i = 1; i < 7; i += 2) {
      for (let j = 2; j < 17; j += 4) block(ctx, "#755369", x + i, y + j, 1, 2);
    }
  }
  for (let x = -24; x < w + 24; x++) {
    const y = Math.round(base + 3 * Math.cos(x / 14) + 4 * Math.sin(x / 39));
    block(ctx, "#95ae64", x, y, 1, h);
    block(ctx, "#6b9468", x, base + 10 - 6 * Math.cos(x / 27), 1, h);
    block(ctx, "#467764", x, base + 24 + 6 * Math.cos(x / 19), 1, h);
    block(ctx, "#356863", x, base + 36 - 8 * Math.sin(x / 34) - noise(x) * 4, 1, h);
  }
  for (let x = -24; x < w + 24; x += 3) {
    const tree = Math.round(noise(x) * 17);
    const y = Math.round(base + 3 * Math.cos(x / 14) + 4 * Math.sin(x / 39));
    for (let i = 0; i < tree; i++) {
      const d = Math.floor(i / 5);
      block(ctx, x % 2 ? "#2c605c" : "#3c7563", x - d, y - tree + i, 2 * d + 1);
    }
  }
}

function clouds(ctx, w, h) {
  for (const i of [0, 1, 2]) {
    const height = Math.round(h * (0.65 + i * 0.115));
    const colors = [
      ["#fffaf0", "#ffdec8", "#fabad1"],
      ["#fff8e6", "#f9d6cb", "#b3bee5"],
      ["#fff3cf", "#c5e1fb", "#779adc"],
    ][i];
    for (let j = 0; j < 3; j++) {
      for (let x = -60; x < w + 60; x += 7) {
        const side = Math.max(0, 1 - Math.max(0, Math.min(x, w - x)) / Math.min(w * 0.47, h * 0.52));
        const y = Math.round(height - h * 0.19 * side * side - (8 + 4 * i) * Math.sin(x / 37 + i * 4));
        const r = Math.round(3 + 11 * noise(x - i) + i * 4);
        dome(ctx, x + j, y + j * (i + 2), r, colors[j]);
        block(ctx, colors[j], x - r + j, y + j * (i + 2), r * 2 + 1, h);
      }
    }
  }
}

let cache;
export function paintHorizon(canvas, width, height, city, pan, altitude) {
  const scale = Math.max(1, Math.round(Math.max(height / 275, width / 720)));
  const w = Math.ceil(width / scale),
    h = Math.ceil(height / scale);
  if (!cache || cache.w !== w || cache.h !== h) {
    cache = { w, h, air: layer(w, h, 2, sky), clouds: layer(w, h, 20, clouds) };
  }
  if (cache.city !== city) {
    const dusk = city === "istanbul";
    cache = {
      ...cache,
      city,
      sky: layer(w, h, 2, (ctx) => sky(ctx, w, h, city)),
      streaks: layer(w, h, 10, (ctx) => cirrus(ctx, w, h, dusk)),
      distant: layer(w, h, 6, dusk ? shoreline : alps),
      village: dusk ? null : layer(w, h, 15, village),
    };
  }
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  function show({ canvas: src, drift }, offset, opacity = 1) {
    if (opacity <= 0) return;
    ctx.globalAlpha = opacity;
    ctx.drawImage(
      src,
      -Math.round((1 + pan) * drift * scale),
      Math.round(offset * height),
      src.width * scale,
      src.height * scale,
    );
  }
  if (altitude > 0) show(cache.air, 0);
  show(cache.sky, 0, 1 - altitude);
  show(cache.streaks, altitude * 0.33, 1 - altitude);
  show(cache.distant, altitude * 0.85, 1 - altitude);
  if (cache.village) show(cache.village, altitude * 0.95, 1 - altitude);
  if (altitude > 0) show(cache.clouds, (1 - altitude) * 0.87);
  ctx.globalAlpha = 1;
}
