#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# Keep the pinned vendor files intact. Both native and Wasm builds consume
# the same temporary source, with no fuzzy matching when upstream changes.
build=$(mktemp -d)
trap 'rm -rf "$build"' EXIT
patch -sf -F 0 -o "$build/julia.c" src/julia/vendor/julia.c < src/julia/escape-radius.patch
flags=(-std=c17 -O3 -ffp-contract=off -Isrc/julia/vendor)
if [[ ${1:-} == --native-reference ]]; then
    "${CC:-cc}" "${flags[@]}" -U__SSE2__ tests/julia-reference.c "$build/julia.c" -lm -o "$2"
    exit 0
fi

# Use Emscripten 4.0.15 for reproducible checked-in browser artifacts.
EMCC="${EMCC:-emcc}"
if ! command -v "$EMCC" >/dev/null; then
    echo 'Install Emscripten 4.0.15 and activate its environment, or set EMCC.' >&2
    exit 1
fi
version=$("$EMCC" -dumpversion)
if [[ "$version" != 4.0.15 && "$version" != 4.0.15-git ]]; then
    echo "Expected Emscripten 4.0.15, found $version." >&2
    exit 1
fi
mkdir -p public/julia
common=(
    "${flags[@]}" --no-entry
    src/julia/bridge.c "$build/julia.c"
    -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=worker,node
    -sFILESYSTEM=0 -sALLOW_MEMORY_GROWTH=1 -sMAXIMUM_MEMORY=67108864
    '-sEXPORTED_FUNCTIONS=["_prepare","_get_pixels","_render_rows"]'
    '-sEXPORTED_RUNTIME_METHODS=["HEAPU8"]'
)
"$EMCC" "${common[@]}" -msimd128 -msse2 -o public/julia/renderer-simd.js
"$EMCC" "${common[@]}" -fno-vectorize -fno-slp-vectorize -o public/julia/renderer-scalar.js

# A content-addressed manifest also versions the worker's imported assets.
python3 scripts/julia-manifest.py
