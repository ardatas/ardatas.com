---
title: "Julia Set Explorer"
summary: "Interactive fractals powered by C, WebAssembly, and SIMD"
coverImage: "/assets/julia.svg"
order: 0
href: "/julia/"
---

[Explore the Julia set](/julia/) with adjustable parameters, animation, and a
WebAssembly renderer built from the original C project. Each pixel represents a starting point for the iteration z → z² + c. Moving the real or imaginary part of c changes the boundary across the whole image.

The SIMD implementation evaluates four pixels at once. In the native C benchmark, an 800 × 600 image at 100 iterations took 4.30 ms on a Ryzen 9 5950X, down from 13.18 ms with the scalar renderer. The browser explorer uses lower-resolution previews while moving and refines the image when the view settles.
