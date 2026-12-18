#!/usr/bin/env bash
# Make a release artifact, never deploy it. All legacy non-root files are immutable.
set -euo pipefail
repo="$(git rev-parse --show-toplevel)"
release="$repo/release/wellness-homepage"
legacy=84b0717eb71d218e5da5463bd61affbf265d8c36
design=7eb169140b5a38e818aab7acb285dd12e4d15154
out="${1:-$repo/homepage-release}"
if [[ -e "$out" ]]; then echo "Output directory must not exist" >&2; exit 1; fi
if [[ "$(bun --version)" != 1.4.5 ]]; then echo "Use Bun 1.4.5 to match verified design CI" >&2; exit 1; fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/design" "$tmp/legacy" "$tmp/pack"
git -C "$repo" archive "$legacy" public | tar -x -C "$tmp/legacy"
git -C "$repo" archive "$design" src index.html tsconfig.json package.json bun.lock vite.config.ts server.ts public/icon.svg public/apple-touch-icon.png | tar -x -C "$tmp/design"
cp "$release/Homepage.tsx" "$tmp/design/src/App.tsx"
cp "$release/vite.homepage.ts" "$tmp/design/vite.config.ts"
cd "$tmp/design"
python3 - <<'PY'
from pathlib import Path
p=Path('src/components/DisplayWorkspaceBar.tsx')
s=p.read_text()
replacements={
 'Guest mode':'Sign in', 'Mod tetamu':'Log masuk', 'وضع الضيف':'تسجيل الدخول',
 '!isInstalled && !isInstallable && isIOS':'!isInstalled && !isInstallable && isIOS && window.isSecureContext && Boolean(navigator.serviceWorker?.controller)',
}
for old,new in replacements.items():
 assert s.count(old)==1,old
 s=s.replace(old,new)
p.write_text(s)
p=Path('index.html')
s=p.read_text().replace('href="/icon.svg"','href="/wellness2/icon.svg"').replace('href="/apple-touch-icon.png"','href="/wellness2/apple-touch-icon.png"')
p.write_text(s)
PY
bun install --frozen-lockfile --prefer-offline
bun run lint
bun run build
cp -a "$tmp/legacy/public/." "$tmp/pack/"
mkdir "$tmp/pack/wellness2"
cp -a dist/assets "$tmp/pack/wellness2/"
cp public/icon.svg public/apple-touch-icon.png "$tmp/pack/wellness2/"
if [[ ! -d "$tmp/pack/v1" ]]; then
  mkdir "$tmp/pack/v1"
  cp "$tmp/pack/index.html" "$tmp/pack/v1/index.html"
else
  echo "Legacy v1 route already exists; review before proceeding." >&2; exit 1
fi
cp dist/index.html "$tmp/pack/index.html"
python3 "$release/verify.py" "$tmp/legacy/public" "$tmp/pack"
if [[ "${WELLNESS_BROWSER_CHECK:-0}" == 1 ]]; then
  cp "$release/browser.mjs" browser.mjs
  if [[ "${WELLNESS_INSTALL_CHROMIUM:-0}" == 1 ]]; then
    ./node_modules/.bin/playwright install --with-deps chromium
  fi
  node browser.mjs "$tmp/pack"
fi
if [[ "${WELLNESS_WRANGLER_DRY_RUN:-0}" == 1 ]]; then
  printf '%s\n' "{\"name\":\"tgpu-wellness\",\"compatibility_date\":\"2026-11-03\",\"assets\":{\"directory\":\"$tmp/pack\"}}" > homepage-wrangler.jsonc
  WRANGLER_SEND_METRICS=false ./node_modules/.bin/wrangler deploy --config homepage-wrangler.jsonc --dry-run --outdir "$tmp/dry-run"
fi
cp -a "$tmp/pack" "$out"
