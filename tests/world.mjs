// Run against pnpm preview. Supply PLAYWRIGHT_MODULE if Playwright is installed elsewhere.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.WORLD_TEST_URL || "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const stops = ["munich", "istanbul", "research", "experience", "community", "projects", "studio", "trail"];
const errors = [];

async function open({ motion = "reduce", flat = false, phone = false } = {}) {
  const page = await browser.newPage({
    reducedMotion: motion,
    hasTouch: phone,
    viewport: phone ? { width: 390, height: 844 } : { width: 1100, height: 720 },
  });
  page.setDefaultTimeout(7500);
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
  await page.goto(url);
  await page.locator(".speech").waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator(flat ? "#still" : "#world").count(), 1);
  return page;
}

async function stop(page, i) {
  await page.waitForFunction(
    (i) => document.querySelector("#category").textContent.startsWith("0" + (i + 1)),
    i,
  );
  await page.locator(".speech").waitFor();
  if (i) assert.equal(new URL(page.url()).hash, "#" + stops[i]);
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

try {
  const page = await open();
  assert(await page.locator("#back").isHidden());
  assert.equal(await page.locator("#intro").textContent(), "a curious mind based in Munich");
  const close = async () => {
    await page.keyboard.press("Escape");
    await page.locator("dialog").waitFor({ state: "hidden" });
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const heading = () => page.locator("#heading").innerText();
  await button("Hi, I’m Arda!").click();
  assert.equal(await heading(), "Arda Taş");
  await button("Meet Luna").click();
  assert.equal(await heading(), "Luna");
  await close();
  assert(await page.locator(".speech").evaluate((el) => document.activeElement === el));
  await button("Fly to Istanbul").click();
  await stop(page, 1);
  assert(await page.locator("#route").isHidden());
  await button("İstanbul Erkek Lisesi").click();
  assert.equal(await heading(), "İstanbul Erkek Lisesi");
  assert.match(await page.locator("dialog").innerText(), /German Abitur/);
  await page.locator("dialog").getByRole("button", { name: "Fly to Munich" }).click();
  await stop(page, 0);
  assert(await page.locator("#intro").isVisible());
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
  await page.keyboard.press("r");
  await page.keyboard.press("m");
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".places img")].every((i) => i.naturalWidth === 660),
  );
  assert.equal(await page.locator(".places button").count(), stops.length);
  await page.locator(".places button").nth(5).click();
  await stop(page, 5);
  await button("MacBook Pro").click();
  assert.equal(await heading(), "~/Projects");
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
    await page.locator(".return").click();
    assert(await file.evaluate((node) => node.open));
  }
  await close();
  await page.locator("#next").click();
  await stop(page, 6);
  await button("Read my posts").click();
  await button("Searching experiment records").click();
  assert.match(await page.locator("article").innerText(), /225 reconstructed HDF5/);
  await close();
  await button("My phone").click();
  for (const href of [
    "https://x.com/simdiverge",
    "https://linkedin.com/in/arda-tas",
    "https://github.com/ardatas",
    "mailto:inquiries@ardatas.com",
  ]) {
    assert(await page.locator('dialog a[href="' + href + '"]').isVisible());
  }
  await close();
  await page.goBack();
  await stop(page, 5);
  await page.keyboard.press("End");
  await stop(page, 7);
  await page.locator("#next").click();
  await stop(page, 0);
  console.log("Orbit, zoom, focus, history, contacts and project reader passed");

  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [480, 640],
    [768, 1024],
    [800, 730],
    [844, 390],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height });
    for (let i = 0; i < stops.length; i++) {
      await page.keyboard.press(String(i + 1));
      await stop(page, i);
      const blocked = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#markers button,header button,.tools button,.step button:not([hidden])",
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
        const title = await page.locator(i ? "#title" : "#intro").boundingBox();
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
  console.log("All eight stops have reachable markers and controls at eight sizes");
  if (process.argv.includes("--thumbnails")) {
    await page.setViewportSize({ width: 660, height: 500 });
    for (const [i, name] of stops.entries()) {
      await page.keyboard.press(String(i + 1));
      await stop(page, i);
      const input = await page.screenshot({
        omitBackground: true,
        style:
          "body{background:transparent!important} #world{filter:none!important} #paper,header,.hud,#markers{display:none!important}",
      });
      execFileSync("cwebp", ["-quiet", "-q", "88", "-o", "public/world/" + name + ".webp", "--", "-"], {
        input,
      });
    }
  }
  await page.close();

  const phone = await open({ phone: true });
  await phone.locator("#luna").tap();
  assert.equal(await phone.locator("#heading").innerText(), "Luna");
  await phone.locator("#close").tap();
  await swipe(phone, 480, 250);
  await stop(phone, 1);
  await swipe(phone, 250, 480);
  await stop(phone, 0);
  assert.equal(await phone.locator("dialog").isVisible(), false);
  await phone.close();
  const moving = await open({ motion: "no-preference" });
  for (const i of [1, 0, 1, 2, 3]) {
    await moving.mouse.wheel(0, i === 0 ? -160 : 160);
    await moving.locator("#markers").waitFor({ state: "hidden" });
    if (i !== 3) {
      await moving.locator("#route").waitFor();
      assert.deepEqual(
        await moving.locator("#route span").allTextContents(),
        i === 1 ? ["MUC", "IST"] : ["IST", "MUC"],
      );
    } else assert(await moving.locator("#route").isHidden());
    await stop(moving, i);
    assert(await moving.locator("#route").isHidden());
  }
  await moving.close();
  const still = await open({ flat: true, phone: true });
  await still.locator("#next").tap();
  await stop(still, 1);
  await still.waitForFunction(() => document.querySelector("#still").naturalWidth === 660);
  await still.locator(".speech").tap();
  assert.equal(await still.locator("#heading").innerText(), "İstanbul Erkek Lisesi");
  assert.deepEqual(errors, []);
  console.log("Touch, animated wheel travel and WebGL-disabled fallback passed");
} finally {
  await browser.close();
}
