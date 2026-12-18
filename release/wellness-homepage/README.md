# Wellness 2.0 homepage-only candidate

This package replaces the public homepage, not the account system. It layers
the reviewed v2 marketing design over the pinned legacy static asset tree.
New assets live only in /wellness2/. The homepage uses the existing sign-in
link, labels its sample check-in, does not initialize Firebase and does not
register a service worker. Legacy /account.html, /account.js, signup, reset,
auth callback and all existing non-root assets are byte-for-byte preserved.
The old homepage is additionally available under /v1/.

Build from a full repository checkout including both pinned source revisions.
Use Node 24, Bun 1.4.5, Python 3 and tar. The script installs the exact design
lockfile, type-checks, builds and validates the package.

    bash release/wellness-homepage/build.sh /tmp/wellness-homepage-package
    node release/wellness-homepage/browser.mjs /tmp/wellness-homepage-package

For the browser test, install Playwright and Chromium or use CHROMIUM_PATH.
The artifact build, checks and tests do not write to Cloudflare or databases.

## Production hold and rollback

Only replace the assets on the existing tgpu-wellness Worker after review,
production approval and a fresh live compatibility check. Do not deploy the
full redesign, change DNS, redirect Supabase callbacks or move account data.
The existing production version was 58fa1598-0a4c-4fcf-9e09-df1ba8507f0b when
this candidate was prepared. Recheck the actual active version immediately
before any change, and keep it as the rollback target at 100% traffic.
After an approved deployment, verify the homepage, assets, legacy account
routes, mobile and legacy sign-in. If any gate fails, restore the recorded
previous version of the same Worker and verify the routes again.
