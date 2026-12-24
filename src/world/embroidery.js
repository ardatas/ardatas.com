import * as THREE from "three";

// Each symbol shares one texture across all its placements.
function emblem(width, height, paint) {
  let material;
  return (parent, x, y, z, size, reverse = false) => {
    if (!material) {
      const cloth = document.createElement("canvas");
      cloth.width = width * 2;
      cloth.height = height * 2;
      const ctx = cloth.getContext("2d");
      ctx.scale(2, 2);
      ctx.fillStyle = ctx.strokeStyle = "#fffdf2";
      paint(ctx);
      const map = new THREE.CanvasTexture(cloth);
      map.colorSpace = THREE.SRGBColorSpace;
      material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
    }
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(size, (size * height) / width), material);
    patch.position.set(x, y, z);
    if (reverse) patch.rotation.y = Math.PI;
    parent.add(patch);
    return patch;
  };
}

// A single silhouette for the metal cases and the small on-screen menu.
function apple(ctx) {
  ctx.fill(
    new Path2D(
      "M50 27 C49 14 60 3 73 1 C74 14 62 27 50 27 Z " +
        "M50 34 C42 34 39 29 28 29 C12 29 2 45 2 62 " +
        "C2 82 20 117 33 117 C40 117 44 112 52 112 C60 112 65 117 72 117 " +
        "C81 117 92 101 98 85 C77 77 73 54 92 41 C85 32 77 29 69 29 C61 29 55 34 50 34 Z",
    ),
  );
}
export const menuLogo = emblem(100, 120, apple);
export const caseLogo = emblem(100, 120, (ctx) => {
  ctx.fillStyle = "#131a26";
  apple(ctx);
});

// Keep the thread a little heavier than life so it survives at map scale.
export const dome = emblem(76, 100, (ctx) => {
  ctx.fill(
    new Path2D(
      "M2 2 A72 72 0 0 1 74 74 V98 H53 V74 A51 51 0 0 0 2 23 Z " +
        "M2 32 A42 42 0 0 1 44 74 V98 H26 V74 A24 24 0 0 0 2 50 Z " +
        "M2 59 A15 15 0 0 1 17 74 V98 H2 Z",
    ),
  );
});

export const fossil = emblem(200, 136, (ctx) => {
  ctx.lineWidth = 7;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.stroke(
    new Path2D(
      "M5 10 Q28 20 65 47 C80 58 110 56 132 46 Q141 43 135 17 L169 44 L195 33 " +
        "M141 20 L143 48 M168 44 L190 42 " +
        "M131 46 Q141 26 118 26 L102 20 M119 26 L106 33 L95 30 L86 5 L91 8 " +
        "M69 51 L43 66 L29 28 L9 41 M24 34 L19 57 " +
        "M78 54 L75 85 Q72 96 53 86 L33 74 L7 96 M19 86 L5 103 " +
        "M86 56 L81 73 M97 56 L90 73 M108 55 L101 72 M119 52 L112 70 M129 49 L123 66 " +
        "M142 66 L128 77 L99 88 L139 102 L132 131 M139 102 L143 128",
    ),
  );
});
