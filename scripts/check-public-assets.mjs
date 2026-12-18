import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const walk = (root) => fs.readdirSync(root, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(root, e.name);
  assert.ok(!/(?:^|\/)(?:aistudio|\.env(?:\.|$)|firebase-applet-config\.json)|\.(?:map|pem|key)$/i.test(p), 'Disallowed public artifact: ' + p);
  assert.ok(!e.isSymbolicLink(), 'Public symlink: ' + p);
  return e.isDirectory() ? walk(p) : [p];
});
walk('public');
const files = walk('dist');
const check = (name) => assert.ok(fs.statSync('dist/' + name).size > 0, 'Missing compiled asset: ' + name);
for (const name of ['index.html','404.html','tgpu-feedback.js','tgpu-feedback.css','assets/TGPU Wellness Green Gold Logo.png','assets/family-hero.webp','wellness-whatsapp-preview.jpg','robots.txt','sitemap.xml','account.html','sign-up.html','reset-password.html','auth-confirm.html','v1/index.html','moringa/index.html','kunyit-hitam/index.html','sacha-inchi/index.html','tongkat-ali/index.html','manifest.webmanifest','sw.js','pwa-192x192.png','pwa-512x512.png','pwa-maskable-512x512.png']) check(name);
const html = fs.readFileSync('dist/index.html','utf8');
assert.match(html, /<title>TGPU Wellness/);
assert.match(html, /https:\/\/wellness\.tgpu\.my\//);
assert.match(html, /<script[^>]+src="\/assets\/[^"]+\.js"/);
assert.match(html, /wellness-whatsapp-preview\.jpg/);
assert.match(html, /Manrope/);
assert.match(html, /Noto\+Kufi\+Arabic/);
assert.match(html, /tgpu-feedback\.js/);
assert.doesNotMatch(html, /\/src\/main\.tsx/);
const sw = fs.readFileSync('dist/sw.js', 'utf8');
assert.doesNotMatch(sw, /["']url["']\s*:\s*["'][^"']*aistudio/i);
const code = files.filter(p => /\.js$/.test(p)).map(p => fs.readFileSync(p, 'utf8')).join('\n');
assert.doesNotMatch(code, /aniesbakes-tgpu-bakes/i);
assert.match(code, /Guest session/);
assert.doesNotMatch(code, /wellness-local-sign-in-verification|VITE_WELLNESS_AUTH_TEST|Test Google Sign-In/, 'Local sign-in verifier must not ship in compiled assets');
const manifest = JSON.parse(fs.readFileSync('dist/manifest.webmanifest', 'utf8'));
assert.equal(manifest.display, 'standalone');
assert.equal(manifest.start_url, '/');
for (const icon of manifest.icons) {
  check(icon.src.slice(1));
  const buffer = fs.readFileSync('dist/' + icon.src.slice(1));
  const size = buffer.readUInt32BE(16) + 'x' + buffer.readUInt32BE(20);
  assert.equal(size, icon.sizes);
}
console.log('Compiled source, public asset guard, branded legacy pages and PWA manifest passed.');
