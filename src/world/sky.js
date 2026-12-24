// The sky uses a coarse pixel grid. Steps on the cloud rims stay crisp as
// the banks pass the camera at different speeds.
function layer(canvas, width, height, size) {
  const w = Math.ceil(width / size),
    h = Math.ceil(height / size);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function star(ctx, x, y, r, color) {
  x = Math.round(x);
  y = Math.round(y);
  ctx.fillStyle = color;
  ctx.fillRect(x - r, y, 2 * r + 1, 1);
  ctx.fillRect(x, y - r, 1, 2 * r + 1);
  if (r >= 3) ctx.fillRect(x - 1, y - 1, 3, 3);
  ctx.fillStyle = "#fffde6";
  ctx.fillRect(x, y, 1, 1);
}

// Paint entire banks back to front. Combining both slopes before shading
// avoids a vertical edge at the meeting point in a narrow viewport.
const billows = [
  [-3, 0, 19],
  [13, 1, 11],
  [22, 7, 8],
  [35, 7, 13],
  [50, 11, 6],
  [60, 16, 9],
  [72, 18, 5],
];
function bank(ctx, w, h, top, depth, drift, colors) {
  const edge = [];
  for (let i = 0; i < w; i++) {
    let rim = Infinity;
    for (const side of [0, 1]) {
      const u = (side ? w - 1 - i : i) / depth + drift;
      // Continue the horizon around the whole viewport, including ultrawide
      // screens, instead of ending the last puff in a vertical cliff.
      if (u > 55) {
        const n = Math.max(0, Math.round((u - 67) / 18));
        const arc = Math.sqrt(12 ** 2 - (u - 67 - 18 * n) ** 2);
        rim = Math.min(rim, (27 + Math.min(n * 2, 8) - arc) * depth + side * h * 0.065);
      }
      for (const [cx, cy, r] of billows) {
        const d = r * r - (u - cx) ** 2;
        if (d > 0) rim = Math.min(rim, (cy - Math.sqrt(d)) * depth + side * h * 0.065);
      }
    }
    edge.push(Math.round(top + rim));
  }
  for (const [j, color] of colors.entries()) {
    ctx.fillStyle = color;
    for (let i = 0; i < w; i++) {
      const shift = Math.round(j * depth * 1.25);
      const y = edge[Math.max(0, i - shift)] + Math.round([0, 2, 6, 12][j] * depth);
      if (y < h) ctx.fillRect(i, y, 1, h - y);
    }
  }
}

function wisp(ctx, x, y, r) {
  x = Math.round(x);
  y = Math.round(y);
  r = Math.max(1, Math.round(r));
  ctx.fillStyle = "#ebf8ff";
  ctx.fillRect(x - 14 * r, y, 30 * r, r);
  ctx.fillRect(x - 10 * r, y - r, 21 * r, r);
  ctx.fillRect(x - 6 * r, y - r * 2, 9 * r, r);
  ctx.fillRect(x - 4 * r, y - r * 3, 5 * r, r);
  ctx.fillRect(x + 5 * r, y - r * 2, 3 * r, r);
  ctx.fillStyle = "#c1e6ff";
  ctx.fillRect(x - 9 * r, y + r, 19 * r, r);
}

// A small puffy, flat-topped cloud for Arda's takeoff.
function platform(ctx, x, y, scale) {
  const strips = [
    [-12, 11],
    [-14, 14],
    [-17, 16],
    [-19, 17],
    [-20, 20],
    [-20, 20],
    [-19, 19],
    [-16, 15],
    [-11, 13],
  ];
  const rows = [
    "#fffef0",
    "#fffef0",
    "#fffef0",
    "#fff1d2",
    "#e4efff",
    "#d7eaff",
    "#adccff",
    "#98bbf4",
    "#8cb0ea",
  ];
  for (const [j, [l, r]] of strips.entries()) {
    ctx.fillStyle = rows[j];
    ctx.fillRect(
      Math.round(x + l * scale),
      Math.round(y + (j - 1) * scale),
      Math.ceil((r - l) * scale),
      Math.ceil(scale),
    );
  }
  ctx.fillStyle = "#fffef0";
  ctx.fillRect(
    Math.round(x - 12 * scale),
    Math.round(y - 2 * scale),
    Math.ceil(5 * scale),
    Math.ceil(2 * scale),
  );
  ctx.fillRect(Math.round(x + 8 * scale), Math.round(y - scale), Math.ceil(6 * scale), Math.ceil(4 * scale));
  ctx.fillStyle = "#98bbf4";
  ctx.fillRect(
    Math.round(x - 10 * scale),
    Math.round(y + 7 * scale),
    Math.ceil(7 * scale),
    Math.ceil(2 * scale),
  );
  ctx.fillRect(
    Math.round(x + 3 * scale),
    Math.round(y + 7 * scale),
    Math.ceil(5 * scale),
    Math.ceil(1 * scale),
  );
  ctx.fillStyle = "#a5c3eb88";
  ctx.fillRect(
    Math.round(x - 7 * scale),
    Math.round(y - scale),
    Math.round(14 * scale),
    Math.ceil(1.7 * scale),
  );
}
const white = ["#fffef1", "#ffeed6", "#d8e6ff", "#adcfff"];
const lilac = ["#fff8e9", "#f6e5e3", "#c9dafe", "#a6c4fa"];
const far = ["#f2fcff", "#dff3ff", "#cbeaff", "#b5dafb"];
const rand = (i) => (Math.sin(i * 133.27 + 2.45) + 1) / 2;

export function paintSky(canvas, shot, width, height) {
  const pixel = Math.max(2, Math.round(Math.min(height / 200, width / 115)));
  const { ctx, w, h } = layer(canvas, width, height, pixel);
  const { clock, dive, launch, center, size } = shot;
  const wind = clock * 1.6;
  const speed = h * dive * dive;
  canvas.style.opacity = 1 - shot.reveal;
  if (shot.reveal === 1) return;
  for (let i = 0; i < 32; i++) {
    const x = rand(i) * w,
      y = ((0.06 + rand(i + 60) * 0.86) * h - speed * 1.3 + h * 2) % h;
    if (y < h * 0.4 && Math.abs(x / w - 0.5) < (w < h ? 0.46 : 0.31)) continue;
    ctx.globalAlpha = 0.35 + 0.55 * rand(i + clock * 0.012);
    star(ctx, x, y, i % 6 === 0 ? 2 : 0, "#ffffff");
  }
  ctx.globalAlpha = 1;
  const drift = Math.sin(wind * 0.5);
  if (launch === 0) {
    const r = Math.min(w * 0.44, h * 0.45);
    for (const sign of [-1, 1]) {
      const x = w * 0.5 + sign * r;
      const y = h * (w / h < 0.75 ? 0.24 : 0.19) + sign * 3 + drift * 2;
      star(ctx, x, y, 3, "#ffcf50");
      star(ctx, x + sign * 5, y - 7, 1, "#fff");
    }
  }
  const depth = Math.min(w / 200, h / 120);
  ctx.globalAlpha = 0.72;
  for (const [u, v] of [
    [0.055, 0.33],
    [0.92, 0.17],
    [0.8, 0.53],
    [0.18, 0.56],
  ]) {
    if (w < h && v < 0.4) continue;
    wisp(ctx, w * u + wind, h * (w < h ? v - 0.13 : v) - speed * 0.75, depth * 0.7);
  }
  ctx.globalAlpha = 1;
  bank(ctx, w, h, 0.735 * h - speed * 1.05, depth, drift - 2, far);
  bank(ctx, w, h, 0.84 * h - speed * 1.63, depth * 1.14, drift + 13, white);
  bank(ctx, w, h, 1.015 * h - speed * 2.35, depth * 1.26, drift, lilac);
  // Arda is standing on a single puff which bursts at takeoff.
  const scale = ((size / height) * h) / 64;
  const feet = center * h + scale * 25.5;
  ctx.globalAlpha = 1 - launch;
  if (launch < 1) {
    platform(ctx, w * 0.5, feet, scale * (1 + launch * 0.16));
  }
  ctx.globalAlpha = 1;
  for (const [u, v, r] of [
    [-0.28, -0.15, 3],
    [0.29, 0.025, 2],
    [-0.23, 0.17, 1],
    [0.22, -0.215, 1],
  ]) {
    const x = w * 0.5 + (u * size * w) / width,
      y = center * h + (v * size * h) / height;
    if (!launch) star(ctx, x, y + 1.3 * Math.sin(wind * 2 + u * 5), r, r === 3 ? "#ffbb36" : "#fff8d5");
  }
}

// Draw at a finer resolution in front of the 3D canvas. Every particle's
// position comes from the timeline so slow devices see the same landing.
export function paintBurst(canvas, shot, width, height, x, y, unit) {
  const grid = Math.max(1, Math.round(Math.min(width, height) / 310));
  const { ctx, w, h } = layer(canvas, width, height, grid);
  const { t, dive, impact, launch } = shot;
  x /= grid;
  y /= grid;
  unit /= grid;
  if (launch > 0 && t < 0.76) {
    const p = (t - 0.18) / 0.58;
    for (let i = 0; i < 24; i++) {
      const side = i % 2 ? 1 : -1;
      const s = Math.ceil((2 + rand(i) * 6) * (1 - p));
      const xx = w / 2 + side * (0.025 + p * (0.1 + 0.36 * rand(i))) * h;
      const yy = 0.83 * h - h * (p * (0.27 + 0.54 * rand(i + 40)) - p * p * 0.34);
      ctx.fillStyle = i % 4 ? "#fffced" : "#bcdfff";
      ctx.fillRect(Math.round(xx), Math.round(yy), s, s);
    }
  }
  if (dive > 0 && impact < 0) {
    const rush = Math.sin(dive * Math.PI);
    ctx.globalAlpha = rush * 0.77;
    for (let i = 0; i < 72; i++) {
      const side = i % 2 ? 1 : -1;
      const xx = w / 2 + side * (0.14 + rand(i) * 0.45) * w;
      const yy = h * (1.15 - ((rand(i + 80) + dive * (1.5 + rand(i + 20))) % 1) * 1.4);
      const n = Math.round((0.03 + 0.22 * rand(i + 53)) * h * rush);
      ctx.fillStyle = i % 7 === 0 ? "#ffe298" : "#fff";
      ctx.fillRect(Math.round(xx), Math.round(yy), i % 4 ? 1 : 2, n);
      if (i % 6 === 0) star(ctx, xx, yy + n, 3, "#fff");
    }
    ctx.globalAlpha = 1;
  }
  // Two corkscrewing, tapering trails. Clip the back half of each
  // orbit at the silhouette, leaving the face clear as Arda spins.
  if (dive > 0 && impact < 0) {
    const fade = Math.min(1, dive * 6, (1 - dive) * 7);
    for (const s of [-1, 1]) {
      for (let i = 45; i >= 0; i--) {
        const f = i / 45;
        const angle = (dive * 2.15 - f * 0.39) * Math.PI * 2;
        const dx = s * (1.16 + f * 0.23) * Math.cos(angle);
        const dy = 0.11 + f * 2.55 + s * 0.18 * Math.sin(angle);
        if (Math.abs(dx) < 0.79 && (s * Math.sin(angle) < 0 || dy > 1.5)) continue;
        ctx.globalAlpha = (1 - f) * fade;
        const xx = x + unit * dx,
          yy = y - dy * unit;
        const r = Math.ceil((1 - f) * unit * 0.068);
        ctx.fillStyle = s > 0 ? "#ffbd23" : "#d6fbff";
        ctx.fillRect(Math.round(xx), Math.round(yy), r, r);
        if (i === 0) star(ctx, xx, yy, 5, ctx.fillStyle);
      }
    }
    ctx.globalAlpha = 1;
  }
  if (impact < 0) return;
  const p = Math.min(1, impact / 0.66);
  const ring = Math.min(1, impact / 0.39);
  ctx.globalAlpha = 1 - ring;
  // A shock wave drawn on the plane of the plaza.
  for (let i = 0; i < 128; i++) {
    const a = (2 * Math.PI * i) / 128;
    const radius = unit * (0.24 + 3 * (1 - (1 - ring) ** 2));
    if (Math.sin(a) < 0 && Math.abs(Math.cos(a) * radius) < 0.53 * unit) continue;
    ctx.fillStyle = i % 4 ? "#fffceb" : "#ffd448";
    ctx.fillRect(
      Math.round(x + Math.cos(a) * radius),
      Math.round(y + Math.sin(a) * radius * 0.46),
      3,
      Math.ceil(3 * (1 - ring)),
    );
  }
  for (let i = 0; i < 50; i++) {
    const side = i % 2 ? 1 : -1;
    const px = x + side * unit * (0.17 + (1.45 + rand(i) * 2.65) * (1 - (1 - p) ** 2));
    const py = y + unit * (p * (p * 6 - (1.4 + rand(i + 86) * 6.8)));
    const r = Math.ceil((1 - p) * (1 + rand(i + 42) * 4));
    ctx.globalAlpha = Math.min(1, (1 - p) * 3);
    if (i % 4 === 0) star(ctx, px, py, r, "#ffb400");
    else {
      ctx.fillStyle = ["#f17931", "#ffce35", "#fffceb", "#fff"][i % 4];
      ctx.fillRect(Math.round(px), Math.round(py), r, r);
    }
  }
  ctx.globalAlpha = 1;
}
