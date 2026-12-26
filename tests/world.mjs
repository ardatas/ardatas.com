// Run against pnpm preview. Supply PLAYWRIGHT_MODULE if Playwright is installed elsewhere.
// --panorama renders only the route. --thumbnails renders all fallback views during the suite.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.WORLD_TEST_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const stops = ["istanbul", "munich", "research", "experience", "community", "projects", "studio", "trail"];
const errors = [];
const destinations = (page) => page.locator("nav#minimap button");

// Inspect the whole bar in one frame, including when a journey hides the HUD.
async function checkMinimap(page, i) {
  const { count, active, blocked, overlaps } = await page.locator("nav#minimap").evaluate((nav) => {
    const buttons = [...nav.querySelectorAll("button")];
    const active = buttons.flatMap((button, index) => (button.ariaCurrent === "true" ? [index] : []));
    const blocked = buttons
      .filter((button) => {
        const { x, y, width, height, right, bottom } = button.getBoundingClientRect();
        const clipped = x < 0 || y < 0 || right > innerWidth || bottom > innerHeight;
        const target = document.elementFromPoint(x + width / 2, y + height / 2);
        const visible = button.checkVisibility({ opacityProperty: true, visibilityProperty: true });
        return button.disabled || clipped || !visible || !button.contains(target);
      })
      .map((button) => button.ariaLabel);
    const bar = nav.getBoundingClientRect();
    const controls = document.querySelectorAll(
      ".brand, header button, #route, .tools, #hint, .step button, #intro, #title, .speech",
    );
    const overlaps = [...controls]
      .filter((el) => {
        if (!el.checkVisibility({ visibilityProperty: true })) return false;
        const r = el.getBoundingClientRect();
        return r.left < bar.right && r.right > bar.left && r.top < bar.bottom && r.bottom > bar.top;
      })
      .map((el) => el.id || el.className);
    return { count: buttons.length, active, blocked, overlaps };
  });
  const label = page.viewportSize().width + "px " + stops[i];
  assert.equal(count, stops.length, label + " destination count");
  assert.deepEqual(active, [i], label + " current destination");
  assert.deepEqual(blocked, [], label + " unreachable destinations: " + blocked);
  assert.deepEqual(overlaps, [], label + " minimap overlaps: " + overlaps);
}

async function checkIntro(page, action) {
  const hero = page.locator("body[data-intro=ready] #hero");
  await hero.waitFor({ timeout: 30000 });
  const text = (await hero.innerText()).replace(/\s+/g, " ");
  assert.match(text, /Arda Taş/i);
  assert.match(text, /a curious mind based in Munich/i);
  const controls = page.locator("header:visible, .hud button:visible, #minimap:visible, .speech:visible");
  assert.equal(await controls.count(), 0, "Exploration controls appeared over the intro");

  if (action === "escape") {
    await page.keyboard.press("Escape");
  } else {
    if (action === "tap") await page.touchscreen.tap(195, 422);
    // A tap must start the drop before the automatic title delay elapses.
    await page.locator("body[data-intro=drop]").waitFor({
      state: "attached",
      timeout: action === "tap" ? 1200 : 10000,
    });
  }
  if (action !== "escape") {
    await page.locator('body[data-film="landing"] #skip').waitFor();
    assert.equal(await page.locator("#location small").textContent(), "İstanbul Erkek Lisesi");
  }
  await page.locator("body[data-intro]").waitFor({
    state: "detached",
    timeout: action === "escape" ? 1200 : 15000,
  });
  await page.locator(".speech").waitFor({ timeout: 15000 });
  assert(await page.locator("#hero").isHidden());
  assert(await page.locator("#cinema").isHidden());
  assert(await page.locator("header").isVisible());
  assert(await page.locator("#next").isVisible());
  assert(await page.locator("dialog").isHidden());
  await stop(page, 0);
  assert.equal(await page.locator(".speech").textContent(), "My high school");
  assert.equal(await page.locator("#next span").textContent(), "Fly to Munich");
}

async function open({ motion = "reduce", flat = false, phone = false } = {}) {
  const page = await browser.newPage({
    reducedMotion: motion,
    hasTouch: phone,
    viewport: phone ? { width: 390, height: 844 } : { width: 1100, height: 720 },
  });
  page.setDefaultTimeout(7500);
  const requested = new Set();
  page.on("request", (request) => requested.add(new URL(request.url()).pathname));
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  if (flat)
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name === "webgl2" ? null : get.call(this, name, ...args);
      };
    });
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
  if (motion === "reduce") {
    assert.equal(await page.locator("body[data-intro]").count(), 0, "Reduced motion should skip the intro");
    await page.locator(".speech").waitFor({ timeout: 30000 });
    assert(await page.locator("#hero").isHidden());
  } else await checkIntro(page, "auto");
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(flat ? "#still" : "#world").count(), 1);
  const previews = await page.locator("#minimap img").evaluateAll(async (images) => {
    await Promise.all(images.map((img) => img.decode()));
    return images.map((img) => img.naturalWidth);
  });
  assert.deepEqual(previews, stops.map(() => 165), "Minimap should use small previews");
  assert.equal([...requested].some((path) => path.startsWith("/world/chunks/scene-")), !flat);
  assert.equal(requested.has("/world/hero.webp"), motion !== "reduce");
  assert(!requested.has("/world/riding.webp"), "Riding sprites loaded before mounting");
  for (const id of stops) {
    assert(!requested.has(`/world/${id}.webp`), `Loaded full map image for ${id} on startup`);
  }
  await checkMinimap(page, 0);
  return page;
}

async function stop(page, i, { thumbnail = false } = {}) {
  await page.waitForFunction(
    (i) => document.querySelectorAll("#minimap button")[i]?.ariaCurrent === "true",
    i,
  );
  await page.locator(".speech").waitFor({ timeout: 12000 });
  const hash = new URL(page.url()).hash;
  if (i || hash) assert.equal(hash, "#" + stops[i]);
  if (!thumbnail) await checkMinimap(page, i);
}

// Both rendering paths must leave the correct full-width scenery behind
// after a resize, a flight, or a switch to another island.
async function checkScenery(page, i) {
  const scenes = await page.locator("#scenery > div").evaluateAll((groups) =>
    groups.map((group) => ({
      id: group.dataset.place,
      layers: [...group.querySelectorAll("canvas")].map((layer) => {
        const { left, top, right, bottom } = layer.getBoundingClientRect();
        return left <= 0 && top <= 0 && right >= innerWidth && bottom >= innerHeight;
      }),
    })),
  );
  assert.deepEqual(scenes, [{ id: stops[i], layers: [true, true] }], "Scenery at " + stops[i]);
}

async function checkSteadyControls(page) {
  // A tiny pinch used to move this marker back and forth across the speech bubble.
  await page.keyboard.press("5");
  await stop(page, 4);
  const points = await page.evaluate(async () => {
    const marker = document.querySelector(".spot");
    const samples = [];
    for (const deltaY of [56.6, 0.1, -0.1, 0.1, -0.1]) {
      window.dispatchEvent(new WheelEvent("wheel", { ctrlKey: true, deltaY, cancelable: true }));
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const { x, y, width, height } = marker.getBoundingClientRect();
      const hit = document.elementFromPoint(x + width / 2, y + height / 2);
      samples.push({ x, y, reachable: marker.contains(hit) });
    }
    return samples;
  });
  assert(
    points.every((p) => p.reachable),
    "A pin disappeared or became unreachable during zoom",
  );
  for (const p of points) {
    assert(Math.hypot(p.x - points[0].x, p.y - points[0].y) < 4, "Pin jumped " + JSON.stringify(points));
  }
  await page.keyboard.press("1");
  await stop(page, 0);

  // The press effect must leave the entire button under the pointer.
  const next = page.locator("#next");
  const before = await next.boundingBox();
  await page.mouse.move(before.x + before.width / 2, before.y + 2);
  await page.mouse.down();
  const pressed = await next.boundingBox();
  await page.mouse.up();
  assert.deepEqual(pressed, before, "Press moved the travel button out from under the pointer");
  await stop(page, 1);
  await page.keyboard.press("1");
  await stop(page, 0);
}

async function swipe(page, from, to) {
  const session = await page.context().newCDPSession(page);
  for (const [type, y] of [
    ["touchStart", from],
    ["touchMove", (from + to) / 2],
    ["touchMove", to],
    ["touchEnd", 0],
  ]) {
    await session.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 160, y }] : [] });
  }
  await session.detach();
}

const actor = '#markers .actor[aria-label="About Arda"]';

async function checkWebLinks(page) {
  const invalid = await page.locator("dialog a[href]").evaluateAll((links) =>
    links.filter((link) => {
      if (link.protocol === "mailto:") return !!link.target;
      if (link.origin === location.origin || /^(www\.)?ardatas\.com$/.test(link.hostname)) return true;
      return link.target !== "_blank" || !link.relList.contains("noopener") || !link.relList.contains("noreferrer");
    }).map((link) => link.href),
  );
  assert.deepEqual(invalid, [], "Map links must open external sites in new tabs or use mailto");
}

async function checkNote(page, label, slug) {
  const address = page.url();
  const post = page.locator("dialog").getByRole("button", { name: label, exact: true });
  const source = await page.locator("#heading").innerText();
  await checkWebLinks(page);
  await post.click();
  assert.equal(await page.locator("#subtitle").textContent(), "~/Projects/" + slug + ".md");
  const text = page.locator("dialog article");
  assert(await text.isVisible());
  await checkWebLinks(page);
  if (slug === "tum-ais") {
    assert.match(await text.innerText(), /past construction robotics experiments/);
    assert.equal(await text.locator(":scope > *").count(), 1);
  }
  await page.locator(".return").click();
  assert.equal(page.url(), address);
  assert.equal(await page.locator("#heading").innerText(), source);
  assert(await post.evaluate((el) => document.activeElement === el));
}

async function checkJump(page, jump) {
  const position = () => page.locator(actor).evaluate((el) => [+el.dataset.x, +el.dataset.z]);
  const start = await position();
  await jump();
  await page.waitForFunction((actor) => Number(document.querySelector(actor)?.dataset.y) > 0.9, actor);
  assert.deepEqual(await position(), start, "A jump moved Arda sideways");
  await page.waitForFunction((actor) => Number(document.querySelector(actor)?.dataset.y) === 0, actor);
  assert.deepEqual(await position(), start, "Arda landed away from the starting point");
}

// Keep the key down until the caller releases it. Measure displacement rather
// than assuming a frame rate on software WebGL.
async function walk(page, key, axis, distance) {
  const start = await page.locator(actor).evaluate((el, axis) => Number(el.dataset[axis]), axis);
  assert(Number.isFinite(start), "Missing actor coordinate " + axis);
  await page.keyboard.down(key);
  await page.waitForFunction(
    ({ actor, axis, start, distance }) => {
      const value = Number(document.querySelector(actor)?.dataset[axis]);
      return (value - start) / distance >= 1;
    },
    { actor, axis, start, distance },
    { timeout: 15000 },
  );
}

async function checkBike(page, touch = false) {
  await page.keyboard.press("2");
  await stop(page, 1);
  const mount = page.getByRole("button", { name: "Ride MyRadl" });
  const dismount = page.getByRole("button", { name: "Dismount" });
  const luna = page.locator("#luna");
  const activate = (button) => (touch ? button.tap() : page.keyboard.press("e"));
  await page.keyboard.press("e");
  assert(await dismount.isHidden(), "The bike must be nearby to mount");
  await page.keyboard.down("a");
  await mount.waitFor();
  await page.keyboard.up("a");
  assert.equal(await mount.getAttribute("aria-keyshortcuts"), "E");
  await activate(mount);
  await dismount.waitFor();
  assert.equal(await luna.getAttribute("data-y"), "0.850");
  if (await page.locator("#still").count()) {
    await page.waitForFunction(() =>
      performance.getEntriesByType("resource").some((entry) => entry.name.endsWith("/world/riding.webp")),
    );
    assert(await page.locator('#landscape div[style*="riding.webp"]:visible').count());
  }
  assert(await page.locator("dialog").isHidden());
  await walk(page, "d", "x", 7.25);
  await page.keyboard.up("d");
  await page.waitForURL((url) => url.hash === "#research", { timeout: 15000 });
  await dismount.waitFor({ timeout: 15000 });
  await stop(page, 2);
  assert.equal(await luna.getAttribute("data-y"), "0.850");
  await activate(dismount);
  await mount.waitFor();
  assert.equal(await luna.getAttribute("data-y"), "0.000");
  await activate(mount);
  await dismount.waitFor();
  await page.keyboard.press("r");
  await dismount.waitFor({ state: "hidden" });
  assert.equal(await luna.getAttribute("data-y"), "0.000");
  console.log("MyRadl pickup, Luna's basket, bridge, parking and reset passed");
}

async function checkWalking(page) {
  const stopped = async () => {
    const positions = await page.locator(actor).evaluate(async (el) => {
      const frame = () => new Promise(requestAnimationFrame);
      const position = () => [el.dataset.x, el.dataset.z];
      await frame();
      const start = position();
      for (let i = 0; i < 8; i++) await frame();
      return [start, position()];
    });
    assert.deepEqual(positions[1], positions[0], "Arda kept walking after keyup");
  };
  await walk(page, "ArrowUp", "z", -0.5);
  await page.keyboard.up("ArrowUp");
  await stopped();
  await walk(page, "ArrowDown", "z", 0.4);
  await page.keyboard.press("m");
  await page.locator("dialog").waitFor();
  await page.keyboard.up("ArrowDown");
  await page.keyboard.press("Escape");
  await page.locator("dialog").waitFor({ state: "hidden" });
  await stopped();
  await stop(page, 3);

  for (const [key, axis, distance] of [
    ["w", "z", -0.3],
    ["a", "x", -0.3],
    ["s", "z", 0.3],
    ["d", "x", 0.3],
  ]) {
    await walk(page, key, axis, distance);
    await page.keyboard.up(key);
  }
  await stopped();

  // Reach the outer wall beside the bridge and walk along it across the entrance.
  await page.keyboard.press("6");
  await stop(page, 5);
  await walk(page, "s", "z", 0.7);
  await page.keyboard.up("s");
  await walk(page, "ArrowRight", "x", 4.89);
  await page.keyboard.up("ArrowRight");
  await walk(page, "w", "z", -0.7);
  await page.keyboard.up("w");
  await stopped();
  await stop(page, 5);
  assert.equal(await page.locator(actor).getAttribute("data-x"), "4.600");
  await walk(page, "a", "x", -0.4);
  await page.keyboard.up("a");
  await stopped();

  // From x = -0.3 in the lab, release just past the first plank at x = 5.
  await page.keyboard.press("3");
  await stop(page, 2);
  assert.equal(await page.locator("#jump-key kbd").textContent(), "Space");
  await checkJump(page, () => page.keyboard.press("Space"));
  await walk(page, "ArrowRight", "x", 5.31);
  await page.keyboard.up("ArrowRight");
  assert.equal(new URL(page.url()).hash, "#research");
  await page.waitForURL((url) => url.hash === "#experience", { timeout: 30000 });
  await page.waitForFunction(
    (actor) => Math.abs(Number(document.querySelector(actor)?.dataset.x) + 0.3) < 0.01,
    actor,
    { timeout: 30000 },
  );
  await stop(page, 3);
  assert(await page.locator("#route").isHidden());
  await stopped();
  console.log("Arrow and WASD walking, jump, dialog interruption and automatic crossing passed");
}

async function checkTrailJump(page) {
  await page.keyboard.press("7");
  await stop(page, 6);
  assert.equal(await page.locator("#next span").textContent(), "Jump to trail");
  await walk(page, "ArrowRight", "x", 5.03);
  await page.keyboard.up("ArrowRight");
  await page.waitForFunction(
    (actor) =>
      Number(document.querySelector(actor)?.dataset.y) > 1.4 &&
      Number(document.querySelector("#luna")?.dataset.y) > 0.5,
    actor,
    { timeout: 15000 },
  );
  await stop(page, 7);
  for (const character of [actor, "#luna"]) {
    assert.equal(await page.locator(character).getAttribute("data-y"), "0.000");
  }
  assert.equal(await page.locator(actor).getAttribute("data-x"), "-0.300");
  await page.locator("#back").click();
  await stop(page, 6);
  await page.locator("#next").click();
  await stop(page, 7);
  console.log("Studio takeoff, companion jump, landing and return passed");
}

async function checkComputer(page, touch = false) {
  const sit = page.locator("#sit");
  const dialog = page.locator("dialog");
  const position = () => page.locator(actor).evaluate((el) => [+el.dataset.x, +el.dataset.z]);
  const twoFrames = () =>
    page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
    });
  const spawn = [-0.3, 1.65];
  assert.deepEqual(await position(), spawn);
  assert(await sit.isHidden(), "The chair should be out of reach at spawn");
  await page.keyboard.press("e");
  assert(await dialog.isHidden());

  // Sample each frame so a slow browser cannot skip the chair between polls.
  await page.keyboard.down("ArrowRight");
  try {
    await page.waitForFunction(
      (actor) =>
        Number(document.querySelector(actor).dataset.x) >= 1.4 &&
        document.querySelector("#sit")?.checkVisibility({ visibilityProperty: true }),
      actor,
      { timeout: 15000 },
    );
  } finally {
    await page.keyboard.up("ArrowRight");
  }
  const besideChair = await position();
  if (touch) await sit.tap();
  else await sit.click();
  await dialog.waitFor();
  const links = dialog.locator(".shortcuts a");
  assert.deepEqual(await links.allTextContents(), [
    "GrokBot",
    "Grok Build",
    "T3",
    "Hark",
    "ChatGPT Pro",
    "Claude",
    "Mistral Vibe",
    "Google AI Pro",
    "Kirocrew",
    "Zed",
  ]);
  await links.evaluateAll(async (items) => {
    await Promise.all(items.map((link) => link.querySelector("img").decode()));
    for (const link of items) {
      const { x, y, width, height } = link.getBoundingClientRect();
      if (
        link.protocol !== "https:" ||
        link.target !== "_blank" ||
        !link.contains(document.elementFromPoint(x + width / 2, y + height / 2))
      )
        throw new Error("Unusable desktop shortcut: " + link.textContent);
    }
  });
  if (await page.locator("#still").count())
    await page.waitForFunction(() => {
      const image = document.querySelector("#still");
      return image.naturalWidth === 1980 && image.currentSrc.endsWith("/world/tools.webp");
    });
  await page.keyboard.down("ArrowLeft");
  await twoFrames();
  await page.keyboard.up("ArrowLeft");
  assert(await dialog.isVisible());
  if (touch) await page.locator("#close").tap();
  else await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await sit.waitFor();
  await twoFrames();
  assert.deepEqual(await position(), besideChair, "Movement must pause while using the computer");
  await page.keyboard.press("e");
  await page.locator(".shortcuts").waitFor();
  await page.getByRole("button", { name: "Stand up" }).click();
  await sit.waitFor();
  await page.keyboard.press("r");
  await sit.waitFor({ state: "hidden" });
  assert.deepEqual(await position(), spawn);
}

const seats = [
  [2, "AIS desktop", "datasets"],
  [3, "Watch TV", "lounge"],
];

async function checkStations(page, touch = false) {
  const button = (name) => page.getByRole("button", { name, exact: true });
  const activate = (item) => (touch ? item.tap() : item.click());
  const marker = page.locator(actor);
  for (const [i, label, name] of seats) {
    await page.keyboard.press(String(i + 1));
    await stop(page, i);
    assert(await page.locator("#sit").isHidden());
    if (name === "datasets") {
      await activate(button("Visit the lab"));
      assert.equal(await page.locator("#heading").innerText(), "Construction robotics");
      assert.match(await page.locator("#content").innerText(), /results from past experiments/);
      assert.equal(await page.locator("#content button").count(), 0);
      await activate(button("Close"));
      await page.locator(".speech").waitFor();
    }
    await activate(button(label));
    await button("Stand up").waitFor();
    if (await page.locator("#still").count()) {
      await page.waitForFunction((name) => {
        const image = document.querySelector("#still");
        return image.naturalWidth === 1980 && image.currentSrc.endsWith("/world/" + name + ".webp");
      }, name);
    }
    if (name === "datasets") {
      const screen = page.locator(".lab-screen");
      assert.equal(await screen.locator("h3").innerText(), "Construction robotics");
      assert.match(await screen.locator("p").innerText(), /results from past experiments/);
      assert.equal(await screen.locator("button, a").count(), 0);
      await screen.locator("img").evaluate((image) => image.decode());
    } else assert.equal(await page.locator("body").getAttribute("data-panel"), "lounge");
    await activate(button("Stand up"));
    await page.locator(".speech").waitFor();
    assert.equal(await marker.getAttribute("data-x"), "-0.300");
    await walk(page, "a", "x", -2.35);
    await page.keyboard.up("a");
    await page.locator("#sit").waitFor();
    const position = await marker.getAttribute("data-x");
    if (touch) await page.locator("#sit").tap();
    else await page.keyboard.press("e");
    await button("Stand up").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("#sit").waitFor();
    assert.equal(await marker.getAttribute("data-x"), position);
  }
  await page.keyboard.press("5");
  await stop(page, 4);
  const cup = button("MercaTUM demo");
  if (touch) await cup.tap();
  else {
    // Click the cup itself, below its marker, at the default desktop zoom.
    const box = await cup.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 + 46);
  }
  const link = page.locator(".demo-screen");
  await link.waitFor();
  assert.equal(await link.getAttribute("href"), "https://mercatum-ai.vercel.app/");
  assert.equal(await link.getAttribute("target"), "_blank");
  await link.locator("img").evaluate((image) => image.decode());
  await activate(button("About the project"));
  await checkNote(page, "Project notes", "mercatum");
  await activate(button("View demo"));
  await link.waitFor();
  await activate(button("Close"));
  await page.locator(".speech").waitFor();
}

async function render(page, name) {
  assert.equal(await page.locator("#scenery canvas").count(), 0, "Scenery leaked into export");
  const input = await page.screenshot({
    omitBackground: true,
    style:
      "body{background:transparent!important} #world{filter:none!important} #paper,header,.hud,#markers,#minimap,dialog,dialog::backdrop{display:none!important}",
  });
  execFileSync("cwebp", ["-quiet", "-q", "88", "-o", "public/world/" + name + ".webp", "--", "-"], {
    input,
  });
}

async function renderPanorama(page) {
  await page.setViewportSize({ width: 4000, height: 1320 });
  await page.goto(new URL("?panorama", url).href);
  await page.locator("#boot").waitFor({ state: "hidden", timeout: 30000 });
  assert(await page.locator("#world").count());
  await render(page, "route");
}

async function checkCompactViews(page) {
  const original = page.viewportSize();
  await page.setViewportSize({ width: 700, height: 630 });
  await page.keyboard.press("2");
  await page.locator(".speech").tap();
  const sheet = await page.locator("dialog").boundingBox();
  const portrait = await page.locator('#landscape div[style*="walkers.webp"]').first().boundingBox();
  // The bottom 40 pixels of the 368px sprite are padding below the feet.
  assert(0 <= portrait.y && portrait.y + portrait.height * (328 / 368) < sheet.y,
    "The story panel covers Arda's portrait");
  await page.locator("#close").tap();

  await page.keyboard.press("5");
  await page.getByRole("button", { name: "MercaTUM demo" }).tap();
  await page.locator(".demo-screen img").evaluate((image) => image.decode());
  for (const [width, height] of [[320, 480], [568, 320], [844, 390], [320, 320]]) {
    await page.setViewportSize({ width, height });
    const info = await page.locator(".demo-info").boundingBox();
    const demo = await page.locator(".demo-screen span").boundingBox();
    assert(info.x + info.width < demo.x, "Demo actions overlap at " + width + "px");
    assert(Math.max(info.y + info.height, demo.y + demo.height) <= height, "Demo actions clipped");
    const overflow = await page.locator("#content").evaluate((el) => el.scrollHeight - el.clientHeight);
    assert(overflow <= 1, "The demo requires scrolling at " + width + "x" + height);
  }
  await page.locator("#close").tap();
  await page.setViewportSize({ width: 320, height: 480 });
  await page.keyboard.press("7");
  for (let i = 0; i < 5; i++) await page.keyboard.press("+");
  const bubble = await page.locator(".speech").boundingBox();
  const title = await page.locator("#title").boundingBox();
  assert(bubble.y + bubble.height < title.y, "Studio bubble overlaps the title at maximum zoom");
  await page.setViewportSize(original);
  await page.keyboard.press("1");
}

async function exerciseWorld() {
  const page = await open();
  assert.equal(await page.locator('a[href]:not([href^="#"])').count(), 0, "Unexpected link at boot");
  assert(await page.locator("#back").isHidden());
  assert.equal(await page.locator(".place > :not(h2)").count(), 0);
  assert(await page.locator("#intro").isHidden());
  assert.equal(await page.locator("#title").innerText(), "Istanbul");
  assert.equal(await page.locator("#next span").innerText(), "Fly to Munich");
  await checkSteadyControls(page);
  await checkStations(page);
  await page.keyboard.press("1");
  await stop(page, 0);
  const close = async () => {
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const heading = () => page.locator("#heading").innerText();
  // The Frauenkirche is already visible to the right of Istanbul at 1100 × 720.
  await page.mouse.move(922, 382);
  assert(
    await destinations(page)
      .nth(1)
      .evaluate((b) => b.classList.contains("pointed")),
  );
  await page.mouse.click(922, 382);
  await stop(page, 1);
  assert.equal(await page.locator("#next span").innerText(), "TUM AIS");
  assert.match(await page.locator("#back").getAttribute("aria-label"), /Istanbul/);
  await page.locator("#back").click();
  await stop(page, 0);
  await button("İstanbul Erkek Lisesi").click();
  assert.equal(await heading(), "İstanbul Erkek Lisesi");
  assert.match(await page.locator("dialog").innerText(), /German Abitur/);
  await page.locator("dialog").getByRole("button", { name: "Fly to Munich" }).click();
  await stop(page, 1);
  assert(await page.locator("#route").isHidden());
  assert(await page.locator("#intro").isVisible());
  assert.equal(await page.locator("#intro").textContent(), "a curious mind based in Munich");
  await button("Computer science at TUM").click();
  assert.match(await page.locator("dialog").innerText(), /Technical University of Munich/);
  await checkNote(page, "Our Julia renderer", "julia");
  await close();
  await button("Hi, I’m Arda!").click();
  assert.equal(await heading(), "Arda Taş");
  await checkWebLinks(page);
  assert(await page.locator("#minimap").isHidden());
  await button("Meet Luna").click();
  assert.equal(await heading(), "Luna");
  await close();
  await checkMinimap(page, 1);
  assert(await page.locator(".speech").evaluate((el) => document.activeElement === el));
  const markerX = async () => Math.round((await button("Life in Munich").boundingBox()).x);
  const before = await markerX();
  await button("Zoom in").click();
  await page.waitForFunction(
    (before) => document.querySelector(".spot").getBoundingClientRect().x < before - 10,
    before,
  );
  await button("Reset camera").click();
  await page.waitForFunction(
    (x) => Math.round(document.querySelector(".spot").getBoundingClientRect().x) === x,
    before,
  );
  await page.mouse.move(110, 300);
  await page.mouse.down();
  await page.mouse.move(250, 300, { steps: 4 });
  await page.mouse.up();
  assert.notEqual(await markerX(), before);
  assert.equal(await page.locator("#minimap .pointed").count(), 0);
  await page.keyboard.press("r");
  await page.keyboard.press("?");
  await page.locator("dialog").waitFor();
  await checkWebLinks(page);
  await close();
  await page.keyboard.press("m");
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".places img")].every((i) => i.naturalWidth === 660),
  );
  assert.equal(await page.locator(".places button").count(), stops.length);
  await checkWebLinks(page);
  assert(await page.locator("#minimap").isHidden());
  const titles = await page.locator(".places button span").allTextContents();
  const labels = await destinations(page).evaluateAll((buttons) => buttons.map((b) => b.ariaLabel));
  assert.equal(titles.length, stops.length);
  titles.forEach((title, i) => assert(labels[i]?.includes(title), "Missing destination label: " + title));
  await page.locator(".places button").nth(5).click();
  await stop(page, 5);
  await checkComputer(page);
  const gearNames = /north\s*face|nuptse|1996|arc[’']?teryx|\batom\b|jester|apple|macbook|ipad|iphone/i;
  const checkGear = async (label, description) => {
    await button(label).click();
    const text = await page.locator("dialog").innerText();
    assert.match(text, description);
    assert.doesNotMatch(text, gearNames);
  };
  await checkGear("Trail gear", /jacket|puffer/i);
  const jackets = await heading();
  await checkGear("My backpack", /backpack/i);
  await button("Back to the jackets").click();
  assert.equal(await heading(), jackets);
  await close();
  await checkGear("Everyday kit", /laptop/i);
  assert.doesNotMatch(await page.locator("dialog").innerText(), /tablet|phone/i);
  await close();
  await button("My laptop").click();
  assert.equal(await heading(), "~/Projects");
  await checkWebLinks(page);
  assert.doesNotMatch(await page.locator("#subtitle").innerText(), gearNames);
  const files = page.locator(".folders details");
  const slugs = await files.evaluateAll((nodes) => nodes.map((el) => el.dataset.slug));
  assert(slugs.includes("julia") && !slugs.includes("larpyourresume"));
  for (const slug of slugs) {
    const file = page.locator('[data-slug="' + slug + '"]');
    const title = await file.locator("summary").innerText();
    await file.locator("summary").click();
    await file.locator(".read").click();
    assert.equal(await heading(), title);
    assert((await page.locator("article").innerText()).length > 40);
    await checkWebLinks(page);
    await page.locator(".return").click();
    assert(await file.evaluate((node) => node.open));
  }
  await close();
  await page.locator("#next").click();
  await stop(page, 6);
  await button("Vlogs").click();
  assert.equal(await heading(), "Behind the camera");
  assert.match(await page.locator("dialog").innerText(), /Osmo Pocket 4 Creator Combo/);
  await close();
  await button("Read my posts").click();
  await checkNote(page, "Construction robotics at TUM AIS", "tum-ais");
  await checkNote(page, "Profiling a SIMD Julia-set renderer", "julia");
  await checkNote(page, "Building Purus", "purus");
  await close();
  await button("Get in touch").click();
  await checkWebLinks(page);
  assert.doesNotMatch(await page.locator("dialog").innerText(), /tablet|phone|ipad|apple/i);
  const contactLinks = [
    "https://x.com/simdiverge",
    "https://linkedin.com/in/arda-tas",
    "https://github.com/ardatas",
    "mailto:inquiries@ardatas.com",
  ];
  assert.equal(await page.locator("dialog a").count(), contactLinks.length);
  for (const href of contactLinks) {
    assert(await page.locator('dialog a[href="' + href + '"]').isVisible());
  }
  await close();
  await page.goBack();
  await stop(page, 5);
  await page.keyboard.press("End");
  await stop(page, 7);
  await page.locator("#next").click();
  await stop(page, 0);
  await destinations(page).nth(4).click();
  await stop(page, 4);
  await destinations(page).nth(2).press("Enter");
  await stop(page, 2);
  await page.goBack();
  await stop(page, 4);
  await page.goForward();
  await stop(page, 2);
  await page.keyboard.press("Home");
  await stop(page, 0);
  console.log("Orbit, zoom, focus, history, contacts and project reader passed");

  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [480, 640],
    [768, 1024],
    [800, 640],
    [800, 730],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    for (let i = 0; i < stops.length; i++) {
      await page.keyboard.press(String(i + 1));
      await stop(page, i);
      await checkScenery(page, i);
      const blocked = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#markers button,header button,.brand,.tools button,.step button:not([hidden])",
          ),
        ]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return !el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          })
          .map((el) => el.ariaLabel || el.id),
      );
      assert.deepEqual(blocked, [], width + "px " + stops[i] + " has obscured controls: " + blocked);
      if (i < 2) {
        const title = await page.locator(i === 0 ? "#title" : "#intro").boundingBox();
        const nav = await page.locator(".step").boundingBox();
        assert(
          title.y + title.height <= nav.y || title.x + title.width <= nav.x,
          width + "px title overlaps navigation",
        );
        const hint = await page.locator("#hint").boundingBox();
        if (hint) assert(hint.x + hint.width <= nav.x, width + "px hint overlaps navigation");
        assert(
          await page
            .locator("#next span")
            .evaluate((el) => el.offsetHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1),
          width + "px button label wraps",
        );
      }
    }
  }
  console.log("All eight stops have reachable markers, controls and minimap destinations at nine sizes");
  if (process.argv.includes("--thumbnails")) {
    await page.setViewportSize({ width: 660, height: 500 });
    await page.goto(new URL("?island", url).href);
    for (const [i, name] of stops.entries()) {
      await page.keyboard.press(String(i + 1));
      await stop(page, i, { thumbnail: true });
      await render(page, name);
    }
    // Keep the same projection as the thumbnails at higher resolution.
    await page.setViewportSize({ width: 1980, height: 1500 });
    for (const [i, label, name] of [...seats, [4, "MercaTUM demo", "award"], [6, "Vlogs", "vlogs"]]) {
      await page.keyboard.press(String(i + 1));
      await stop(page, i, { thumbnail: true });
      await button(label).click();
      await render(page, name);
      await close();
    }
    await page.keyboard.press("6");
    await stop(page, 5, { thumbnail: true });
    await button("Trail gear").click();
    await render(page, "gear");
    await button("My backpack").click();
    await render(page, "pack");
    await close();
    await walk(page, "ArrowRight", "x", 1.7);
    await page.keyboard.up("ArrowRight");
    await page.locator("#sit").click();
    await page.locator(".shortcuts").waitFor();
    await render(page, "tools");
    await renderPanorama(page);
  }
  await page.close();

  const phone = await open({ phone: true });
  await phone.locator("#walk").tap();
  await checkJump(phone, () => phone.locator("#jump").tap());
  for (const key of ["arrowright", "arrowdown"]) {
    await phone.locator('[data-key="' + key + '"]').tap();
    await phone.evaluate(() => new Promise(requestAnimationFrame));
  }
  await phone.locator("#done").tap();
  const { x, z } = await phone.locator(actor).evaluate((el) => ({ ...el.dataset }));
  assert(+x > -0.3 && +z > 1.65, "On-screen arrows should move the player");
  assert(await phone.locator("#pad").isHidden());
  await phone.locator("#luna").tap();
  assert.equal(await phone.locator("#heading").innerText(), "Luna");
  await phone.locator("#close").tap();
  await swipe(phone, 480, 250);
  await stop(phone, 1);
  await swipe(phone, 250, 480);
  await stop(phone, 0);
  await destinations(phone).last().tap();
  await stop(phone, 7);
  assert.equal(await phone.locator("dialog").isVisible(), false);
  await phone.close();
  const moving = await open({ motion: "no-preference" });
  for (const [i, key] of [[1, "ArrowRight"], [0, "ArrowLeft"], [1], [2], [3]]) {
    if (key) await moving.keyboard.down(key);
    else await moving.mouse.wheel(0, 160);
    await moving.locator("#markers").waitFor({ state: "hidden", timeout: 30000 });
    if (key) await moving.keyboard.up(key);
    if (i < 2) {
      await moving.locator("#route").waitFor();
      assert(await moving.locator("#skip").isVisible());
      assert(await moving.locator("#horizon").isVisible());
      assert.deepEqual(
        await moving.locator("#route span").allTextContents(),
        i === 1 ? ["IST", "MUC"] : ["MUC", "IST"],
      );
    } else assert(await moving.locator("#route").isHidden());
    await checkMinimap(moving, i);
    await stop(moving, i);
    await checkScenery(moving, i);
    if (i < 2) {
      assert.equal(
        await moving.locator("#location small").textContent(),
        i === 1 ? "Technical University of Munich" : "İstanbul Erkek Lisesi",
      );
    }
    assert(await moving.locator("#cinema").isHidden());
    assert(await moving.locator("#route").isHidden());
  }
  await checkWalking(moving);
  await checkBike(moving);
  await checkTrailJump(moving);
  await moving.keyboard.press("4");
  await stop(moving, 3);
  // Change course while walking, then again while the plane is in the air.
  await moving.setViewportSize({ width: 390, height: 844 });
  await moving.keyboard.press("PageUp");
  await moving.locator("#markers").waitFor({ state: "hidden" });
  await checkMinimap(moving, 2);
  await destinations(moving).first().click();
  await stop(moving, 0);
  await moving.keyboard.press("PageDown");
  await moving.locator("#route").waitFor();
  await checkMinimap(moving, 1);
  await destinations(moving).nth(5).click();
  await stop(moving, 5);
  assert(await moving.locator("#route").isHidden());
  // Skip in either direction without stranding the map in its letterboxed view.
  await moving.keyboard.press("Home");
  await moving.locator("#next").click();
  await moving.locator("#skip").click();
  await stop(moving, 1);
  assert(await moving.locator("#cinema").isHidden());
  await moving.locator("#back").click();
  await moving.locator("#route").waitFor();
  await moving.keyboard.press("Escape");
  await stop(moving, 0);
  assert(await moving.locator("#horizon").isHidden());
  await moving.close();
  const still = await open({ flat: true, phone: true });
  await still.waitForFunction(() => document.querySelector("#atlas").naturalWidth === 4000);
  const checkPanorama = async () => {
    assert(await still.locator("#atlas").isVisible());
    assert(await still.locator("#still").isHidden(), "Island previews must not cover the runways or rails");
    assert.equal(await still.locator('#landscape div[style*="walkers.webp"]:visible').count(), 2);
  };
  await checkPanorama();
  await checkCompactViews(still);
  await still.locator("#luna").tap();
  await checkPanorama();
  await still.locator("#close").tap();
  await still.locator(".speech").tap();
  assert.equal(await still.locator("#heading").innerText(), "İstanbul Erkek Lisesi");
  assert(await still.locator("#minimap").isHidden());
  await still.locator("#close").tap();
  await walk(still, "ArrowLeft", "x", -0.2);
  await still.keyboard.up("ArrowLeft");
  await walk(still, "ArrowRight", "x", 0.2);
  await still.keyboard.up("ArrowRight");
  await stop(still, 0);
  await still.locator("#next").tap();
  await stop(still, 1);
  await checkPanorama();
  assert.equal(await still.locator('#landscape div[style*="parked.webp"]:visible').count(), 1);
  await still.getByRole("button", { name: "Computer science at TUM" }).tap();
  assert.equal(await still.locator("#heading").innerText(), "Computer science");
  await still.locator("#close").tap();
  // Dismissing the touch controls at the gate must not strand Arda.
  await still.locator("#walk").tap();
  await walk(still, "d", "x", 5.31);
  await still.keyboard.up("d");
  await still.locator("#done").tap();
  await stop(still, 2);
  await checkPanorama();
  await checkScenery(still, 2);
  assert.equal(await still.locator(actor).getAttribute("data-x"), "-0.300");
  await destinations(still).nth(3).tap();
  await stop(still, 3);
  await checkPanorama();
  await checkStations(still, true);
  await destinations(still).nth(6).tap();
  await stop(still, 6);
  // On the 390 × 844 phone, tap the badge and camera directly, away from the pin.
  for (const [x, y] of [[191, 340], [126, 386]]) {
    await still.touchscreen.tap(x, y);
    await still.locator("dialog").waitFor();
    assert.equal(await still.locator("#heading").innerText(), "Behind the camera");
    await still.waitForFunction(() => {
      const tile = document.querySelector("#still");
      return tile.naturalWidth === 1980 && tile.currentSrc.endsWith("/world/vlogs.webp");
    });
    await still.locator("#close").tap();
    await still.locator("#markers:not(.returning) .speech").waitFor();
  }
  await checkBike(still, true);
  await checkTrailJump(still);
  await destinations(still).nth(5).tap();
  await stop(still, 5);
  await checkComputer(still, true);
  for (const [label, view] of [
    ["Everyday kit", "gear"],
    ["Close", null],
    ["Trail gear", "gear"],
    ["My backpack", "pack"],
    ["Back to the jackets", "gear"],
    ["Close", null],
  ]) {
    await still.getByRole("button", { name: label, exact: true }).tap();
    if (!view) {
      await checkPanorama();
      continue;
    }
    await still.waitForFunction((view) => {
      const image = document.querySelector("#still");
      return (
        !image.hidden && image.naturalWidth === 1980 && image.currentSrc.endsWith("/world/" + view + ".webp")
      );
    }, view);
  }
  // Reload #projects to exercise a direct visit.
  await still.emulateMedia({ reducedMotion: "no-preference" });
  await still.reload({ waitUntil: "domcontentloaded" });
  assert.equal(await still.locator("body[data-intro]").count(), 0, "Deep links should skip the intro");
  await stop(still, 5);
  await checkScenery(still, 5);
  assert(await still.locator("#hero").isHidden());
  await still.goto("about:blank");
  await still.goto(new URL("#macbook", url).href);
  await still.locator('#minimap button[aria-label="Travel to My desk"][aria-current="true"]').waitFor();
  assert.equal(new URL(still.url()).pathname, "/");
  await still.goto("about:blank");
  await still.goto(url, { waitUntil: "domcontentloaded" });
  await checkIntro(still, "tap");
  await checkPanorama();
  await still.reload({ waitUntil: "domcontentloaded" });
  await checkIntro(still, "escape");
  console.log("Intro autoplay, mobile tap, Escape, reduced motion and project deep link passed");
  assert.deepEqual(errors, []);
  console.log("Touch, animated wheel travel and WebGL-disabled fallback passed");
}

try {
  if (process.argv.includes("--panorama")) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await renderPanorama(page);
  } else await exerciseWorld();
} finally {
  await browser.close();
}
