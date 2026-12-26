package com.aistudio.tgpuwellness.krmtqz.data

object WearableCatalog {
    const val HEALTHCARE_AUDIT_CONCLUSION =
        "Because Healthcare OS runs on a separate private backend, no automatic patient record linking or wearable bridge is assumed operational here. Wellness Connect supports direct Android BLE GATT heart rate/battery scanning and validated JSON file import locally, alongside an explicit consent-gated FHIR R4 Observation export ready for Healthcare OS endpoint verification."

    val COMPATIBILITY_MATRIX: List<WearablePlatformSpec> = listOf(
        WearablePlatformSpec(
            id = "ble-standard",
            name = "Compatible BLE Heart Rate & Battery Devices",
            ecosystem = "Bluetooth Low Energy GATT (0x180D / 0x180F)",
            status = "Supported natively",
            bridgeMethod = "Android BluetoothLeScanner & BluetoothGatt",
            supportedMetrics = listOf("Heart rate (bpm)", "Battery level (%)"),
            notes = "Works directly on Android devices with BLE hardware when user grants Bluetooth permissions.",
        ),
        WearablePlatformSpec(
            id = "apple-watch",
            name = "Apple Watch & Apple HealthKit",
            ecosystem = "iOS / watchOS",
            status = "Requires platform bridge",
            bridgeMethod = "HealthKit native iOS app (export JSON to import here)",
            supportedMetrics = listOf("Steps", "Active energy", "Sleep stages", "Resting HR", "HRV"),
            notes = "Apple HealthKit is restricted to iOS apps; import exported JSON summaries manually.",
        ),
        WearablePlatformSpec(
            id = "health-connect",
            name = "Android Health Connect",
            ecosystem = "Android 14+ / Google Play",
            status = "Requires Play declaration",
            bridgeMethod = "Jetpack Health Connect SDK (planned bridge)",
            supportedMetrics = listOf("Steps", "Distance", "Exercise sessions", "Sleep duration", "Heart rate"),
            notes = "On-device Android service requiring explicit Google Play Console health permissions declaration.",
        ),
        WearablePlatformSpec(
            id = "samsung-watch",
            name = "Samsung Galaxy Watch & Samsung Health",
            ecosystem = "Wear OS / One UI Watch",
            status = "Requires Play declaration",
            bridgeMethod = "Health Connect bridge or Samsung Health Partner SDK",
            supportedMetrics = listOf("Steps", "Sleep stages", "Heart rate", "Respiratory rate"),
            notes = "Consumer sync flows via Health Connect; direct Samsung Health SDK requires partner approval.",
        ),
        WearablePlatformSpec(
            id = "pixel-watch",
            name = "Google Pixel Watch",
            ecosystem = "Wear OS / Fitbit",
            status = "Requires Play declaration",
            bridgeMethod = "Health Connect or Fitbit Web API (OAuth 2.0)",
            supportedMetrics = listOf("Steps", "Active minutes", "Sleep stages", "Resting HR", "HRV"),
            notes = "Accessible via Health Connect on Android or Fitbit OAuth Web API.",
        ),
        WearablePlatformSpec(
            id = "fitbit",
            name = "Fitbit Trackers & Smartwatches",
            ecosystem = "Fitbit Cloud",
            status = "Technically feasible",
            bridgeMethod = "Fitbit Web API (OAuth 2.0 PKCE)",
            supportedMetrics = listOf("Steps", "Distance", "Active zone minutes", "Sleep logs", "Resting HR"),
            notes = "Official OAuth 2.0 Web API available for registered applications with explicit user scope consent.",
        ),
        WearablePlatformSpec(
            id = "honor-watch",
            name = "Honor Watch & Honor Health",
            ecosystem = "Honor MagicOS / Android",
            status = "Requires manufacturer approval",
            bridgeMethod = "Honor Health Kit or Health Connect",
            supportedMetrics = listOf("Steps", "Sleep duration", "Heart rate", "SpO2"),
            notes = "Direct Honor Health APIs require developer verification.",
        ),
        WearablePlatformSpec(
            id = "huawei-watch",
            name = "Huawei Watch & Huawei Health",
            ecosystem = "HarmonyOS / HMS",
            status = "Requires manufacturer approval",
            bridgeMethod = "HMS Health Kit (OAuth 2.0 REST / SDK)",
            supportedMetrics = listOf("Steps", "Sleep stages", "Heart rate", "SpO2"),
            notes = "Requires Huawei Developer enterprise review and restricted health-scope approval.",
        ),
        WearablePlatformSpec(
            id = "garmin",
            name = "Garmin Wearables",
            ecosystem = "Garmin Connect",
            status = "Requires manufacturer approval",
            bridgeMethod = "Garmin Health API (partner approval)",
            supportedMetrics = listOf("Steps", "Activity sessions", "Sleep", "Resting HR", "Body Battery"),
            notes = "Garmin Health API requires formal application approval.",
        ),
        WearablePlatformSpec(
            id = "xiaomi-zepp",
            name = "Xiaomi Smart Band, Amazfit & Zepp Health",
            ecosystem = "Zepp / Mi Fitness",
            status = "Supported natively",
            bridgeMethod = "BLE HR broadcast mode (or JSON export import)",
            supportedMetrics = listOf("Steps", "Sleep duration", "Heart rate (via BLE broadcast)"),
            notes = "Enable Heart Rate broadcast on the band to stream live bpm to TGPU Wellness BLE scanner.",
        ),
    )

    val PRICING_TIERS = listOf(
        Triple("Core Free", "RM0 / mo", "Move, Rest, Hydrate, Focus, Feel, Learn & local-first privacy."),
        Triple("Student Plus", "RM4.90 / mo", "Proposed: deeper study insights & cloud report packs."),
        Triple("Personal Plus", "RM9.90 / mo", "Proposed: multi-device sync & extended trend archive."),
        Triple("Family Plus", "RM19.90 / mo", "Proposed: shared positive household goals without journal surveillance."),
    )
}
