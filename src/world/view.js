import { gap, isLeap, lane, padCenter } from "./navigation.js";
import { stops } from "./stops.js";
import { Walker } from "./walker.js";
import { createScenery } from "./scenery.js";
import { createSprites } from "./sprites.js";

const params = new URLSearchParams(location.search);
export const isolated = params.has("island");
export const panorama = params.has("panorama");
const atlasWidth = 100;
export const midpoint = (stops.length - 1) / 2;
// Keep the isolated illustrations at their original 660 x 500 scale.
const tileHeight = (9.55 * 500) / 392;
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export const angle = 0.49;
export const pitch = 0.49;
export const scenery = isolated || panorama ? null : createScenery(document.getElementById("scenery"), stops);

// Keep the full island between the top bar and the travel controls.
export function framing(width, height, focus, zoom, index, walk = 0, actors) {
  const compact = width / height <= 1.04;
  const stacked = width / height < 0.7;
  const short = width > height && height <= 610;
  const top = short ? 60 : compact || width <= 1080 ? 132 : 100;
  const bottom = stacked ? 184 : short ? 56 : 108;
  const overviewH = Math.max(
    13.5,
    ((stacked ? 15.6 : 18) * height) / width,
    (9.6 * height) / Math.max(height - top - bottom, 185),
  );
  const shift = index === 0 ? -1 : index === stops.length - 1 ? 1 : 0;
  const lead = clamp(0.47 - (6.2 * height * zoom) / (overviewH * width), 0, 0.105);
  // Give short steps room on screen. Repeat the same gentle camera lag at
  // each island so crossing the midpoint of a bridge is continuous.
  const dx = actors ? actors.arda.x + 0.3 : 0;
  const followX = dx - Math.sin((dx * 2 * Math.PI) / gap) / Math.max(1, zoom);
  const followZ = actors ? (actors.arda.z - 1.65) * 0.74 + Math.max(0, zoom - 1) * 0.7 : 0;
  if (isolated)
    return { ...focus?.station?.camera, x: 0, y: 1.36, z: 0, h: tileHeight, offset: 0, lift: 0.014 };
  if (panorama) return { x: 0, y: 1.36, z: 0, h: (atlasWidth * height) / width, offset: 0, lift: 0 };
  // Match the bottom sheet and the short landscape exception in world.css.
  const below = (compact || width <= 759) && !(width > height && height <= 600);
  if (focus?.id === "devices" || focus?.id === "vlogs") {
    const [x, y, z] = focus.point;
    const rig = focus.id === "vlogs";
    return {
      x,
      y,
      z,
      h: below
        ? Math.max(6.6, ((rig ? 3.4 : 5) * height) / width)
        : Math.max(focus.span, ((rig ? 4.8 : 7.2) * height) / width),
      offset: below ? 0 : -0.214,
      lift: below ? 0.24 : 0,
    };
  }
  // The couch and TV share a full-width shot, without a desktop overlay.
  if (focus?.id === "lounge") {
    return {
      ...focus.station.camera,
      h: Math.max(4.35, (5.4 * height) / width),
      offset: 0,
      lift: 0.025,
    };
  }
  // Frame each chair beside its screen, or above it on a phone.
  if (focus?.station) {
    const panelWidth = Math.min(840, width * 0.54) + width * 0.03;
    const panelHeight = Math.min(480, height * 0.56) + height * 0.03;
    return {
      ...focus.station.camera,
      h: compact
        ? Math.max((3.35 * height) / (height - panelHeight), (4.2 * height) / width)
        : Math.max(4.35, (3.9 * height) / (width - panelWidth)),
      offset: compact ? 0 : -panelWidth / (2 * width),
      lift: compact ? panelHeight / (2 * height) : 0,
    };
  }
  if (focus?.id === "award") {
    const [x, , z] = focus.point;
    return {
      x,
      y: 1.82,
      z,
      h: compact ? Math.max(8, (3.4 * height) / width) : Math.max(5, (3.15 * height) / (width * 0.36)),
      offset: compact ? 0 : -0.3,
      lift: compact ? 0.29 : 0,
    };
  }
  // Above a bottom sheet the shot has only 45% of the screen for its subject.
  const portraitHeight = below && focus?.actor ? (focus.actor === "luna" ? 3.6 : 6.6) : 0;
  return {
    x: focus?.point[0] ?? followX,
    y: focus?.point[1] ?? 1.36 - walk * 0.7,
    z: focus?.point[2] ?? followZ + walk * 1.46,
    h: focus ? Math.max(portraitHeight, focus.span, ((focus.span * height) / width) * 1.16) : overviewH / zoom,
    offset: focus
      ? !focus.center && !below
        ? -0.192
        : 0
      : shift * lead * clamp(1 + (shift * dx) / 5, 0, 1),
    lift: focus ? (!focus.center && below ? 0.26 : 0) : (bottom - top) / (2 * height) - 0.015,
  };
}

// The panorama includes the runways and bridge rails. Keep it under the
// sprites even at rest so isolated island previews never cover the crossings.
export function createStillScene(canvas, onPlace, walkedTo, intro) {
  const atlas = new Image();
  atlas.id = "atlas";
  atlas.src = "/world/route.webp";
  atlas.alt = "";
  atlas.draggable = false;
  const image = new Image();
  image.id = "still";
  image.alt = "";
  image.draggable = false;
  image.onload = draw;
  canvas.replaceWith(atlas, image);
  const drawSprites = createSprites(atlas.parentElement);
  const walker = new Walker();
  const atRest = {
    arda: { x: -0.3, z: 1.65, yaw: angle - 0.27 },
    luna: { x: 0.92, z: 1.65, yaw: angle - 0.23 },
  };
  let index,
    hitTest,
    focus,
    zoom = 1;
  function draw() {
    if (index === undefined) return;
    // Both desk details use the same high-resolution view of the room.
    const detail = focus?.id === "devices" ? "gear" : focus?.id;
    const closeup =
      !!focus?.station || detail === "gear" || detail === "pack" || detail === "award" || detail === "vlogs";
    if (closeup) {
      const src = "/world/" + detail + ".webp";
      if (image.getAttribute("src") !== src) image.src = src;
    }
    // Keep the map visible until the requested close-up is ready, including
    // when the network fails or a different room was open a moment ago.
    const showDetail = closeup && image.complete && image.naturalWidth > 0;
    const camera = showDetail ? focus.station?.camera : null;
    const width = innerWidth,
      height = innerHeight;
    const actors = walker.displayActors;
    const view = framing(width, height, closeup && !showDetail ? null : focus, zoom, index, 0, actors);
    const unit = height / view.h;
    const yaw = camera?.yaw ?? angle;
    const tilt = camera?.pitch ?? pitch;
    const project = (x, y, z) => {
      const dx = x - view.x,
        dz = z - view.z;
      return [
        (0.5 + view.offset) * width + unit * (Math.cos(yaw) * dx - Math.sin(yaw) * dz),
        (0.5 - view.lift) * height +
          unit * (Math.sin(tilt) * (Math.sin(yaw) * dx + Math.cos(yaw) * dz) - Math.cos(tilt) * (y - view.y)),
      ];
    };
    const [cx, cy] = project(0, 1.36, 0);
    hitTest = (x, y) => {
      for (const side of [-1, 1]) {
        if (!isLeap(index, index + side)) continue;
        const [px, py] = project(side * padCenter, 0, lane);
        if (Math.hypot(x - px, y - py) < Math.max(18, unit * 0.7)) return index + side;
      }
      const step = Math.round((x - cx) / (unit * gap * Math.cos(angle)));
      const [tx, ty] = project(step * gap, 1.36, 0);
      if (step && Math.abs(y - ty) < unit * 3.6 && stops[index + step]) return index + step;
    };
    const [ax, ay] = project((midpoint - index) * gap, 1.36, 0);
    atlas.hidden = showDetail;
    atlas.style.width = unit * atlasWidth + "px";
    atlas.style.left = ax + "px";
    atlas.style.top = ay + "px";
    const size = unit * tileHeight;
    image.style.width = (size * 660) / 500 + "px";
    image.style.left = cx + "px";
    image.style.top = cy + "px";
    image.hidden = !showDetail;
    const shot = intro.frame(performance.now(), width, height, true);
    const landed = !shot || shot.impact >= 0;
    let pose = actors ?? atRest;
    if (actors && focus?.actor && !walker.riding) {
      // Face the camera for portraits without changing the walking direction.
      pose = {
        arda: { ...actors.arda, yaw: atRest.arda.yaw },
        luna: { ...actors.luna, yaw: atRest.luna.yaw },
      };
    }
    drawSprites(project, unit, showDetail ? null : pose, walker, index, landed);
    if (landed) scenery?.(index + view.x / gap, 0, width, height);
    if (shot) {
      const [x, y] = project(-0.3, 0.026, 1.65);
      intro.still(shot, atlas.parentElement, x, y, unit);
      requestTick();
      return;
    }
    atlas.parentElement.style.transform = "";
    onPlace(project, false, view.h, null, index, walker);
  }
  let pending = false,
    last = 0;
  function tick(t) {
    pending = false;
    if (walker.active) {
      const step = walker.step(t - last, index);
      if (step.flight !== undefined) walker.reset(true, step.flight);
      const to = step.flight ?? step.index;
      if (to !== index) walkedTo(to);
      index = to;
      if (walker.active) requestTick();
    }
    last = t;
    draw();
  }
  function requestTick() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(tick);
  }
  window.addEventListener("resize", draw);
  return {
    still: true,
    get traveling() {
      return !!walker.leapDirection;
    },
    destinationAt: (x, y) => hitTest?.(x, y),
    toggleBike() {
      walker.toggleBike(index, !matchMedia("(prefers-reduced-motion: reduce)").matches);
      requestTick();
    },
    key(key, down) {
      walker.key(key, down);
      requestTick();
    },
    stopWalking() {
      walker.stop();
      draw();
    },
    travel(i) {
      walker.reset(false, intro.active ? undefined : i);
      index = i;
      zoom = 1;
      focus = null;
      draw();
    },
    focus(next) {
      focus = next?.id === "pack" ? { ...next, point: [-0.3, next.point[1], 1.65] } : next;
      draw();
    },
    zoom(multiplier) {
      zoom = clamp(zoom * multiplier, 0.4, 2.25);
      draw();
    },
    reset() {
      walker.reset();
      zoom = 1;
      draw();
    },
    overview() {},
    orbit() {},
  };
}
