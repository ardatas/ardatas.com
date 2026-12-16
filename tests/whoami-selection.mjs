// Run against the built site with the Playwright module used by links-touch.mjs.
import assert from "node:assert/strict";
const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
const url = process.env.PROFILE_TEST_URL || "http://127.0.0.1:4173/";

async function checkIntro(page) {
  const note = page.locator(".whoami-note");
  assert.match(await note.innerText(), /especially GPU performance and AI inference/);
  assert.equal(await note.evaluate(el => [el, ...el.querySelectorAll("*")].every(node => {
    const style = getComputedStyle(node);
    return style.clipPath === "none" && style.visibility === "visible" && style.opacity === "1";
  })), true, "The complete intro must be visible without interaction");
  assert.equal(await note.locator(".handwritten-ring path").evaluate(
    path => getComputedStyle(path).strokeDasharray
  ), "none", "The location circle must be complete from the first paint");
  const mail = page.locator('#contact a[href="mailto:inquiries@ardatas.com"]');
  assert(await mail.isVisible());
  assert.equal((await mail.innerText()).trim(), "inquiries@ardatas.com");
  assert(await note.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
  assert(await page.locator("#contact").evaluate(el => el.scrollWidth <= el.clientWidth + 1));
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch({ executablePath: process.env[engine.name().toUpperCase() + "_PATH"] });
  try {
    const page = await browser.newPage({ reducedMotion: "no-preference" });
    let resume;
    const bundle = new Promise(resolve => { resume = resolve; });
    await page.route("**/*", async route => {
      const request = new URL(route.request().url());
      if (request.origin !== new URL(url).origin) return route.abort();
      if (request.pathname === "/loading-state.js") await bundle;
      return route.continue();
    });
    await page.goto(url, { waitUntil: "commit" });
    await page.locator(".whoami-note").waitFor();
    await checkIntro(page);
    resume();
    await page.locator("#contact-profiles .github-contact-surface").waitFor({ state: "attached" });
    for (const width of [320, 390, 768, 1280, 1366]) {
      await page.setViewportSize({ width, height: 844 });
      await checkIntro(page);
      const sizes = await page.evaluate(() => [".whoami-note", ".section-title", "#experience .section-title"]
        .map(selector => parseFloat(getComputedStyle(document.querySelector(selector)).fontSize)));
      assert(Math.abs(sizes[0] - Math.min(31, Math.max(29, width * 0.024))) < 0.01);
      assert.deepEqual(sizes.slice(1), width < 640 ? [20, 18] : [22, 20]);
    }
    await page.locator(".whoami-note").evaluate(el => window.getSelection().selectAllChildren(el));
    assert.match(await page.evaluate(() => window.getSelection().toString()), /Munich, Germany/);
    await page.evaluate(() => window.getSelection().removeAllRanges());
    await checkIntro(page);
    console.log(engine.name(), "first paint, contacts and selection passed");
  } finally {
    await browser.close();
  }
}
