import "./world/world.css";
import "./world/computer.css";
import "./world/lab-screen.css";
import "./world/intro.css";
import "./world/cinema.css";
import { createIntro } from "./world/intro.js";
import { ardaHeight } from "./world/dimensions.js";
import { gap } from "./world/navigation.js";
import { isWalkKey } from "./world/walker.js";
import { isFlight, stops, pages } from "./world/stops.js";
import { createStillScene } from "./world/view.js";

const el = (id) => document.getElementById(id);
const canvas = el("world");
let createScene = createStillScene;
if (canvas.dataset.webgl) {
  try {
    ({ createScene } = await import("./world/scene.js"));
  } catch (error) {
    console.warn("3D map unavailable", error);
  }
}
const stage = el("stage");
const markers = el("markers");
const route = el("route");
const minimap = el("minimap");
const panel = document.querySelector("dialog");
const intro = createIntro();
const body = el("content");
const pad = (n) => String(n).padStart(2, "0");
const last = stops.length - 1;
const shortcuts = [
  ["GrokBot", "/world/apps/bot.webp", "https://x.ai/bot"],
  ["Grok Build", "/world/apps/build.webp", "https://x.ai/build"],
  ["T3", "/world/apps/t3.webp", "https://t3.tools/"],
  ["Hark", "/world/apps/hark.webp", "https://hark.com/"],
  ["ChatGPT Pro", "/macbook/icons/chatgpt.webp", "https://chatgpt.com/"],
  ["Claude", "/world/apps/claude.webp", "https://claude.ai/"],
  ["Mistral Vibe", "/world/apps/vibe.webp", "https://mistral.ai/products/vibe/"],
  ["Google AI Pro", "/world/apps/google.svg", "https://one.google.com/about/google-ai-plans/"],
  ["Kirocrew", "/world/apps/crew.webp", "https://kiro.dev/crew/"],
  ["Zed", "/macbook/icons/zed.webp", "https://zed.dev/"],
];
let current = 0;
let pins = [];
let objects = [];
let scene;
let opened;
let opener;

function node(parent, tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.append(element);
  return element;
}

function webLink(parent, href, label = "", className = "") {
  const link = node(parent, "a", label, className);
  link.href = href;
  if (link.protocol === "https:" || link.protocol === "http:") {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function visit(i) {
  // A second selection in transit immediately lands on the requested stop.
  go(i, scene.traveling);
}

const destinations = stops.map(({ title, id }, i) => {
  const button = node(minimap, "button");
  button.setAttribute("aria-label", "Travel to " + title);
  const img = node(button, "img");
  img.fetchPriority = "low";
  img.src = "/world/minimap/" + id + ".webp";
  img.alt = "";
  img.draggable = false;
  node(button, "span", title);
  button.onclick = () => visit(i);
  return button;
});
const locator = node(minimap, "i");
let hover;
function preview(i) {
  if (hover === i) return;
  destinations[hover]?.classList.remove("pointed");
  hover = i;
  destinations[i]?.classList.add("pointed");
  stage.classList.toggle("pointed", i !== undefined);
}

function clearPanel() {
  // Don't expose the previous projection while the camera leaves a close-up.
  markers.classList.add("returning");
  document.body.removeAttribute("data-panel");
  panel.close();
  opened = null;
  opener?.focus({ preventScroll: true });
  opener = null;
  scene?.focus(null);
  scene?.overview(false);
}

// The desk and the island stories share a reader and keep their own return point.
function read(slug) {
  const source = opened;
  const file = el("files").content.querySelector('[data-slug="' + slug + '"]');
  const heading = node(body, "h2", file.querySelector("summary").textContent);
  heading.id = "heading";
  body.replaceChildren(heading);
  body.append(file.querySelector("template").content.cloneNode(true));
  const back = node(body, "button", "← " + (source === "files" ? "All projects" : pages[source][0]), "return");
  body.prepend(back);
  document.body.dataset.panel = "reader";
  el("close").setAttribute("aria-label", "Close");
  el("subtitle").textContent = "~/Projects/" + slug + ".md";
  back.onclick = () => {
    show(source);
    if (source === "files") {
      const selected = body.querySelector('[data-slug="' + slug + '"]');
      selected.open = true;
      selected.querySelector("summary").focus();
    } else {
      body.querySelector('[data-project="' + slug + '"]').focus();
    }
  };
  back.focus({ preventScroll: true });
  body.scrollTop = 0;
}

function show(id, point) {
  if (!scene) return;
  if (scene.traveling) skipScene();
  scene.stopWalking();
  if (!panel.open) opener = document.activeElement;
  const stop = stops[current];
  const station = stop.station?.id === id ? stop.station : null;
  const mode =
    { map: "map", help: "help", files: "computer", lounge: "lounge", award: "demo" }[id] ??
    (station ? "tools" : "story");
  document.body.dataset.panel = mode;
  el("close").setAttribute("aria-label", station ? "Stand up" : "Close");
  body.replaceChildren();
  opened = id;
  const location = stop.spots.find(([target]) => target === (id === "mercatum" ? "award" : id));
  const actor = id === "luna" ? "luna" : id === "about" ? "arda" : id === "pack" ? "pack" : null;
  const companion = pins.at(actor === "luna" ? -1 : -2);
  point = stop.focus?.[id] ??
    point ??
    location?.slice(2) ?? [
      companion.x,
      actor === "luna" ? 0.57 + (companion.lift ?? 0) : ardaHeight * 0.58,
      companion.z,
    ];
  scene.overview(id === "map");
  const spans = {
    luna: 2.9,
    about: 4.7,
    pack: 3.6,
    gear: 4.6,
    school: 6.7,
    devices: 4.35,
    files: 4,
    posts: 3.8,
    vlogs: 3.9,
  };
  const span = spans[id] ?? (id === "contact" && location ? 3.65 : 6.25);
  scene.focus(
    mode === "help" || mode === "map"
      ? null
      : { id, point, span, actor, station, center: mode === "computer" },
  );
  el("subtitle").textContent = stop.title + "  /  " + stop.category;
  const heading = node(body, "h2");
  heading.id = "heading";
  if (id === "lounge") {
    heading.textContent = "Watching TV at Uhrwerk.AI";
  } else if (id === "datasets") {
    heading.textContent = "TUM AIS";
    const [title, , overview] = pages.research;
    const screen = node(body, "div", "", "lab-screen");
    const text = node(screen, "div");
    node(text, "h3", title);
    node(text, "p", overview);
    const lab = node(screen, "img");
    lab.src = "/world/research.webp";
    lab.alt = "";
  } else if (id === "award") {
    el("subtitle").textContent = "TBC  /  3rd place";
    heading.textContent = "MercaTUM";
    // The demo host disallows framing. Keep the preview local and let
    // visitors launch the real marketplace in its own browsing context.
    const demo = webLink(body, "https://mercatum-ai.vercel.app/", "", "demo-screen");
    demo.setAttribute("aria-label", "Open MercaTUM demo in a new tab");
    const preview = node(demo, "img");
    preview.src = "/world/mercatum.webp";
    preview.alt = "MercaTUM marketplace preview showing available AI subscriptions";
    node(demo, "span", "Open live demo\u00a0↗");
    node(body, "button", "About the project", "demo-info").onclick = () => show("mercatum");
  } else if (id === "tools") {
    heading.textContent = "My AI tools";
    const desktop = node(body, "nav", "", "shortcuts");
    desktop.style.backgroundImage = 'url("/world/alpine-night.svg")';
    desktop.setAttribute("aria-label", "AI tools");
    for (const [name, icon, href] of shortcuts) {
      const link = webLink(desktop, href);
      link.title = "Open " + name + " in a new tab";
      const img = node(link, "img");
      img.src = icon;
      img.alt = "";
      node(link, "span", name);
    }
  } else if (id === "map") {
    el("subtitle").textContent = stop.title + " · " + stop.category;
    heading.textContent = "World map";
    const list = node(body, "div", "", "places");
    stops.forEach(({ title, id, category }, i) => {
      const button = node(list, "button");
      button.setAttribute("aria-current", String(i === current));
      const img = node(button, "img");
      img.alt = "";
      img.src = "/world/" + id + ".webp";
      node(button, "small", pad(i + 1) + " · " + category);
      node(button, "span", title);
      button.onclick = () => go(i, true);
    });
  } else if (id === "help") {
    el("subtitle").textContent = "Game controls";
    heading.textContent = "How to explore";
    for (const [a, b] of [
      [
        "Walk",
        "Hold WASD or the arrow keys to walk. Combine two directions to walk diagonally. Tap Walk for on-screen controls.",
      ],
      ["Jump", "Press Space or tap Jump. You can jump in place or while walking."],
      [
        "Ride MyRadl",
        "Walk left to the blue bike by the flowers at TUM in Munich. Press E or tap Ride MyRadl and Luna will hop into the basket. Use the same movement controls to ride. Stop on an island and press E or tap Dismount to park.",
      ],
      [
        "Travel",
        "Step onto a bridge to walk across, a striped runway to fly or the arrows by the studio to jump to the trail. You can also scroll, swipe vertically, tap a nearby island or use Page Up and Page Down. Press Esc to skip a scene.",
      ],
      [
        "Look around",
        (scene.still ? "This device is showing still views. " : "Drag sideways to rotate. ") +
          "Pinch or press + and − to zoom. R returns you to the center of the island.",
      ],
      ["Inspect", "Select the speech bubble, Luna or any blue marker. Press Esc to return."],
      [
        "Sit down",
        "Walk up to the AIS computer, the couch at Uhrwerk.AI or my laptop. Choose Sit down or press E. Press Esc to stand up.",
      ],
      [
        "Choose a stop",
        "Choose any island on the route at the top. Press M for the full map or use the number keys 1–8.",
      ],
    ]) {
      node(body, "h3", a);
      node(body, "p", b);
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const replay = node(body, "button", "Replay intro with sound");
      replay.id = "replay";
      replay.onclick = () => {
        clearPanel();
        intro.begin(true);
        go(0, true);
      };
    }
  } else if (id === "files") {
    el("subtitle").textContent = "Arda’s laptop";
    heading.textContent = "~/Projects";
    body.append(el("files").content.cloneNode(true));
    for (const button of body.querySelectorAll(".read")) {
      button.onclick = () => read(button.closest("details").dataset.slug);
    }
  } else {
    const [title, first, second, links = []] = pages[id];
    if (actor || id === "contact") el("subtitle").textContent = actor ? "Travel companion" : "Contacts";
    if (id === "about") el("subtitle").textContent = "Munich, Germany";
    if (id === "pack") el("subtitle").textContent = "Trail gear";
    heading.textContent = title;
    for (const p of [first, second]) if (p) node(body, "p", p);
    const actions = node(body, "div", "", "actions");
    for (const [label, href] of links) {
      if (href === "@" + stop.id) continue;
      const project = href.startsWith("project:") && href.slice("project:".length);
      const local = project || href.startsWith("#") || href.startsWith("@");
      const entry = local ? node(actions, "button", label) : webLink(actions, href, label);
      entry.setAttribute("aria-label", label);
      if (project) {
        entry.dataset.project = project;
        entry.onclick = () => read(project);
      } else if (href.startsWith("#")) entry.onclick = () => show(href.slice(1));
      else if (href.startsWith("@")) entry.onclick = () => go(indexOf(href.slice(1)));
    }
  }
  if (!panel.open) panel.showModal();
  body.scrollTop = 0;
  el("close").focus({ preventScroll: true });
}
el("close").onclick = clearPanel;
panel.oncancel = (e) => {
  e.preventDefault();
  clearPanel();
};
panel.onclick = (e) => {
  const r = panel.getBoundingClientRect();
  if (
    e.target === panel &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    clearPanel();
};
el("map").onclick = () => show("map");
el("help").onclick = el("hint").onclick = () => show("help");
el("contact").onclick = () => show("contact");
el("plus").onclick = () => scene.zoom(1.22);
el("minus").onclick = () => scene.zoom(1 / 1.22);
el("reset").onclick = () => scene.reset();
function skipScene() {
  if (intro.active) intro.finish();
  go(current, true, false);
}
el("skip").onclick = skipScene;
el("next").onclick = () => go(current === last ? 0 : current + 1);
el("back").onclick = () => go(current - 1);

const padControls = el("pad");
function togglePad(open) {
  // Pointer capture releases the arrows. Closing the pad mid-bridge should
  // leave the automatic walk (or a jump in progress) alone.
  padControls.hidden = !open;
  el("walk").setAttribute("aria-expanded", String(open));
  (open ? padControls.firstElementChild : el("walk")).focus({ preventScroll: true });
}
el("walk").onclick = () => togglePad(true);
el("done").onclick = () => togglePad(false);
el("jump").onclick = el("jump-key").onclick = () => scene.key("jump", true);
for (const button of padControls.querySelectorAll("[data-key]")) {
  const key = button.dataset.key;
  button.onpointerdown = (event) => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    scene.key(key, true);
  };
  button.onlostpointercapture = () => scene.key(key, false);
  button.onclick = (event) => {
    // Keyboard and assistive activation have no preceding pointer events.
    if (event.detail === 0) {
      scene.key(key, true);
      scene.key(key, false);
    }
  };
}

function pin(id, label, x, y, z, style = "spot") {
  const button = node(markers, "button", style === "speech" ? label : "", style);
  button.setAttribute("aria-label", label);
  button.setAttribute("aria-haspopup", "dialog");
  if (style === "spot") {
    const tip = node(button, "span", label);
    const fit = () => {
      const { x, width } = button.getBoundingClientRect();
      const center = x + width / 2;
      const pad = tip.offsetWidth / 2 + 8;
      tip.style.translate = Math.max(pad - center, Math.min(0, innerWidth - pad - center)) + "px";
    };
    button.onpointerenter = button.onfocus = fit;
  }
  button.onclick = () => {
    if (button.id === "bike") scene.toggleBike();
    else show(button.id === "sit" ? stops[current].station.id : id, style === "spot" ? [x, y, z] : undefined);
  };
  return { button, x, y, z };
}

// Keep each pin on the same side of nearby controls as the camera moves.
// The nearest open point is either the anchor, an edge or a corner of
// the exclusion rectangles. Sliding along those edges avoids snapping
// between discrete radial slots on tiny changes in zoom.
function fitMarker(pin, x, y, occupied) {
  const prior = pin.offset;
  const reach = 72;
  const left = Math.max(23, x - reach);
  const right = Math.min(innerWidth - 23, x + reach);
  const top = Math.max(84, y - reach);
  const bottom = Math.min(innerHeight - 60, y + reach);
  if (left > right || top > bottom) return;
  const blockers = occupied.filter(
    (r) => r.right > left && r.left < right && r.bottom > top && r.top < bottom,
  );
  // Follow the model immediately. Relax the extra clearance toward zero
  // gradually, so leaving an obstacle doesn't fling the pin back.
  const movement = prior ? Math.hypot(x - prior.anchorX, y - prior.anchorY) : 0;
  // Large cuts (reset, resize, instant zoom) need a fresh placement.
  if (movement > 20) {
    pin.dx = pin.dy = undefined;
  }
  const relax = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - movement);
  const aimX = prior && movement <= 20 ? x + relax(prior.x) : x;
  const aimY = prior && movement <= 20 ? y + relax(prior.y) : y;
  const xs = [Math.min(right, Math.max(left, aimX))];
  const ys = [Math.min(bottom, Math.max(top, aimY))];
  for (const r of blockers) {
    if (r.left >= left && r.left <= right) xs.push(r.left);
    if (r.right >= left && r.right <= right) xs.push(r.right);
    if (r.top >= top && r.top <= bottom) ys.push(r.top);
    if (r.bottom >= top && r.bottom <= bottom) ys.push(r.bottom);
  }
  let best,
    score = Infinity;
  for (const px of xs) {
    for (const py of ys) {
      const cost = (px - aimX) ** 2 + (py - aimY) ** 2;
      if (cost >= score) continue;
      if (blockers.some((r) => px > r.left && px < r.right && py > r.top && py < r.bottom)) continue;
      best = [px, py];
      score = cost;
    }
  }
  if (best) pin.offset = { x: best[0] - x, y: best[1] - y, anchorX: x, anchorY: y };
  return best;
}

// Only the extra clearance is eased. The underlying point stays locked to
// the 3D object even when the camera moves quickly. A newly blocked corner
// can require moving to another edge without a continuous path between them.
function slidePin(pin) {
  pin.frame = null;
  if (!pin.offset || !pin.button.isConnected) return;
  const { x, y } = pin.offset;
  const now = performance.now();
  const dx = x - (pin.dx ?? x),
    dy = y - (pin.dy ?? y);
  const distance = Math.hypot(dx, dy);
  const limit = 0.22 * Math.min(now - (pin.last ?? now), 70);
  if (distance > limit && !pin.button.hidden) {
    const rate = limit / distance;
    pin.dx += dx * rate;
    pin.dy += dy * rate;
    pin.frame = requestAnimationFrame(() => slidePin(pin));
  } else {
    pin.dx = x;
    pin.dy = y;
  }
  pin.last = now;
  pin.button.style.translate = Math.round(pin.dx) + "px " + Math.round(pin.dy) + "px";
}

const controls = document.querySelectorAll(
  ".tools, .brand, header nav, #minimap, .step, .place, .hint, #pad",
);

function place(project, traveling, h, flight, position, walker, settling) {
  const { displayActors: actors, active: walking, height } = walker;
  el("boot").hidden = true;
  document.querySelector(".hud").hidden = false;
  minimap.hidden = false;
  const progress = actors ? Math.min(last, Math.max(0, position + (actors.arda.x + 0.3) / gap)) : position;
  locator.style.left = (100 * (progress + 0.5)) / stops.length + "%";
  if (flight) {
    route.hidden = false;
    route.style.setProperty("--flown", flight.travel * 100 + "%");
  } else if (!route.hidden) {
    route.hidden = true;
  }
  markers.hidden = traveling;
  if (traveling || opened) {
    preview();
    return;
  }
  if (markers.classList.contains("returning")) {
    if (settling && !walking) return;
    markers.classList.remove("returning");
  }
  const unit = innerHeight / h;
  // The models themselves are tappable even when a nearby control has
  // pushed their blue marker aside. Store screen coordinates after orbit.
  objects = (stops[current].objects ?? []).map(([id, x, y, z, rx, ry]) => {
    const [cx, cy] = project(x, y, z);
    return { id, cx, cy, w: Math.max(19, rx * unit), h: Math.max(19, ry * unit) };
  });
  for (const pin of [pins[0], pins.at(-2), pins.at(-1)]) {
    const cat = pin.button.id === "luna";
    const actor = cat ? actors?.luna : actors?.arda;
    pin.x = actor?.x ?? (cat ? 0.92 : -0.3);
    pin.z = actor?.z ?? 1.65;
  }
  const speechButton = pins[0].button;
  // The speech bubble is also the touch target for the current E action.
  const stop = stops[current];
  const station = stop.station;
  const approach = station?.approach ?? station?.seat;
  const nearSeat =
    !!station &&
    !walker.riding &&
    walker.crossing === undefined &&
    !walker.jumpPhase &&
    Math.hypot(pins[0].x - approach.x, pins[0].z - approach.z) < station.reach;
  const bikeAction = nearSeat ? undefined : walker.bikeAction;
  const action = bikeAction ? "bike" : nearSeat ? "sit" : "";
  const label = bikeAction ?? (nearSeat ? "Sit down" : stop.label);
  if (speechButton.id !== action || speechButton.ariaLabel !== label) {
    speechButton.id = action;
    speechButton.textContent = label;
    speechButton.setAttribute("aria-label", speechButton.textContent);
    speechButton.setAttribute("aria-haspopup", bikeAction ? "false" : "dialog");
    if (action) {
      speechButton.setAttribute("aria-keyshortcuts", "E");
      node(speechButton, "kbd", "E");
    } else speechButton.removeAttribute("aria-keyshortcuts");
  }
  // Retain the space above Arda while walking so pins don't jump into
  // the bubble and then out again the moment the user releases the key.
  speechButton.classList.toggle("walking", !!walking && (!action || walker.riding));
  speechButton.hidden = false;
  const speechWidth = speechButton.offsetWidth;
  const speechHeight = speechButton.offsetHeight;
  const [headX, tipY] = project(pins[0].x, pins[0].y + (walker.riding ? 0.14 : 0), pins[0].z);
  const edge = speechWidth / 2 + 6;
  const bx = Math.max(edge, Math.min(innerWidth - edge, headX));
  speechButton.style.setProperty("--tip-x", headX - bx + "px");
  // Keep the studio badge and lens clear when there's room below both companions.
  const feet = project(pins[0].x, 0, pins[0].z)[1];
  let bubbleOffset = -29;
  if (stop.id === "studio" && (innerWidth <= 1080 || innerHeight <= 720)) {
    const luna = pins.at(-1);
    const paws = project(luna.x, 0, luna.z)[1];
    const offset = Math.max(41, paws - feet + speechHeight / 2 + 8);
    if (feet + offset + speechHeight / 2 + 10 < document.querySelector("footer").getBoundingClientRect().top)
      bubbleOffset = offset;
  }
  const below = bubbleOffset > 0;
  speechButton.classList.toggle("below", below);
  speechButton.style.marginTop = bubbleOffset + "px";
  // Keep the action below the minimap even at a steep zoom on short screens.
  const by = below ? feet : action ? Math.max(116, tipY) : tipY;
  const occupied = [];
  function reserve(cx, cy, width, height) {
    // Allow half of a 46px marker and one pixel for rounded projections.
    const w = width / 2 + 24;
    const h = height / 2 + 24;
    occupied.push({ left: cx - w, right: cx + w, top: cy - h, bottom: cy + h });
  }
  for (const control of controls) {
    const r = control.getBoundingClientRect();
    if (r.width && r.height) reserve(r.x + r.width / 2, r.y + r.height / 2, r.width, r.height);
  }
  if (by >= 116) reserve(bx, by + bubbleOffset, speechWidth, speechHeight);
  for (const { x, y, z } of pins.slice(-2)) {
    const [cx, cy] = project(x, y, z);
    reserve(cx, cy, 32, 34);
  }
  for (const pin of pins) {
    const { button, x, y, z } = pin;
    const lift = pin === pins.at(-2) ? height : pin === pins.at(-1) ? walker.lunaHeight : 0;
    const [sx, sy] = button === speechButton ? [bx, by] : project(x, y + lift, z);
    if (button.classList.contains("spot")) {
      const target =
        unit >= 16 &&
        sx >= 0 &&
        sx <= innerWidth &&
        sy >= 0 &&
        sy <= innerHeight &&
        fitMarker(pin, sx, sy, occupied);
      if (!target && document.activeElement !== button) {
        button.hidden = true;
        pin.offset = null;
        continue;
      }
      if (target) {
        reserve(...target, 46, 46);
        if (!pin.frame) slidePin(pin);
      }
    }
    button.style.transform =
      "translate(" + Math.round(sx) + "px," + Math.round(sy) + "px) translate(-50%,-50%)";
    const speech = button.classList.contains("speech");
    const outside =
      !button.classList.contains("spot") &&
      (sx < 18 || sx > innerWidth - 18 || sy < (speech ? 116 : 84) || sy > innerHeight - 60);
    button.hidden = outside && document.activeElement !== button;
    if (button.classList.contains("actor")) {
      pin.lift = lift;
      button.dataset.x = x.toFixed(3);
      button.dataset.y = lift.toFixed(3);
      button.dataset.z = z.toFixed(3);
      button.style.width = Math.max(34, unit * 0.91) + "px";
      button.style.height = Math.max(35, unit * (button.id === "luna" ? 0.95 : ardaHeight * 0.94)) + "px";
    }
  }
}

function indexOf(id) {
  const alias = {
    education: "munich",
    achievements: "community",
    "selected-work": "projects",
    macbook: "projects",
    links: "studio",
    resources: "studio",
    "agentic-coding": "studio",
  };
  return Math.max(
    0,
    stops.findIndex((s) => s.id === (alias[id] || id)),
  );
}

function go(i, jump = false, record = true) {
  if (i < 0 || i > last || (!jump && scene.traveling)) return;
  if (opened) clearPanel();
  const cut = jump || i === current;
  if (record && i !== current) history.pushState(null, "", "#" + stops[i].id);
  selectStop(i);
  scene.travel(i, cut);
}

// A continuous walk updates the map in place without restarting the camera
// or adding a browser history entry every time we step across a bridge.
function walkedTo(i) {
  history.replaceState(null, "", "#" + stops[i].id);
  selectStop(i);
}

function selectStop(i) {
  preview();
  markers.classList.remove("returning");
  const stop = stops[i];
  markers.replaceChildren();
  markers.hidden = true;
  pins = [
    pin(stop.target, stop.label, -0.3, ardaHeight + 0.19, 1.65, "speech"),
    ...stop.spots.map((args) => pin(...args)),
    pin("about", "About Arda", -0.3, ardaHeight / 2 + 0.05, 1.65, "actor"),
    pin("luna", "Meet Luna", 0.92, 0.5, 1.65, "actor"),
  ];
  pins.at(-1).button.id = "luna";
  const home = stop.id === "munich";
  const inIstanbul = stop.id === "istanbul";
  destinations.forEach((button, index) => button.setAttribute("aria-current", String(i === index)));
  if (isFlight(current, i)) {
    route.firstElementChild.textContent = inIstanbul ? "MUC" : "IST";
    route.lastElementChild.textContent = inIstanbul ? "IST" : "MUC";
    route.classList.toggle("reverse", i < current);
  }
  el("intro").hidden = !home;
  el("title").hidden = home;
  el("title").textContent = stop.title;
  el("back").hidden = i === 0;
  el("back").querySelector("span").hidden = !home;
  const flyBack = isFlight(i, i - 1);
  el("back").setAttribute("aria-label", flyBack ? "Fly to " + stops[i - 1].title : "Previous stop");
  el("back")
    .querySelector("use")
    .setAttribute("href", flyBack ? "#plane-icon" : "#right-icon");
  el("next")
    .querySelector("use")
    .setAttribute("href", isFlight(i, i + 1) ? "#plane-icon" : "#right-icon");
  el("next").querySelector("span").textContent = inIstanbul
    ? "Fly to Munich"
    : i === last
      ? "Start over"
      : stops[i + 1].title;
  if (i === 3) el("next").querySelector("span").textContent = "The club";
  if (i === 6) el("next").querySelector("span").textContent = "Jump to trail";
  current = i;
}

function restore() {
  const hash = location.hash.slice(1);
  go(indexOf(hash), true, false);
  if (hash === "contact") show("contact");
}
window.addEventListener("hashchange", () => {
  if (intro.active) intro.finish();
  restore();
});
document.querySelector(".brand").onclick = (e) => {
  e.preventDefault();
  go(0, true);
};

// A trackpad can send a long tail after the fingers lift. One trip per impulse.
let delta = 0,
  wheelTime = 0,
  consumed = false;
window.addEventListener(
  "wheel",
  (e) => {
    if (!scene || opened) return;
    if (intro.active) {
      e.preventDefault();
      wheelTime = performance.now();
      consumed = true;
      return;
    }
    if (e.ctrlKey) {
      e.preventDefault();
      if (!scene.traveling) scene.zoom(Math.exp(-e.deltaY * 0.013));
      return;
    }
    const now = performance.now();
    if (now - wheelTime > 180) {
      delta = 0;
      consumed = false;
    }
    wheelTime = now;
    if (consumed || scene.traveling) return;
    delta += e.deltaY * (e.deltaMode === 1 ? 20 : 1);
    if (Math.abs(delta) > 35) {
      consumed = true;
      go(current + Math.sign(delta));
    }
  },
  { passive: false },
);

window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !scene || panel.open) return;
  const key = e.key.toLowerCase();
  const enter = key === " " || key === "enter";
  if (
    (key === "escape" && (intro.active || scene.traveling)) ||
    (enter && document.body.dataset.film && !minimap.contains(e.target))
  ) {
    if (!e.repeat) skipScene();
    e.preventDefault();
    return;
  }
  if (intro.active) {
    if (enter) {
      if (!e.repeat) intro.drop();
      e.preventDefault();
    }
    return;
  }
  if (isWalkKey(key) || key === " ") {
    if (!e.repeat) scene.key(key === " " ? "jump" : key, true);
  } else if (key === "e" && !e.repeat && !scene.traveling) (el("bike") ?? el("sit"))?.click();
  else if (key === "escape" && !padControls.hidden) togglePad(false);
  else if (key === "pageup") go(current - 1);
  else if (key === "pagedown") go(current + 1);
  else if (key === "home") go(0, true);
  else if (key === "end") go(last, true);
  else if (key === "+" || key === "=") scene.zoom(1.2);
  else if (key === "-") scene.zoom(1 / 1.2);
  else if (key === "r") scene.reset();
  else if (key === "m") show("map");
  else if (key === "?") show("help");
  else if (/^[1-8]$/.test(key)) go(Number(key) - 1, true);
  else return;
  e.preventDefault();
});
window.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();
  if (isWalkKey(key)) scene?.key(key, false);
});
window.addEventListener("blur", () => scene?.stopWalking());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) scene?.stopWalking();
});

const pointers = new Map();
let drag;
let tap;
function objectAt(x, y) {
  if (markers.hidden || markers.classList.contains("returning")) return;
  return objects.find(({ cx, cy, w, h }) => Math.abs(x - cx) <= w && Math.abs(y - cy) <= h);
}
function distance() {
  const [a, b] = pointers.values();
  return Math.hypot(a.x - b.x, a.y - b.y);
}
stage.onpointerdown = (e) => {
  tap = null;
  if (!scene || e.button !== 0) return;
  preview();
  pointers.set(e.pointerId, e);
  drag = {
    x: e.x,
    y: e.y,
    touch: e.pointerType !== "mouse",
    pinch: pointers.size > 1,
    terrain: e.target.closest("#landscape"),
  };
  if (e.target === el("world")) stage.setPointerCapture(e.pointerId);
};
stage.onpointerleave = () => preview();
stage.onpointermove = (e) => {
  if (!drag && e.pointerType === "mouse") {
    const terrain = e.target.closest("#landscape");
    const target = terrain && objectAt(e.x, e.y);
    stage.classList.toggle("interactive", !!target);
    preview(terrain && !target ? scene.destinationAt(e.x, e.y) : undefined);
    return;
  }
  const before = pointers.get(e.pointerId);
  if (!before || !drag) return;
  const lastDistance = pointers.size === 2 && distance();
  pointers.set(e.pointerId, e);
  if (lastDistance) {
    scene.zoom(distance() / lastDistance);
  } else if (!drag.pinch) {
    const dx = e.x - drag.x,
      dy = e.y - drag.y;
    if (!drag.mode && Math.hypot(dx, dy) > 6) {
      drag.mode = drag.touch && Math.abs(dy) > Math.abs(dx) ? "travel" : "orbit";
      stage.setPointerCapture(e.pointerId);
    }
    if (drag.mode === "orbit") scene.orbit(e.x - before.x, e.y - before.y);
  }
};
stage.onpointerup = (e) => {
  pointers.delete(e.pointerId);
  if (drag?.terrain && !drag.mode && !drag.pinch && Math.hypot(drag.x - e.x, drag.y - e.y) < 6) {
    tap = { x: e.x, y: e.y };
  }
  if (drag?.mode === "travel" && Math.abs(drag.y - e.y) > 36) go(current + Math.sign(drag.y - e.y));
  if (!pointers.size) drag = null;
};
// WebKit sends a click after touchend. Opening a dialog during pointerup
// would let that same tap hit the new backdrop and close it again.
stage.onclick = () => {
  if (!tap) return;
  const { x, y } = tap;
  tap = null;
  const target = objectAt(x, y);
  if (target) show(target.id);
  else {
    const destination = scene.destinationAt(x, y);
    if (destination !== undefined) visit(destination);
  }
};
stage.onpointercancel = (e) => {
  pointers.delete(e.pointerId);
  drag = null;
  tap = null;
};

function fallback() {
  if (opened) clearPanel();
  if (intro.active) intro.finish();
  scene?.dispose();
  scene = createStillScene(el("world"), place, walkedTo, intro);
  restore();
}
canvas.addEventListener("webglcontextlost", fallback, { once: true });
try {
  scene = createScene(canvas, place, walkedTo, intro);
} catch (error) {
  console.warn("3D map unavailable", error);
  scene = createStillScene(canvas, place, walkedTo, intro);
}
if (document.body.dataset.intro) intro.begin();
restore();
