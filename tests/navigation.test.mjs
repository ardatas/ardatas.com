import assert from "node:assert/strict";
import { test } from "node:test";
import { gap, isFlight, move } from "../src/world/navigation.js";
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

test("releasing at either end of each bridge walks to the next stop and no farther", () => {
  for (let i = 1; i < 7; i++) {
    for (const direction of [1, -1]) {
      const from = direction > 0 ? i : i + 1;
      const key = direction > 0 ? "arrowright" : "arrowleft";
      const walker = new Walker();
      walker.key(key, true);
      for (let frame = 0; frame < 100; frame++) {
        assert.equal(walker.step(16, from).index, from);
        if (direction * walker.actors.arda.x > 4.5) break;
      }
      walker.key(key, false);
      assert.ok(direction * walker.actors.arda.x > 4.5);
      assert.equal(walker.active, true);
      assert.equal(finishWalk(walker, from), from + direction);
      close(walker.actors.arda.x, -0.3);
      close(walker.actors.arda.z, lane);
    }
  }
});

test("tapping D jumps in place and lands without walking", () => {
  const walker = new Walker();
  walker.key("d", true, 0);
  assert.equal(walker.step(40, 3, undefined, 40).distance, 0);
  walker.key("d", false, 80);
  let peak = 0;
  for (let frame = 1; frame <= 100 && walker.active; frame++) {
    const step = walker.step(16, 3, undefined, 80 + frame * 16);
    assert.equal(step.distance, 0);
    peak = Math.max(peak, walker.height);
  }
  assert.ok(peak > 0.9);
  close(walker.height, 0);
  assert.equal(walker.active, false);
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
    let now = 0;
    for (const [key, down] of [
      [letter, true],
      [arrow, true],
      [arrow, false],
    ]) {
      walker.key(key, down, now);
      now += 200;
      walker.step(40, 3, undefined, now);
      reference.step(40, 3);
      assert.deepEqual(walker.actors, reference.actors, letter);
      assert.equal(walker.height, 0);
    }
    walker.key(letter, false, now);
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
