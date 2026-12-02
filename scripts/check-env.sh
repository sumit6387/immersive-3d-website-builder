#!/usr/bin/env bash
# Reports which local tools the immersive-3d-website-builder workflow can use.
# Usage: bash check-env.sh   (run from the target project root)
have() { command -v "$1" >/dev/null 2>&1; }
row() { printf '%-26s %s\n' "$1" "$2"; }

echo "== Runtime"
row node "$(have node && node -v || echo MISSING - required)"
for pm in npm pnpm yarn bun; do have $pm && row "$pm" "$($pm --version 2>/dev/null)"; done
echo "== Project"
if [ -f package.json ]; then
  row package.json present
  node -e '
    const p = require("./package.json"); const d = { ...p.dependencies, ...p.devDependencies };
    const keys = ["react","next","vite","three","@react-three/fiber","@react-three/drei","@react-three/postprocessing","gsap","@gsap/react","lenis","motion","framer-motion","zustand","tailwindcss","playwright","typescript","vue","svelte","astro"];
    for (const k of keys) if (d[k]) console.log(k.padEnd(27) + d[k]);'
else row package.json "none (new project)"; fi
echo "== Media / documents"
row ffmpeg "$(have ffmpeg && echo yes || echo 'MISSING - reference video frames unavailable')"
row textutil "$(have textutil && echo 'yes (DOC/DOCX)' || echo no)"
row pandoc "$(have pandoc && echo yes || echo no)"
row pdftotext "$(have pdftotext && echo yes || echo 'no (Read tool handles PDFs)')"
echo "== 3D"
row blender "$(have blender && blender -b --version 2>/dev/null | head -1 || echo 'not found - use procedural geometry')"
echo "== Browser QA"
PW_CACHE="${PLAYWRIGHT_BROWSERS_PATH:-$HOME/Library/Caches/ms-playwright}"; [ -d "$PW_CACHE" ] || PW_CACHE="$HOME/.cache/ms-playwright"
row "playwright browsers" "$(ls "$PW_CACHE" 2>/dev/null | grep -E '^chromium' | tr '\n' ' ' || true)"
row "playwright in project" "$( [ -d node_modules/playwright ] && echo yes || echo 'no - npm i -D playwright')"
row "Google Chrome" "$( [ -d '/Applications/Google Chrome.app' ] || have google-chrome && echo yes || echo no)"
echo "Also check with ToolSearch: browser/screenshot MCP tools, image or 3D generation tools."
