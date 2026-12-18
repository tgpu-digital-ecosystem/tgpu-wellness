import pathlib
import re
import sys

old, new = (pathlib.Path(v) for v in sys.argv[1:3])
assert old.is_dir() and new.is_dir()
expected_accounts = ['account.html', 'account.js', 'sign-up.html', 'reset-password.html', 'auth-confirm.html']
for name in expected_accounts:
    assert (old / name).is_file(), name
legacy = sorted(p for p in old.rglob('*') if p.is_file() and p.relative_to(old).as_posix() != 'index.html')
for p in legacy:
    target = new / p.relative_to(old)
    assert target.is_file() and p.read_bytes() == target.read_bytes(), f'Legacy asset changed: {p.relative_to(old)}'
assert (old / 'index.html').read_bytes() == (new / 'v1/index.html').read_bytes()
home = (new / 'index.html').read_text()
assert re.search(r'<script[^>]+src="/wellness2/assets/[^"]+\.js"', home)
assert re.search(r'<link[^>]+href="/wellness2/assets/[^"]+\.css"', home)
for p in new.rglob('*'):
    rel = p.relative_to(new)
    assert not p.is_symlink() and not any(part.lower() in ('aistudio', 'sw.js', 'registersw.js', 'firebase-applet-config.json') or part.startswith('.env') for part in rel.parts), rel
    if p.is_file() and not (old / rel).exists():
        assert rel.as_posix() == 'v1/index.html' or rel.parts[0] == 'wellness2', rel
for p in (new / 'wellness2').rglob('*.js'):
    assert not re.search(r'firebaseapp\.com|aniesbakes-tgpu-bakes|wellness-local-sign-in-verification|VITE_WELLNESS_AUTH_TEST|navigator\.serviceWorker\.register', p.read_text(), re.I), p.name
print(f'PASS: {len(legacy)} existing files byte-identical; homepage isolated; no Firebase preview or service worker in the new bundle.')
