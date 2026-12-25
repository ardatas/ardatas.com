import * as THREE from "three";
import { batch, box, group } from "./kit.js";
import { dome, fossil } from "./embroidery.js";
import { crank, saddle } from "./myradl.js";

// Dimensions are in local pixels. Merge rigid parts separately so the joints
// can move while the tiny details on each one cost a single draw.
const sides = [-1, 1];
function blocks(parent, rows) {
  for (const row of rows) box(parent, ...row);
}

function rig(name, pixelsPerUnit) {
  const root = new THREE.Group();
  root.name = name;
  const model = group(root);
  model.scale.setScalar(1 / pixelsPerUnit);
  return { root, model };
}

const ink = "#161923",
  shell = "#242737",
  seam = "#373e50",
  gold = "#ffbf15";
const skin = "#efaa7b",
  highlight = "#ffbd8b",
  cheek = "#de875f";
const hair = "#281d20",
  lock = "#372727",
  white = "#fff5dc";

// Lengthen the body between joints, keeping the head and shoes at their original scale.
const pixelsPerUnit = 22;
const legSegment = 8.5;
const ankleHeight = 2.8;
const hipHeight = 2 * legSegment + ankleHeight - 0.04;
const torsoHeight = 17.3;
export const ardaHeight = (hipHeight + torsoHeight + 17.9) / pixelsPerUnit;

function face(torso) {
  const head = group(torso, 0, torsoHeight, 0);
  const sculpture = group(head);
  blocks(sculpture, [
    [skin, 0, 6.85, 0, 16, 11.3, 13],
    [skin, 0, 1.1, 0.2, 13.5, 2.2, 12],
    [highlight, 0, 4.1, 6.75, 1.55, 1.05, 0.95],
    ["#923f36", 0, 2.43, 6.58, 2.8, 0.54, 0.24],
    ["#923f36", 1.57, 2.73, 6.58, 0.48, 0.54, 0.24],
    // Dark nape, close-cut temples, then a swept, uneven fringe.
    [hair, 0, 8, -5.3, 16.7, 11, 3.8],
    [hair, 0, 13, -0.25, 17.5, 5, 14.6],
    [lock, -0.5, 15.6, -0.25, 15.5, 2, 12.7],
    [hair, 2, 16.75, 0.2, 7, 1.3, 8.5],
    [hair, -4.65, 16.36, 1.57, 4.3, 1.43, 6.05],
    [lock, -2.63, 16.95, 0.64, 3.48, 1.26, 6.4],
    ["#493330", -2.84, 17.45, 1.7, 1.6, 0.54, 2.8],
    [lock, 1.36, 17.23, 0.6, 2.75, 1.14, 5.2],
    [hair, 4.33, 17.48, -0.7, 1.72, 0.87, 2.5],
    [lock, 5.87, 16.43, -1.02, 2.49, 1.1, 4.6],
    [hair, -0.7, 11.7, 7.25, 12.6, 2.7, 1.8],
    [lock, -5, 11.4, 7.45, 3.8, 3.8, 1.65],
    [hair, -6.45, 9.94, 7.28, 1.35, 1.63, 1.1],
    [hair, 4.5, 11.5, 7.38, 2.6, 3.4, 1.9],
    [lock, 1.6, 11.02, 7.83, 1.65, 2.6, 1.15],
    [lock, -1.6, 12.5, 7.9, 3.2, 2.4, 1.05],
    // Wraparound amber sunglasses perched above his hairline.
    [ink, 0, 15.37, 5.85, 16.6, 3, 2.7],
    [gold, 0, 15.54, 7.25, 14.6, 2.3, 0.46],
    [gold, 0, 16.88, 6, 13.4, 0.45, 2.82],
    ["#ff8811", 0, 16.78, 4.56, 12.35, 0.57, 1.11],
    [ink, 0, 17.17, 7.12, 14.5, 0.47, 0.83],
    [ink, 0, 14.68, 7.58, 1.4, 1.25, 0.48],
  ]);
  const eyes = group(head, 0, 5.96, 0);
  for (const s of sides) {
    blocks(sculpture, [
      [skin, s * 8.4, 4.8, 0.42, 2, 3.1, 2.55],
      [cheek, s * 8.48, 4.85, 1.76, 1.08, 1.72, 0.3],
      [hair, s * 8, 9.3, -0.75, 1.4, 5.8, 10.5],
      [hair, s * 8, 9.3, 5.1, 0.98, 4.8, 1.6],
      [lock, s * 8.65, 12.5, -2, 0.8, 3.6, 5.8],
      [hair, s * 3.9, 8.52, 6.65, 4.1, 0.84, 0.48],
      [hair, s * 5.98, 8.16, 6.65, 0.9, 0.65, 0.48],
      ["#f0906b", s * 5.72, 4.07, 6.57, 2.05, 0.65, 0.22],
      [ink, s * 8.56, 14.4, 1.65, 0.78, 1, 8.7],
      [ink, s * 8.56, 13.8, -2.72, 0.78, 1.4, 1.7],
      ["#f57212", s * 4.5, 14.69, 7.54, 5.35, 0.76, 0.25],
      ["#f98813", s * 7.67, 15.4, 7.24, 1.4, 1.75, 0.44],
      ["#fff8a4", s * 4.6, 16.09, 7.51, 2.15, 0.55, 0.28],
    ]);
    blocks(eyes, [
      [white, s * 3.88, -0.12, 6.64, 3.12, 2.38, 0.36],
      ["#462925", s * 3.61, -0.08, 6.84, 2.2, 2.5, 0.25],
      ["#241c24", s * 3.64, 0.44, 6.99, 2.13, 1.55, 0.18],
      [white, s * 3.61 - 0.46, 0.74, 7.14, 0.7, 0.66, 0.22],
    ]);
  }
  box(sculpture, white, 8.7, 3.74, 1.8, 0.64, 0.64, 0.52);
  box(sculpture, "#9a523a", -3.2, 3.55, 6.6, 0.39, 0.39, 0.25);
  batch(sculpture);
  batch(eyes);
  return { head, eyes };
}

function jacket(torso) {
  const body = group(torso);
  blocks(body, [
    [ink, 0, 0.6, 0, 12.3, 2.55, 7.4],
    [shell, 0, 6.25, 0, 12, 10.55, 7.4],
    [shell, 0, 11, -0.1, 13.1, 3.35, 7],
    [skin, 0, 13.72, 0, 5.55, 3.22, 4.8],
    [ink, 0, 12.63, -0.8, 9.3, 2.7, 6.7],
    [ink, 0, 6.05, 3.75, 0.68, 11.95, 0.5],
    [seam, 0, 10.15, 4.09, 0.65, 1.4, 0.45],
    // Black pack with lash cord, reflective webbing and side bottle.
    [ink, 0, 6.8, -5.35, 11.2, 12.8, 5],
    [shell, 0, 7.25, -5.87, 10.75, 13.88, 4.6],
    [ink, 0, 5.5, -8.13, 9.55, 9.3, 1.2],
    [seam, 0, 1.26, -8.69, 8.35, 1.1, 0.48],
    ["#838da4", 0, 1.26, -9, 3.05, 0.65, 0.2],
    ["#9eaabd", 5.85, 6.35, -5.55, 1.8, 5.45, 2.35],
    ["#3766ad", 5.85, 9.45, -5.55, 1.32, 0.9, 1.8],
    [ink, 5.85, 3.2, -5.55, 2.22, 4.7, 3.1],
  ]);
  for (const s of sides) {
    blocks(body, [
      [gold, s * 3.46, 13.62, 1.26, 2.08, 1.4, 3.75],
      [gold, s * 2.86, 12.4, 3.35, 1.5, 1.95, 1.05],
      [ink, s * 4.92, 12.49, 0.15, 1.95, 1.5, 8.9],
      [ink, s * 4.92, 9, 4.14, 1.95, 7.1, 1.05],
      [seam, s * 4.92, 8.17, 4.7, 1.98, 1, 0.56],
      [ink, s * 5.52, 4.8, 3.99, 1.36, 2.22, 1.12],
      [seam, s * 4.27, 8.86, -8.78, 0.67, 2.9, 0.4],
    ]);
    for (const y of [4.1, 7.85]) {
      box(body, "#69758a", 0, y, -8.95, 8.8, 0.34, 0.27).rotation.z = s * 0.43;
    }
  }
  fossil(body, 2.15, 8.3, 3.74, 3.2);
  dome(body, 0, 11.84, -8.22, 2.28, true);
  batch(body);
}

function arm(torso, s) {
  const shoulder = group(torso, s * 8.11, 10.44, 0);
  const sleeve = group(shoulder);
  blocks(sleeve, [
    [shell, 0, -1.24, 0, 4.21, 6.82, 5.83],
    [seam, 0, 1.86, 0, 3.7, 1.1, 5.28],
    [ink, 0, -4.25, 0, 4.25, 1, 5.72],
  ]);
  batch(sleeve);
  const forearm = group(shoulder, 0, -4.68, 0);
  blocks(forearm, [
    [shell, 0, -2.31, 0, 3.92, 5.1, 5.2],
    [ink, 0, -4.99, 0, 4.06, 1.58, 5.3],
  ]);
  batch(forearm);
  const hand = group(forearm, 0, -5.45, 0);
  blocks(hand, [
    [skin, 0, -1.44, 0, 3.16, 2.88, 4.1],
    [highlight, -s * 1.45, -1.04, 1.55, 1.5, 1.87, 1.74],
  ]);
  batch(hand);
  return { shoulder, forearm, hand, s };
}

function leg(model, s) {
  const hip = group(model, s * 3.14, 0, 0);
  const thigh = group(hip);
  thigh.scale.y = legSegment / 5.75;
  blocks(thigh, [
    ["#b6885c", 0, -2.74, 0, 5.8, 6.32, 6.85],
    ["#a6724a", s * 2.93, -3.58, 0.15, 1.27, 4.3, 4.9],
    ["#d3a570", s * 3.04, -2.19, 0.15, 1.49, 1.51, 5.15],
    ["#7d553e", s * 3.85, -2.18, 0.18, 0.25, 0.68, 0.68],
  ]);
  batch(thigh);
  const knee = group(hip, 0, -legSegment, 0);
  const shin = group(knee);
  shin.scale.y = legSegment / 5.75;
  blocks(shin, [
    ["#c09466", 0, -2.25, -0.07, 5.52, 5.61, 6.36],
    ["#b2845e", 0, -4.48, -0.07, 5.75, 1.55, 6.43],
    [white, 0, -5.5, 0, 4.11, 1.85, 4.88],
  ]);
  batch(shin);
  const foot = group(knee, 0, -legSegment, 0);
  const ember = "#fc5127";
  blocks(foot, [
    [ink, 0, -2.31, 1, 5.55, 0.98, 8.87],
    [ember, 0, -1.78, 1.22, 5.59, 0.55, 8.37],
    [shell, 0, -0.77, 0.98, 5.45, 1.97, 8.14],
    [ink, 0, -1.19, 4.58, 5.4, 1.31, 1.67],
    [gold, 0, 0.2, 3.21, 0.86, 0.32, 1.6],
  ]);
  for (const tilt of sides) {
    box(foot, ember, s * 2.76, -0.8, tilt * 1.08 + 1, 0.33, 0.47, 2.75).rotation.x = -tilt * 0.62;
  }
  batch(foot);
  return { hip, knee, foot, s };
}

// Solve the leg in its own plane, then undo the hip roll at the ankle.
// This also keeps both soles flat when the stance widens for a landing.
function step({ hip, knee, foot, s }, height, reach, lift, spread, shift, toe) {
  const vertical = height - ankleHeight - lift;
  const lateral = s * spread - shift;
  const roll = Math.atan2(lateral, vertical);
  const drop = lateral ? Math.hypot(vertical, lateral) : vertical;
  const bend = Math.acos(Math.min(1, Math.hypot(reach, drop) / (2 * legSegment)));
  hip.position.x = s * 3.14 + shift;
  hip.position.y = height;
  hip.rotation.set(-Math.atan2(reach, drop) - bend, 0, roll, "ZXY");
  knee.rotation.x = 2 * bend;
  foot.rotation.set(-hip.rotation.x - knee.rotation.x + toe, 0, -roll);
}

function introArm({ shoulder, forearm, hand, s }, time, wave, fall, crouch) {
  const raised = s === 1 ? wave : 0;
  const relaxed = s === -1 ? wave : 0;
  const phase = time * Math.PI * 3;
  const flutter = Math.sin(time * 10 + s);
  // Ease the inward arc before the wrist reaches his face.
  const sweep = Math.sin(phase);
  const inward = Math.max(0, sweep + 0.5);
  const elbow = sweep - (inward * inward) / (0.4 + inward);

  // Lead the greeting with the elbow. The open palm trails the sweep.
  shoulder.position.y = 10.44 + 1.15 * raised;
  shoulder.rotation.x += -0.18 * raised + 0.14 * relaxed + 0.24 * s * fall + 0.2 * crouch;
  shoulder.rotation.z +=
    (2.05 + 0.075 * Math.sin(phase + 0.5)) * raised -
    0.31 * relaxed +
    s * (1.59 + 0.14 * s + 0.07 * flutter) * fall +
    s * 0.47 * crouch;
  forearm.rotation.x -= 0.32 * relaxed + 0.21 * fall + 0.7 * crouch;
  forearm.rotation.z +=
    (0.57 + 0.34 * elbow) * raised + 0.54 * relaxed + s * (0.37 + 0.09 * flutter) * fall + s * 0.16 * crouch;
  hand.rotation.z = 0.24 * Math.sin(phase - 0.65) * raised + s * 0.15 * flutter * fall;
  hand.scale.set(1 + 0.13 * raised, 1 + 0.53 * raised, 1 - 0.46 * raised);
}

export function makeArda() {
  const { root, model } = rig("Arda", pixelsPerUnit);
  const torso = group(model);
  const coat = group(torso);
  coat.scale.y = torsoHeight / 14.6;
  jacket(coat);
  const { head, eyes } = face(torso);
  const legs = sides.map((s) => leg(model, s));
  const arms = sides.map((s) => arm(coat, s));
  function update(time, stride = 0, walk = 0, excitement = 0, seated = 0, intro, jump = 0, lounge = false) {
    // Swing the arms up before the knees tuck. Extend the legs by touchdown
    // at 0.86, then absorb the impact with both soles on the ground.
    const { smoothstep } = THREE.MathUtils;
    const t = intro || seated ? 0 : jump;
    const prep = smoothstep(t, 0, 0.055) - smoothstep(t, 0.055, 0.12);
    const land = smoothstep(t, 0.85, 0.91) - smoothstep(t, 0.91, 1);
    const tuck = smoothstep(t, 0.14, 0.48) - smoothstep(t, 0.48, 0.86);
    const leap = smoothstep(t, 0.065, 0.36) - smoothstep(t, 0.36, 0.93);
    const crouch = intro?.crouch ?? 0.42 * prep + 0.62 * land;
    const fall = (intro?.fall ?? 0) * (1 - crouch);
    const greeting = (intro?.wave ?? 0) * (1 - crouch - fall);
    const standing = (1 - seated) * (1 - smoothstep(t, 0, 0.1) + smoothstep(t, 0.86, 1));
    walk *= standing;
    excitement *= standing;
    const swing = walk * Math.sin(stride);
    // Ease back as the chair rolls in, lifting both hands over the edge.
    const rest = lounge ? seated : 0;
    const typing = seated - rest;
    const reach = smoothstep(typing, 0, 0.8);
    const bend = Math.sin(Math.PI * reach);
    const height =
      THREE.MathUtils.lerp(hipHeight, 15.25, seated) -
      walk * (0.18 + 0.48 * Math.sin(stride) ** 2) -
      0.36 * greeting -
      1.31 * fall -
      6.5 * crouch;
    const shift = -0.86 * greeting;
    const spread = 1.06 * greeting + 2.15 * fall + 1.86 * crouch + 1.65 * tuck + 1.45 * rest;
    torso.position.z = -3.4 * crouch;
    for (const limb of legs) {
      const { s } = limb;
      limb.hip.position.z = torso.position.z;
      const forward = 4.12 * swing * s + seated * (7.6 + 0.45 * s) + (s === 1 ? -6 : 4.5) * tuck + 2.6 * rest;
      const lift = 2.4 * Math.max(0, Math.cos(stride) * s) * walk + (s === 1 ? 4.8 : 6.6) * tuck;
      step(
        limb,
        height,
        forward + (s === 1 ? 1.36 : -2.72) * greeting + (s === 1 ? -5.3 : 2.85) * fall + 3.4 * crouch,
        lift + (s === 1 ? 1.6 : 7.7) * fall,
        spread,
        shift,
        (s === 1 ? 0.25 : 0.43) * fall + (s === 1 ? 0.62 : 0.16) * tuck,
      );
    }
    model.position.z = 0.03 * seated - 0.18 * bend;
    torso.position.x = shift;
    torso.position.y = height + (1 - walk) * (1 - seated) * 0.14 * Math.sin(time * 2.6);
    torso.rotation.y = swing * 0.105 - 0.06 * greeting - 0.17 * fall - 0.18 * leap;
    torso.rotation.x = walk * 0.064 + typing * 0.29 - rest * 0.09 + 0.15 * fall + 0.43 * crouch + 0.09 * tuck;
    torso.rotation.z = 0.06 * greeting - 0.08 * fall + 0.07 * leap;
    head.rotation.x = -0.12 - excitement * 0.12 + 0.023 * Math.sin(time * 2);
    head.rotation.x += 0.16 * fall - 0.14 * crouch - 0.1 * leap + 0.48 * rest;
    const glance = (0.12 - 0.08 * seated) * Math.sin(time * 1.2) - swing * 0.14;
    head.rotation.y = THREE.MathUtils.lerp(glance, 0.31, greeting) + 0.12 * fall - 0.23 * rest;
    head.rotation.z = (0.022 + 0.018 * Math.sin(time * 3)) * greeting;
    const blink = Math.cos(time * 1.85) > 0.994 ? 0.1 + 0.9 * (greeting + fall + crouch) : 1;
    eyes.scale.y = blink * (1 - 0.12 * crouch);
    for (const arm of arms) {
      const { shoulder, forearm, hand, s } = arm;
      const wave = s === 1 ? excitement : 0;
      const tap = 0.66 * Math.sin(time * 14 + s * 1.5) + 0.34 * Math.sin(time * 9 + s);
      shoulder.scale.y = 1 + 0.2 * typing;
      forearm.scale.y = 1 + 0.12 * typing;
      shoulder.rotation.set(
        swing * 0.54 * s - wave * 0.32 - 1.96 * reach + 0.62 * bend - 0.38 * rest,
        0,
        s * 0.107 + wave * 1.66,
        "ZXY",
      );
      forearm.rotation.set(
        -0.17 - walk * 0.25 - 1.97 * bend + 0.018 * tap * typing - 0.49 * rest,
        0,
        wave * (1.02 + 0.49 * Math.sin(time * 11)) - s * (0.16 * reach + 0.48 * rest),
        "ZXY",
      );
      hand.rotation.x = (0.56 + 0.12 * tap) * typing;
      introArm(arm, time, greeting, fall, crouch);
      shoulder.rotation.x += 0.62 * prep + (s === 1 ? -0.36 : 0.67) * leap;
      shoulder.rotation.z += (s === 1 ? 1.94 : -0.82) * leap;
      forearm.rotation.z += (s === 1 ? 0.49 : -0.15) * leap;
    }
  }
  function ride(time, phase) {
    update(time);
    const height = saddle.y * pixelsPerUnit;
    torso.position.set(0, height, saddle.z * pixelsPerUnit);
    torso.rotation.x = 0.21;
    head.rotation.x -= torso.rotation.x;
    for (const { shoulder, forearm } of arms) {
      shoulder.scale.y = 1.11;
      shoulder.rotation.set(-0.91, 0, 0);
      forearm.rotation.x = -0.58;
    }
    // Solve both knees against opposite ends of the rotating crank.
    for (const limb of legs) {
      const r = limb.s * crank.radius;
      const reach = crank.z - saddle.z + r * Math.sin(phase);
      const sole = crank.y + r * Math.cos(phase) + 0.021;
      limb.hip.position.z = torso.position.z;
      step(limb, height, reach * pixelsPerUnit - 1, sole * pixelsPerUnit, 1.72, 0, 0);
    }
  }
  update(1);
  return { root, update, ride };
}

const soot = "#231e26",
  mink = "#382c31",
  cocoa = "#633c2f",
  copper = "#d67935",
  honey = "#ffb352";

function catHead(body) {
  const head = group(body, 0, 13.45, 6);
  const skull = group(head);
  blocks(skull, [
    [soot, 0, 0, 0, 11.6, 8.55, 9.2],
    [mink, 0, 4.12, -0.46, 10.1, 1.24, 7.7],
    // The asymmetric caramel streak over her right eye, cream chin and bib.
    [cocoa, -4.43, 2.46, 2.02, 3.03, 3.71, 5.38],
    [copper, -4.7, 2.26, 4.67, 2.55, 1.12, 0.39],
    [honey, -3.2, 2.93, 4.67, 1.22, 0.79, 0.39],
    [cocoa, -1.59, 3.59, 4.68, 1.23, 1.29, 0.31],
    [copper, -0.78, 4.02, 4.67, 0.61, 0.8, 0.36],
    [copper, -5.23, -1.14, 3.5, 1.45, 2.22, 2.59],
    [cocoa, -4.13, -2.31, 4, 2.25, 1.71, 1.56],
    [honey, -5.12, -3.27, 4.66, 1.45, 0.68, 0.47],
    [mink, 4.89, -0.21, 0, 2.05, 5.33, 6.86],
    [cocoa, 5.31, -1.96, 2.23, 1.26, 2.64, 4.94],
    [copper, 5.34, -2.08, 3.31, 1.43, 1.14, 2.97],
    [mink, 0, -2.21, 4.68, 4.18, 1.95, 1.33],
    ["#17141e", 0, -1.54, 5.47, 1.6, 1, 0.72],
    ["#de8f7a", 0, -1.34, 5.87, 0.77, 0.39, 0.19],
    [white, 0.62, -3.56, 4.31, 2.02, 1.12, 1.22],
  ]);
  const eyes = group(head, 0.03, 0.4, 4.75);
  for (const s of sides) {
    blocks(skull, [
      [soot, s * 4.06, 5.08, -1, 3.87, 2.81, 3.7],
      [soot, s * 4.79, 6.67, -1.53, 2.43, 2.5, 2.65],
      [soot, s * 5.2, 8.18, -1.72, 1.49, 1.32, 2.28],
      ["#b17368", s * 4.16, 5.21, 0.94, 2.14, 1.57, 0.41],
      ["#915859", s * 4.72, 6.44, -0.14, 1.03, 1.24, 0.45],
    ]);
    blocks(eyes, [
      ["#13121b", s * 2.96, 0.18, 0.16, 3.42, 3.16, 0.43],
      ["#b2cc4d", s * 2.96, 0, 0.39, 2.85, 2.57, 0.4],
      ["#e7e371", s * 2.96, -0.84, 0.59, 2.59, 0.87, 0.31],
      ["#101621", s * 2.83, 0.21, 0.72, 1.02, 2.39, 0.28],
      [white, s * 2.96 - 0.46, 0.74, 0.96, 0.78, 0.84, 0.33],
    ]);
    for (const tilt of sides) {
      box(skull, "#c6a48b", s * 5.45, -2.32 + tilt * 0.55, 5.17, 4.77, 0.19, 0.23).rotation.z =
        s * tilt * 0.15;
    }
  }
  batch(skull);
  batch(eyes);
  return { head, eyes };
}

export function makeLuna() {
  const { root, model } = rig("Luna", 27);
  const body = group(model);
  const coat = group(body);
  blocks(coat, [
    [soot, 0, 9, -1.49, 8.46, 8.31, 13.86],
    [mink, 0, 12.64, -1.41, 7.33, 2.18, 12.71],
    [cocoa, -1.98, 12.69, -5.38, 4, 2.25, 3.96],
    [copper, -2.06, 13.66, -4.82, 2.19, 0.39, 1.58],
    [cocoa, 3.45, 9.28, -3.48, 1.97, 6.72, 6.45],
    [copper, 4.07, 10.04, -4.53, 1.02, 3.12, 3.05],
    [honey, 4.09, 11.94, -4.02, 1.03, 1.23, 1.51],
    [copper, 4.01, 7.72, -2.38, 1.08, 1.39, 1.72],
    [cocoa, -3.54, 8.43, 0.46, 1.74, 4.42, 5.06],
    [copper, -4.06, 9.09, 1.54, 1, 2.22, 1.54],
    [honey, -1.17, 8.47, 5.44, 5.65, 3.72, 1.9],
    [white, -0.87, 7.22, 5.76, 3.67, 3.46, 1.58],
    [white, -2.06, 9.05, 5.95, 2.69, 2.87, 1.38],
    [copper, 2.33, 8.95, 5.51, 2.67, 3.22, 1.06],
  ]);
  batch(coat);
  const { head, eyes } = catHead(body);
  const tail = group(body, 0, 10.79, -7.5);
  blocks(tail, [
    [soot, 0, 0.6, -2, 2.36, 2.34, 4.62],
    [soot, 0, 2.23, -3.66, 2.34, 2.67, 2.54],
    [soot, 0, 5.92, -4.68, 2.52, 5.42, 2.82],
    [mink, 0.66, 8.85, -4.6, 3.32, 1.95, 2.68],
    [soot, 2.66, 9.8, -4.33, 2.73, 2.02, 2.47],
    [cocoa, 4.04, 8.78, -4.16, 1.77, 2.06, 2.38],
  ]);
  batch(tail);
  const legs = [];
  for (const s of sides) {
    for (const end of sides) {
      const paw = group(body, 2.72 * s, 6.67, end * 4.36 - 1.41);
      const ginger = s * end < 0;
      blocks(paw, [
        [soot, 0, -1.53, 0, 2.93, 5.12, 3.27],
        [ginger ? copper : mink, 0, -4.27, 0, 2.69, 2.43, 2.85],
        [ginger ? honey : white, 0, -5.81, 0.54, 2.93, 1.72, 3.96],
      ]);
      batch(paw);
      legs.push({ paw, s, end });
    }
  }
  function update(time, stride = 0, walk = 0, excitement = 0, air = 0) {
    const purr = Math.sin(time * 3.3);
    const pace = stride * 1.6;
    const bound = THREE.MathUtils.smoothstep(air, 0, 1.42);
    walk *= 1 - bound;
    coat.position.y = 0.11 * purr + 0.37 * walk * Math.sin(pace) ** 2;
    head.rotation.x = -0.16 + 0.045 * purr - excitement * 0.21;
    head.rotation.z = 0.047 * Math.sin(time * 1.8) - 0.25 * excitement;
    head.rotation.y = Math.sin(time * 1.17) * 0.21;
    eyes.scale.y = Math.cos(time * 1.43) > 0.993 ? 0.08 : 1;
    tail.rotation.z = 0.29 * Math.sin(time * 2.6) + excitement * 0.32 * Math.sin(time * 8);
    tail.rotation.x = -0.34 + 0.07 * purr;
    for (const { paw, s, end } of legs) {
      const reach = s === 1 && end === 1 ? excitement * (1.21 + 0.29 * Math.sin(time * 9)) : 0;
      const pitch = s * end * walk * 0.52 * Math.sin(pace) - reach - end * bound * 0.93;
      const lift = 0.86 * walk * Math.max(0, -s * end * Math.cos(pace));
      // The toe extends farther from the pivot than the heel.
      const contact = 6.67 * Math.cos(pitch) + (pitch > 0 ? 2.52 : -1.44) * Math.sin(pitch);
      paw.position.y = Math.max(6.67, contact) + lift + bound * 1.5;
      paw.rotation.x = pitch;
    }
  }
  update(1);
  return { root, update };
}
