import assert from "node:assert/strict";
import { test } from "node:test";
import { cycle, gap, isFlight, move } from "../src/world/navigation.js";
import { Walker } from "../src/world/walker.js";

const lane = 1.65;
const close = (x, expected) => assert.ok(Math.abs(x - expected) < 1e-8, `${x} ≠ ${expected}`);

function finishWalk(walker, index) {
  for (let frame = 0; frame < 200 && walker.active; frame++) {
    const before = index * gap + walker.actors.arda.x;
    const step = walker.step(16, index);
    assert.equal(step.flight, undefined);
    index = step.index;
    const x = walker.actors.arda.x;
    assert.ok(Math.abs(x) <= gap / 2, "The stop should change at the midpoint");
    assert.ok(Math.abs(index * gap + x - before) < 1, "The walker skipped part of the crossing");
  }
  assert.equal(walker.active, false);
  return index;
}

test("only Istanbul and Munich share a flight, in either direction", () => {
  const flights = [];
  for (let from = -1; from <= 8; from++) {
    for (let to = -1; to <= 8; to++) {
      if (isFlight(from, to)) flights.push([from, to]);
    }
  }
  assert.deepEqual(flights, [
    [0, 1],
    [1, 0],
  ]);
});

test("a held arrow traverses the whole route with one flight each way", () => {
  const walker = new Walker();
  let index = 0;
  for (const [key, final, flights] of [
    ["arrowright", 7, [1]],
    ["arrowleft", 0, [0]],
  ]) {
    walker.key(key, true);
    const boarded = [];
    for (let frame = 0; frame < 1500 && index !== final; frame++) {
      const step = walker.step(16, index);
      if (step.flight !== undefined) {
        walker.reset(true);
        boarded.push(step.flight);
      }
      index = step.flight ?? step.index;
    }
    assert.equal(index, final);
    assert.deepEqual(boarded, flights);
    walker.key(key, false);
    assert.equal(finishWalk(walker, index), final);
  }
});

test("walking along the rim, past a bridge or jump pad, never takes over the controls", () => {
  for (const [index, side] of [
    [5, 1],
    [5, -1],
    [6, 1],
    [7, -1],
  ]) {
    const walker = new Walker();
    const walk = (key, frames) => {
      walker.key(key, true);
      for (let frame = 0; frame < frames; frame++) {
        assert.equal(walker.step(16, index).index, index);
        assert.equal(walker.crossing, undefined, `stop ${index}, ${key}, frame ${frame}`);
      }
      walker.key(key, false);
      assert.equal(walker.active, false);
    };
    // Approach outside the opening, walk parallel to the edge, then turn back.
    walk("s", 9);
    walk(side === 1 ? "arrowright" : "arrowleft", 80);
    close(walker.actors.arda.x, side * 4.6);
    walk("w", 9);
    close(walker.actors.arda.z, lane);
    walk(side === 1 ? "a" : "arrowright", 8);
    assert.ok(Math.abs(walker.actors.arda.x) < 4.1);
    close(walker.height, 0);
  }
});

test("releasing at either end of each bridge walks to the next stop and no farther", () => {
  for (let i = 1; i < 7; i++) {
    for (const direction of [1, -1]) {
      const from = direction > 0 ? i : i + 1;
      const key = direction > 0 ? "arrowright" : "arrowleft";
      const walker = new Walker();
      const entrance = i === 6 ? 4.72 : 5;
      walker.key(key, true);
      for (let frame = 0; frame < 100; frame++) {
        assert.equal(walker.step(16, from).index, from);
        if (direction * walker.actors.arda.x >= entrance) break;
        assert.equal(walker.crossing, undefined, "Crossing started before reaching the entrance");
      }
      walker.key(key, false);
      assert.ok(direction * walker.actors.arda.x >= entrance);
      assert.equal(walker.active, true);
      assert.equal(finishWalk(walker, from), from + direction);
      close(walker.actors.arda.x, -0.3);
      close(walker.actors.arda.z, lane);
    }
  }
});

test("turning back on the first plank returns control immediately", () => {
  const walker = new Walker();
  walker.key("arrowright", true);
  for (let frame = 0; frame < 80; frame++) walker.step(16, 5);
  walker.key("arrowright", false);
  assert.equal(walker.crossing, 6);
  walker.key("a", true);
  for (let frame = 0; frame < 12; frame++) walker.step(16, 5);
  walker.key("a", false);
  assert.equal(walker.active, false);
  assert.ok(walker.actors.arda.x < 4.6);
});

test("players can steer on arrival without waiting to reach the center", () => {
  for (const from of [5, 6]) {
    const walker = new Walker();
    walker.key("arrowright", true);
    for (let frame = 0; frame < 80; frame++) walker.step(16, from);
    walker.key("arrowright", false);
    walker.key("s", true);
    let index = from;
    for (let frame = 0; frame < 100 && walker.crossing !== undefined; frame++) {
      index = walker.step(16, index).index;
    }
    walker.key("s", false);
    assert.equal(index, from + 1);
    assert.equal(walker.active, false);
    assert.ok(walker.actors.arda.x < -3 && walker.actors.arda.z > lane);
    close(walker.height, 0);
    close(walker.lunaHeight, 0);
  }
});

test("Arda and Luna jump automatically only between the studio and the trail", () => {
  for (const dt of [8, 33, 70]) {
    for (const [from, to, leap] of [
      [5, 6, false],
      [6, 7, true],
      [7, 6, true],
      [6, 5, false],
    ]) {
      const walker = new Walker();
      const key = from < to ? "arrowright" : "arrowleft";
      const label = `${from} → ${to} at ${dt} ms per frame`;
      walker.key(key, true);
      for (let ms = 0; ms < 3000 && walker.crossing === undefined; ms += dt) {
        assert.equal(walker.step(dt, from).index, from, label);
      }
      assert.equal(walker.crossing, to, label);
      walker.key(key, false);

      let index = from;
      let ardaPeak = 0;
      let lunaPeak = 0;
      for (let ms = 0; ms < 6000 && walker.active; ms += dt) {
        const step = walker.step(dt, index);
        assert.equal(step.flight, undefined, label);
        if (index !== step.index) {
          assert.equal(step.index, to, label);
          if (leap) assert.ok(walker.height > 0, label);
        }
        index = step.index;
        if (walker.height > 0) assert.ok(walker.jumpPhase > 0 && walker.jumpPhase < 1, label);
        ardaPeak = Math.max(ardaPeak, walker.height);
        lunaPeak = Math.max(lunaPeak, walker.lunaHeight);
      }
      if (leap) {
        assert.ok(ardaPeak > 1.4, label);
        assert.ok(lunaPeak > 0.75, label);
      } else {
        close(ardaPeak, 0);
        close(lunaPeak, 0);
      }
      assert.equal(walker.active, false, label);
      assert.equal(index, to, label);
      close(walker.actors.arda.x, -0.3);
      close(walker.actors.arda.z, lane);
      close(walker.height, 0);
      close(walker.lunaHeight, 0);
      close(walker.jumpPhase, 0);
    }
  }
});

test("jumping just before the studio pad keeps Arda airborne through takeoff", () => {
  const walker = new Walker();
  walker.key("arrowright", true);
  for (let frame = 0; frame < 53; frame++) walker.step(16, 6);
  walker.key("jump", true);
  for (let frame = 0; frame < 20; frame++) walker.step(16, 6);
  walker.key("arrowright", false);
  assert.equal(walker.crossing, 7);
  assert.ok(walker.height > 1);
  assert.equal(finishWalk(walker, 6), 7);
  close(walker.height, 0);
});

test("Luna stays on the landing pad when Arda turns at the rim", () => {
  const walker = new Walker();
  for (const [key, steps] of [
    ["arrowleft", 57],
    ["arrowup", 10],
    ["arrowdown", 10],
  ]) {
    walker.key(key, true);
    for (let frame = 0; frame < steps; frame++) walker.step(16, 7);
    walker.key(key, false);
  }
  assert.ok(walker.actors.luna.x >= -4.75);
});

test("jumping in place lands without walking", () => {
  const walker = new Walker();
  walker.key("jump", true);
  let peak = 0;
  for (let frame = 1; frame <= 100 && walker.active; frame++) {
    const step = walker.step(16, 3);
    assert.equal(step.distance, 0);
    peak = Math.max(peak, walker.height);
  }
  assert.ok(peak > 0.9);
  close(walker.height, 0);
  assert.equal(walker.active, false);
});

test("a second jump can start at touchdown but never midair", () => {
  const walker = new Walker();
  walker.key("jump", true);
  const advance = (frames) => {
    for (let frame = 0; frame < frames; frame++) walker.step(16, 3);
  };
  advance(20);
  const peak = walker.height;
  assert.ok(peak > 1);
  walker.key("jump", true);
  close(walker.height, peak);
  advance(15);
  close(walker.height, 0);
  walker.key("jump", true);
  advance(20);
  close(walker.height, peak);
});

test("a quick D tap steps right and a jump can start while D is held", () => {
  const walker = new Walker();
  walker.key("d", true);
  walker.key("d", false);
  walker.step(0, 3);
  assert.ok(walker.actors.arda.x > -0.3);
  assert.equal(walker.active, false);
  const start = walker.actors.arda.x;
  walker.key("d", true);
  walker.key("jump", true);
  for (let frame = 0; frame < 8; frame++) walker.step(16, 3);
  assert.ok(walker.actors.arda.x > start && walker.height > 0);
});

test("held WASD matches the arrows and keeps moving when the matching arrow is released", () => {
  for (const [letter, arrow] of [
    ["w", "arrowup"],
    ["a", "arrowleft"],
    ["s", "arrowdown"],
    ["d", "arrowright"],
  ]) {
    const walker = new Walker();
    const reference = new Walker();
    reference.key(arrow, true);
    for (const [key, down] of [
      [letter, true],
      [arrow, true],
      [arrow, false],
    ]) {
      walker.key(key, down);
      walker.step(40, 3);
      reference.step(40, 3);
      assert.deepEqual(walker.actors, reference.actors, letter);
      assert.equal(walker.height, 0);
    }
    walker.key(letter, false);
    assert.equal(walker.active, false);
  }
});

test("short taps survive between frames and diagonals use the same walking speed", () => {
  const walker = new Walker();
  walker.key("arrowright", true);
  walker.key("arrowright", false);
  const straight = walker.step(0, 3).distance;
  assert(straight > 0);
  assert.equal(walker.active, false);
  walker.reset();
  walker.key("arrowright", true);
  walker.key("arrowdown", true);
  close(walker.step(0, 3).distance, straight);
  walker.key("arrowright", false);
  walker.key("arrowdown", false);
  const { arda, luna } = walker.actors;
  assert(arda.x > -0.3 && arda.z > lane);
  assert(Math.hypot(arda.x - luna.x, arda.z - luna.z) >= 1.1);
});

test("only outward movement at an air gate boards a flight, including destination zero", () => {
  for (const [from, to] of [
    [0, 1],
    [1, 0],
  ]) {
    const direction = to - from;
    const gate = move(from * gap, lane, direction * gap, 0);
    assert.equal(gate.flight, to);
    close(gate.x, from * gap + direction * 4.6);
    assert.equal(move(gate.x, lane, 0, 0.1).flight, undefined);
    assert.equal(move(gate.x, lane, -direction * 0.1, 0).flight, undefined);
    const offGate = move(from * gap, lane - 0.6, direction * gap, 0);
    assert.equal(offGate.flight, undefined);
    assert.ok(Math.abs(offGate.x - from * gap) <= 4.6 + 1e-8);
  }
  assert.equal(move(0, lane, -gap, 0).flight, undefined);
});

test("every boardwalk passes both travelers in both directions and keeps them inside the rails", () => {
  for (const radius of [0.25, 0.4]) {
    for (let i = 1; i < 7; i++) {
      for (const sign of [-1, 1]) {
        const middle = (i + 0.5) * gap;
        const start = middle - (sign * gap) / 2;
        const end = move(start, lane, sign * gap, 0, radius);
        assert.equal(end.flight, undefined);
        close(end.x, start + sign * gap);
        close(end.z, lane);
        const rail = move(middle, lane, 0, 6 * sign, radius);
        close(rail.z, lane + sign * (0.7 - radius));
        close(move(rail.x, rail.z, 1, sign, radius).x, middle + 1);
      }
    }
  }
});

test("large steps stop at scenery and leave room to slide around the desk", () => {
  // Tram, campus, robot, chair, stage, desk, camera and mailbox.
  const fixtures = [
    [3.5, 0.7],
    [1, 0],
    [2.8, 0.65],
    [3.6, 0.69],
    [0, 0.78],
    [2, 0.21],
    [-3.1, 0.64],
    [1.25, 0.51],
  ];
  fixtures.forEach(([x, face], i) => close(move(i * gap + x, lane, 0, -20).z, face + 0.4));
  const corner = move(5 * gap + 1, lane, -3, -3);
  close(corner.x, 5 * gap - 2);
  assert.ok(corner.z < 0);
});

test("random walks stay on land or a bridge and never gain displacement", () => {
  let seed = 41;
  const step = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  for (let i = 0; i < 8; i++) {
    let p = { x: i * gap, z: lane };
    for (let j = 0; j < 300; j++) {
      const dx = step(),
        dz = step();
      const next = move(p.x, p.z, dx, dz);
      assert.ok(Math.hypot(next.x - p.x, next.z - p.z) <= Math.hypot(dx, dz) + 1e-8);
      const plot = Math.round(next.x / gap);
      const local = next.x - plot * gap;
      assert.ok(next.x >= -4.6 && next.x <= gap * 7 + 4.1);
      assert.ok(Math.abs(next.z) <= 3.4);
      if (plot === 0) assert.ok(next.z <= 2.15);
      if (Math.abs(local) > 4.6 + 1e-8) {
        assert.ok(next.x > gap);
        assert.ok(Math.abs(next.z - lane) <= 0.3 + 1e-8);
      }
      if (plot === 7 && next.z > 2.9) assert.ok(local <= 3.1 + 1e-8);
      p = next;
    }
  }
});

function pickUpBike(animate = false) {
  const walker = new Walker();
  walker.toggleBike(1, animate);
  assert.equal(walker.riding, false, "Cannot mount from spawn");
  walker.key("a", true);
  for (let frame = 0; frame < 25; frame++) walker.step(16, 1);
  walker.key("a", false);
  assert.equal(walker.bikeAction, "Ride MyRadl");
  walker.toggleBike(1, animate);
  assert.equal(walker.riding, true);
  assert.equal(walker.parked, null);
  return walker;
}

test("the front wheel stops at scenery and the rider can still reach both air gates", () => {
  const campus = cycle(gap + 1, lane, 0, -4);
  close(campus.z, 0.9);
  close(cycle(campus.x, campus.z, 0, -0.5).z, 0.9);
  close(cycle(campus.x, campus.z, 0, 0.2).z, 1.1);
  assert.equal(cycle(4.05, lane, 0.2, 0).flight, undefined);
  assert.equal(cycle(4.4, lane, 0.3, 0).flight, 1);
  assert.equal(cycle(gap - 4.4, lane, -0.3, 0).flight, 0);
});

test("Luna hops into MyRadl, turns with the handlebars and hops out when parked", () => {
  const walker = pickUpBike(true);
  close(walker.lunaHeight, 0);
  let peak = 0;
  for (let frame = 0; frame < 30; frame++) {
    walker.step(16, 1);
    peak = Math.max(peak, walker.lunaHeight);
  }
  assert(peak > 1.15);
  close(walker.lunaHeight, 0.85);
  assert.equal(walker.bikeAction, "Dismount");
  for (const [key, x, z] of [
    ["d", 0.72, 0],
    ["s", 0, 0.72],
    ["a", -0.72, 0],
    ["w", 0, -0.72],
  ]) {
    walker.key(key, true);
    assert.ok(walker.step(34, 1).distance > 0.2, "Cycling should be faster than walking");
    walker.key(key, false);
    const { arda, luna } = walker.actors;
    close(luna.x - arda.x, x);
    close(luna.z - arda.z, z);
    close(luna.yaw, arda.yaw);
  }
  const { x, z } = walker.actors.arda;
  walker.toggleBike(1, true);
  assert(!walker.riding);
  close(walker.parked.x, gap + x);
  close(walker.parked.z, z);
  close(walker.lunaHeight, 0.85);
  assert.equal(finishWalk(walker, 1), 1);
  close(walker.lunaHeight, 0);
  assert(Math.abs(walker.actors.luna.x - walker.actors.arda.x) > 1);
  walker.toggleBike(1, false);
  close(walker.actors.arda.x, x);
  close(walker.actors.arda.z, z);
});

test("cycling across every bridge and the trail gap keeps Luna aboard, including in midair", () => {
  for (const dt of [16, 70]) {
    const walker = pickUpBike();
    walker.key("d", true);
    let index = 1;
    let peak = 0;
    for (let frame = 0; frame < 1000 && index < 7; frame++) {
      index = walker.step(dt, index).index;
      if (walker.crossing !== undefined) {
        walker.toggleBike(index, false);
        assert(walker.riding, "Cannot dismount during a crossing");
      }
      close(walker.lunaHeight, 0.85 + walker.height);
      peak = Math.max(peak, walker.height);
    }
    assert.equal(index, 7);
    assert(peak > 1.4);
    walker.key("d", false);
    assert.equal(finishWalk(walker, index), 7);
    walker.key("jump", true);
    walker.step(70, 7);
    walker.toggleBike(7, false);
    assert(walker.riding);
    assert.equal(finishWalk(walker, 7), 7);
    walker.toggleBike(7, false);
    assert(!walker.riding);
    assert.equal(walker.bikeAction, "Ride MyRadl");
  }
});

test("travel keeps the bike with the rider, reset puts it back at TUM", () => {
  const walker = pickUpBike();
  walker.reset(false, 0);
  assert(walker.riding);
  close(walker.lunaHeight, 0.85);
  walker.reset();
  assert(!walker.riding);
  close(walker.parked.x, gap - 2.24);
  close(walker.lunaHeight, 0);
  walker.key("a", true);
  for (let frame = 0; frame < 25; frame++) walker.step(16, 0);
  assert.equal(walker.bikeAction, undefined, "Bike belongs to Munich, not the same spot in Istanbul");
});
