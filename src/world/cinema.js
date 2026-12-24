import "./cinema.css";
import { paintHorizon } from "./horizon.js";

const horizon = document.getElementById("horizon");
const bars = document.getElementById("cinema");
const captionBox = document.getElementById("location");
const route = document.getElementById("route");
const flyby = new Audio("/world/flyby.mp3");
flyby.preload = "none";

export const flightDuration = 5800;
export const landingDuration = 2.64;

const mix = (a, b, t) => a + (b - a) * t;
export function smooth(start, end, t) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

function show(city, pan, altitude, opacity, caption) {
  if (bars.hidden) {
    document.body.dataset.film = document.body.dataset.intro ? "landing" : "flight";
    bars.hidden = horizon.hidden = false;
  }
  if (captionBox.dataset.city !== city) {
    const home = city === "munich";
    captionBox.dataset.city = city;
    captionBox.firstElementChild.textContent = home ? "Munich" : "Istanbul";
    captionBox.lastElementChild.textContent = home
      ? "Technical University of Munich"
      : "İstanbul Erkek Lisesi";
  }
  horizon.style.opacity = bars.style.opacity = route.style.opacity = opacity;
  captionBox.style.opacity = caption;
  captionBox.style.translate = "0 " + 14 * (1 - caption) + "px";
  paintHorizon(horizon, innerWidth, innerHeight, city, pan, altitude);
}

export function endScene() {
  flyby.pause();
  if (bars.hidden) return;
  delete document.body.dataset.film;
  bars.hidden = horizon.hidden = true;
  horizon.width = 0;
  route.style.opacity = "";
}

export function takeOff() {
  flyby.currentTime = 0;
  // A wheel gesture may not unlock playback. The flight is also playable silently.
  flyby.play().catch(() => {});
}

// Look along the waterfront or across campus at street level. A slow
// sideways track reveals the facade, then a crane up returns to map scale.
function street(progress, width, height) {
  return {
    x: mix(0.06, 0.39, progress),
    y: mix(2.24, 2.01, progress),
    z: 0.32,
    h: Math.max(9.95 + 1.14 * progress, (10.35 * height) / width),
    pitch: mix(0.11, 0.235, progress),
    yaw: mix(-0.2, 0.23, progress),
    offset: width / height > 1.24 ? 0.087 : 0,
    lift: -0.003,
  };
}

export function blendView(from, to, t) {
  const view = { ...from };
  for (const key in to) view[key] = mix(from[key], to[key], t);
  return view;
}

export function landing(impact, width, height) {
  const track = smooth(-0.06, landingDuration, impact);
  const settle = smooth(1.74, landingDuration, impact);
  if (impact > -0.5) {
    show(
      "istanbul",
      -0.52 + track,
      0,
      smooth(-0.5, -0.08, impact) * (1 - smooth(1.94, landingDuration, impact)),
      smooth(0.15, 0.52, impact) * (1 - smooth(1.69, 2.1, impact)),
    );
  }
  return { lens: street(track, width, height), settle };
}

// All motion is sampled from one clock, including the projected route.
// Lock onto the plane as it climbs, cross the wing at cruising height,
// then ease into the destination shot while the jet is still descending.
export function flightShot(p, direction, width, height, from, to) {
  const travel = smooth(0.02, 0.68, p);
  const lift = smooth(0.04, 0.31, p) * (1 - smooth(0.45, 0.68, p));
  const board = smooth(0, 0.105, p) * (1 - smooth(0.59, 0.68, p));
  const track = smooth(0.6, 1, p);
  const arrival = street(track, width, height);
  const orbit = smooth(0.13, 0.58, p);
  const cruise = {
    x: 0,
    y: 1.25,
    z: 1.65,
    h: Math.max(6.3, (6.55 * height) / width),
    yaw: direction * mix(-0.68, 0.92, orbit),
    pitch: 0.24 + 0.29 * Math.sin(orbit * Math.PI),
    offset: -direction * 0.04,
    lift: 0,
    turn: 0,
    seated: 0,
  };
  const climb = blendView(from, cruise, smooth(0, 0.28, p));
  const descent = blendView(climb, arrival, smooth(0.46, 0.69, p));
  const view = blendView(descent, to, smooth(0.85, 1, p));
  // Change skylines at cruising altitude, where both skies are identical.
  const destination = direction > 0 ? 1 : 0;
  const cityIndex = p < 0.38 ? 1 - destination : destination;
  show(
    cityIndex === 0 ? "istanbul" : "munich",
    direction * (1.8 * travel + 0.2 * track - 1),
    lift,
    smooth(0, 0.09, p) * (1 - smooth(0.89, 1, p)),
    smooth(0.64, 0.71, p) * (1 - smooth(0.85, 0.93, p)),
  );
  return {
    view,
    travel,
    lift,
    board,
    orbit,
    cityIndex,
    framing: smooth(0, 0.082, p) * (1 - smooth(0.85, 1, p)),
  };
}
