import { batch, box, group, sign } from "./kit.js";
import { caseLogo, dome, fossil, menuLogo } from "./embroidery.js";

const navy = "#193761",
  ink = "#182031",
  blue = "#255cc1",
  pale = "#f9ecc6";
const wood = "#b36b3f",
  oak = "#e6a862",
  sage = "#4d9870",
  lemon = "#ffc638";
const shell = "#c4ccda",
  dark = "#363c4d",
  paper = "#fff9e9";

const laptopYaw = 0.12;
export const seat = { x: 1.74, z: 0.63, yaw: Math.PI + laptopYaw };

function jackets(parent) {
  const rail = group(parent, -3.1, 0, -1.72);
  for (const x of [-1.6, 1.6]) {
    box(rail, wood, x, 1.44, 0, 0.13, 2.88, 0.22);
    box(rail, wood, x, 0.1, 0, 0.27, 0.2, 1.1);
  }
  box(rail, navy, 0, 2.76, 0, 3.2, 0.085, 0.085);
  box(rail, oak, 0, 0.32, 0, 3.28, 0.12, 1);
  // A quilted puffer and two lighter jackets.
  [
    [ink, dark, 5],
    [navy, blue, 2],
    [ink, lemon, 1],
  ].forEach(([base, trim, rows], i) => {
    const coat = group(rail, (i - 1) * 1.025, 1.52, 0);
    coat.rotation.y = 0.3;
    box(coat, oak, 0, 1.1, 0, 0.047, 0.42, 0.047);
    box(coat, base, 0, 0.78, -0.04, 0.57, 0.43, 0.47);
    box(coat, trim, 0, 0.79, 0.13, 0.33, 0.29, 0.2);
    for (let r = 0; r < rows; r++) {
      const w = i === 0 ? 0.8 : 0.68;
      box(coat, base, 0, -0.62 + (1.35 * (r + 0.5)) / rows, 0, w, 1.35 / rows - 0.018, i === 0 ? 0.59 : 0.43);
      for (const s of [-1, 1]) {
        box(
          coat,
          i === 1 ? trim : base,
          s * w * 0.56,
          -0.54 + (1.25 * (r + 0.5)) / rows,
          0,
          0.24,
          1.25 / rows - 0.02,
          i === 0 ? 0.48 : 0.39,
        );
      }
    }
    const z = i === 0 ? 0.298 : 0.218;
    box(coat, trim, 0, 0.045, z, 0.04, 1.36, 0.02);
    if (i === 0) dome(coat, 0.2, 0.45, z + 0.006, 0.17);
    else fossil(coat, 0.18, 0.45, z + 0.006, 0.28);
    for (const s of [-1, 1]) box(coat, dark, s * 0.24, -0.25, z, 0.04, 0.24, 0.017).rotation.z = s * 0.23;
  });
}

function laptop(parent) {
  const pc = group(parent, 1.58, 1.17, -0.87);
  pc.rotation.y = laptopYaw;
  box(pc, shell, 0, 0.04, 0, 2.02, 0.08, 1.24);
  box(pc, "#a3aabc", 0, 0.084, 0.368, 0.74, 0.01, 0.39);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++) {
      box(pc, ink, (j - 6.5) * 0.126, 0.091, -0.488 + i * 0.12, 0.111, 0.023, 0.099);
    }
  const lid = group(pc, 0, 0.066, -0.598);
  lid.rotation.x = -0.21;
  box(lid, shell, 0, 0.655, 0, 2.025, 1.31, 0.068);
  caseLogo(lid, 0, 0.655, -0.036, 0.33, true);
  box(lid, ink, 0, 0.65, 0.02, 2, 1.286, 0.051);
  const projects = group(lid);
  box(projects, blue, 0, 0.66, 0.05, 1.91, 1.17, 0.012);
  box(lid, ink, 0, 1.221, 0.067, 0.25, 0.055, 0.018);
  for (const x of [-0.57, 0, 0.57]) {
    box(projects, "#6bc2ff", x, 0.663, 0.07, 0.38, 0.28, 0.022);
    box(projects, "#95dbff", x - 0.09, 0.818, 0.07, 0.2, 0.06, 0.021);
    box(projects, paper, x, 0.458, 0.07, 0.27, 0.04, 0.021);
  }
  menuLogo(projects, -0.55, 1.04, 0.069, 0.17);
  sign(projects, "~/Projects", 0.16, 1.05, 0.069, 1.15, 0.21, blue, paper);
  batch(projects);
  // Mirror the two rows of shortcuts on the miniature display.
  const tools = group(lid);
  box(tools, "#1c428c", 0, 0.66, 0.05, 1.91, 1.17, 0.012);
  box(tools, paper, 0, 1.15, 0.06, 1.91, 0.18, 0.006);
  caseLogo(tools, -0.835, 1.15, 0.066, 0.105);
  const icons = [paper, ink, ink, dark, paper, "#ed704b", "#fcab1b", paper, "#9461f4", ink];
  icons.forEach((color, i) => {
    const x = ((i % 5) - 2) * 0.37;
    const y = i < 5 ? 0.86 : 0.45;
    box(tools, color, x, y, 0.07, 0.22, 0.22, 0.02);
    box(tools, color === paper ? blue : paper, x, y, 0.086, 0.092, 0.084, 0.012);
    box(tools, paper, x, y - 0.16, 0.07, 0.19, 0.024, 0.02);
  });
  batch(tools);
  // Face down beside the pencil, with the camera bump at the far corner.
  const pad = group(parent, 3.38, 1.19, -1);
  pad.rotation.y = 0.18;
  box(pad, ink, 0, -0.01, 0, 1.13, 0.02, 0.86);
  box(pad, "#929fb3", 0, 0.028, 0, 1.13, 0.056, 0.86);
  caseLogo(pad, 0, 0.058, 0, 0.245).rotation.x = -Math.PI / 2;
  box(pad, dark, -0.444, 0.067, -0.31, 0.16, 0.024, 0.16);
  box(pad, ink, -0.452, 0.085, -0.31, 0.104, 0.016, 0.104);
  box(pad, "#829cc2", -0.47, 0.095, -0.33, 0.031, 0.006, 0.031);
  box(pad, paper, 0, 0.048, -0.47, 0.96, 0.043, 0.046);
  for (let i = 0; i < 24; i++) {
    const a = i * 0.23;
    box(parent, paper, 3.48 + Math.sin(a) * 0.32, 1.189, -0.182 + Math.cos(a) * 0.131, 0.085, 0.033, 0.039);
  }
  for (const x of [3.47, 3.62]) {
    box(parent, paper, x, 1.219, -0.075, 0.061, 0.065, 0.187);
    box(parent, paper, x, 1.237, 0.012, 0.099, 0.098, 0.1);
  }
  batch(pc);
  return { pc, projects, tools };
}

export function deskChair(parent, place = seat) {
  const base = group(parent, place.x, 0.024, place.z);
  base.rotation.y = place.yaw;
  const chair = group(base);
  box(chair, dark, 0, 0.24, -0.09, 0.13, 0.34, 0.13);
  box(chair, shell, 0, 0.31, -0.09, 0.1, 0.18, 0.1);
  for (const s of [-1, 1]) {
    box(chair, navy, s * 0.18, 0.09, -0.09, 0.45, 0.08, 0.09);
    box(chair, navy, s * 0.36, 0.09, -0.09, 0.09, 0.08, 0.57);
    for (const z of [-0.37, 0.19]) box(chair, ink, s * 0.36, 0.05, z, 0.11, 0.1, 0.13);
    box(chair, navy, s * 0.32, 0.61, -0.43, 0.085, 0.61, 0.08);
  }
  box(chair, navy, 0, 0.36, -0.15, 0.86, 0.09, 0.55);
  box(chair, blue, 0, 0.424, -0.15, 0.88, 0.085, 0.57);
  box(chair, navy, 0, 0.91, -0.48, 0.89, 0.52, 0.13);
  box(chair, blue, 0, 0.93, -0.55, 0.8, 0.39, 0.05);
  box(chair, lemon, 0, 1.14, -0.553, 0.32, 0.055, 0.06);
  batch(chair);
  chair.visible = false;
  return (seated) => {
    // Wait until Arda has turned to face the desk before rolling in.
    const slide = Math.max(0, (seated - 0.55) / 0.45);
    chair.visible = slide > 0;
    chair.position.z = -1.24 * (1 - slide);
    chair.scale.setScalar(Math.min(1, slide * 2.6));
  };
}

function windowView(parent) {
  const w = group(parent, 1.65, 2.52, -3.55);
  box(w, navy, 0, 0, 0, 4.42, 2.69, 0.13);
  box(w, "#86cef4", 0, 0, 0.075, 4.24, 2.5, 0.04);
  box(w, "#ffde84", 1.22, 0.7, 0.13, 0.56, 0.52, 0.06);
  for (let i = 0; i < 32; i++) {
    const h = 0.68 + 0.46 * Math.cos(i * 0.5) + 0.22 * Math.sin(i * 0.72);
    box(w, "#5287b6", (i - 15.5) * 0.1325, -1.23 + h / 2, 0.147, 0.133, h, 0.028);
    if (h > 1.02) box(w, paper, (i - 15.5) * 0.1325, -1.235 + h, 0.16, 0.133, 0.17, 0.025);
  }
  for (let i = 0; i < 16; i++) {
    const h = 0.17 + 0.36 * (0.5 + 0.5 * Math.cos(i * 1.52));
    box(w, sage, (i - 7.5) * 0.265, -1.23 + h / 2, 0.19, 0.268, h, 0.045);
  }
  for (const x of [-0.82, 0.82]) box(w, pale, x, 0, 0.24, 0.086, 2.51, 0.1);
  box(w, pale, 0, 0.34, 0.24, 4.27, 0.086, 0.1);
  box(w, oak, 0, -1.29, 0.21, 4.57, 0.14, 0.53);
}

function leafPot(parent, x, y, z, size) {
  const pot = group(parent, x, y, z);
  pot.scale.setScalar(size);
  box(pot, "#b95538", 0, 0.27, 0, 0.53, 0.54, 0.53);
  box(pot, "#e98954", 0, 0.52, 0, 0.65, 0.16, 0.65);
  for (let i = 0; i < 9; i++) {
    const leaf = group(pot);
    leaf.rotation.y = i * 2.39;
    box(leaf, i % 2 ? sage : "#8bb453", 0.19, 0.9 + i * 0.022, 0, 0.165, 0.94 - i * 0.032, 0.21).rotation.z =
      -0.2 - i * 0.105;
  }
}

export function desk(parent) {
  const room = group(parent);
  box(room, "#82aace", 0, 2.13, -3.69, 10, 4.26, 0.22);
  box(room, "#6d90b8", -4.9, 2.13, -1.62, 0.2, 4.26, 4.35);
  box(room, navy, 0, 4.265, -3.69, 10, 0.12, 0.27);
  box(room, navy, -4.9, 4.265, -1.61, 0.24, 0.12, 4.45);
  for (let i = 0; i < 20; i++)
    box(room, i % 2 ? "#395f89" : "#406b96", i * 0.5 - 4.75, 0.52, -3.55, 0.49, 1.04, 0.1);
  box(room, navy, 0, 1.05, -3.52, 10, 0.1, 0.15);
  windowView(room);
  jackets(room);
  box(room, wood, -2.8, 3.21, -3.24, 3.67, 0.133, 0.68);
  for (let i = 0; i < 13; i++) {
    const h = 0.4 + (i % 4) * 0.08;
    box(
      room,
      [navy, lemon, "#ab4043", pale, sage][i % 5],
      -4.4 + i * 0.177,
      3.29 + h / 2,
      -3.2,
      0.164,
      h,
      0.38,
    );
    box(room, pale, -4.4 + i * 0.177, 3.41, -3, 0.141, 0.04, 0.03);
  }
  leafPot(room, -1.53, 3.28, -3.19, 0.51);
  for (const x of [-0.21, 4.19]) box(room, wood, x, 0.53, -1.09, 0.24, 1.06, 2.06);
  box(room, oak, 2, 1.07, -1.09, 4.99, 0.2, 2.59);
  box(room, wood, 2, 0.97, 0.15, 4.98, 0.067, 0.1);
  const { pc, projects, tools } = laptop(room);
  // Task light with a brass gooseneck and a blue enamel shade.
  box(room, navy, -0.048, 1.212, -1.56, 0.54, 0.08, 0.52);
  box(room, lemon, -0.048, 1.84, -1.56, 0.08, 1.21, 0.08);
  box(room, lemon, 0.23, 2.54, -1.56, 0.66, 0.08, 0.08).rotation.z = 0.45;
  box(room, blue, 0.56, 2.61, -1.56, 0.36, 0.25, 0.36);
  box(room, navy, 0.56, 2.46, -1.56, 0.62, 0.1, 0.62);
  box(room, "#ffffb3", 0.56, 2.39, -1.56, 0.48, 0.07, 0.48);
  leafPot(room, 4, 1.17, -2, 0.72);
  leafPot(room, -4.24, 0, -0.02, 1.05);
  // Woven runner
  box(room, "#285ea4", 0, 0.012, 1.85, 5.25, 0.024, 2.66);
  for (const side of [-1, 1]) {
    box(room, pale, side * 2.46, 0.027, 1.85, 0.052, 0.009, 2.53);
    for (let i = 0; i < 25; i++) {
      const x = (i - 12) * 0.18;
      box(
        room,
        i % 2 ? "#6aa9cb" : pale,
        x,
        0.027,
        1.85 + side * (1.145 + (i % 2) * 0.075),
        0.17,
        0.009,
        0.12,
      );
    }
  }
  batch(room);
  const rollChair = deskChair(parent);
  const steam = group(parent, 0.35, 1.17, -0.41);
  box(steam, pale, 0, 0.185, 0, 0.334, 0.37, 0.334);
  box(steam, "#522b26", 0, 0.37, 0, 0.268, 0.012, 0.268);
  box(steam, pale, -0.2, 0.185, 0, 0.17, 0.188, 0.09);
  batch(steam);
  const wisps = [0, 1, 2].map(() => box(steam, paper, 0, 0, 0, 0.05, 0.077, 0.052));
  return {
    update(time, seated = 0) {
      rollChair(seated);
      tools.visible = seated > 0.5;
      projects.visible = !tools.visible;
      // Bring the display model within typing distance while Arda sits.
      pc.position.set(1.58 + 0.065 * seated, 1.17, -0.87 + 0.68 * seated);
      pc.scale.setScalar(1 - 0.42 * seated);
      wisps.forEach((v, i) => {
        const s = (time * 0.46 + i / 3) % 1;
        v.position.set(0.079 * Math.sin(time * 2 + s * 5), 0.44 + s * 0.48, 0);
        v.scale.setScalar(0.078 * (1 - s));
      });
    },
  };
}
