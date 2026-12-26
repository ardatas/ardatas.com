import * as THREE from "three";
import { box, group, batch, slab } from "./kit.js";
import { makeArda, makeLuna } from "./characters.js";
import { basket } from "./dimensions.js";
import { makeMyRadl } from "./myradl.js";
import { makePlane, makeTrails } from "./plane.js";
import { crossing, jumpPad } from "./crossings.js";
import { isFlight, stops } from "./stops.js";
import { gap, isLeap, jumpHeight, lane, leapPhase, leapPeak, lunaPeak } from "./navigation.js";
import { Walker } from "./walker.js";
import { followDrop } from "./intro.js";
import { endScene, flightDuration, flightShot, takeOff } from "./cinema.js";
import { angle, clamp, framing, isolated, midpoint, panorama, pitch, scenery } from "./view.js";
import { istanbul, munich } from "./cities.js";
import { lab, office, club } from "./rooms.js";
import { desk } from "./desk.js";
import { studio } from "./studio.js";
import { trail } from "./trail.js";

const mix = THREE.MathUtils.lerp;
const models = { istanbul, munich, research: lab, experience: office, community: club, projects: desk, studio, trail };

function floor(parent, index) {
  const part = group(parent);
  const waterfront = stops[index].id === "istanbul";
  const end = waterfront ? 2.55 : 3.8;
  const depth = end + 3.8;
  const z = end - depth / 2;
  const baseTop = -0.37;
  const trimTop = -0.154;
  slab(part, "#2d4265", 0, z, 9.98, depth, -0.59, baseTop);
  slab(part, "#a06444", 0, z, 10, depth, baseTop, trimTop);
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
      // The alternating colors define the boards. A subpixel gap here
      // exposes the darker trim in a dotted line when the camera moves.
      slab(part, palette[n], (i + 0.5) * width - 5, (j + 0.5) * step - 3.8, width, step, trimTop, 0);
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      box(part, "#b17f54", 4.98 * s, -0.23, ((i + 0.5) * depth) / 8 - 3.8, 0.05, 0.14, depth / 8 - 0.03);
    }
    if (!waterfront) box(part, "#51759b", s * 4.4, -0.48, 3.8, 0.18, 0.18, 0.025);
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
    puff.userData.x = x;
    box(puff, "#98bfea", 0, 0, 0, 2.52, 0.38, 1.14);
    box(puff, "#fffdf3", 0, 0.23, 0, 2.62, 0.29, 1.24);
    box(puff, "#fffdf3", -0.24, 0.52, 0, 1.66, 0.35, 1.03);
    box(puff, "#fffdf3", -0.36, 0.82, 0, 0.78, 0.26, 0.83);
    box(puff, "#e4f2ff", 0.85, 0.35, 0.17, 0.58, 0.32, 0.78);
    batch(puff);
  }
  return bank;
}

export function createScene(canvas, onPlace, walkedTo, intro) {
  if (isolated || panorama) canvas.parentElement.classList.add("isolated");
  const world = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 150);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const sun = new THREE.DirectionalLight("#fff5e3", 2.13);
  sun.castShadow = true;
  const radius = panorama ? 54 : isolated ? 9 : 18;
  const compact = () => Math.min(canvas.clientWidth, canvas.clientHeight) <= 600;
  const resolution = panorama ? 4096 : isolated ? 1536 : compact() ? 1024 : 2048;
  sun.shadow.mapSize.set(resolution, resolution);
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: 0.25,
    far: radius * 3.6,
  });
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00016;
  sun.shadow.radius = 2;
  world.add(sun, sun.target, new THREE.HemisphereLight("#fff7ec", "#ffe1d1", 1.94));
  const arda = makeArda();
  const luna = makeLuna();
  const bike = makeMyRadl(world);
  const walker = new Walker();
  world.add(arda.root, luna.root);
  const islands = new Map();
  const crossings = new Map();
  // Keep the walkways and flight paths in place. Construct a model once,
  // when any part of its plot first enters the camera's view.
  const bounds = stops.map((_, i) => {
    if (!isolated && i) {
      const path = crossing(world, (i - 1) * gap, gap, isFlight(i - 1, i), isLeap(i - 1, i));
      crossings.set(path, i);
    }
    return new THREE.Box3(
      new THREE.Vector3(i * gap - 6, -2, -5),
      new THREE.Vector3(i * gap + (i === stops.length - 1 ? 9 : 6), 7, 5),
    );
  });
  const frustum = new THREE.Frustum();
  const projection = new THREE.Matrix4();
  let plane, clouds, trails;
  function island(i) {
    if (!islands.has(i)) {
      const root = group(world, gap * i);
      root.userData.stop = i;
      if (i !== stops.length - 1) floor(root, i);
      const model = models[stops[i].id](root);
      // Include the pad on the island itself so it also appears on the still map.
      for (const side of [-1, 1]) {
        if (isLeap(i, i + side)) jumpPad(root, side).userData.destination = i + side;
      }
      root.visible = false;
      islands.set(i, { root, model });
    }
    return islands.get(i);
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const origin = new THREE.Vector3();
  const v = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function destinationAt(x, y) {
    if (journey || focus) return;
    pointer.set((2 * x) / width - 1, 1 - (2 * y) / height);
    ray.setFromCamera(pointer, camera);
    const parts = [...crossings.keys()];
    for (const [i, { root }] of islands) {
      if (root.visible && ray.ray.intersectsBox(bounds[i])) parts.push(root);
    }
    let node = ray.intersectObjects(parts)[0]?.object;
    if (!node) return;
    while (node.parent !== world) {
      if (node.userData.destination !== undefined && node.parent.userData.stop === goal)
        return node.userData.destination;
      node = node.parent;
    }
    const edge = crossings.get(node);
    const target = edge === undefined ? node.userData.stop : edge > goal ? edge : edge - 1;
    if (target !== goal) return target;
  }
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
    animateUntil = 0,
    animationTime = 1,
    previousX = 0;
  let zoomedOut = false;
  const view = { x: 0, y: 1.28, z: 0, h: 12, yaw: angle, pitch, offset: 0, lift: 0, turn: 0, seated: 0 };
  let snap = true,
    placeMarkers = true;
  let pixelRatio,
    slowFrames = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const density = !isolated && compact() ? 1.5 : 2;
    pixelRatio = panorama ? 1 : Math.min(window.devicePixelRatio || 1, density, 2048 / Math.max(width, height));
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    snap = true;
    draw();
  }
  function travel(to, jump = false, continuing = false) {
    if (journey?.flight) endScene();
    const departure = walker.actors;
    walker.reset(continuing, intro.active ? undefined : to);
    focus = null;
    zoomedOut = false;
    zoom = 1;
    azimuth = angle;
    elevation = pitch;
    start = performance.now();
    placeMarkers = true;
    const cut = jump || motion.matches || position === undefined;
    if (cut) {
      snap = true;
      position = to;
      previousX = position * gap;
      journey = null;
    } else {
      const flight = isFlight(goal, to);
      const leap = isLeap(goal, to);
      if (flight) {
        plane ??= makePlane(world);
        trails ??= makeTrails(plane);
        clouds ??= cloudBank(world);
        takeOff();
      }
      // Start from the player's actual position, even partway across a bridge.
      // A camera sweep lets a shortcut leave a side aisle without walking
      // straight through the furniture on the way back to the main path.
      if (departure) {
        const offset = departure.arda.x + 0.3;
        position += offset / gap;
        view.x -= offset;
      }
      const distance = Math.abs(to - position);
      journey = {
        from: position,
        departure,
        flight,
        leap,
        startView: flight ? { ...view } : null,
        sweep: !flight && !leap && (!!departure || distance > 1),
        distance,
        duration: flight ? flightDuration : leap ? 2250 : distance > 1 ? 850 + distance * 100 : 1750,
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
    const elapsed = Math.max(0, t - last);
    const dt = Math.min(70, elapsed);
    last = t;
    // The office clock reads wall time independently. Keep the rest of the
    // diorama still between interactions, without a jump when it wakes.
    const animate =
      t < animateUntil || focus?.actor || focus?.station || focus?.id === "vlogs" ||
      arda.blinking() || luna.blinking();
    if (animate) animationTime += Math.min(150, elapsed) / 1000;
    const time = motion.matches ? 1 : animationTime;
    let walking = false;
    if (!journey && walker.active) {
      const step = walker.step(dt, goal, azimuth);
      if (step.flight !== undefined) {
        walkedTo(step.flight);
        travel(step.flight, false, true);
        return;
      }
      if (step.index !== goal) {
        view.x += (goal - step.index) * gap;
        position = goal = step.index;
        walkedTo(goal);
      }
      walking = step.distance > 0;
      stride += step.distance * 3.65;
      placeMarkers = true;
    }
    // Keep the lens visible even if the player walked up against the camera case.
    // The walker retains both positions for the return from the close-up.
    const actors = focus?.id === "vlogs" || journey ? null : walker.displayActors;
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
      if (!journey.flight && !journey.sweep) walk = Math.min(1, fraction * 8, (1 - fraction) * 8);
      direction = Math.sign(goal - journey.from);
      if (fraction >= 1) {
        if (journey.flight) endScene();
        position = goal;
        journey = null;
      }
    }
    const zoomFactor = zoomedOut ? 0.75 : zoom;
    let next = {
      yaw: focus ? angle : azimuth,
      pitch: focus?.id === "devices" ? 0.71 : focus ? pitch : elevation,
      ...framing(width, height, focus, zoomFactor, goal, walk, actors),
      turn: focus?.actor === "pack" ? Math.PI : 0,
      seated: focus?.station ? 1 : 0,
    };
    const flight = journey?.flight
      ? flightShot(progress, direction, width, height, journey.startView, next)
      : null;
    if (flight) {
      next = flight.view;
      position = mix(journey.from, goal, flight.travel);
    }
    const x = (panorama ? midpoint : position) * gap;
    const sweeping = journey?.sweep;
    const leap = journey?.leap;
    const jump = leap ? leapPhase(x - 0.3, direction) : walker.jumpPhase;
    const air = leap ? jumpHeight(jump, leapPeak) : walker.height;
    if (leap || walker.leapDirection) next.y += air * 0.36;
    const departure = progress < 0.5 ? journey?.departure : null;
    const arc = Math.sin(Math.PI * progress) ** 2;
    // Swing around to show daylight under both jumpers. Keep the player's
    // own orbit intact when they walk to the pad instead of choosing travel.
    if (leap) {
      next.yaw = mix(angle, 0.095, arc);
      next.pitch = mix(pitch, 0.31, arc);
      next.offset *= 1 - arc;
      next.y += 0.45 * arc;
    }
    const lift = flight?.lift ?? 0;
    const altitude = Math.max(12, Math.min(20, (8 * height) / width)) * lift;
    const boarding =
      flight?.board ??
      (sweeping ? THREE.MathUtils.smoothstep(Math.min(progress, 1 - progress), 0.015, 0.145) : 0);
    if (plane) {
      plane.visible = !!flight && boarding > 0;
      clouds.visible = !!flight && lift > 0.35;
      if (flight) {
        const { orbit, travel } = flight;
        plane.position.set(x, 1.13 + altitude, 1.65);
        plane.scale.setScalar(boarding * (0.52 + 0.64 * lift));
        plane.rotation.set(
          0.24 * Math.sin(2 * Math.PI * orbit),
          direction > 0 ? 0 : Math.PI,
          0.36 * (1 - 2 * travel) * (1 - 0.9 * lift),
          "YZX",
        );
        trails(THREE.MathUtils.smoothstep(lift, 0.64, 0.99));
        // The near clouds pass faster than those behind the jet.
        clouds.position.set(x, altitude, 0);
        const growth = THREE.MathUtils.smoothstep(lift, 0.35, 0.72);
        for (const puff of clouds.children) {
          const velocity = puff.position.z > 0 ? 19 : 11;
          puff.position.x = puff.userData.x + direction * (0.5 - travel) * velocity;
          puff.scale.setScalar(puff.userData.size * growth);
        }
      }
    }
    arda.root.visible = luna.root.visible = !panorama && boarding < 1;
    arda.root.scale.setScalar(1 - boarding);
    luna.root.scale.setScalar(1 - boarding);
    const travelX = Math.abs(x - previousX);
    previousX = x;
    if (!actors) stride += travelX * 3.65;
    const opening = intro.active;
    const shot = intro.frame(t, width, height);
    if (shot) next = followDrop(shot, next, height);
    // On software renderers, spend fewer pixels on the rapid camera sweep.
    // Keep the title, the wave and the settled map at native resolution.
    const cinematic = shot || flight;
    slowFrames = cinematic && dt > 40 ? slowFrames + 1 : 0;
    if (!cinematic && renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
    else if ((shot?.t > 0.16 || flight) && slowFrames >= 3 && renderer.getPixelRatio() > 0.85)
      renderer.setPixelRatio(0.85);
    const smoothing = snap || motion.matches || opening || flight ? 1 : 1 - Math.exp(-dt / 136);
    let moving = false,
      settling = false;
    for (const key in next) {
      view[key] = mix(view[key], next[key], smoothing);
      const remaining = Math.abs(view[key] - next[key]);
      moving ||= remaining > 0.001;
      settling ||= remaining > 0.16;
    }
    const seated = THREE.MathUtils.smoothstep(view.seated, 0.04, 0.96);
    // Idle animation changes the models, but the marker coordinates are
    // fixed until the camera or destination changes.
    const updateMarkers = opening || snap || moving || placeMarkers || motion.matches;
    // Prepare the skyline under the landing shot, after the opening frame.
    if (updateMarkers && (!shot || shot.impact >= 0))
      scenery?.(position + view.x / gap, Math.sin(view.yaw - angle), width, height);
    placeMarkers = moving || !!journey;
    snap = false;
    // Track the altitude directly so the camera stays level with the jet on descent.
    const h = sweeping ? view.h * (1 + arc * Math.sqrt(journey.distance)) : view.h;
    const w = (h * width) / height;
    Object.assign(camera, {
      left: -w * (0.5 + view.offset),
      right: w * (0.5 - view.offset),
      top: h * (0.5 - view.lift),
      bottom: -h * (0.5 + view.lift),
    });
    camera.updateProjectionMatrix();
    origin.set(x + view.x, view.y + altitude, mix(view.z, 1.65, lift));
    camera.position
      .setFromSphericalCoords(isolated ? 36 : 70, Math.PI / 2 - view.pitch, view.yaw)
      .add(origin);
    camera.lookAt(origin);
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    // The side view looks through the studio and its bridge lamps.
    // Keep them out of the foreground while the camera is at the desk.
    const closeup = seated > 0.5;
    // Unfold the route from the city's two gates as we rise to map
    // height. Scale every connected part around the same point on the quay.
    const isolate = shot ? 1 - shot.arrival.settle : (flight?.framing ?? 0);
    const center = flight?.cityIndex ?? goal;
    function framePlot(root, index, z) {
      const side = Math.sign(index - center);
      const amount = side ? isolate : 0;
      root.scale.setScalar(1 - amount);
      root.position.x = mix(index * gap, center * gap + side * 5, amount);
      root.position.z = mix(z, 1.65, amount);
    }
    for (const [path, edge] of crossings) {
      const adjacent = edge === center || edge === center + 1;
      path.visible = !closeup && (!isolate || (adjacent && isolate < 1));
      framePlot(path, edge - 0.5, 1.65);
    }
    let clockVisible = false;
    for (const [i, plot] of bounds.entries()) {
      const visible =
        isolated || closeup || isolate === 1
          ? i === center && (!shot || frustum.intersectsBox(plot))
          : isolate
            ? Math.abs(i - center) <= 1
            : frustum.intersectsBox(plot);
      if (visible) {
        const { root, model } = island(i);
        framePlot(root, i, 0);
        root.visible = true;
        model.update(time, i === goal ? seated : 0);
        clockVisible ||= stops[i].id === "experience" && !closeup;
      } else if (islands.has(i)) {
        islands.get(i).root.visible = false;
      }
    }
    const sunHeight = shot?.air ?? altitude;
    sun.position.set(x - (5 * radius) / 9, (10 * radius) / 9 + sunHeight, (6 * radius) / 9);
    sun.target.position.set(x, sunHeight, 0);
    const react = !motion.matches && focus?.actor;
    const person = actors?.arda;
    const cat = actors?.luna;
    const riding = walker.riding && !seated && focus?.id !== "vlogs";
    const pose = (focus?.actor && !riding) || leap ? null : (actors ?? departure);
    // Keep the walker's actual position intact so standing up reverses the move.
    // Keep using this island's seat as the camera reverses on stand-up.
    const station = stops[goal].station;
    const approach = station ? THREE.MathUtils.smoothstep(view.seated, 0, 0.78) : 0;
    const lounge = station?.id === "lounge";
    const lineup = leap ? THREE.MathUtils.smoothstep(progress, 0, 0.25) : 0;
    arda.root.position.set(
      x + (person?.x ?? -0.3),
      0.026 + (shot?.air ?? air),
      person?.z ?? mix(departure?.arda.z ?? 1.65, 1.65, lineup),
    );
    const facing = pose?.arda.yaw ?? mix(view.yaw - 0.27 + view.turn, direction * 1.51, walk);
    arda.root.rotation.y = shot ? view.yaw - 0.27 + shot.spin + 0.02 * shot.pose.wave : facing;
    const catX = departure ? mix(departure.luna.x - departure.arda.x - 0.3, 0.92, lineup) : 0.92;
    const catZ = departure ? mix(departure.luna.z, 1.65 + 0.08 * walk, lineup) : 1.65 + 0.08 * walk;
    const follow = cat && !walker.active && !riding ? smoothing : 1;
    const catAir = leap
      ? jumpHeight(leapPhase(x + catX, direction), lunaPeak)
      : walker.riding && !riding
        ? 0
        : walker.lunaHeight;
    v.set(x + (cat?.x ?? catX), 0.027 + catAir, cat?.z ?? catZ);
    luna.root.rotation.y = pose?.luna.yaw ?? mix(view.yaw - 0.23, direction * 1.51, walk);
    // Keep the parked bike attached to its island through the opening and
    // flights. The panorama is empty so the fallback can move it separately.
    const parked = walker.parked;
    bike.root.visible = !panorama && (riding || !!parked);
    if (parked) {
      const i = Math.round(parked.x / gap);
      const plot = islands.get(i)?.root;
      bike.root.visible &&= !!plot?.visible;
      if (bike.root.visible) {
        bike.root.position
          .set(parked.x - i * gap, 0, parked.z)
          .multiply(plot.scale)
          .add(plot.position);
        bike.root.scale.copy(plot.scale);
        bike.root.rotation.y = parked.yaw;
      }
    } else if (riding) {
      bike.root.position.copy(arda.root.position);
      bike.root.rotation.y = facing;
      bike.root.scale.copy(arda.root.scale);
      bike.root.visible &&= arda.root.visible;
      if (walker.hop) {
        const start = walker.hop.bike;
        const pull = THREE.MathUtils.smoothstep(walker.hopPhase, 0, 0.6);
        bike.root.position.x = mix(start.x, bike.root.position.x, pull);
        bike.root.position.z = mix(start.z, bike.root.position.z, pull);
      }
      if (!cat) {
        v.set(0, basket.y, basket.z)
          .applyQuaternion(arda.root.quaternion)
          .multiplyScalar(1 - boarding)
          .add(arda.root.position);
        luna.root.rotation.y = facing;
      }
    }
    if (approach) {
      const { seat, luna: perch } = station;
      const turn = seat.yaw - facing;
      arda.root.rotation.y += approach * Math.atan2(Math.sin(turn), Math.cos(turn));
      arda.root.position.x = mix(arda.root.position.x, x + seat.x, approach);
      arda.root.position.z = mix(arda.root.position.z, seat.z, approach);
      arda.root.position.y += (seat.y ?? 0) * approach;
      v.x = mix(v.x, x + perch.x, approach);
      v.z = mix(v.z, perch.z, approach);
      v.y += (perch.y ?? 0) * approach;
      luna.root.rotation.y = mix(luna.root.rotation.y, perch.yaw, approach);
    }
    luna.root.position.lerp(v, follow);
    if (walker.hop) arda.root.position.y += 0.21 * Math.sin(Math.PI * walker.hopPhase);
    if (walking && !motion.matches) walk = 1;
    if (shot?.impact > 0 && shot.impact < 0.38) {
      const jump = shot.impact / 0.38;
      luna.root.position.y += 1.02 * jump * (1 - jump);
    }
    const phase = bike.update(walker.rideDistance, riding);
    if (riding && walker.hopPhase >= 0.38) arda.ride(time, phase);
    else
      arda.update(
        shot ? 0.6 + shot.clock : time,
        stride,
        walk,
        react === "arda" ? 1 : 0,
        seated,
        shot?.pose,
        jump,
        lounge,
      );
    luna.update(
      time,
      stride * 1.75,
      riding ? 0 : walk,
      react === "luna" ? 1 : 0,
      riding ? (walker.hop ? Math.max(0, catAir - basket.y) : 0) : catAir,
    );
    renderer.render(world, camera);
    if (shot) {
      snap = true;
      const [px, py] = project(-0.3, 0.026 + shot.air, 1.65);
      intro.effects(shot, width, height, px, py, height / h);
      draw();
      return;
    }
    if (updateMarkers) onPlace(project, !!journey, h, flight, position, walker, settling);
    if (walker.active || (!motion.matches && (moving || journey))) draw();
    else if (!motion.matches && !zoomedOut) {
      if (animate && (!focus || react || focus.station || focus.id === "vlogs"))
        idleFrame = setTimeout(schedule, 90);
      else if (clockVisible) idleFrame = setTimeout(schedule, 1000 - (Date.now() % 1000));
    }
  }
  function draw() {
    clearTimeout(idleFrame);
    const now = performance.now();
    if (!running && now > animateUntil) last = now - 16;
    animateUntil = now + 4000;
    schedule();
  }
  function schedule() {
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
    destinationAt,
    toggleBike() {
      if (journey) return;
      walker.toggleBike(goal, !motion.matches);
      placeMarkers = true;
      draw();
    },
    key(key, down) {
      if (down && journey) return;
      walker.key(key, down);
      placeMarkers = true;
      draw();
    },
    stopWalking() {
      walker.stop();
      placeMarkers = true;
      draw();
    },
    dispose() {
      if (journey?.flight) endScene();
      events.abort();
      clearTimeout(idleFrame);
      goal = undefined;
      renderer.dispose();
    },
    focus(next) {
      focus = next;
      placeMarkers = true;
      draw();
    },
    zoom(multiplier) {
      zoom = clamp(zoom * multiplier, 0.4, 2.25);
      zoomedOut = false;
      draw();
    },
    overview(open) {
      zoomedOut = open;
      draw();
    },
    reset() {
      walker.reset();
      placeMarkers = true;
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
      return !!journey || !!walker.leapDirection;
    },
  };
}
