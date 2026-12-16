#!/bin/bash
# Keep retired release files recoverable outside both document roots.
set -eu
shopt -s nullglob
backup="$HOME/.retired-portfolio-releases/$(date +%Y%m%d-%H%M%S)"
retire() {
    local group=$1 file=$2
    [ -e "$file" ] || return 0
    mkdir -p -m 700 "$backup/$group"
    mv -- "$file" "$backup/$group/"
}
for name in _next _not-found _not-found.html _not-found.txt index.txt appointment-picker.js whoami-handwriting.js; do
    retire portfolio "${1%/}/$name"
done
for file in "${1%/}"/__next.*.txt; do retire portfolio "$file"; done
for file in "${2%/}"/assets/index-*.{js,css}; do
    [ -f "studyplan/dist/assets/${file##*/}" ] || retire studyplan "$file"
done
