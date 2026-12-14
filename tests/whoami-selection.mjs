// Run against the built site with the Playwright module used by links-touch.mjs.
import assert from "node:assert/strict";
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.PROFILE_TEST_URL || "http://127.0.0.1:4173/";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ executablePath: process.env[engine.name().toUpperCase() + "_PATH"] });
  try {
    const page = await browser.newPage({ reducedMotion: "no-preference" });
    await page.route("**/*", route => {
      const request = new URL(route.request().url());
      return request.origin === new URL(url).origin &&
        (request.pathname === "/" || request.pathname === "/index.css" || request.pathname === "/whoami-handwriting.js")
        ? route.continue() : route.abort();
    });
    await page.goto(url, { waitUntil: "domcontentloaded" });
    const note = page.locator("[data-handwritten]");
    const clipped = () => note.evaluate(el =>
      Array.from(el.querySelectorAll(".handwritten-word")).some(word => getComputedStyle(word).clipPath !== "none")
    );
    assert(await clipped(), "Expected the handwriting reveal to be in progress");
    await note.evaluate(el => window.getSelection().selectAllChildren(el));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await clipped(), false, "Selecting the intro must reveal every word immediately");
    assert.match(await page.evaluate(() => window.getSelection().toString()), /Munich, Germany/);
    await page.evaluate(() => window.getSelection().removeAllRanges());
    assert.equal(await clipped(), false, "Clearing selection must not restart the animation");
    console.log(engine.name(), "selection passed");
  } finally {
    await browser.close();
  }
}
