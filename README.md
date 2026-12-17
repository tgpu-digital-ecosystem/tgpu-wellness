# TGPU Wellness 2.0

Wellness is a non-diagnostic, education-first wellbeing application. The redesigned web experience keeps the existing `wellness.tgpu.my` host and `tgpu-wellness` Worker. Vite's production entry point is root `index.html`; only compiled `dist/` is deployed, with the Worker routing health, retired configuration and protected asset paths. The Express process is local-only.

## Safe release state

- Guest routines are stored in memory for the current page. Legacy local browser records are neither loaded nor deleted. The browser saves only ordinary display preferences.
- No Firebase project is initialized, no cloud identity or Wellness records are sent, and no Anies Bakes or legacy Supabase account data is touched. Legacy account page URLs remain reachable with an accurate status; `/v1/` and the four existing educational product pages remain available.
- Firestore rules are a candidate for a separately verified dedicated Wellness project. Do not deploy them to Anies Bakes or treat emulator checks as verification of live rules. Google-only verified accounts, owner-only data, no client administrator grants. Do not enable identity, exports of private records, or account migration without a verified UID mapping and a separate secure flow.
- The Healthcare OS repository was reviewed through authenticated GitHub access. It does not expose an approved deployed Wellness Observation ingestion interface. The public app has no clinical sharing, account matching, or FHIR export. Future work requires explicit scoped and revocable consent, separate verified identities, server-side validation and duplicate handling.
- Wellness Connect uses local manual entries and bounded JSON imports. Browser BLE is experimental and only reports successful pairing after the compatible heart-rate service subscribes; no specific physical device is certified here. HealthKit, Health Connect, and vendor integrations are not shipped. No live billing or paid provider is enabled.

## Verification and rollout

Use the pinned Bun lockfile: `bun install --frozen-lockfile`, `bun run lint`, `bun run build`, `bun run check:assets`, `bun run test`, `bun run test:rules`, and `bun run test:browser`. The browser smoke runs on the local Worker by default; an optional loopback fixture exercises the same Worker handler when Wrangler's network inspection is unavailable. The D1 and app databases for other TGPU products are out of scope.

Cloudflare already has a main-branch trigger. **Do not merge** before exact-head CI passes and the owner authorizes the guest-only production rollout. Verify the current Worker revision first. Reuse the existing trigger and ensure it uses the pinned Bun build; check public routes, policy notices and health after the release. For rollback, restore the exact previous Worker deployment/version; do not restore or modify application databases.
