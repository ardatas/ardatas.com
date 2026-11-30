#!/bin/bash

set -e

rm -rf dist
mkdir -p dist/assets dist/portrait

python3 scripts/julia-manifest.py
pnpm run typecheck

# HTML includes a hash of the finished stylesheet for cache invalidation.
pnpm tailwindcss -i ./src/index.css -o ./dist/index.css --minify
uv run python src/build.py --output dist --no-clean

assets=(
    arda-portrait.jpg
    blockchain.svg
    experience.svg
    fundraising.svg
    julia.svg
    linux-hpc.svg
    hugeicons.svg
    logo-github.svg
    logo-linkedin.svg
    logo-header.png
    logo-istanbul-erkek.png
    logo-larpyourresume.svg
    logo-strava.svg
    logo-tbc.png
    logo-tum.png
    logo-tum-education.svg
    logo-uhrwerk.png
    logo-werkio.png
    logo-zarm.png
    ribbon-field.webp
    ribbon-field-portrait.webp
    portfolio-systems.svg
    projects.svg
    toolkit.svg
    tum-cs.svg
    werkio.svg
    workshops.svg
)
for asset in "${assets[@]}"; do
    cp "public/assets/$asset" dist/assets/
done
cp public/{favicon.svg,favicon.ico,favicon.png,apple-touch-icon.png,robots.txt} dist/
cp public/{link-conversion.js,site-path.css,footer-plane.js,whoami-handwriting.js} dist/
cp -R public/{travel,resume-builder,macbook} dist/
cp public/portrait/arda-tiles{,-mobile}.webp dist/portrait/
cp -R public/julia/. dist/julia/

uv run python src/optimize_images.py
