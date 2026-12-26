package com.aistudio.tgpuwellness.krmtqz.data

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.IgnoreExtraProperties
import kotlinx.serialization.Serializable

@Serializable
enum class Language(val code: String, val label: String) {
    EN("en", "EN"),
    MS("ms", "BM"),
    AR("ar", "العربية"),
}

@Serializable
enum class WellnessMode(val id: String, val label: String, val description: String, val isPreview: Boolean = false) {
    PERSONAL("personal", "Personal", "Calm everyday habits for work, home, and rest."),
    STUDENT("student", "Student", "Study blocks, desk stretches, and exam planner."),
    SAKINAH("sakinah", "Sakinah", "Gentle gratitude, adhkar, and mindful balance."),
    SENIOR("senior", "Senior", "Larger text and joint-kind seated mobility."),
    FAMILY("family", "Family", "Shared walks and screen-free evenings without surveillance.", isPreview = true),
    CAMPUS("campus", "Campus", "Anonymous cohort wellness preview for universities.", isPreview = true),
}

@Serializable
enum class AppTab(val route: String) {
    TODAY("today"),
    HABITS("habits"),
    CONNECT("connect"),
    FOCUS("focus"),
    LEARN("learn"),
    PROFILE("profile"),
}

@Serializable
enum class HabitSubTab {
    MOVE, REST, HYDRATE, FEEL
}

@Serializable
enum class HabitPillar(val id: String, val title: String) {
    MOVE("move", "Move"),
    REST("rest", "Rest"),
    HYDRATE("hydrate", "Hydrate"),
    FOCUS("focus", "Focus"),
}

@Serializable
data class LocalizedText(
    val en: String,
    val ms: String,
    val ar: String,
) {
    fun get(lang: Language): String = when (lang) {
        Language.EN -> en
        Language.MS -> ms
        Language.AR -> ar
    }
}

@Serializable
data class LocalizedBody(
    val en: List<String>,
    val ms: List<String>,
    val ar: List<String>,
) {
    fun get(lang: Language): List<String> = when (lang) {
        Language.EN -> en
        Language.MS -> ms
        Language.AR -> ar
    }
}

@Serializable
data class DailyHabit(
    val id: String,
    val pillar: HabitPillar,
    val goalLabel: String,
    val completed: Boolean = false,
    val paused: Boolean = false,
)

@Serializable
data class HabitPackTargets(
    val waterGoalMl: Int,
    val moveGoalMinutes: Int,
    val focusPresetMinutes: Int,
    val restBedTarget: String,
    val restWakeTarget: String,
)

@Serializable
data class HabitPackHabit(
    val pillar: HabitPillar,
    val goalLabel: String,
)

@Serializable
data class HabitPackSpec(
    val id: String,
    val name: String,
    val tagline: String,
    val audience: String,
    val suggestedMode: WellnessMode,
    val targets: HabitPackTargets,
    val habits: List<HabitPackHabit>,
)

@Serializable
data class MovementLog(
    val id: String,
    val date: String,
    val type: String,
    val label: String,
    val minutes: Int,
    val timestamp: Long,
)

@Serializable
data class RestLog(
    val id: String,
    val date: String,
    val bedTarget: String,
    val wakeTarget: String,
    val screenFree: Boolean,
    val deepHours: Double = 1.4,
    val remHours: Double = 1.6,
    val lightHours: Double = 4.0,
    val note: String = "",
    val timestamp: Long,
)

@Serializable
data class WaterEntry(
    val id: String,
    val date: String,
    val ml: Int,
    val timestamp: Long,
)

@Serializable
data class FocusSession(
    val id: String,
    val date: String,
    val label: String,
    val minutes: Int,
    val timestamp: Long,
)

@Serializable
data class AssignmentItem(
    val id: String,
    val title: String,
    val course: String,
    val dueDate: String,
    val completed: Boolean = false,
)

@Serializable
enum class MoodType(val id: String, val label: String) {
    CALM("calm", "Calm"),
    FOCUSED("focused", "Focused"),
    TIRED("tired", "Tired"),
    OVERWHELMED("overwhelmed", "Overwhelmed"),
    GRATEFUL("grateful", "Grateful"),
}

@Serializable
data class FeelEntry(
    val id: String,
    val date: String,
    val mood: MoodType,
    val gratitude: String,
    val reflection: String,
    val timestamp: Long,
)

@Serializable
enum class ProviderStatus(val label: String) {
    SUPPORTED("Supported"),
    CONNECTED("Connected"),
    PERMISSION_REQUIRED("Permission required"),
    UNAVAILABLE("Unavailable"),
    INTEGRATION_PENDING("Integration pending"),
    SYNC_FAILED("Synchronization failed"),
}

@Serializable
data class WorkoutSession(
    val id: String,
    val date: String,
    val activityType: String, // Walk, Run, Stretch, Cycling, Mobility
    val durationSeconds: Long,
    val source: String = "User-entered",
    val note: String = "",
    val timestamp: Long,
)

@Serializable
data class NutritionLogEntry(
    val id: String,
    val date: String,
    val mealType: String, // Breakfast, Lunch, Dinner, Snack
    val description: String,
    val source: String = "User-entered", // User-entered or Imported
    val timestamp: Long,
)

@Serializable
data class PersonalMeasurement(
    val id: String,
    val date: String,
    val metricType: String, // weight_kg, height_cm, heart_rate_bpm, resting_hr_bpm, hrv_ms, spo2_pct
    val value: Double,
    val unit: String,
    val source: String = "User-entered", // User-entered or Health Connect
    val timestamp: Long,
)

@Serializable
data class QuietHoursConfig(
    val enabled: Boolean = true,
    val startTime: String = "22:30",
    val endTime: String = "06:30",
)

@Serializable
data class NotificationReminder(
    val pillar: String, // move, rest, hydrate
    val enabled: Boolean,
    val timeOfDay: String,
    val intervalMinutes: Int,
    val label: String,
)

@Serializable
data class ConnectedDevice(
    val id: String,
    val name: String,
    val source: String, // "BLE GATT" or "JSON Import"
    val isPrimary: Boolean = false,
    val shareHeartRate: Boolean = true,
    val shareSteps: Boolean = true,
    val shareSleep: Boolean = true,
    val lastBatteryPct: Int? = null,
    val lastHeartRateBpm: Int? = null,
    val lastSteps: Int? = null,
    val connectedAt: Long,
)

@Serializable
data class WearableReading(
    val id: String,
    val deviceId: String,
    val deviceName: String,
    val date: String,
    val metric: String, // steps, heart_rate, sleep_hours, battery
    val value: Double,
    val unit: String,
    val timestamp: Long,
)

@Serializable
enum class ConflictPolicy(val id: String, val label: String) {
    PREFER_PRIMARY("prefer-primary", "Prefer primary device"),
    KEEP_LATEST("keep-latest", "Keep latest reading"),
    MANUAL_REVIEW("manual-review", "Manual review"),
}

@Serializable
data class SyncConflict(
    val id: String,
    val date: String,
    val metric: String,
    val unit: String,
    val candidateA: WearableReading,
    val candidateB: WearableReading,
    val resolvedReadingId: String? = null,
)

@Serializable
data class SyncLogEntry(
    val id: String,
    val timestamp: Long,
    val message: String,
    val kind: String, // info, success, warning
)

@Serializable
data class HealthcareConsentState(
    val consentGranted: Boolean = false,
    val linkedEmail: String = "",
    val grantedAt: Long? = null,
    val shareSummarySteps: Boolean = true,
    val shareSummarySleep: Boolean = true,
    val shareSummaryHeartRate: Boolean = false,
)

@Serializable
data class WearablePlatformSpec(
    val id: String,
    val name: String,
    val ecosystem: String,
    val status: String,
    val bridgeMethod: String,
    val supportedMetrics: List<String>,
    val notes: String,
)

@Serializable
data class WellnessArticle(
    val id: String,
    val category: String,
    val featured: Boolean = false,
    val title: LocalizedText,
    val summary: LocalizedText,
    val body: LocalizedBody,
    val readMinutes: Int,
    val author: String,
    val reviewedDate: String,
    val sourceName: String,
    val sourceUrl: String,
)

@Serializable
data class FaqItem(
    val id: String,
    val category: String,
    val question: LocalizedText,
    val answer: LocalizedText,
)

@Serializable
data class SakinahItem(
    val id: String,
    val title: String,
    val arabic: String,
    val transliteration: String,
    val meaning: LocalizedText,
    val source: String,
)

@Serializable
data class SupportResource(
    val name: String,
    val contact: String,
    val phoneDial: String?,
    val note: String,
)

@Serializable
data class WellnessPersistedState(
    val displayName: String = "Friend",
    val language: Language = Language.EN,
    val mode: WellnessMode = WellnessMode.STUDENT,
    val darkTheme: Boolean = false,
    val audioChimeEnabled: Boolean = true,
    val activePackId: String = "student-exam-focus",
    val habits: List<DailyHabit> = emptyList(),
    val streakHistory: Map<String, Int> = emptyMap(),
    val waterGoalMl: Int = 2000,
    val waterCupMl: Int = 250,
    val useCupsUnit: Boolean = false,
    val fluidRestrictionMode: Boolean = false,
    val waterEntries: List<WaterEntry> = emptyList(),
    val moveGoalMinutes: Int = 15,
    val moveLogs: List<MovementLog> = emptyList(),
    val restBedTarget: String = "23:00",
    val restWakeTarget: String = "06:30",
    val restLogs: List<RestLog> = emptyList(),
    val focusPresetMinutes: Int = 25,
    val focusSessions: List<FocusSession> = emptyList(),
    val assignments: List<AssignmentItem> = emptyList(),
    val feelEntries: List<FeelEntry> = emptyList(),
    val bookmarkedArticleIds: List<String> = emptyList(),
    val readArticleIds: List<String> = emptyList(),
    val sakinahReflectedIds: List<String> = emptyList(),
    val sakinahAdhkarEnabled: Boolean = true,
    val reminders: List<NotificationReminder> = defaultReminders(),
    val quietHours: QuietHoursConfig = QuietHoursConfig(),
    val workoutSessions: List<WorkoutSession> = emptyList(),
    val nutritionLogs: List<NutritionLogEntry> = emptyList(),
    val measurements: List<PersonalMeasurement> = emptyList(),
    val lastHealthConnectSyncAt: Long? = null,
    val connectedDevices: List<ConnectedDevice> = emptyList(),
    val wearableReadings: List<WearableReading> = emptyList(),
    val conflictPolicy: ConflictPolicy = ConflictPolicy.PREFER_PRIMARY,
    val syncConflicts: List<SyncConflict> = emptyList(),
    val syncLogs: List<SyncLogEntry> = emptyList(),
    val consent: HealthcareConsentState = HealthcareConsentState(),
)

fun defaultReminders(): List<NotificationReminder> = listOf(
    NotificationReminder("move", true, "11:00", 180, "Gentle 3-minute posture stretch"),
    NotificationReminder("rest", true, "22:30", 1440, "Screen-free evening wind-down"),
    NotificationReminder("hydrate", true, "09:30", 120, "Take a calm sip of water"),
)

// Firestore DTOs matching firebase-blueprint.json & firestore.rules 1:1
@Keep
@IgnoreExtraProperties
data class FirestoreUserProfile(
    val uid: String = "",
    val displayName: String = "",
    val mode: String = "student",
    val streakDays: Long = 0L,
    val completedTodayCount: Long = 0L,
    val waterMl: Long = 0L,
    val waterGoalMl: Long = 2000L,
    val moveGoalMinutes: Long = 15L,
    val connectedDeviceCount: Long = 0L,
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class FirestorePrivateAccount(
    val uid: String = "",
    val email: String = "",
    val consentGranted: Boolean = false,
    val linkedHealthcareEmail: String = "",
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null,
)

@Keep
@IgnoreExtraProperties
data class FirestoreNotificationSetting(
    val uid: String = "",
    val pillar: String = "hydrate",
    val enabled: Boolean = true,
    val timeOfDay: String = "09:30",
    val intervalMinutes: Long = 120L,
    val label: String = "",
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null,
)

sealed interface UiState<out T> {
    data object Idle : UiState<Nothing>
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}
