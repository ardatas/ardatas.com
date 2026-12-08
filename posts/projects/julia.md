---
title: "Profiling a SIMD Julia-set renderer"
summary: "A C17/SSE4.2 performance study with byte-for-byte correctness checks"
coverImage: "/assets/julia.svg"
order: -5
---

I profiled our C17 Julia-set renderer, identified the active-mask bottleneck, and fixed a correctness bug that let escaped lanes become active again. I also helped design the experiments that checked the SIMD output against the scalar reference. The main SIMD implementation was led by teammate Noah.

### Benchmark and correctness

At the default settings (800 × 600, maximum 100 iterations), our team measured **4.30 ms with SSE4.2 versus 13.18 ms with the scalar renderer** on an AMD Ryzen 9 5950X. The reported timings average 100 runs; the project report gives the compiler, flags, and inputs. We compared output hashes across more than 30 scenarios, including widths not divisible by four and early escape cases. Outputs matched byte for byte.

[Read the project report and workload distribution](https://github.com/ardatas/gra26capsproject#project-report) · [Try the WebAssembly demo](/julia/)
