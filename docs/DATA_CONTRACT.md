# TGPU Wellness — Shared Data Contract & Architecture Status

## Platform Identity
- **Android package / applicationId**: `com.aistudio.tgpuwellness.krmtqz`
- **Firebase project**: `aniesbakes-tgpu-bakes`
- **Provisioned Android Firestore DB**: `ai-studio-android-tgpuwell-5e942b84-a3dc-4381-b367-9246a7da3bbe`
- **Authentication**: Google Sign-In via Jetpack `CredentialManager` (`GetSignInWithGoogleOption`). No anonymous or email/password auth.
- **AI Coach**: Firebase AI Logic (`Firebase.ai`) protected by Firebase App Check (`gemini-4-hydrogen` primary, `gemini-3.5-flash-lite` fallback).

## Privacy & Non-Diagnostic Principles
- **Local-first by default**: All habit logs, workout sessions, meal notes, personal measurements, Health Connect records, and private Feel journals persist locally on device (`filesDir/tgpu_wellness_state_v1.json`).
- **Private Feel journal exclusion**: Never uploaded to Firestore, never sent to AI Coach, and excluded from reports unless explicitly checked by the user.
- **Zero harmful metrics**: No calorie counting, BMI scoring, or weight-loss targets.
- **No fabricated sensor readings**: Personal measurements and Health Connect readings appear only when actually entered by the user or returned by authorized APIs/BLE hardware.

## Firestore Schema (Matching `firebase-blueprint.json` & `firestore.rules`)
- `/users/{uid}`: non-PII daily summary (`displayName`, `mode`, `streakDays`, `completedTodayCount`, `waterMl`, `waterGoalMl`, `moveGoalMinutes`, `connectedDeviceCount`, `createdAt`, `updatedAt`).
- `/users/{uid}/private/account`: isolated email & Healthcare OS consent flags.
- `/users/{uid}/notificationSettings/{pillar}`: reminder preferences (`move`, `rest`, `hydrate`).
- `/users/{uid}/wellnessLogs/{logId}`: structured non-Feel summary logs.
- `/admins/{adminUid}`: verified admin allowlist (bootstrapped `moesaffin@gmail.com`, strictly `email_verified == true`).

## Delivery Status Across Platforms (Honest Evidence)
- **Android (Kotlin + Jetpack Compose)**: Implemented in this workspace with Health Connect 1.1.0, BLE GATT HR/battery scanner, Workout tracker, Nutrition notes, Optional measurements, Focus Pomodoro, Sakinah/Library EN/MS/AR (with RTL), PDF/CSV/JSON export, Credential Manager Auth, Firestore sync, and Firebase AI Logic coach.
- **Web/PWA**: Original imported source files remain pending archival/migration outside this Android build environment.
- **iOS (Swift/SwiftUI/HealthKit)**: Blocked in this environment — requires macOS/Xcode runner and verified Apple Developer membership.
- **External Connectors (GitHub push, Play Console, App Store Connect, Notion, Google Drive, Cloudflare)**: Not connected inside this sandbox; no external deployments or store releases performed.
