#!/usr/bin/env bash
# Rebuild the validation core.
#
#   ./build.sh    verify, run the tests under ASan, then compile dist/portfolio_core.wasm
set -euo pipefail
cd "$(dirname "$0")"

LYN="${LYN_BIN:-lyn}"
if ! command -v "$LYN" >/dev/null 2>&1; then
  echo "lyn is not installed; see https://github.com/Exelyn-Research/lyn-lang" >&2
  exit 1
fi

mkdir -p dist

"$LYN" verify src/portfolio_core.lyn --ai-json
"$LYN" test src/ --asan
"$LYN" build src/portfolio_core.lyn --target wasm32-wasi -o dist/portfolio_core.wasm

for file in assets/lyn-core.js assets/theme-boot.js assets/ui.js assets/image-tools.js \
  assets/templates.js assets/editor.js assets/share.js assets/app.js; do
  node --check "$file"
done

echo "built dist/portfolio_core.wasm ($(wc -c < dist/portfolio_core.wasm) bytes)"
