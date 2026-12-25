import {
  bridgeEntrance,
  clearEdge,
  cycle,
  gap,
  isLeap,
  jumpHeight,
  lane,
  leapPhase,
  leapPeak,
  lunaPeak,
  move,
} from "./navigation.js";
import { basket } from "./dimensions.js";

const up = ["arrowup", "w"];
const left = ["arrowleft", "a"];
const down = ["arrowdown", "s"];
const right = ["arrowright", "d"];
const walkKeys = new Set([...up, ...left, ...down, ...right]);
export const isWalkKey = (key) => walkKeys.has(key);
const jumpDuration = 640;
const dock = { x: gap - 2.24, z: 3.14, yaw: Math.PI / 2 };
const hopDuration = 440;

// Both renderers use the same world coordinates. Only the marker positions
// and camera target are relative to the island we're currently visiting.
export class Walker {
  held = new Set();
  taps = new Set();
  actors = null;
  trail = [];
  crossing;
  leapDirection = 0;
  jumpTime = null;
  parked = dock;
  rideDistance = 0;
  hop = null;

  get riding() {
    return !this.parked;
  }

  get bikeAction() {
    if (!this.actors || this.crossing !== undefined || this.jumpTime !== null || this.hop) return;
    const { x, z } = this.trail.at(-1);
    if (Math.abs(this.actors.arda.x) > clearEdge + 1e-8) return;
    if (this.riding) return "Dismount";
    if (Math.hypot(x - this.parked.x, z - this.parked.z) < 1.7) return "Ride MyRadl";
  }

  ride(x, z, yaw, index) {
    this.parked = null;
    this.trail = [{ x, z }];
    const arda = { x: x - index * gap, z, yaw };
    const luna = { x: arda.x + basket.z * Math.sin(yaw), z: z + basket.z * Math.cos(yaw), yaw };
    this.actors = { arda, luna };
  }

  toggleBike(index, animate) {
    if (!this.bikeAction) return;
    const base = index * gap;
    const { arda } = this.actors;
    if (animate) this.hop = { from: this.actors, base, time: 0, bike: this.parked };
    if (this.parked) {
      // Pull out of the bay between the flower beds into the clear lane.
      const { x, z, yaw } = this.parked;
      this.ride(x, this.parked === dock ? lane : z, yaw, index);
    } else {
      const { x, z } = this.trail.at(-1);
      this.parked = { x, z, yaw: arda.yaw };
      // Step off on the clearer side, keeping both feet on this island.
      const sin = Math.sin(arda.yaw);
      const cos = Math.cos(arda.yaw);
      let landing = { x, z };
      for (const [dx, dz] of [
        [cos, -sin],
        [-cos, sin],
        [-sin, -cos],
        [sin, cos],
      ]) {
        const p = move(x, z, dx * 0.9, dz * 0.9);
        if (Math.abs(p.x - base) > clearEdge + 1e-8) continue;
        if (Math.hypot(p.x - x, p.z - z) > Math.hypot(landing.x - x, landing.z - z)) landing = p;
        if (Math.hypot(landing.x - x, landing.z - z) > 0.76) break;
      }
      this.trail = [landing];
      this.actors = {
        arda: { x: landing.x - base, z: landing.z, yaw: this.yaw },
        luna: { x: landing.x - base, z: landing.z, yaw: this.yaw },
      };
      this.settle();
    }
  }

  get hopPhase() {
    return this.hop ? this.hop.time / hopDuration : 1;
  }

  // Input and collision checks use the destination, so the player can
  // steer as soon as Luna starts her hop, even across a stop boundary.
  get displayActors() {
    if (!this.hop) return this.actors;
    const { arda, luna } = this.actors;
    const { from, base } = this.hop;
    const t = this.hopPhase;
    const dx = base + arda.x - this.trail.at(-1).x;
    function approach(start, end, amount) {
      return {
        x: (start.x + dx) * (1 - amount) + end.x * amount,
        z: start.z * (1 - amount) + end.z * amount,
        yaw: end.yaw,
      };
    }
    return {
      arda: approach(from.arda, arda, Math.min(1, t * 1.5)),
      luna: approach(from.luna, luna, t),
    };
  }

  key(key, down) {
    if (key === "jump") {
      // Accept another press at touchdown, even while the knees are unbending.
      if (down && !this.leapDirection && this.height === 0) this.jumpTime = 0;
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
      this.hop !== null ||
      this.crossing !== undefined ||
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
    if (this.hop) {
      const t = this.hopPhase;
      return basket.y * (this.riding ? t : 1 - t) + 3.2 * t * (1 - t) + this.height;
    }
    if (this.riding) return basket.y + this.height;
    if (!this.leapDirection) return 0;
    return jumpHeight(leapPhase(this.trail[0].x, this.leapDirection), lunaPeak);
  }

  stop(keepKeys = false) {
    if (!keepKeys) {
      this.held.clear();
      this.taps.clear();
    }
    // Let an automatic leap finish even if the player releases focus.
    if (!this.leapDirection) this.crossing = undefined;
    this.jumpTime = null;
    this.hop = null;
  }

  reset(continuing = false, destination) {
    this.leapDirection = 0;
    this.stop(continuing);
    this.actors = null;
    this.trail = [];
    if (this.riding && destination !== undefined) {
      this.ride(destination * gap - 0.3, lane, Math.PI / 2, destination);
    } else {
      this.parked = dock;
      this.rideDistance = 0;
    }
  }

  // If a quick turn leaves Luna behind Arda's feet, let her stand beside
  // him on whichever side has room. Keep both companions easy to select.
  settle() {
    if (!this.actors || this.riding) return;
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
      return;
    }
    // In a narrow aisle there may only be space ahead or behind the bike.
    if (this.trail.length === 1) {
      for (const sign of [1, -1]) {
        const target = move(origin.x, origin.z, 0, sign * 1.22, 0.25);
        if (Math.abs(target.z - origin.z) < 0.8) continue;
        this.actors.luna = { x: arda.x, z: target.z, yaw: this.yaw };
        this.trail = [target, origin];
        break;
      }
    }
  }

  step(dt, index, cameraYaw = 0.49) {
    this.yaw = cameraYaw;
    if (this.hop) {
      this.hop.time += Math.min(70, dt);
      if (this.hop.time >= hopDuration) this.hop = null;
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
      const landed =
        this.crossing === index &&
        Math.abs(x - base) <= clearEdge &&
        (this.riding ? this.height : this.lunaHeight) === 0;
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
    const speed = Math.min(1, (elapsed * (this.riding ? 0.0075 : 0.0043)) / length);
    const advance = this.riding && crossing === undefined ? cycle : move;
    const next = advance(x, z, dx * speed, dz * speed);
    if (this.parked === dock && Math.abs(next.x - dock.x) < 1) {
      next.z = Math.min(next.z, dock.z - 0.65);
    }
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
    if (this.riding) {
      this.rideDistance += distance;
      const facing = distance > 1e-8 ? Math.atan2(next.x - x, next.z - z) : this.actors.arda.yaw;
      this.ride(next.x, next.z, facing, stop);
      return { index: stop, flight: next.flight, distance };
    }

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
