import assert from 'node:assert/strict';

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.JULIA_TEST_URL || 'http://127.0.0.1:8766';

// The first row spans [-3, 3]. Both endpoints map to 3, a fixed point of
// z² - 6, while the midpoint reaches -6 after one step. Width 65 exercises
// a four-pixel SIMD group and the scalar remainder in the same frame.
const url = new URL('/julia/?cr=-6&ci=0&sr=-3&si=0&width=65&height=64&res=0.09375&iterations=100&color=0', base);
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const mode of ['simd', 'scalar']) {
      const page = await browser.newPage();
      if (mode === 'scalar') await page.route('**/renderer-simd.wasm*', route => route.abort());
      await page.goto(url.href);
      await page.waitForFunction(() => Number(document.querySelector('[data-julia]')?.dataset.frames) > 0);
      assert.equal(await page.locator('[data-julia]').getAttribute('data-renderer'), mode);
      const samples = await page.locator('[data-julia] canvas').evaluate(canvas => {
        const ctx = canvas.getContext('2d');
        return [0, 32, 64].map(x => Array.from(ctx.getImageData(x, 0, 1, 1).data));
      });
      assert.deepEqual(samples, [[0, 0, 0, 255], [251, 251, 251, 255], [0, 0, 0, 255]],
        engine.name() + ' ' + mode + ' fixed-point row');
      console.log(engine.name(), mode, 'escape-radius pixels pass');
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
