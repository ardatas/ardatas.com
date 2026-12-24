import { batch, box, group, tree } from "./kit.js";

const ivory = "#fff1cd";
const ochre = "#db9748";
const ink = "#183452";
const sea = "#1475af";
const brass = "#f5b445";
const scarlet = "#d63736";
const glass = "#76bbd1";
const cobalt = "#1557a0";
const slate = "#345578";
const tile = "#b5492e";
const frame = "#573e34";
const steelGray = "#7992a8";
const both = [-1, 1];

// Horizontal courses with stepped corners. Narrower ends keep the silhouette
// round at a distance and still reveal individual voxels when zoomed in.
function course(g, y, radius, height, color) {
  const pitch = radius * 0.4;
  [0.56, 0.88, 1, 0.88, 0.56].forEach((w, i) => {
    box(g, color, 0, y, (i - 2) * pitch, w * radius * 2, height, pitch);
  });
}

function flowerBox(g, x, y, z, width) {
  box(g, tile, x, y, z, width, 0.125, 0.17);
  box(g, "#3e7454", x, y + 0.087, z, width * 0.92, 0.075, 0.14);
  for (let i = 0; i < 5; i++) {
    box(
      g,
      [scarlet, ivory, brass][i % 3],
      x + (i - 2) * width * 0.17,
      y + 0.15 - (i % 2) * 0.026,
      z + 0.025,
      0.09,
      0.09,
      0.105,
    );
  }
}

function lamppost(g, x, z) {
  const post = group(g, x, 0, z);
  box(post, ink, 0, 0.13, 0, 0.2, 0.26, 0.2);
  box(post, ink, 0, 0.8, 0, 0.084, 1.2, 0.084);
  box(post, brass, 0, 1.36, 0, 0.14, 0.12, 0.14);
  box(post, ink, 0, 1.47, 0, 0.28, 0.09, 0.28);
  box(post, "#ffda84", 0, 1.64, 0, 0.23, 0.28, 0.23);
  box(post, ink, 0, 1.81, 0, 0.34, 0.075, 0.34);
  box(post, slate, 0, 1.88, 0, 0.21, 0.075, 0.21);
  box(post, ink, 0, 1.97, 0, 0.09, 0.11, 0.09);
}

function galata(g) {
  const tower = group(g, -3.05, 0, -1.65);
  const stone = "#e7bd87";
  const lintel = "#ac744b";
  course(tower, 1.44, 1.04, 2.88, stone);
  course(tower, 0.12, 1.15, 0.24, lintel);
  course(tower, 0.27, 1.1, 0.075, ivory);
  for (const y of [1.26, 2.18, 2.61]) {
    course(tower, y, 1.068, 0.075, lintel);
    course(tower, y + 0.06, 1.078, 0.05, ivory);
  }

  for (let side = 0; side < 4; side++) {
    const face = group(tower);
    face.rotation.y = (side * Math.PI) / 2;
    for (const x of [-0.39, 0, 0.39]) {
      for (const y of [0.82, 1.77]) {
        const door = side === 0 && !x && y < 1;
        const h = door ? 0.95 : 0.39;
        const w = door ? 0.31 : 0.16;
        const base = door ? 0.04 : y - 0.2;
        box(face, lintel, x, base + h / 2, 1.044, w + 0.105, h, 0.065);
        box(face, ink, x, base + h / 2, 1.077, w, h, 0.04);
        box(face, ink, x, base + h + 0.035, 1.077, w * 0.65, 0.075, 0.04);
        box(face, ivory, x, base - 0.014, 1.078, w + 0.095, 0.065, 0.105);
      }
    }
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 0.27;
      box(face, slate, x, 2.41, 1.044, 0.093, 0.17, 0.041);
      box(face, lintel, x, 2.78, 1.097, 0.131, 0.19, 0.16);
      box(face, ink, x, 3.092, 1.206, 0.055, 0.221, 0.06);
    }
    for (let i = 0; i < 9; i++) {
      box(
        face,
        i % 2 ? "#cca16f" : "#f4d5a5",
        -0.45 + ((i * 3) % 8) * 0.128,
        0.49 + ((i * 7) % 13) * 0.117,
        1.041,
        0.116,
        0.072,
        0.013,
      );
    }
  }

  course(tower, 2.906, 1.24, 0.141, ivory);
  course(tower, 2.97, 1.26, 0.062, lintel);
  course(tower, 3.21, 1.245, 0.066, ink);
  course(tower, 3.3, 0.92, 0.63, ink);
  for (let i = 0; i < 4; i++) {
    const face = group(tower);
    face.rotation.y = (i * Math.PI) / 2;
    for (let j = -2; j <= 2; j++) {
      box(face, ivory, 0.246 * j, 3.34, 0.911, 0.075, 0.61, 0.075);
    }
  }
  course(tower, 3.613, 1.1, 0.105, ivory);
  for (let i = 0; i < 9; i++) {
    course(tower, 3.73 + i * 0.125, 1.155 - i * 0.121, 0.126, [ink, slate, "#406584"][i ? 1 + (i % 2) : 0]);
  }
  box(tower, brass, 0, 4.875, 0, 0.15, 0.151, 0.15);
  box(tower, ink, 0, 5.075, 0, 0.044, 0.45, 0.044);
  box(tower, scarlet, 0.31, 5.108, 0, 0.575, 0.339, 0.041);
  const moon = ["01110", "11000", "11000", "11000", "01110"];
  moon.forEach((row, i) => {
    [...row].forEach((pixel, j) => {
      if (pixel === "1") box(tower, ivory, 0.156 + j * 0.038, 5.184 - i * 0.038, 0.022, 0.038, 0.038, 0.014);
    });
  });
  box(tower, ivory, 0.357, 5.109, 0.022, 0.077, 0.077, 0.014).rotation.z = Math.PI / 4;
}

function house(g, x, z, width, height, wall, shutters, awning, hip) {
  const home = group(g, x, 0, z);
  box(home, wall, 0, height / 2, 0, width, height, 2.12);
  box(home, ivory, 0, 0.11, 0, width + 0.03, 0.22, 2.15);
  box(home, ivory, 0, 1.16, 0, width + 0.055, 0.09, 2.18);
  box(home, frame, -0.41, 0.58, 1.089, 0.51, 1.16, 0.08);
  box(home, ink, -0.41, 0.566, 1.13, 0.394, 1.04, 0.052);
  box(home, brass, -0.29, 0.45, 1.16, 0.06, 0.06, 0.04);
  box(home, frame, 0.331, 0.61, 1.09, 0.851, 0.8, 0.075);
  box(home, ink, 0.331, 0.61, 1.13, 0.769, 0.716, 0.052);
  box(home, glass, 0.331, 0.68, 1.16, 0.724, 0.443, 0.029);
  box(home, ivory, 0.331, 0.61, 1.182, 0.049, 0.716, 0.047);

  // The cantilevered bay and its two stepped corbels are the deep window
  // characteristic of the old waterfront houses.
  const bay = hip ? 0.245 : 0.071;
  box(home, wall, 0, (1.22 + height) / 2, 1.06, width - 0.22, height - 1.22, bay * 2);
  box(home, ivory, 0, 1.255, 1.06, width - 0.136, 0.107, bay * 2 + 0.045);
  for (const direction of both) {
    box(home, frame, direction * 0.59, 1.176, 1.06, 0.12, 0.12, bay * 1.5);
    box(home, ivory, direction * (width / 2 - 0.053), height / 2, 1.073, 0.09, height, 0.053);
  }

  const rows = height > 2.94 ? 2 : 1;
  for (let j = 0; j < rows; j++) {
    const y = 1.25 + ((j + 0.5) * (height - 1.25)) / rows;
    for (const dx of [-0.485, 0, 0.485]) {
      const front = 1.06 + bay;
      box(home, ivory, dx, y, front, 0.41, 0.713, 0.141);
      box(home, ink, dx, y, front + 0.08, 0.304, 0.591, 0.064);
      box(home, glass, dx, y + 0.084, front + 0.114, 0.244, 0.313, 0.021);
      box(home, ivory, dx, y + 0.108, front + 0.123, 0.305, 0.044, 0.03);
      box(home, shutters, dx - 0.191, y, front + 0.068, 0.097, 0.672, 0.074);
    }
    if (j === 0) flowerBox(home, 0.38, y - 0.331, 1.26 + bay, 0.797);
    for (const direction of both) {
      for (const dz of [-0.562, 0.05, 0.662]) {
        box(home, ivory, (direction * width) / 2, y, dz, 0.099, 0.72, 0.435);
        box(home, shutters, (direction * width) / 2, y, dz, 0.121, 0.584, 0.322);
        box(home, ink, (direction * width) / 2, y, dz, 0.135, 0.418, 0.252);
      }
    }
  }
  for (let i = -4; i <= 4; i++) {
    const stripe = i % 2 ? ivory : awning;
    const dx = (i * width) / 9;
    box(home, stripe, dx, 1.057, 1.383, width / 9, 0.084, 0.708).rotation.x = 0.27;
    box(home, stripe, dx, 0.911, 1.714, width / 9, 0.137, 0.076);
  }
  box(home, frame, 0, height, 0, width + 0.177, 0.127, 2.584);
  for (let j = 0; j < 5; j++) {
    box(
      home,
      j % 2 ? "#cf5e3d" : tile,
      0,
      height + 0.114 + 0.106 * j,
      0,
      width + 0.199 - 0.367 * j,
      0.108,
      2.593 - (hip ? 0.405 : 0) * j,
    );
  }
  box(home, wall, -0.343, height + 0.418, -0.594, 0.27, 0.61, 0.27);
  box(home, tile, -0.343, height + 0.742, -0.594, 0.34, 0.091, 0.34);
  if (!hip) {
    box(home, ink, 0.201, height + 0.963, -0.796, 0.027, 0.874, 0.027);
    for (let j = 0; j < 3; j++) {
      box(home, ink, 0.201, height + 1.364 - 0.117 * j, -0.796, 0.61 - 0.133 * j, 0.029, 0.028);
    }
  }
}

function tram(g) {
  const car = group(g, 2.96, 0, 0.184);
  for (const i of both) {
    box(car, slate, 0, 0.02, i * 0.265, 3.61, 0.04, 0.081);
    box(car, ink, i * 0.716, 0.14, 0, 0.27, 0.205, 0.699);
  }
  box(car, ink, 0, 0.242, 0, 2.336, 0.147, 0.87);
  box(car, scarlet, 0, 0.49, 0, 2.213, 0.468, 0.814);
  box(car, ivory, 0, 0.931, 0, 2.214, 0.479, 0.831);
  box(car, scarlet, 0, 1.18, 0, 2.268, 0.137, 0.87);
  box(car, ivory, 0, 1.273, 0, 2.396, 0.075, 0.939);
  box(car, "#7b614d", 0, 1.33, 0, 2.208, 0.073, 0.808);
  for (const i of both) {
    box(car, ivory, 0, 0.34, i * 0.408, 2.195, 0.039, 0.035);
    box(car, ivory, 0, 0.632, i * 0.408, 2.195, 0.039, 0.035);
    for (let n = -2; n <= 2; n++) {
      box(car, ink, 0.302 * n, 0.91, i * 0.42, 0.24, 0.36, 0.038);
      box(car, glass, 0.302 * n, 0.97, i * 0.439, 0.184, 0.19, 0.024);
    }
    for (const j of both) {
      box(car, frame, j * 0.937, 0.727, i * 0.423, 0.269, 0.918, 0.041);
      box(car, ink, j * 0.937, 0.889, i * 0.437, 0.186, 0.484, 0.041);
    }
    box(car, ink, i * 1.111, 0.916, 0, 0.059, 0.35, 0.625);
    box(car, ivory, i * 1.142, 0.916, 0, 0.065, 0.35, 0.047);
    box(car, ink, i * 1.12, 0.494, 0, 0.08, 0.182, 0.182);
    box(car, "#ffe087", i * 1.16, 0.494, 0, 0.067, 0.127, 0.127);
  }
  box(car, ink, 0, 1.414, 0, 0.34, 0.16, 0.29);
  box(car, ink, -0.358, 1.699, 0, 0.853, 0.046, 0.066).rotation.z = -0.59;
  box(car, ink, -0.697, 1.936, 0, 0.184, 0.063, 0.113);
  for (const i of both) box(car, ink, i * 1.674, 1.054, -0.126, 0.07, 2.108, 0.071);
  box(car, ink, 0, 1.946, -0.113, 3.427, 0.031, 0.031);
}

function lifeRing(g, x) {
  const ring = group(g, x, 0, 2.58);
  box(ring, frame, 0, 0.304, 0, 0.096, 0.701, 0.087);
  box(ring, ochre, 0, 0.634, 0, 0.246, 0.068, 0.111);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    box(
      ring,
      i % 3 ? scarlet : ivory,
      0.2 * Math.cos(a),
      0.378 + 0.2 * Math.sin(a),
      0.136,
      0.111,
      0.123,
      0.114,
    ).rotation.z = a;
  }
}

function vapur(parent) {
  const boat = group(parent, -2.32, 0, 3.17);
  for (const [level, width, height, depth, color] of [
    [0.042, 2.47, 0.128, 0.714, ink],
    [0.128, 2.65, 0.088, 0.799, scarlet],
    [0.203, 2.819, 0.112, 0.842, ivory],
    [0.281, 2.95, 0.078, 0.882, ink],
    [0.438, 2.38, 0.267, 0.737, ivory],
    [0.606, 2.616, 0.08, 0.824, ivory],
    [0.713, 1.656, 0.179, 0.607, ivory],
    [0.815, 1.814, 0.062, 0.709, "#e4b979"],
  ])
    box(boat, color, 0, level, 0, width, height, depth);

  for (const d of both) {
    for (let i = -5; i <= 5; i++) box(boat, ink, i * 0.204, 0.456, d * 0.374, 0.151, 0.139, 0.029);
    for (let i = -3; i <= 3; i++) box(boat, slate, i * 0.226, 0.717, d * 0.306, 0.172, 0.114, 0.03);
    box(boat, ink, d * 1.199, 0.446, 0, 0.039, 0.118, 0.547);
    box(boat, slate, d * 0.828, 0.703, 0, 0.035, 0.097, 0.426);
    box(boat, ink, d * 1.206, 0.791, 0, 0.034, 0.574, 0.037);
    box(boat, ivory, d * 1.206, 1, 0, 0.183, 0.033, 0.045);
  }
  box(boat, "#fca42a", -0.18, 0.999, 0, 0.308, 0.347, 0.307);
  box(boat, ink, -0.18, 1.168, 0, 0.331, 0.136, 0.331);
  box(boat, ivory, 0.525, 0.904, 0, 0.22, 0.134, 0.308);
  box(boat, scarlet, -1.32, 0.916, 0.01, 0.212, 0.14, 0.031);
  batch(boat);
  const steam = Array.from({ length: 3 }, () => box(parent, "#fffbee", 0, 0, 0, 0.18, 0.159, 0.178));
  return (time) => {
    boat.position.x = -2.32 + 0.197 * Math.sin(time * 0.62);
    boat.position.y = 0.022 * Math.sin(time * 2.46);
    boat.rotation.z = 0.021 * Math.cos(time * 1.8);
    steam.forEach((puff, i) => {
      const u = (time * 0.469 + i / 3) % 1;
      puff.position.set(boat.position.x - 0.18 - u * 0.48, 1.226 + u * 0.791, boat.position.z);
      puff.scale.setScalar(0.227 * Math.sin(Math.PI * u));
    });
  };
}

function gull(parent, x, y, z, phase) {
  const bird = group(parent, x, y, z);
  box(bird, "#fffff2", 0, 0, 0, 0.13, 0.118, 0.319);
  box(bird, ochre, 0, 0, 0.181, 0.09, 0.073, 0.133);
  const wings = both.map((d) => {
    const wing = group(bird, d * 0.043, 0, 0);
    box(wing, "#fffef2", d * 0.167, 0.02, 0, 0.335, 0.081, 0.162);
    box(wing, ink, d * 0.378, 0.024, -0.03, 0.089, 0.069, 0.168);
    batch(wing);
    return wing;
  });
  bird.rotation.y = 0.76;
  return (time) => {
    const p = time + phase;
    bird.position.set(
      x + 0.52 * Math.sin(p * 0.61),
      y + 0.115 * Math.cos(p * 1.7),
      z + 0.432 * Math.cos(p * 0.61),
    );
    wings[1].rotation.z = 0.181 + Math.sin(p * 4.28) * 0.38;
    wings[0].rotation.z = -wings[1].rotation.z;
  };
}

function bosphorus(g) {
  box(g, "#195687", 0, -0.355, 3.175, 10, 0.49, 1.25);
  box(g, sea, 0, -0.073, 3.175, 10, 0.077, 1.25);
  box(g, "#30a9ce", 0, -0.027, 3.175, 10, 0.027, 1.25);
  for (let i = 0; i < 45; i++) {
    const x = -4.74 + ((i * 31) % 47) * 0.204;
    const z = 2.64 + ((i * 7) % 13) * 0.088;
    box(
      g,
      ["#5bc9db", "#218dc2", "#2ba0c9"][i % 3],
      x,
      -0.011 + 0.001 * (i % 3),
      z,
      0.21 + (i % 4) * 0.081,
      0.019,
      0.096,
    );
  }
  for (let i = 0; i < 11; i++) {
    box(
      g,
      "#edf8e8",
      -4.62 + i * 0.927,
      0.004,
      2.791 + 0.147 * ((i * 3) % 7),
      0.17 + (i % 3) * 0.06,
      0.017,
      0.043,
    );
  }
  for (let i = -9; i <= 9; i++) {
    box(g, i % 2 ? "#e4c695" : "#eed8af", i * 0.526, 0.011, 2.58, 0.517, 0.099, 0.12);
    if (i % 4 === 0) {
      box(g, ink, i * 0.526, 0.124, 2.58, 0.113, 0.179, 0.102);
      box(g, slate, i * 0.526, 0.222, 2.58, 0.193, 0.061, 0.128);
    }
  }
}

export function istanbul(parent) {
  const street = group(parent);
  bosphorus(street);
  lifeRing(street, 3.542);
  galata(street);
  house(street, -1.035, -1.824, 1.811, 2.51, "#f1b859", "#338e85", scarlet, true);
  house(street, 0.794, -2.063, 1.827, 3.181, "#68a7bd", ink, cobalt, false);
  house(street, 2.563, -2.199, 1.693, 2.643, "#db7254", "#297065", "#369c91", true);
  house(street, 4.143, -2.291, 1.51, 3.06, "#f0d7a8", cobalt, scarlet, false);
  lamppost(street, -2, 0.48);
  lamppost(street, 1.025, 0.48);
  tram(street);
  flowerBox(street, -3.769, 0.123, 0.502, 1.324);
  tree(street, -4.371, 0, -0.078, 0.77);
  tree(street, -1.889, 0, -2.974, 0.81);
  batch(street);
  const motion = [
    vapur(parent),
    gull(parent, -4.412, 3.937, 1.117, 1.7),
    gull(parent, -0.811, 4.714, -0.481, 4.9),
    gull(parent, 2.719, 4.636, -0.551, 0.21),
  ];
  return {
    update(t) {
      for (const animate of motion) animate(t);
    },
  };
}

function churchTower(g, x) {
  const belfry = group(g, x, 0, -1.25);
  const brick = "#c46d49";
  box(belfry, brick, 0, 1.777, 0, 1.093, 3.554, 1.16);
  for (const y of [0.191, 1.286, 2.384, 3.468]) {
    box(belfry, "#9d5033", 0, y, 0, 1.14, 0.094, 1.214);
    box(belfry, "#f5bd82", 0, y + 0.064, 0, 1.165, 0.042, 1.226);
  }
  for (const d of both) {
    for (const f of both) {
      box(belfry, "#df8d5a", 0.508 * d, 1.735, f * 0.549, 0.139, 3.441, 0.141);
      box(belfry, "#dd8861", 0.51 * d, 3.55, f * 0.547, 0.168, 0.301, 0.167);
    }
  }
  for (let i = 0; i < 4; i++) {
    const facade = group(belfry);
    facade.rotation.y = (Math.PI / 2) * i;
    const front = i % 2 ? 0.552 : 0.584;
    for (const dx of [-0.26, 0, 0.26]) {
      for (const y of [0.819, 1.871]) {
        box(facade, "#8c402a", dx, y, front, 0.211, 0.742, 0.067);
        box(facade, ink, dx, y - 0.027, front + 0.033, 0.12, 0.597, 0.039);
        box(facade, ink, dx, y + 0.29, front + 0.04, 0.065, 0.108, 0.039);
        box(facade, "#b36b46", dx, y - 0.163, front + 0.061, 0.128, 0.039, 0.035);
      }
    }
    const clock = group(facade, 0, 2.963, front);
    box(clock, ink, 0, 0, 0, 0.703, 0.703, 0.075);
    box(clock, brass, 0, 0, 0.049, 0.592, 0.592, 0.065);
    box(clock, ivory, 0, 0, 0.063, 0.362, 0.55, 0.064);
    box(clock, ivory, 0, 0, 0.065, 0.55, 0.366, 0.061);
    box(clock, ink, 0.062, 0.056, 0.103, 0.061, 0.216, 0.043).rotation.z = -0.823;
    box(clock, ink, -0.094, 0.046, 0.103, 0.234, 0.056, 0.043).rotation.z = -0.459;
    box(clock, brass, 0, 0, 0.141, 0.085, 0.085, 0.041);
  }
  course(belfry, 3.752, 0.525, 0.473, brick);
  for (const i of both) {
    for (const n of [-1, 0, 1]) {
      box(belfry, ink, n * 0.211, 3.791, i * 0.528, 0.122, 0.277, 0.043);
      box(belfry, ink, i * 0.528, 3.791, n * 0.211, 0.043, 0.277, 0.122);
    }
  }
  course(belfry, 4.01, 0.621, 0.109, "#244e57");
  [0.489, 0.531, 0.607, 0.642, 0.614, 0.567, 0.454, 0.327, 0.182].forEach((radius, i) => {
    course(belfry, 4.097 + i * 0.096, radius, 0.097, ["#316764", "#438977", "#62a787"][Math.floor(i / 3)]);
  });
  box(belfry, brass, 0, 4.969, 0, 0.116, 0.117, 0.116);
  box(belfry, ochre, 0, 5.095, 0, 0.042, 0.306, 0.042);
  box(belfry, ochre, 0, 5.135, 0, 0.176, 0.042, 0.042);
}

function frauenkirche(g) {
  const church = group(g, -3.1, 0, -2.626);
  box(church, "#d77b4d", 0, 1.22, 0, 2.944, 2.44, 2.141);
  for (let i = 0; i < 12; i++) {
    box(church, i % 3 ? tile : "#d4633c", 0, 2.462 + i * 0.142, 0, 3.113 - i * 0.25, 0.143, 2.257);
  }
  for (const side of both) {
    box(church, "#eda365", side * 1.469, 1.053, 0, 0.171, 2.106, 2.162);
    for (const z of [-0.723, 0, 0.723]) {
      box(church, ink, side * 1.561, 1.231, z, 0.044, 1.371, 0.43);
      box(church, ink, side * 1.561, 1.925, z, 0.044, 0.233, 0.245);
      box(church, "#f6b579", side * 1.58, 1.316, z, 0.052, 1.499, 0.053);
    }
    churchTower(g, -3.1 + side * 0.877);
  }
  box(church, "#d5804d", 0, 1.193, 1.648, 0.74, 2.386, 1.196);
  box(church, "#753f38", 0, 0.44, 2.268, 0.567, 0.872, 0.19);
  box(church, ink, 0, 0.454, 2.381, 0.41, 0.883, 0.061);
  box(church, ink, 0, 0.936, 2.381, 0.247, 0.093, 0.061);
  box(church, steelGray, 0, 0.047, 2.505, 0.941, 0.094, 0.535);
  box(church, steelGray, 0, 0.141, 2.411, 0.813, 0.094, 0.347);
  box(church, ochre, 0, 0.499, 2.42, 0.032, 0.686, 0.031);
  box(church, ivory, 0, 1.641, 2.277, 0.553, 0.692, 0.085);
  box(church, slate, 0, 1.641, 2.33, 0.409, 0.559, 0.041);
  box(church, ochre, 0, 1.641, 2.352, 0.054, 0.584, 0.035);
  box(church, ochre, 0, 1.675, 2.352, 0.447, 0.055, 0.035);
}

function campus(g) {
  const building = group(g, 1.034, 0, -2.323);
  const steel = "#9caebd";
  const facade = "#d6e5e3";
  box(building, ink, 0, 1.286, 0, 4.047, 2.572, 2.316);
  for (let floor = 0; floor < 3; floor++) {
    for (let i = -4; i <= 4; i++) {
      const hue = [glass, "#4688af", "#2f6d9d", "#8ccad6"][(i + 4 + floor) % 4];
      box(building, hue, i * 0.446, floor * 0.854 + 0.469, 1.178, 0.407, 0.716, 0.052);
      box(building, steel, i * 0.446 - 0.221, floor * 0.854 + 0.469, 1.198, 0.039, 0.773, 0.066);
    }
    for (const dir of both) {
      for (let i = -2; i <= 2; i++) {
        box(
          building,
          i % 2 ? "#377aa7" : glass,
          dir * 2.03,
          floor * 0.854 + 0.458,
          i * 0.46,
          0.084,
          0.683,
          0.407,
        );
        box(building, steel, dir * 2.07, floor * 0.854 + 0.466, i * 0.46 + 0.219, 0.065, 0.762, 0.036);
      }
    }
    box(building, facade, 0, (floor + 1) * 0.854, 0, 4.258, 0.119, 2.516);
    box(building, ink, 0, floor * 0.854 + 0.689, 1.215, 4.041, 0.047, 0.029);
  }
  for (const i of both) {
    box(building, facade, i * 1.886, 1.268, 1.269, 0.17, 2.556, 0.243);
    box(building, steel, i * 0.569, 0.56, 1.273, 1.084, 1.116, 0.126);
    for (const j of both) {
      box(building, ink, i * 0.569 + j * 0.247, 0.565, 1.346, 0.461, 1.074, 0.054);
      box(building, "#367090", i * 0.569 + j * 0.247, 0.649, 1.395, 0.403, 0.851, 0.044);
      box(building, ivory, i * 0.569 + j * 0.086, 0.547, 1.427, 0.044, 0.288, 0.044);
    }
    box(building, ink, i * 1.261, 0.672, 1.815, 0.116, 1.321, 0.123);
    box(building, cobalt, i * 1.621, 1.761, 1.398, 0.29, 1.371, 0.074);
    for (let n = 0; n < 3; n++)
      box(building, ivory, i * 1.621, 1.361 + n * 0.115, 1.447, 0.185, 0.046, 0.047);
  }
  box(building, steel, 0, 1.278, 1.591, 2.879, 0.166, 0.988);
  box(building, facade, 0, 1.391, 1.592, 2.968, 0.108, 1.089);
  box(building, steel, 0, 0.044, 1.839, 2.895, 0.088, 0.984);
  box(building, "#95a5b1", 0, 2.643, 0, 4.217, 0.091, 2.498);
  for (const row of [-1, 1]) {
    for (let n = -2; n <= 2; n++) {
      box(building, slate, n * 0.705, 2.738, row * 0.502, 0.673, 0.088, 0.816).rotation.x = 0.112;
    }
  }
  // Blue block letters on the concrete lintel.
  box(building, ivory, 0, 2.142, 1.36, 2.612, 1.048, 0.175);
  ["1111101111111", "0010101010101", "0010101010101", "0010101010101", "0010111010101"].forEach((row, i) => {
    [...row].forEach((pixel, j) => {
      if (pixel === "1")
        box(building, cobalt, (j - 6) * 0.167, 2.461 - i * 0.161, 1.499, 0.167, 0.161, 0.114);
    });
  });
}

function underground(g) {
  const stop = group(g, 3.682, 0, 0.28);
  box(stop, steelGray, 0, 0.684, 0, 0.11, 1.356, 0.116);
  box(stop, ink, 0, 1.571, 0, 0.745, 0.742, 0.217);
  box(stop, cobalt, 0, 1.571, 0.06, 0.702, 0.704, 0.131);
  for (const side of both) {
    box(stop, ivory, side * 0.178, 1.605, 0.133, 0.114, 0.423, 0.067);
    box(stop, ivory, side * 0.111, 1.38, 0.133, 0.14, 0.108, 0.067);
  }
  box(stop, ivory, 0, 1.348, 0.133, 0.164, 0.095, 0.067);
  box(stop, ink, 0.323, 0.041, -1.208, 1.613, 0.082, 1.967);
  for (let i = 0; i < 8; i++) {
    box(stop, i % 2 ? steelGray : slate, 0.323, 0.167 - i * 0.011, -0.345 - i * 0.216, 1.297, 0.049, 0.211);
  }
  for (const side of both) {
    const x = 0.323 + side * 0.764;
    box(stop, steelGray, x, 0.224, -1.22, 0.165, 0.448, 2.025);
    box(stop, cobalt, x, 0.469, -1.22, 0.178, 0.075, 2.041);
    for (let i = 0; i < 4; i++) box(stop, ink, x, 0.613, -0.284 - 0.616 * i, 0.065, 0.296, 0.058);
    box(stop, ink, x, 0.763, -1.214, 0.106, 0.066, 1.976);
  }
  box(stop, cobalt, 0.321, 0.574, -2.3, 1.679, 1.148, 0.277);
  box(stop, ink, 0.321, 0.494, -2.138, 1.389, 0.82, 0.081);
  box(stop, ivory, 0.321, 1.155, -2.157, 1.754, 0.148, 0.751);
  box(stop, cobalt, 0.321, 1.411, -1.886, 0.834, 0.443, 0.104);
  ["1010111", "1010100", "1010111", "1010101", "1110111"].forEach((row, i) => {
    [...row].forEach((pixel, j) => {
      if (pixel === "1")
        box(stop, ivory, 0.321 + (j - 3) * 0.071, 1.543 - i * 0.066, -1.817, 0.071, 0.066, 0.053);
    });
  });
}

function bike(g, x, z, color) {
  const cycle = group(g, x, 0, z);
  const wheel = "#203b47";
  for (const side of both) {
    const rim = group(cycle, side * 0.459, 0.324, 0);
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6;
      box(rim, wheel, 0.298 * Math.cos(a), 0.298 * Math.sin(a), 0, 0.059, 0.171, 0.062).rotation.z = a;
    }
    for (let n = 0; n < 4; n++)
      box(rim, steelGray, 0, 0, 0, 0.024, 0.572, 0.016).rotation.z = (n * Math.PI) / 4;
    box(rim, ink, 0, 0, 0, 0.08, 0.08, 0.117);
  }
  for (const [x0, y0, x1, y1] of [
    [-0.459, 0.324, -0.118, 0.317],
    [-0.459, 0.324, -0.154, 0.668],
    [-0.118, 0.317, -0.174, 0.761],
    [-0.154, 0.668, 0.313, 0.697],
    [-0.118, 0.317, 0.333, 0.623],
    [0.459, 0.324, 0.28, 0.809],
  ]) {
    box(
      cycle,
      color,
      (x0 + x1) / 2,
      (y0 + y1) / 2,
      0.041,
      Math.hypot(x1 - x0, y1 - y0),
      0.062,
      0.056,
    ).rotation.z = Math.atan2(y1 - y0, x1 - x0);
  }
  box(cycle, ink, -0.178, 0.788, 0, 0.215, 0.069, 0.151);
  box(cycle, ink, 0.272, 0.843, 0, 0.067, 0.055, 0.371);
  box(cycle, ochre, 0.586, 0.52, 0.044, 0.047, 0.079, 0.062);
}

function bench(g, x, z) {
  const seat = group(g, x, 0, z);
  for (const i of both) {
    box(seat, ink, i * 0.761, 0.177, 0, 0.089, 0.351, 0.417);
    box(seat, ink, i * 0.761, 0.478, -0.21, 0.078, 0.524, 0.079);
  }
  for (let i = -1; i < 2; i++) box(seat, "#ae6338", 0, 0.357, i * 0.145, 1.937, 0.099, 0.121);
  for (const i of both) box(seat, "#cf7e42", 0, 0.607 + 0.084 * i, -0.203, 1.937, 0.135, 0.068);
  box(seat, cobalt, 0.379, 0.45, 0.029, 0.433, 0.086, 0.313).rotation.y = 0.28;
  box(seat, ivory, 0.368, 0.518, 0.009, 0.327, 0.054, 0.314).rotation.y = -0.155;
}

function meadow(g, x, z, width) {
  const patch = group(g, x, 0, z);
  box(patch, "#6a963a", 0, 0.079, 0, width, 0.158, 1.031);
  box(patch, "#96bf50", 0, 0.18, 0, width, 0.064, 1.03);
  for (let i = 0; i < 15; i++) {
    const dx = (i / 15 - 0.452) * width * 0.91;
    const dz = (((i * 3) % 7) - 3) * 0.119;
    const y = 0.317 + 0.044 * (i % 3);
    box(patch, "#39834a", dx, (y + 0.206) / 2, dz, 0.062, y - 0.184, 0.067);
    box(patch, [ivory, scarlet, brass, "#6e98fd"][i % 4], dx, y, dz, 0.127, 0.116, 0.124);
  }
}

export function munich(parent) {
  const square = group(parent);
  frauenkirche(square);
  campus(square);
  underground(square);
  lamppost(square, -3.983, 0.507);
  lamppost(square, 2.763, 0.521);
  tree(square, -1.204, 0, 0.065, 0.908);
  tree(square, 4.067, 0, -2.993, 1.136);
  tree(square, -4.521, 0, -0.181, 0.569);
  meadow(square, -4.058, 3.167, 1.769);
  meadow(square, 0.155, 3.169, 2.987);
  meadow(square, 4.396, 3.168, 1.114);
  bike(square, -2.22, 3.231, scarlet);
  bench(square, 2.717, 3.098);
  batch(square);
  const bird = gull(parent, 2.341, 3.918, -0.836, 5);
  return { update: bird };
}
