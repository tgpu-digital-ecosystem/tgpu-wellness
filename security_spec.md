# TGPU Wellness Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Gate**: Any path not explicitly matched is rejected (`allow read, write: if false`).
2. **Verified Identity**: All authenticated mutations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Bootstrapped Admin (`moesaffin@gmail.com`)**: Admin privileges require `request.auth.token.email == 'moesaffin@gmail.com' && request.auth.token.email_verified == true` or an existing document in `/admins/{uid}` created only by an already verified admin. Self-elevation is impossible.
4. **Owner-Only Profile & Subcollections**: A user's `/users/{userId}`, `/users/{userId}/private/{docId}`, `/users/{userId}/notificationSettings/{settingId}`, and `/users/{userId}/wellnessLogs/{logId}` documents must carry `uid == userId == request.auth.uid`. `uid` and `createdAt` are immutable after creation.
5. **PII Split Isolation**: User email addresses and Healthcare OS consent links are stored exclusively inside `/users/{userId}/private/{docId}` (`docId == 'account'`), never exposed in `/users/{userId}` summary records.
6. **Strict Schema & Bounds**: Every document enforces exact `hasAll` + `hasOnly` key allowlists, string `.size()` limits matching `firebase-blueprint.json`, numeric ranges, regex checks on IDs/dates/times, and `createdAt == request.time` / `updatedAt == request.time` server timestamp integrity.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Profile Read**: Unauthenticated client requests `get /users/user123`.
2. **Unverified Admin Email Spoof**: User with `email: "moesaffin@gmail.com"` and `email_verified: false` tries to list `/users` or write `/admins/evil`.
3. **Self-Admin Privilege Escalation**: Non-admin user tries to create `/admins/theirUid` with `{ role: "admin" }`.
4. **Shadow Field Injection on Create**: Owner creates `/users/uid1` with an extra ghost field `{ isVerified: true }`.
5. **Shadow Key Mutation on Update**: Owner updates `/users/uid1` trying to mutate immutable `uid` or `createdAt`.
6. **ID Poisoning**: Client writes `/users/uid1/wellnessLogs/a...200chars` or ID with special path characters (`foo/bar`).
7. **Value / Type Poisoning**: Owner writes `/users/uid1` with `streakDays: "999"` (string instead of int) or negative `waterMl: -500`.
8. **Cross-User PII Snooping**: Authenticated user `uidA` requests `get /users/uidB/private/account`.
9. **Blanket Collection Scraping**: Non-admin authenticated user executes `list /users` or `list /users/uidB/wellnessLogs`.
10. **Client Timestamp Forgery**: Owner writes `/users/uid1` with hardcoded `createdAt` or `updatedAt` in the past instead of `request.time`.
11. **Invalid Enum Mode/Pillar**: Owner writes `/users/uid1/notificationSettings/move` with `pillar: "arbitrary_script"` or malformed `timeOfDay: "99:99"`.
12. **Unbounded Denial-of-Wallet String**: Owner writes a 50KB string into `displayName` (`> 80` chars) or `metric` (`> 120` chars).
