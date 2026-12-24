import * as THREE from "three";
import { box, group, batch } from "./kit.js";
import { makeArda, makeLuna } from "./characters.js";
import { makePlane } from "./plane.js";
import { isFlight, stops } from "./stops.js";

const gap = 16;
const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const angle = 0.49;
const pitch = 0.49;

// Keep the full island between the top bar and the travel controls.
function framing(width, height, focus, zoom, walk = 0) {
  const compact = width / height <= 1.04;
  const stacked = width / height < 0.7;
  const margin = stacked ? 260 : 108;
  const overviewH = Math.max(
    11.65,
    ((compact ? 12.85 : 14.1) * height) / width,
    (9.55 * height) / Math.max(height - margin, 210),
  );
  return {
    x: focus?.point[0] ?? 0,
    y: focus?.point[1] ?? 1.36 - walk * 0.7,
    z: focus?.point[2] ?? walk * 1.46,
    h: focus ? Math.max(focus.span, ((focus.span * height) / width) * 1.16) : overviewH / zoom,
    offset: focus && !focus.center && !compact ? -0.192 : 0,
    lift: focus && !focus.center && compact ? 0.214 : stacked ? 0.044 : 0.014,
  };
}

// If hardware rendering is unavailable, project the markers onto the map
// thumbnails. They were rendered at 660 × 500 with the same initial camera.
export function createStillScene(canvas, onPlace) {
  const image = new Image();
  image.id = "still";
  image.alt = "";
  image.draggable = false;
  canvas.replaceWith(image);
  let index,
    focus,
    zoom = 1;
  function draw() {
    if (index === undefined) return;
    const width = innerWidth,
      height = innerHeight;
    const view = framing(width, height, focus, zoom);
    const unit = height / view.h;
    const project = (x, y, z) => {
      const dx = x - view.x,
        dz = z - view.z;
      return [
        (0.5 + view.offset) * width + unit * (Math.cos(angle) * dx - Math.sin(angle) * dz),
        (0.5 - view.lift) * height +
          unit *
            (Math.sin(pitch) * (Math.sin(angle) * dx + Math.cos(angle) * dz) -
              Math.cos(pitch) * (y - view.y)),
      ];
    };
    const [cx, cy] = project(0, 1.36, 0);
    const size = unit * framing(660, 500, null, 1).h;
    image.style.width = (size * 660) / 500 + "px";
    image.style.left = cx + "px";
    image.style.top = cy + "px";
    onPlace(project, false, view.h);
  }
  window.addEventListener("resize", draw);
  return {
    still: true,
    travel(i) {
      index = i;
      zoom = 1;
      focus = null;
      image.src = "/world/" + stops[i].id + ".webp";
      draw();
    },
    focus(next) {
      focus = next;
      draw();
    },
    zoom(multiplier) {
      zoom = clamp(zoom * multiplier, 0.73, 2.25);
      draw();
    },
    reset() {
      zoom = 1;
      draw();
    },
    overview() {},
    orbit() {},
  };
}

function floor(parent, index) {
  const part = group(parent);
  const waterfront = stops[index].id === "istanbul";
  const end = waterfront ? 2.55 : 3.8;
  const depth = end + 3.8;
  const z = end - depth / 2;
  box(part, "#2d4265", 0, -0.43, z, 9.98, 0.32, depth);
  box(part, "#a06444", 0, -0.255, z, 10, 0.23, depth);
  const isWood = index > 2;
  const palette = isWood
    ? ["#d99458", "#e7ac71", "#e8a05b", "#e2a767"]
    : index === 2
      ? ["#9aaec3", "#abbacc", "#afc6d3"]
      : ["#e7c994", "#f3d9aa", "#eccf99", "#efd5a2"];
  const rows = waterfront ? 12 : 14;
  const step = depth / rows;
  for (let j = 0; j < rows; j++) {
    const count = isWood ? 4 : 12;
    const width = 10 / count;
    for (let i = 0; i < count; i++) {
      const n = (i * 3 + j * j + Math.floor(i * j * 0.7)) % palette.length;
      box(
        part,
        palette[n],
        (i + 0.5) * width - 5,
        -0.077,
        (j + 0.5) * step - 3.8,
        width - 0.009,
        0.154,
        step - 0.009,
      );
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      box(part, "#b17f54", 4.98 * s, -0.22, ((i + 0.5) * depth) / 8 - 3.8, 0.05, 0.16, depth / 8 - 0.03);
    }
    if (!waterfront) box(part, "#51759b", s * 4.4, -0.452, 3.8, 0.18, 0.18, 0.025);
  }
  batch(part);
}

// The cloud layer follows the climb. Keep the nearer clouds below the wings.
function cloudBank(parent) {
  const bank = group(parent);
  for (const [x, y, z, size] of [
    [-6.4, -1.8, -2.2, 1.15],
    [-3.6, 0.6, -4.4, 0.84],
    [1.4, 0.9, -5.3, 1.35],
    [6.8, -1.9, -3.1, 1.25],
    [-2.5, -3, 2.8, 1.45],
    [3.8, -2, 4.7, 1.22],
    [-6.7, -3.2, 4.8, 0.83],
    [7, -2.6, 3.3, 0.72],
  ]) {
    const puff = group(bank, x, y, z);
    puff.userData.size = size;
    box(puff, "#98bfea", 0, 0, 0, 2.52, 0.38, 1.14);
    box(puff, "#fffdf3", 0, 0.23, 0, 2.62, 0.29, 1.24);
    box(puff, "#fffdf3", -0.24, 0.52, 0, 1.66, 0.35, 1.03);
    box(puff, "#fffdf3", -0.36, 0.82, 0, 0.78, 0.26, 0.83);
    box(puff, "#e4f2ff", 0.85, 0.35, 0.17, 0.58, 0.32, 0.78);
    batch(puff);
  }
  return bank;
}

// The boardwalk only appears between stops. Its posts and the travelers
// share world coordinates, so the feet stay on the deck even when orbiting.
function bridge(parent, x) {
  const root = group(parent, x + gap / 2, 0, 1.65);
  const length = gap - 10;
  for (let i = 0; i < 26; i++) {
    box(
      root,
      i % 2 ? "#c68047" : "#e5a564",
      ((i - 12.5) * length) / 26,
      -0.09,
      0,
      length / 26 - 0.012,
      0.18,
      1.81,
    );
  }
  for (const s of [-1, 1]) {
    box(root, "#8e5134", 0, -0.23, 0.75 * s, length, 0.16, 0.17);
    for (let n = -2; n <= 2; n++) {
      box(root, "#233c60", n * 1.35, 0.03, 0.87 * s, 0.13, 0.86, 0.13);
      box(root, "#ffb32a", n * 1.35, 0.46, 0.87 * s, 0.17, 0.1, 0.17);
    }
  }
  batch(root);
  return root;
}

export function createScene(canvas, onPlace) {
  const world = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 95);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const sun = new THREE.DirectionalLight("#fff5e3", 2.13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 0.25, far: 32 });
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00016;
  sun.shadow.radius = 2;
  world.add(sun, sun.target, new THREE.HemisphereLight("#fff7ec", "#ffe1d1", 1.94));
  const arda = makeArda();
  const luna = makeLuna();
  world.add(arda.root, luna.root);
  const islands = new Map();
  const bridges = [];
  let plane, clouds;
  function island(i) {
    if (!islands.has(i)) {
      const root = group(world, gap * i);
      if (i !== stops.length - 1) floor(root, i);
      const model = stops[i].build(root);
      root.visible = false;
      islands.set(i, { root, model });
    }
    return islands.get(i);
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const origin = new THREE.Vector3();
  const v = new THREE.Vector3();
  let width,
    height,
    position,
    goal,
    journey,
    stride = 0,
    focus,
    zoom = 1,
    azimuth = angle,
    elevation = pitch;
  let last = 0,
    start = 0,
    running = false,
    idleFrame = false,
    previousX = 0;
  let zoomedOut = false;
  const view = { x: 0, y: 1.28, z: 0, h: 12, yaw: angle, pitch, offset: 0, lift: 0, turn: 0 };
  let snap = true,
    placeMarkers = true;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, 2048 / Math.max(width, height)));
    renderer.setSize(width, height, false);
    snap = true;
    draw();
  }
  function travel(to, jump = false) {
    island(to);
    focus = null;
    zoomedOut = false;
    zoom = 1;
    azimuth = angle;
    elevation = pitch;
    start = performance.now();
    placeMarkers = true;
    const cut = jump || motion.matches || position === undefined || Math.abs(to - position) > 1.25;
    if (cut) {
      snap = true;
      position = to;
      previousX = position * gap;
      journey = null;
    } else {
      const flight = isFlight(goal, to);
      if (flight) {
        plane ??= makePlane(world);
        clouds ??= cloudBank(world);
      }
      journey = {
        from: position,
        flight,
        duration: flight ? 2650 : Math.max(450, Math.abs(to - position) * 1850),
      };
    }
    goal = to;
    draw();
  }
  function project(x, y, z) {
    v.set(x + position * gap, y, z).project(camera);
    return [((v.x + 1) * width) / 2, ((1 - v.y) * height) / 2];
  }
  function frame(t) {
    running = false;
    if (document.hidden || goal === undefined) return;
    const dt = Math.max(0, Math.min(70, t - last));
    last = t;
    const time = motion.matches ? 1 : t / 1000;
    let walk = 0,
      progress = 0,
      direction = 1;
    if (journey) {
      const fraction = motion.matches ? 1 : clamp((t - start) / journey.duration, 0, 1);
      progress = fraction;
      // Ease into a constant speed for the middle of the crossing.
      const ease = (u) => (u < 0.18 ? (u * u) / 0.36 : u - 0.09);
      const u = fraction < 0.5 ? ease(fraction) / 0.82 : 1 - ease(1 - fraction) / 0.82;
      position = mix(journey.from, goal, u);
      if (!journey.flight) walk = Math.min(1, fraction * 8, (1 - fraction) * 8);
      direction = Math.sign(goal - journey.from);
      if (fraction >= 1) {
        position = goal;
        journey = null;
      }
    }
    const x = position * gap;
    const flying = !!journey?.flight;
    const lift = flying ? Math.sin(Math.PI * progress) ** 2 : 0;
    const altitude = Math.max(12, Math.min(18, (8 * height) / width)) * lift;
    const boarding = flying ? THREE.MathUtils.smoothstep(Math.min(progress, 1 - progress), 0.015, 0.145) : 0;
    if (plane) {
      plane.visible = flying;
      clouds.visible = flying && lift > 0.37;
      if (flying) {
        plane.position.set(x, 1.13 + altitude, 1.65);
        plane.scale.setScalar(boarding * (0.5 + 0.65 * lift));
        plane.rotation.set(
          0.16 * Math.sin(2 * Math.PI * progress),
          direction > 0 ? 0 : Math.PI + 0.87,
          0.34 * Math.cos(progress * Math.PI),
          "YZX",
        );
        clouds.position.set(((journey.from + goal) * gap) / 2, altitude, 0);
        const growth = THREE.MathUtils.smoothstep(lift, 0.37, 0.69);
        for (const puff of clouds.children) puff.scale.setScalar(puff.userData.size * growth);
      }
    }
    arda.root.visible = luna.root.visible = boarding < 1;
    arda.root.scale.setScalar(1 - boarding);
    luna.root.scale.setScalar(1 - boarding);
    const travelX = Math.abs(x - previousX);
    previousX = x;
    stride += travelX * 3.65;
    for (const [i, { root, model }] of islands) {
      root.visible = Math.abs(position - i) < 0.999;
      if (root.visible) model.update(time);
    }
    for (const path of bridges) if (path) path.visible = false;
    if (journey && !flying) {
      const a = Math.floor(position);
      if (a < stops.length - 1) {
        const path = (bridges[a] ??= bridge(world, a * gap));
        path.visible = true;
      }
    }
    const zoomFactor = zoomedOut ? 0.75 : zoom;
    const next = {
      ...framing(width, height, focus, zoomFactor, walk),
      yaw: focus ? angle : azimuth,
      pitch: focus ? pitch : elevation,
      turn: focus?.actor === "pack" ? Math.PI : 0,
    };
    const smoothing = snap || motion.matches ? 1 : 1 - Math.exp(-dt / 136);
    let moving = false;
    for (const key in next) {
      view[key] = mix(view[key], next[key], smoothing);
      moving ||= Math.abs(view[key] - next[key]) > 0.001;
    }
    // Idle animation changes the models, but the marker coordinates are
    // fixed until the camera or destination changes.
    const updateMarkers = snap || moving || placeMarkers || motion.matches;
    placeMarkers = moving || !!journey;
    snap = false;
    // Track the altitude directly so the camera stays level with the jet on descent.
    const h = mix(view.h, Math.max(8, (9.2 * height) / width), lift),
      w = (h * width) / height;
    Object.assign(camera, {
      left: -w * (0.5 + view.offset),
      right: w * (0.5 - view.offset),
      top: h * (0.5 - view.lift),
      bottom: -h * (0.5 + view.lift),
    });
    camera.updateProjectionMatrix();
    origin.set(x + view.x, view.y + altitude, mix(view.z, 1.65, lift));
    camera.position.setFromSphericalCoords(36, Math.PI / 2 - view.pitch, view.yaw).add(origin);
    camera.lookAt(origin);
    camera.updateMatrixWorld();
    sun.position.set(x - 5, 10 + altitude, 6);
    sun.target.position.set(x, altitude, 0);
    const react = !motion.matches && focus?.actor;
    arda.root.position.set(x - 0.3, 0.026, 1.65);
    arda.root.rotation.y = mix(view.yaw - 0.27 + view.turn, direction * 1.51, walk);
    luna.root.position.set(x + 0.92, 0.027, 1.65 + 0.08 * walk);
    luna.root.rotation.y = mix(view.yaw - 0.23, direction * 1.51, walk);
    arda.update(time, stride, walk, react === "arda" ? 1 : 0);
    luna.update(time, stride * 1.75, walk, react === "luna" ? 1 : 0);
    renderer.render(world, camera);
    if (updateMarkers) onPlace(project, !!journey, h, flying ? { progress, lift } : null);
    if (!motion.matches && (moving || journey || (!zoomedOut && (!focus || react)))) {
      if (journey || moving) draw();
      else idleFrame = setTimeout(draw, 32);
    }
  }
  function draw() {
    clearTimeout(idleFrame);
    if (running || goal === undefined || !width) return;
    running = true;
    requestAnimationFrame(frame);
  }
  resize();
  const events = new AbortController();
  const { signal } = events;
  window.addEventListener("resize", resize, { signal });
  motion.addEventListener("change", draw, { signal });
  document.addEventListener("visibilitychange", draw, { signal });
  return {
    travel,
    dispose() {
      events.abort();
      clearTimeout(idleFrame);
      goal = undefined;
      renderer.dispose();
    },
    focus(next) {
      focus = next;
      draw();
    },
    zoom(multiplier) {
      zoom = clamp(zoom * multiplier, 0.73, 2.25);
      zoomedOut = false;
      draw();
    },
    overview(open) {
      zoomedOut = open;
      draw();
    },
    reset() {
      zoom = 1;
      azimuth = angle;
      elevation = pitch;
      draw();
    },
    orbit(dx, dy) {
      azimuth = clamp(azimuth - dx * 0.006, -0.96, 1.18);
      elevation = clamp(elevation + dy * 0.004, 0.2, 1.05);
      draw();
    },
    get traveling() {
      return !!journey;
    },
  };
}
