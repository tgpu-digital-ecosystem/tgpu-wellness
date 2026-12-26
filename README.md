# TGPU Wellness (Native Android)

Native Android wellness companion built with **Kotlin**, **Jetpack Compose**, **Material 3**, **Firebase Auth (Google Sign-In via Credential Manager)**, **Cloud Firestore**, **Firebase AI Logic (App Check)**, **Android Health Connect 1.1.0**, and **BLE GATT**.

## Identity & Backend
- **Application ID / Package**: `com.aistudio.tgpuwellness.krmtqz`
- **Firebase Project**: `aniesbakes-tgpu-bakes`
- **Android Firestore Database ID**: `ai-studio-android-tgpuwell-5e942b84-a3dc-4381-b367-9246a7da3bbe`
- **Min SDK**: 26 · **Target/Compile SDK**: 36 · **AGP**: 9.1.1 · **Gradle**: 9.3.1

## Core Modules Implemented
1. **Today**: Hero banner, animated streak badge with quick actions (`+250ml`, `+5m stretch`, `Connect`, `Reports`), Canvas Weekly Rhythm bar chart, 4 curated Habit Packs, reorderable/pausable Today's Routine, optional Sakinah reflection, Gentle Reminders with Quiet Hours (`POST_NOTIFICATIONS` permission flow).
2. **Habits**:
   - **Move**: Live Workout Tracker (Start/Pause/Resume/End + history), quick movement logs, mindful non-calorie nutrition notes, optional personal measurements (`User-entered` vs `Health Connect`).
   - **Rest**: Sleep window & stage logger, 7-day stacked Canvas Sleep Stage chart, animated 4–6 breathing guide.
   - **Hydrate**: `ml`/`cups` unit toggle, Medical Fluid Restriction Mode pause banner, quick-add water controls, 7-day Canvas Hydration area chart.
   - **Feel (Private)**: Strictly local-only mood & gratitude journal (never uploaded to cloud or AI Coach) + verified Malaysian support directory (`ACTION_DIAL`).
3. **Connect**:
   - **Android Health Connect 1.1.0**: Availability detection, read-only least-privilege permissions (`READ_STEPS`, `READ_DISTANCE`, `READ_SLEEP`, `READ_HEART_RATE`, `READ_RESTING_HEART_RATE`, `READ_HEART_RATE_VARIABILITY`, `READ_OXYGEN_SATURATION`), rationale activity (`PermissionsRationaleActivity` + Android 14+ `ViewPermissionUsageActivity`), incremental sync, revoke, explicit provider status badges.
   - **BLE GATT Scanner**: `0x180D` Heart Rate & `0x180F` Battery services with runtime `BLUETOOTH_SCAN`/`BLUETOOTH_CONNECT` permissions.
   - **JSON Import & Conflict Resolver**: `OpenDocument` import, `prefer-primary` / `keep-latest` / `manual-review` conflict policies, sync log viewer.
   - **Wearable Compatibility Matrix** (10 ecosystems) & **Healthcare OS Consent + FHIR R4 Preview**.
4. **Focus**: Calm Pomodoro timer (15/25/50m + 5m break, completion chime), session history, Assignment & Exam Prep planner CRUD.
5. **Learn**: Localized **EN / BM / AR** (dynamic RTL with bundled `Noto Kufi Arabic`) library of 6 evidence-informed articles, reader sheet, bookmarks, read tracking, 4 verified Sakinah adhkar cards, and 8-item FAQ accordion.
6. **Profile & Reports**: Google Sign-In (`CredentialManager`), Firestore cloud sync (non-PII summary + reminder schedules; admin overview gated on `email_verified == true`), CSV/PDF (`PdfDocument`)/JSON export + Custom Report Builder via `FileProvider`, 6 Wellness Modes, dark/light theme, audio toggle, local/cloud deletion controls.
7. **AI Wellness Coach**: `ModalBottomSheet` powered by Firebase AI Logic (`Firebase.ai` + App Check), streaming responses with `gemini-4-hydrogen` (`LOW`) and failover to `gemini-3.5-flash-lite` (`MINIMAL`).

## Safety & Non-Diagnostic Notice
TGPU Wellness is an educational wellbeing companion only. It excludes calorie counting, BMI, and weight-loss goals, never fabricates sensor readings, and keeps private Feel journals strictly on-device.

See `docs/DATA_CONTRACT.md` for the data schema and cross-platform status.
