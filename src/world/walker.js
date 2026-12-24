import { gap, move } from "./navigation.js";

const up = ["arrowup", "w"];
const left = ["arrowleft", "a"];
const down = ["arrowdown", "s"];
const right = ["arrowright", "d"];
const walkKeys = new Set([...up, ...left, ...down, ...right]);
export const isWalkKey = (key) => walkKeys.has(key);

// Both renderers use the same world coordinates. Only the marker positions
// and camera target are relative to the island we're currently visiting.
export class Walker {
  held = new Set();
  taps = new Set();
  actors = null;
  trail = [];

  key(key, down) {
    if (down) {
      this.held.add(key);
      this.taps.add(key);
    } else if (this.held.delete(key) && !this.active) this.settle();
  }

  get active() {
    return this.held.size > 0 || this.taps.size > 0;
  }

  stop() {
    this.held.clear();
    this.taps.clear();
  }

  reset(continuing = false) {
    if (!continuing) this.stop();
    this.actors = null;
    this.trail = [];
  }

  // If a quick turn leaves Luna behind Arda's feet, let her stand beside
  // him on whichever side has room. Keep both companions easy to select.
  settle() {
    if (!this.actors) return;
    const { arda, luna } = this.actors;
    const dx = luna.x - arda.x;
    const dz = luna.z - arda.z;
    const separation = Math.cos(this.yaw) * dx - Math.sin(this.yaw) * dz;
    if (Math.abs(separation) >= 0.88) return;
    const origin = this.trail.at(-1);
    const side = Math.sign(dx) || 1;
    for (const sign of [side, -side]) {
      const target = move(origin.x, origin.z, sign * 1.22, 0, 0.25);
      if (Math.abs(target.x - origin.x) < 1.1) continue;
      this.actors.luna = { x: arda.x + target.x - origin.x, z: arda.z, yaw: this.yaw };
      this.trail = [target, origin];
      break;
    }
  }

  step(dt, index, cameraYaw = 0.49) {
    this.yaw = cameraYaw;
    // Keep a tap even if the key went down and up between rendered frames.
    // Track keys separately so releasing W while holding ↑ keeps walking.
    const pressed = (keys) => Number(keys.some((key) => this.held.has(key) || this.taps.has(key)));
    const dx = pressed(right) - pressed(left);
    const dz = pressed(down) - pressed(up);
    const elapsed = Math.max(this.taps.size ? 34 : 0, Math.min(70, dt));
    this.taps.clear();
    const length = Math.hypot(dx, dz);
    if (!length) return { index, distance: 0 };
    const speed = (elapsed * 0.0043) / length;
    const base = index * gap;
    const x = base + (this.actors?.arda.x ?? -0.3);
    const z = this.actors?.arda.z ?? 1.65;
    const next = move(x, z, dx * speed, dz * speed);
    const distance = Math.hypot(next.x - x, next.z - z);
    const yaw = Math.atan2(dx, dz);
    const stop = Math.round(next.x / gap);

    // Luna retraces the last few footsteps, including turns around furniture.
    // When Arda doubles back, she steps to the side to let him pass.
    if (!this.actors) this.trail.push({ x: base + 0.92, z }, { x, z });
    if (distance > 0) this.trail.push(next);
    let remaining = distance;
    while (remaining > 0 && this.trail.length > 1) {
      const [a, b] = this.trail;
      const segment = Math.hypot(b.x - a.x, b.z - a.z);
      if (segment > remaining) {
        a.x += ((b.x - a.x) * remaining) / segment;
        a.z += ((b.z - a.z) * remaining) / segment;
        break;
      }
      remaining -= segment;
      this.trail.shift();
    }
    let luna = this.trail[0];
    const apart = Math.hypot(next.x - luna.x, next.z - luna.z);
    if (apart < 1.1) {
      const aside = (Math.sqrt(1.1 ** 2 - apart ** 2) * 0.8) / length;
      luna = move(luna.x, luna.z, -dz * aside, dx * aside, 0.25);
    }
    const catX = luna.x - base - (this.actors?.luna.x ?? 0.92);
    const catZ = luna.z - (this.actors?.luna.z ?? 1.65);
    this.actors = {
      arda: { x: next.x - stop * gap, z: next.z, yaw },
      luna: { x: luna.x - stop * gap, z: luna.z, yaw: Math.atan2(catX, catZ) },
    };
    if (!this.active) this.settle();
    return { index: stop, flight: next.flight, distance };
  }
}
