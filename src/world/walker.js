import {
  bridgeEntrance,
  clearEdge,
  gap,
  isLeap,
  jumpHeight,
  lane,
  leapPhase,
  leapPeak,
  lunaPeak,
  move,
} from "./navigation.js";

const up = ["arrowup", "w"];
const left = ["arrowleft", "a"];
const down = ["arrowdown", "s"];
const right = ["arrowright", "d"];
const walkKeys = new Set([...up, ...left, ...down, ...right]);
export const isWalkKey = (key) => walkKeys.has(key);
const holdDelay = 150;
const jumpDuration = 640;

// Both renderers use the same world coordinates. Only the marker positions
// and camera target are relative to the island we're currently visiting.
export class Walker {
  held = new Set();
  taps = new Set();
  actors = null;
  trail = [];
  crossing;
  leapDirection = 0;
  rightAt = null;
  jumpTime = null;

  key(key, down, now = performance.now()) {
    // A quick D tap jumps in place. Only a hold starts walking right.
    // Check the deadline on release too, in case no frame ran while held.
    if (key === "d" && down) {
      this.rightAt = now + holdDelay;
      return;
    }
    if (key === "d" && this.rightAt !== null) {
      if (now >= this.rightAt) this.taps.add("d");
      else if (!this.leapDirection) this.jumpTime ??= 0;
      this.rightAt = null;
      return;
    }
    if (key === "jump") {
      if (down && !this.leapDirection) this.jumpTime ??= 0;
      return;
    }
    if (down) {
      this.held.add(key);
      this.taps.add(key);
    } else if (this.held.delete(key) && !this.active) this.settle();
  }

  get active() {
    return (
      this.held.size > 0 ||
      this.taps.size > 0 ||
      this.crossing !== undefined ||
      this.rightAt !== null ||
      this.jumpTime !== null
    );
  }

  get manualPhase() {
    return (this.jumpTime ?? 0) / jumpDuration;
  }

  get crossingPhase() {
    return this.leapDirection ? leapPhase(this.trail.at(-1).x, this.leapDirection) : 0;
  }

  get jumpPhase() {
    if (!this.leapDirection) return this.manualPhase;
    return jumpHeight(this.manualPhase, 1.08) > jumpHeight(this.crossingPhase, leapPeak)
      ? this.manualPhase
      : this.crossingPhase;
  }

  get height() {
    // A player can already be in the air as they reach the takeoff pad.
    return Math.max(jumpHeight(this.manualPhase, 1.08), jumpHeight(this.crossingPhase, leapPeak));
  }

  get lunaHeight() {
    if (!this.leapDirection) return 0;
    return jumpHeight(leapPhase(this.trail[0].x, this.leapDirection), lunaPeak);
  }

  stop(keepKeys = false) {
    if (!keepKeys) {
      this.held.clear();
      this.taps.clear();
      this.rightAt = null;
    }
    // Let an automatic leap finish even if the player releases focus.
    if (!this.leapDirection) this.crossing = undefined;
    this.jumpTime = null;
  }

  reset(continuing = false) {
    this.leapDirection = 0;
    this.stop(continuing);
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
    const index = Math.round(origin.x / gap);
    const side = Math.sign(dx) || 1;
    for (const sign of [side, -side]) {
      const target = move(origin.x, origin.z, sign * 1.22, 0, 0.25);
      // Unlike a boardwalk, the gap past a launch pad has no floor.
      if (isLeap(index, index + sign) && Math.abs(target.x - index * gap) > 4.75) continue;
      if (Math.abs(target.x - origin.x) < 1.1) continue;
      this.actors.luna = { x: arda.x + target.x - origin.x, z: arda.z, yaw: this.yaw };
      this.trail = [target, origin];
      break;
    }
  }

  step(dt, index, cameraYaw = 0.49, now = performance.now()) {
    this.yaw = cameraYaw;
    if (this.rightAt !== null && now >= this.rightAt) {
      this.held.add("d");
      this.rightAt = null;
    }
    if (this.jumpTime !== null) {
      this.jumpTime += Math.min(70, dt);
      if (this.jumpTime >= jumpDuration) this.jumpTime = null;
    }
    // Keep a tap even if the key went down and up between rendered frames.
    // Track keys separately so releasing W while holding ↑ keeps walking.
    const pressed = (keys) => Number(keys.some((key) => this.held.has(key) || this.taps.has(key)));
    let dx = pressed(right) - pressed(left);
    let dz = pressed(down) - pressed(up);
    const elapsed = Math.max(this.taps.size ? 34 : 0, Math.min(70, dt));
    this.taps.clear();
    const base = index * gap;
    const x = base + (this.actors?.arda.x ?? -0.3);
    const z = this.actors?.arda.z ?? lane;
    // Let the player turn back on a boardwalk or steer as soon as the
    // rails are clear. A jump has to finish for both companions first.
    if (this.crossing !== undefined) {
      const reverse = dx * (this.crossing * gap - 0.3 - x) < 0;
      const landed = this.crossing === index && Math.abs(x - base) <= clearEdge && this.lunaHeight === 0;
      if ((reverse && !this.leapDirection) || (landed && (reverse || dz))) {
        this.crossing = undefined;
        this.leapDirection = 0;
      }
    }
    // Keep crossing in world coordinates after the active stop changes
    // halfway across. Steer between the rails, then stop at the new center.
    const crossing = this.crossing;
    if (crossing !== undefined) {
      dx = crossing * gap - 0.3 - x;
      dz = lane - z;
      if (Math.abs(dz) > 0.01) dx = Math.sign(dx) * 0.6;
    }
    const length = Math.hypot(dx, dz);
    if (!length) {
      if (!this.active) this.settle();
      return { index, distance: 0 };
    }
    const speed = Math.min(1, (elapsed * 0.0043) / length);
    const next = move(x, z, dx * speed, dz * speed);
    if (crossing === undefined) {
      this.crossing = bridgeEntrance(index, next.x, next.z, next.x - x);
      if (isLeap(index, this.crossing)) this.leapDirection = this.crossing - index;
    } else if (speed === 1) {
      this.crossing = undefined;
      this.leapDirection = 0;
    }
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
    const catZ = luna.z - (this.actors?.luna.z ?? lane);
    this.actors = {
      arda: { x: next.x - stop * gap, z: next.z, yaw },
      luna: { x: luna.x - stop * gap, z: luna.z, yaw: Math.atan2(catX, catZ) },
    };
    if (!this.active) this.settle();
    return { index: stop, flight: next.flight, distance };
  }
}
