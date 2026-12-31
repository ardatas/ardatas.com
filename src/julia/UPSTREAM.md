# Julia renderer provenance

Source: https://github.com/ardatas/gra26capsproject
Commit: `e5af0e9e53fb4fbd171c75352a225d2697dc3280`

Original project by Arda Tas, Erdeniz, and Noah. See the upstream README for
individual contributions. The upstream repository has no license file; these
vendored files retain their upstream provenance and are not represented as
covered by this website's MIT license.

`vendor/julia.c`, `vendor/julia.h`, and `vendor/utils.h` come from
`Implementierung/`. The only change to the vendored source is an
`#if defined(__SSE2__)` guard around the two SIMD color helper functions, which
allows the existing scalar fallback to compile on non-SSE targets.

Removing just that guard gives the pinned upstream `julia.c` SHA-256
`e7cdf0089317c8de18fa2316ff299f3ab25e68e41d25018d323d26a28cc58b1d`.
The native parity test checks this before building. The checked-in guarded file
has SHA-256 `65638a585d9848c650d5ca6105d31620940561dfa207ff490fd49fe03ecac984`.

## Local escape-radius correction

`scripts/build-julia.sh` applies `escape-radius.patch` to a temporary copy with
`patch` (zero fuzz). The native scalar reference, scalar Wasm, SIMD lanes and
scalar tail use the same correction. The vendor files stay unchanged.

The explorer allows each component of `c` in [-10, 10]. For `r = |z|` and
`C = |c|`, the reverse triangle inequality gives `|z² + c| >= r² - C`.
Once `r > R = 1/2 + sqrt(C + 1/4)`, each step increases the magnitude by at
least `r² - C - r > 0`. That lower bound increases with r, so the orbit
diverges. Equality must stay inside. For example, with `c = -6`, both
`z = -3` and `z = 3` map to the fixed point 3.

For `C <= 2` the existing radius 2 is safe and preserves escape colors.
Above 2 the kernel computes `R² = C + R` in double precision outside the
pixel loop. It allows one float epsilon of relative headroom before rounding
the threshold to float, since the two squared components round before their
sum. The recurrence, iteration counting and palettes stay unchanged.

`bridge.c` preserves float row coordinates, expands grayscale or BGR0 pixels
into opaque RGBA, and exposes bounded row rendering for worker cancellation.

Compile using Emscripten 4.0.15 with `bash scripts/build-julia.sh`.
Both SIMD (`-msimd128 -msse2`) and scalar artifacts are checked into
`public/julia/`, so ordinary website builds do not require Emscripten.
No pthreads, SharedArrayBuffer, server renderer, or cross-origin isolation is
required. The generated browser assets inherit the original source provenance.

Run `node tests/julia-renderer.mjs` for direct pixel expectations and native
parity. After `pnpm build`, serve `dist` on port 8766 and run
`node tests/julia-escape-browser.mjs` and `node tests/julia-browser.mjs`.
The first checks shared URL parameters through the real worker and canvas
with SIMD enabled and with the scalar fallback.

Update the pinned source explicitly and rerun the renderer parity tests whenever
updating the project. Do not fetch a moving upstream branch during site builds.
