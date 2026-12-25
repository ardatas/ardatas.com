import { blendView, endScene, landing, landingDuration, smooth } from "./cinema.js";
import { paintSky, paintBurst } from "./sky.js";

const clamp = (x) => Math.max(0, Math.min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
// The pop at 0.12, the sweep at 0.59 and the footstep at 1.32
// are timed relative to takeoff, including when a tap cuts the greeting short.
const greetingTime = 2.2;
const touchdown = 1.32;
const duration = touchdown + landingDuration;

export function createIntro() {
  const sky = document.getElementById("sky");
  const title = document.querySelector("#hero h1");
  const image = document.getElementById("greeting");
  const blast = document.getElementById("blast");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let start,
    dropAt,
    live = false;
  let audio, buffer, source;
  function prepareSound() {
    if (audio || !window.AudioContext) return;
    try {
      audio = new AudioContext();
      fetch("/world/arrival.mp3")
        .then((response) => response.arrayBuffer())
        .then((bytes) => audio.decodeAudioData(bytes))
        .then((clip) => {
          buffer = clip;
        })
        .catch(() => {}); // The map still works offline or without an MP3 decoder.
    } catch {
      /* Audio may be disabled on this device. */
    }
  }
  function cue(t) {
    if (source || !buffer || audio.state !== "running" || t < -0.06 || t >= buffer.duration) return;
    // Play the decoded recording once, joining in sync on a late tap.
    source = audio.createBufferSource();
    source.buffer = buffer;
    source.connect(audio.destination);
    source.start(audio.currentTime + Math.max(0, -t), Math.max(0, t));
  }
  function finish() {
    live = false;
    endScene();
    delete document.body.dataset.intro;
    source?.stop();
    source = undefined;
    // Discard the backing stores after the landing, including on mobile.
    sky.width = blast.width = 0;
  }
  function drop() {
    if (!live) return;
    const now = performance.now() / 1000;
    start ??= now;
    if (dropAt === undefined || now < dropAt) dropAt = now;
    document.body.dataset.intro = "drop";
    audio
      ?.resume()
      .then(() => {
        if (live) cue(performance.now() / 1000 - dropAt);
      })
      .catch(() => {});
  }
  document.getElementById("drop").onclick = drop;
  return {
    get active() {
      return live;
    },
    begin(replay = false) {
      live = true;
      if (!image.src) image.src = "/world/hero.webp";
      start = dropAt = undefined;
      document.body.dataset.intro = "loading";
      title.style.transform = "";
      title.style.opacity = "";
      image.style.cssText = "";
      image.hidden = false;
      sky.style.opacity = "";
      prepareSound();
      if (replay) audio?.resume().catch(() => {});
    },
    finish,
    drop,
    frame(timestamp, width, height, flat = false) {
      if (!live) return;
      const now = timestamp / 1000;
      if (start === undefined) {
        start = now;
        document.body.dataset.intro = "ready";
      } else {
        // Count the greeting from the first painted frame. Initial WebGL
        // setup can take longer than the whole greeting on slow devices.
        dropAt ??= now + greetingTime;
      }
      const t = dropAt === undefined ? -greetingTime : now - dropAt;
      if (t >= duration || reduced.matches) {
        finish();
        return;
      }
      if (t >= 0 && document.body.dataset.intro !== "drop") document.body.dataset.intro = "drop";
      cue(t);
      const clock = now - start;
      const launch = smooth(0.18, 0.4, t);
      const dive = clamp((t - 0.36) / (touchdown - 0.36));
      const impact = t - touchdown;
      const reveal = smooth(0.83, 1.31, t);
      const center = 0.615 + 0.006 * Math.sin(clock * 3.1);
      const size = Math.min(0.54 * height, 0.92 * width);
      const shot = {
        clock,
        t,
        launch,
        dive,
        impact,
        reveal,
        center,
        size,
        arrival: landing(impact, width, height),
      };
      const exit = smooth(0.06, 0.45, t);
      title.style.transform =
        "translateY(" + -47 * exit + "vh) scale(" + (1 + 0.055 * Math.sin(exit * Math.PI)) + ")";
      title.style.opacity = 1 - exit;
      image.hidden = !flat;
      paintSky(sky, shot, width, height);
      return shot;
    },
    effects(shot, w, h, x, y, unit) {
      paintBurst(blast, shot, w, h, x, y, unit);
    },
    // The fallback follows the exact same beats. Its destination is the
    // avatar's projected ground point on the already-rendered Istanbul tile.
    still(shot, layer, x, y, unit) {
      const { t, launch, dive, impact, size, center } = shot;
      const h = innerHeight,
        w = innerWidth;
      const approach = smooth(0.67, touchdown, t);
      const zoom = mix(size, 3.2 * unit, approach);
      const pos =
        mix(center * h - 0.12 * h * launch, y - 1.24 * unit, approach) - h * 0.1 * Math.sin(dive * Math.PI);
      const spin = 360 * smooth(0.28, 1.21, t);
      image.style.width = zoom + "px";
      image.style.left = mix(w * 0.5, x, approach) + "px";
      image.style.top = pos + "px";
      image.style.transform = "rotateY(" + spin + "deg)";
      image.hidden = impact >= 0;
      const offset = h * (1 - smooth(0.79, touchdown, t));
      layer.style.transform = "translateY(" + offset + "px)";
      const feet = impact < 0 ? pos + zoom * 0.39 : y;
      paintBurst(blast, shot, w, h, mix(w * 0.5, x, approach), feet, zoom / 3.2);
    },
  };
}

// Dolly down with the character, tip the lens toward Istanbul during the
// dive, then absorb the stop and ease back to the normal map projection.
export function followDrop(shot, target, height) {
  const { t, dive, impact, size, center } = shot;
  const jump = clamp((t - 0.13) / 0.48);
  const hop = 4 * jump * (1 - jump);
  const wide = smooth(0.27, 0.93, t);
  const catchUp = smooth(0.96, 1.38, t);
  const settle = smooth(0.01, 0.86, impact);
  const street = blendView(target, shot.arrival.lens, 1 - shot.arrival.settle);
  const landing = Math.max(0, impact);
  const shake = Math.exp(-landing * 10) * Math.sin(landing * 49);
  const air = 17 * (1 - dive * dive) + hop * 0.84;
  shot.air = air;
  shot.pose = {
    wave: 1 - smooth(-0.04, 0.17, t),
    fall: smooth(0.14, 0.36, t) * (1 - smooth(1.25, 1.42, t)),
    crouch:
      smooth(0.0, 0.11, t) * (1 - smooth(0.11, 0.23, t)) * 0.82 +
      smooth(1.29, 1.39, t) * (1 - smooth(1.39, 1.67, t)),
  };
  shot.spin = 2 * Math.PI * smooth(0.28, 1.16, t);
  const bank = Math.sin(dive * Math.PI);
  const held = mix((3.2 * height) / size, 10.6, wide);
  const lens = mix(held, 6.35, catchUp);
  return {
    ...target,
    h: mix(lens + 0.24 * shake, street.h, settle),
    yaw: mix(0.55 + 0.6 * bank - 0.13 * catchUp, street.yaw, settle),
    pitch: mix(0.12 + 0.46 * wide + 0.37 * bank, street.pitch, settle),
    x: mix(-0.3 + 0.04 * shake, street.x, settle),
    z: mix(1.65, street.z, settle),
    y: mix(air - 0.74 * hop + 1.276 - 0.11 * shake, street.y, settle),
    offset: mix(0.063 * bank * Math.sin(dive * 5), street.offset, settle),
    lift: mix(mix(0.5 - center, 0.17, wide) - 0.19 * catchUp, street.lift, settle),
  };
}
