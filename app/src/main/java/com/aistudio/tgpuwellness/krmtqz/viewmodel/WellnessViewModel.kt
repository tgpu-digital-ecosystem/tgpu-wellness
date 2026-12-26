package com.aistudio.tgpuwellness.krmtqz.viewmodel

import android.app.Application
import android.media.AudioManager
import android.media.ToneGenerator
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.aistudio.tgpuwellness.krmtqz.core.BleHeartRateManager
import com.aistudio.tgpuwellness.krmtqz.core.BleScanState
import com.aistudio.tgpuwellness.krmtqz.core.HealthConnectAvailability
import com.aistudio.tgpuwellness.krmtqz.core.HealthConnectManager
import com.aistudio.tgpuwellness.krmtqz.core.ReminderNotifier
import com.aistudio.tgpuwellness.krmtqz.core.WellnessStorage
import com.aistudio.tgpuwellness.krmtqz.data.AppTab
import com.aistudio.tgpuwellness.krmtqz.data.AssignmentItem
import com.aistudio.tgpuwellness.krmtqz.data.ConflictPolicy
import com.aistudio.tgpuwellness.krmtqz.data.ConnectedDevice
import com.aistudio.tgpuwellness.krmtqz.data.FeelEntry
import com.aistudio.tgpuwellness.krmtqz.data.FirestoreUserProfile
import com.aistudio.tgpuwellness.krmtqz.data.FocusSession
import com.aistudio.tgpuwellness.krmtqz.data.HabitPackSpec
import com.aistudio.tgpuwellness.krmtqz.data.HabitPillar
import com.aistudio.tgpuwellness.krmtqz.data.HabitSubTab
import com.aistudio.tgpuwellness.krmtqz.data.Language
import com.aistudio.tgpuwellness.krmtqz.data.MoodType
import com.aistudio.tgpuwellness.krmtqz.data.MovementLog
import com.aistudio.tgpuwellness.krmtqz.data.NutritionLogEntry
import com.aistudio.tgpuwellness.krmtqz.data.PersonalMeasurement
import com.aistudio.tgpuwellness.krmtqz.data.ProviderStatus
import com.aistudio.tgpuwellness.krmtqz.data.RestLog
import com.aistudio.tgpuwellness.krmtqz.data.SyncConflict
import com.aistudio.tgpuwellness.krmtqz.data.SyncLogEntry
import com.aistudio.tgpuwellness.krmtqz.data.UiState
import com.aistudio.tgpuwellness.krmtqz.data.WaterEntry
import com.aistudio.tgpuwellness.krmtqz.data.WearableReading
import com.aistudio.tgpuwellness.krmtqz.data.WellnessMode
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.data.WorkoutSession
import com.aistudio.tgpuwellness.krmtqz.firebase.AiCoachRepository
import com.aistudio.tgpuwellness.krmtqz.firebase.AuthHelper
import com.aistudio.tgpuwellness.krmtqz.firebase.AuthResult
import com.aistudio.tgpuwellness.krmtqz.firebase.WellnessCloudRepository
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.time.LocalDate
import java.util.UUID

data class FocusTimerState(
    val totalMinutes: Int = 25,
    val remainingSeconds: Int = 25 * 60,
    val isRunning: Boolean = false,
    val isBreakMode: Boolean = false,
    val label: String = "Deep study block",
)

data class WorkoutTimerState(
    val isActive: Boolean = false,
    val isPaused: Boolean = false,
    val activityType: String = "Walk",
    val elapsedSeconds: Long = 0L,
)

class WellnessViewModel(application: Application) : AndroidViewModel(application) {
    private val storage = WellnessStorage(application)
    private val cloudRepo = WellnessCloudRepository(application)
    private val aiRepo = AiCoachRepository()
    val healthConnect = HealthConnectManager(application)
    val bleManager = BleHeartRateManager(application)

    private val _state = MutableStateFlow(WellnessPersistedState())
    val state: StateFlow<WellnessPersistedState> = _state.asStateFlow()

    private val _currentTab = MutableStateFlow(AppTab.TODAY)
    val currentTab: StateFlow<AppTab> = _currentTab.asStateFlow()

    private val _habitSubTab = MutableStateFlow(HabitSubTab.MOVE)
    val habitSubTab: StateFlow<HabitSubTab> = _habitSubTab.asStateFlow()

    private val _focusTimer = MutableStateFlow(FocusTimerState())
    val focusTimer: StateFlow<FocusTimerState> = _focusTimer.asStateFlow()
    private var focusJob: Job? = null

    private val _workoutTimer = MutableStateFlow(WorkoutTimerState())
    val workoutTimer: StateFlow<WorkoutTimerState> = _workoutTimer.asStateFlow()
    private var workoutJob: Job? = null

    private val _currentUser = MutableStateFlow<FirebaseUser?>(null)
    val currentUser: StateFlow<FirebaseUser?> = _currentUser.asStateFlow()

    private val _cloudSyncState = MutableStateFlow<UiState<String>>(UiState.Idle)
    val cloudSyncState: StateFlow<UiState<String>> = _cloudSyncState.asStateFlow()

    private val _adminUsersState = MutableStateFlow<UiState<List<FirestoreUserProfile>>>(UiState.Idle)
    val adminUsersState: StateFlow<UiState<List<FirestoreUserProfile>>> = _adminUsersState.asStateFlow()

    private val _aiState = MutableStateFlow<UiState<String>>(UiState.Idle)
    val aiState: StateFlow<UiState<String>> = _aiState.asStateFlow()
    private var aiJob: Job? = null

    private val _healthConnectStatus = MutableStateFlow(ProviderStatus.UNAVAILABLE)
    val healthConnectStatus: StateFlow<ProviderStatus> = _healthConnectStatus.asStateFlow()

    private val _healthConnectMessage = MutableStateFlow("Checking Health Connect availability...")
    val healthConnectMessage: StateFlow<String> = _healthConnectMessage.asStateFlow()

    private val _grantedHealthPermissions = MutableStateFlow<Set<String>>(emptySet())
    val grantedHealthPermissions: StateFlow<Set<String>> = _grantedHealthPermissions.asStateFlow()

    val bleState: StateFlow<BleScanState> = bleManager.state

    init {
        viewModelScope.launch {
            val loaded = storage.load()
            _state.value = loaded
            _focusTimer.value = FocusTimerState(
                totalMinutes = loaded.focusPresetMinutes,
                remainingSeconds = loaded.focusPresetMinutes * 60,
            )
            _currentUser.value = runCatching { Firebase.auth.currentUser }.getOrNull()
            refreshHealthConnectStatus()
        }
    }

    private fun updateAndPersist(transform: (WellnessPersistedState) -> WellnessPersistedState) {
        val next = transform(_state.value)
        _state.value = next
        viewModelScope.launch { storage.save(next) }
    }

    fun selectTab(tab: AppTab) { _currentTab.value = tab }
    fun openHabitPillar(sub: HabitSubTab) {
        _habitSubTab.value = sub
        _currentTab.value = AppTab.HABITS
    }
    fun selectHabitSubTab(sub: HabitSubTab) { _habitSubTab.value = sub }

    fun todayKey(): String = LocalDate.now().toString()

    fun currentStreakDays(): Int {
        val hist = _state.value.streakHistory
        var count = 0
        var d = LocalDate.now()
        while (count < 365) {
            val v = hist[d.toString()] ?: 0
            if (v > 0) count++ else if (count > 0 || d != LocalDate.now()) break
            d = d.minusDays(1)
        }
        return count
    }

    fun todayWaterMl(): Int = _state.value.waterEntries.filter { it.date == todayKey() }.sumOf { it.ml }
    fun todayMoveMinutes(): Int = _state.value.moveLogs.filter { it.date == todayKey() }.sumOf { it.minutes }

    // --- Habits ---
    fun toggleHabit(id: String) = updateAndPersist { s ->
        val updated = s.habits.map { if (it.id == id) it.copy(completed = !it.completed) else it }
        val completedCount = updated.count { it.completed && !it.paused }
        if (completedCount > s.habits.count { it.completed && !it.paused }) playChimeIfEnabled()
        s.copy(
            habits = updated,
            streakHistory = s.streakHistory + (todayKey() to completedCount),
        )
    }

    fun togglePauseHabit(id: String) = updateAndPersist { s ->
        val updated = s.habits.map { if (it.id == id) it.copy(paused = !it.paused) else it }
        s.copy(habits = updated)
    }

    fun moveHabitOrder(id: String, delta: Int) = updateAndPersist { s ->
        val list = s.habits.toMutableList()
        val idx = list.indexOfFirst { it.id == id }
        val target = idx + delta
        if (idx >= 0 && target in list.indices) {
            val item = list.removeAt(idx)
            list.add(target, item)
        }
        s.copy(habits = list)
    }

    fun resetTodayHabits() = updateAndPersist { s ->
        s.copy(
            habits = s.habits.map { it.copy(completed = false) },
            streakHistory = s.streakHistory + (todayKey() to 0),
        )
    }

    fun applyHabitPack(pack: HabitPackSpec) {
        updateAndPersist { s ->
            val newHabits = pack.habits.mapIndexed { idx, spec ->
                com.aistudio.tgpuwellness.krmtqz.data.DailyHabit(
                    id = "${pack.id}-${spec.pillar.id}-$idx",
                    pillar = spec.pillar,
                    goalLabel = spec.goalLabel,
                )
            }
            s.copy(
                activePackId = pack.id,
                mode = pack.suggestedMode,
                waterGoalMl = pack.targets.waterGoalMl,
                moveGoalMinutes = pack.targets.moveGoalMinutes,
                focusPresetMinutes = pack.targets.focusPresetMinutes,
                restBedTarget = pack.targets.restBedTarget,
                restWakeTarget = pack.targets.restWakeTarget,
                habits = newHabits,
                streakHistory = s.streakHistory + (todayKey() to 0),
            )
        }
        setFocusPreset(pack.targets.focusPresetMinutes)
    }

    private fun autoCompletePillar(pillar: HabitPillar) = updateAndPersist { s ->
        val updated = s.habits.map {
            if (it.pillar == pillar && !it.paused) it.copy(completed = true) else it
        }
        val completedCount = updated.count { it.completed && !it.paused }
        s.copy(habits = updated, streakHistory = s.streakHistory + (todayKey() to completedCount))
    }

    // --- Water ---
    fun addWater(ml: Int) = updateAndPersist { s ->
        val nextEntries = if (ml < 0) {
            val idx = s.waterEntries.indexOfLast { it.date == todayKey() }
            if (idx >= 0) s.waterEntries.toMutableList().apply { removeAt(idx) } else s.waterEntries
        } else {
            listOf(WaterEntry(UUID.randomUUID().toString(), todayKey(), ml, System.currentTimeMillis())) + s.waterEntries
        }
        val totalToday = nextEntries.filter { it.date == todayKey() }.sumOf { it.ml }
        val updatedHabits = if (!s.fluidRestrictionMode && totalToday >= s.waterGoalMl) {
            s.habits.map { if (it.pillar == HabitPillar.HYDRATE && !it.paused) it.copy(completed = true) else it }
        } else s.habits
        s.copy(
            waterEntries = nextEntries.take(200),
            habits = updatedHabits,
            streakHistory = s.streakHistory + (todayKey() to updatedHabits.count { it.completed && !it.paused }),
        )
    }

    fun toggleWaterUnits() = updateAndPersist { it.copy(useCupsUnit = !it.useCupsUnit) }
    fun setWaterGoal(ml: Int) = updateAndPersist { it.copy(waterGoalMl = ml.coerceIn(500, 5000)) }
    fun setFluidRestriction(enabled: Boolean) = updateAndPersist { it.copy(fluidRestrictionMode = enabled) }

    // --- Move & Workouts ---
    fun logMovement(type: String, label: String, minutes: Int) {
        updateAndPersist { s ->
            val log = MovementLog(
                id = UUID.randomUUID().toString(),
                date = todayKey(),
                type = type,
                label = label.ifBlank { type },
                minutes = minutes.coerceIn(1, 240),
                timestamp = System.currentTimeMillis(),
            )
            val next = listOf(log) + s.moveLogs
            val total = next.filter { it.date == todayKey() }.sumOf { it.minutes }
            val habits = if (total >= s.moveGoalMinutes) {
                s.habits.map { if (it.pillar == HabitPillar.MOVE && !it.paused) it.copy(completed = true) else it }
            } else s.habits
            s.copy(
                moveLogs = next.take(150),
                habits = habits,
                streakHistory = s.streakHistory + (todayKey() to habits.count { it.completed && !it.paused }),
            )
        }
    }

    fun setMoveGoal(minutes: Int) = updateAndPersist { it.copy(moveGoalMinutes = minutes.coerceIn(5, 240)) }

    fun startWorkout(activityType: String) {
        workoutJob?.cancel()
        _workoutTimer.value = WorkoutTimerState(isActive = true, isPaused = false, activityType = activityType, elapsedSeconds = 0L)
        workoutJob = viewModelScope.launch {
            while (_workoutTimer.value.isActive) {
                delay(1000L)
                if (!_workoutTimer.value.isPaused) {
                    _workoutTimer.update { it.copy(elapsedSeconds = it.elapsedSeconds + 1L) }
                }
            }
        }
    }

    fun togglePauseWorkout() {
        _workoutTimer.update { if (it.isActive) it.copy(isPaused = !it.isPaused) else it }
    }

    fun endWorkout() {
        val current = _workoutTimer.value
        workoutJob?.cancel()
        _workoutTimer.value = WorkoutTimerState()
        if (current.isActive && current.elapsedSeconds >= 10L) {
            val mins = ((current.elapsedSeconds + 59) / 60).toInt().coerceAtLeast(1)
            val session = WorkoutSession(
                id = UUID.randomUUID().toString(),
                date = todayKey(),
                activityType = current.activityType,
                durationSeconds = current.elapsedSeconds,
                source = "User-entered timer",
                timestamp = System.currentTimeMillis(),
            )
            updateAndPersist { s -> s.copy(workoutSessions = (listOf(session) + s.workoutSessions).take(100)) }
            logMovement(current.activityType, "${current.activityType} session", mins)
        }
    }

    // --- Rest ---
    fun logRest(bed: String, wake: String, screenFree: Boolean, deep: Double, rem: Double, light: Double, note: String) {
        updateAndPersist { s ->
            val log = RestLog(
                id = UUID.randomUUID().toString(),
                date = todayKey(),
                bedTarget = bed.ifBlank { s.restBedTarget },
                wakeTarget = wake.ifBlank { s.restWakeTarget },
                screenFree = screenFree,
                deepHours = deep.coerceIn(0.0, 6.0),
                remHours = rem.coerceIn(0.0, 6.0),
                lightHours = light.coerceIn(0.0, 12.0),
                note = note.trim(),
                timestamp = System.currentTimeMillis(),
            )
            s.copy(
                restBedTarget = log.bedTarget,
                restWakeTarget = log.wakeTarget,
                restLogs = (listOf(log) + s.restLogs).take(100),
            )
        }
        autoCompletePillar(HabitPillar.REST)
    }

    // --- Nutrition (Non-calorie mindful meal journal) ---
    fun addNutritionEntry(mealType: String, description: String) {
        if (description.isBlank()) return
        updateAndPersist { s ->
            val entry = NutritionLogEntry(
                id = UUID.randomUUID().toString(),
                date = todayKey(),
                mealType = mealType,
                description = description.trim(),
                source = "User-entered",
                timestamp = System.currentTimeMillis(),
            )
            s.copy(nutritionLogs = (listOf(entry) + s.nutritionLogs).take(120))
        }
    }

    // --- Personal Measurements (explicit user-entered only; never fabricated) ---
    fun addMeasurement(metricType: String, value: Double, unit: String) {
        if (value <= 0.0) return
        updateAndPersist { s ->
            val item = PersonalMeasurement(
                id = UUID.randomUUID().toString(),
                date = todayKey(),
                metricType = metricType,
                value = value,
                unit = unit,
                source = "User-entered",
                timestamp = System.currentTimeMillis(),
            )
            s.copy(measurements = (listOf(item) + s.measurements).take(120))
        }
    }

    // --- Feel (Strictly local private journal) ---
    fun addFeelEntry(mood: MoodType, gratitude: String, reflection: String) {
        if (gratitude.isBlank() && reflection.isBlank()) return
        updateAndPersist { s ->
            val entry = FeelEntry(
                id = UUID.randomUUID().toString(),
                date = todayKey(),
                mood = mood,
                gratitude = gratitude.trim(),
                reflection = reflection.trim(),
                timestamp = System.currentTimeMillis(),
            )
            s.copy(feelEntries = (listOf(entry) + s.feelEntries).take(150))
        }
    }

    fun deleteFeelEntry(id: String) = updateAndPersist { s ->
        s.copy(feelEntries = s.feelEntries.filterNot { it.id == id })
    }

    // --- Focus Timer & Assignments ---
    fun setFocusPreset(minutes: Int) {
        focusJob?.cancel()
        _focusTimer.update {
            it.copy(totalMinutes = minutes, remainingSeconds = minutes * 60, isRunning = false, isBreakMode = false)
        }
        updateAndPersist { it.copy(focusPresetMinutes = minutes) }
    }

    fun setFocusLabel(label: String) = _focusTimer.update { it.copy(label = label) }

    fun toggleFocusTimer() {
        val current = _focusTimer.value
        if (current.isRunning) {
            focusJob?.cancel()
            _focusTimer.update { it.copy(isRunning = false) }
        } else {
            _focusTimer.update { it.copy(isRunning = true) }
            focusJob = viewModelScope.launch {
                while (_focusTimer.value.isRunning && _focusTimer.value.remainingSeconds > 0) {
                    delay(1000L)
                    _focusTimer.update { it.copy(remainingSeconds = (it.remainingSeconds - 1).coerceAtLeast(0)) }
                }
                if (_focusTimer.value.remainingSeconds == 0 && _focusTimer.value.isRunning) {
                    playChimeIfEnabled()
                    val finished = _focusTimer.value
                    if (!finished.isBreakMode) {
                        val session = FocusSession(
                            id = UUID.randomUUID().toString(),
                            date = todayKey(),
                            label = finished.label.ifBlank { "Focus block" },
                            minutes = finished.totalMinutes,
                            timestamp = System.currentTimeMillis(),
                        )
                        updateAndPersist { s -> s.copy(focusSessions = (listOf(session) + s.focusSessions).take(100)) }
                        autoCompletePillar(HabitPillar.FOCUS)
                        _focusTimer.update { it.copy(isRunning = false, isBreakMode = true, remainingSeconds = 5 * 60) }
                    } else {
                        _focusTimer.update { it.copy(isRunning = false, isBreakMode = false, remainingSeconds = it.totalMinutes * 60) }
                    }
                }
            }
        }
    }

    fun resetFocusTimer() {
        focusJob?.cancel()
        _focusTimer.update { it.copy(isRunning = false, isBreakMode = false, remainingSeconds = it.totalMinutes * 60) }
    }

    fun addAssignment(title: String, course: String, dueDate: String) {
        if (title.isBlank()) return
        updateAndPersist { s ->
            val item = AssignmentItem(UUID.randomUUID().toString(), title.trim(), course.trim(), dueDate.trim())
            s.copy(assignments = listOf(item) + s.assignments)
        }
    }

    fun toggleAssignment(id: String) = updateAndPersist { s ->
        s.copy(assignments = s.assignments.map { if (it.id == id) it.copy(completed = !it.completed) else it })
    }

    fun deleteAssignment(id: String) = updateAndPersist { s ->
        s.copy(assignments = s.assignments.filterNot { it.id == id })
    }

    // --- Learn & Sakinah ---
    fun toggleBookmark(articleId: String) = updateAndPersist { s ->
        val next = if (articleId in s.bookmarkedArticleIds) s.bookmarkedArticleIds - articleId else s.bookmarkedArticleIds + articleId
        s.copy(bookmarkedArticleIds = next)
    }

    fun markArticleRead(articleId: String) = updateAndPersist { s ->
        val next = if (articleId in s.readArticleIds) s.readArticleIds else s.readArticleIds + articleId
        s.copy(readArticleIds = next)
    }

    fun toggleSakinahReflected(id: String) = updateAndPersist { s ->
        val next = if (id in s.sakinahReflectedIds) s.sakinahReflectedIds - id else s.sakinahReflectedIds + id
        s.copy(sakinahReflectedIds = next)
    }

    fun setSakinahEnabled(enabled: Boolean) = updateAndPersist { it.copy(sakinahAdhkarEnabled = enabled) }

    // --- Settings & Reminders ---
    fun setDisplayName(name: String) = updateAndPersist { it.copy(displayName = name.trim().ifBlank { "Friend" }.take(80)) }
    fun setLanguage(lang: Language) = updateAndPersist { it.copy(language = lang) }
    fun setMode(mode: WellnessMode) = updateAndPersist { it.copy(mode = mode) }
    fun setDarkTheme(dark: Boolean) = updateAndPersist { it.copy(darkTheme = dark) }
    fun setAudioChime(enabled: Boolean) = updateAndPersist { it.copy(audioChimeEnabled = enabled) }

    fun toggleReminder(pillar: String, enabled: Boolean) = updateAndPersist { s ->
        s.copy(reminders = s.reminders.map { if (it.pillar == pillar) it.copy(enabled = enabled) else it })
    }

    fun setQuietHours(enabled: Boolean, start: String, end: String) = updateAndPersist { s ->
        s.copy(quietHours = s.quietHours.copy(enabled = enabled, startTime = start, endTime = end))
    }

    fun sendTestReminder(pillar: String) {
        val rem = _state.value.reminders.find { it.pillar == pillar } ?: return
        ReminderNotifier.sendGentleReminder(
            getApplication(),
            "TGPU Wellness · ${pillar.replaceFirstChar { it.uppercase() }}",
            rem.label,
        )
    }

    // --- Health Connect ---
    fun refreshHealthConnectStatus() {
        viewModelScope.launch {
            when (healthConnect.checkAvailability()) {
                HealthConnectAvailability.AVAILABLE -> {
                    val granted = healthConnect.getGrantedPermissions()
                    _grantedHealthPermissions.value = granted
                    _healthConnectStatus.value = if (granted.isNotEmpty()) ProviderStatus.CONNECTED else ProviderStatus.PERMISSION_REQUIRED
                    _healthConnectMessage.value = if (granted.isNotEmpty()) {
                        "Authorized (${granted.size} read permissions active). Local-first by default."
                    } else {
                        "Health Connect is available. Grant permissions to import records."
                    }
                }
                HealthConnectAvailability.UPDATE_REQUIRED -> {
                    _healthConnectStatus.value = ProviderStatus.UNAVAILABLE
                    _healthConnectMessage.value = "Health Connect provider update required from Play Store."
                }
                HealthConnectAvailability.UNAVAILABLE -> {
                    _healthConnectStatus.value = ProviderStatus.UNAVAILABLE
                    _healthConnectMessage.value = "Health Connect is unavailable on this device/emulator."
                }
            }
        }
    }

    fun syncHealthConnect() {
        viewModelScope.launch {
            val result = healthConnect.readRecentRecords(daysBack = 7)
            _grantedHealthPermissions.value = result.grantedPermissions
            _healthConnectMessage.value = result.message
            _healthConnectStatus.value = when {
                result.message.startsWith("Sync failed") -> ProviderStatus.SYNC_FAILED
                result.grantedPermissions.isNotEmpty() -> ProviderStatus.CONNECTED
                healthConnect.checkAvailability() == HealthConnectAvailability.AVAILABLE -> ProviderStatus.PERMISSION_REQUIRED
                else -> ProviderStatus.UNAVAILABLE
            }
            if (result.readings.isNotEmpty()) {
                mergeReadings(result.readings, "Health Connect")
            }
            updateAndPersist { s ->
                val log = SyncLogEntry(UUID.randomUUID().toString(), result.syncedAtMillis, result.message, if (result.readings.isNotEmpty()) "success" else "info")
                s.copy(
                    lastHealthConnectSyncAt = result.syncedAtMillis,
                    syncLogs = (listOf(log) + s.syncLogs).take(60),
                )
            }
        }
    }

    fun revokeHealthConnect() {
        viewModelScope.launch {
            healthConnect.revokeAllPermissions()
            _grantedHealthPermissions.value = emptySet()
            _healthConnectStatus.value = ProviderStatus.PERMISSION_REQUIRED
            _healthConnectMessage.value = "Permissions revoked. Previously imported local records remain under your control."
        }
    }

    // --- BLE GATT & JSON Wearable Import ---
    fun startBleScan() = bleManager.startScan()
    fun stopBleScan() = bleManager.stopScan()

    fun connectBleDevice(address: String) {
        bleManager.connect(address) { bpm, batteryPct, name ->
            viewModelScope.launch {
                val now = System.currentTimeMillis()
                val device = ConnectedDevice(
                    id = "ble-$address",
                    name = name,
                    source = "BLE GATT",
                    isPrimary = _state.value.connectedDevices.isEmpty(),
                    lastBatteryPct = batteryPct,
                    lastHeartRateBpm = bpm,
                    connectedAt = now,
                )
                updateAndPersist { s ->
                    val existingRemoved = s.connectedDevices.filterNot { it.id == device.id }
                    s.copy(connectedDevices = listOf(device) + existingRemoved)
                }
                val readings = mutableListOf<WearableReading>()
                if (bpm != null) {
                    readings.add(WearableReading("ble-hr-$now", device.id, name, todayKey(), "heart_rate", bpm.toDouble(), "bpm", now))
                }
                if (batteryPct != null) {
                    readings.add(WearableReading("ble-bat-$now", device.id, name, todayKey(), "battery", batteryPct.toDouble(), "%", now))
                }
                if (readings.isNotEmpty()) mergeReadings(readings, name)
            }
        }
    }

    fun importWearableJson(uri: Uri) {
        viewModelScope.launch(Dispatchers.IO) {
            try {
                val text = getApplication<Application>().contentResolver.openInputStream(uri)
                    ?.bufferedReader()?.use { it.readText() } ?: error("Could not open selected file.")
                val root = Json.parseToJsonElement(text)
                val now = System.currentTimeMillis()
                val imported = mutableListOf<WearableReading>()
                val arr = when {
                    root is kotlinx.serialization.json.JsonArray -> root
                    root.jsonObject.containsKey("readings") -> root.jsonObject["readings"]!!.jsonArray
                    else -> kotlinx.serialization.json.buildJsonArray { add(root) }
                }
                arr.forEachIndexed { idx, el ->
                    val obj = el.jsonObject
                    val metric = obj["metric"]?.jsonPrimitive?.content ?: return@forEachIndexed
                    val value = obj["value"]?.jsonPrimitive?.doubleOrNull ?: return@forEachIndexed
                    val unit = obj["unit"]?.jsonPrimitive?.content ?: "unit"
                    val date = obj["date"]?.jsonPrimitive?.content ?: todayKey()
                    val deviceName = obj["deviceName"]?.jsonPrimitive?.content ?: "JSON Import"
                    imported.add(
                        WearableReading("json-$now-$idx", "json-import", deviceName, date, metric, value, unit, now),
                    )
                }
                withContext(Dispatchers.Main) {
                    if (imported.isNotEmpty()) {
                        val dev = ConnectedDevice("json-import", "JSON File Import", "JSON Import", isPrimary = _state.value.connectedDevices.isEmpty(), connectedAt = now)
                        updateAndPersist { s ->
                            val others = s.connectedDevices.filterNot { it.id == dev.id }
                            s.copy(connectedDevices = listOf(dev) + others)
                        }
                        mergeReadings(imported, "JSON Import")
                    } else {
                        appendSyncLog("No valid readings found in JSON file.", "warning")
                    }
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    appendSyncLog("JSON import failed: ${e.message}", "warning")
                }
            }
        }
    }

    private fun mergeReadings(incoming: List<WearableReading>, sourceLabel: String) {
        updateAndPersist { s ->
            val byId = s.wearableReadings.associateBy { it.id }.toMutableMap()
            val conflicts = s.syncConflicts.toMutableList()
            incoming.forEach { rec ->
                val dup = byId.values.firstOrNull {
                    it.date == rec.date && it.metric == rec.metric && it.deviceId != rec.deviceId && kotlin.math.abs(it.value - rec.value) > 0.01
                }
                if (dup != null) {
                    val primaryId = s.connectedDevices.firstOrNull { it.isPrimary }?.id
                    when (s.conflictPolicy) {
                        ConflictPolicy.PREFER_PRIMARY -> {
                            val winner = if (rec.deviceId == primaryId) rec else dup
                            byId[winner.id] = winner
                        }
                        ConflictPolicy.KEEP_LATEST -> {
                            val winner = if (rec.timestamp >= dup.timestamp) rec else dup
                            byId[winner.id] = winner
                        }
                        ConflictPolicy.MANUAL_REVIEW -> {
                            conflicts.add(SyncConflict(UUID.randomUUID().toString(), rec.date, rec.metric, rec.unit, dup, rec))
                            byId[rec.id] = rec
                        }
                    }
                } else {
                    byId[rec.id] = rec
                }
            }
            val log = SyncLogEntry(UUID.randomUUID().toString(), System.currentTimeMillis(), "Imported ${incoming.size} reading(s) from $sourceLabel.", "success")
            s.copy(
                wearableReadings = byId.values.sortedByDescending { it.timestamp }.take(250),
                syncConflicts = conflicts,
                syncLogs = (listOf(log) + s.syncLogs).take(60),
            )
        }
    }

    fun setConflictPolicy(policy: ConflictPolicy) = updateAndPersist { it.copy(conflictPolicy = policy) }
    fun resolveConflict(conflictId: String, keepReadingId: String) = updateAndPersist { s ->
        val conflict = s.syncConflicts.firstOrNull { it.id == conflictId } ?: return@updateAndPersist s
        val dropId = if (conflict.candidateA.id == keepReadingId) conflict.candidateB.id else conflict.candidateA.id
        s.copy(
            wearableReadings = s.wearableReadings.filterNot { it.id == dropId },
            syncConflicts = s.syncConflicts.filterNot { it.id == conflictId },
        )
    }

    fun setPrimaryDevice(deviceId: String) = updateAndPersist { s ->
        s.copy(connectedDevices = s.connectedDevices.map { it.copy(isPrimary = it.id == deviceId) })
    }

    fun disconnectDevice(deviceId: String) {
        if (deviceId.startsWith("ble-")) bleManager.disconnect()
        updateAndPersist { s -> s.copy(connectedDevices = s.connectedDevices.filterNot { it.id == deviceId }) }
    }

    fun clearWearableReadings() = updateAndPersist { it.copy(wearableReadings = emptyList(), syncConflicts = emptyList()) }

    fun setConsent(granted: Boolean, linkedEmail: String = _state.value.consent.linkedEmail) = updateAndPersist { s ->
        s.copy(
            consent = s.consent.copy(
                consentGranted = granted,
                linkedEmail = linkedEmail.trim(),
                grantedAt = if (granted) System.currentTimeMillis() else null,
            ),
        )
    }

    private fun appendSyncLog(msg: String, kind: String) = updateAndPersist { s ->
        val log = SyncLogEntry(UUID.randomUUID().toString(), System.currentTimeMillis(), msg, kind)
        s.copy(syncLogs = (listOf(log) + s.syncLogs).take(60))
    }

    // --- Firebase Auth & Cloud Sync ---
    fun signInWithGoogle(activityContext: android.content.Context) {
        viewModelScope.launch {
            _cloudSyncState.value = UiState.Loading
            when (val res = AuthHelper.signInWithGoogle(activityContext)) {
                is AuthResult.Success -> {
                    _currentUser.value = res.user
                    _cloudSyncState.value = UiState.Success("Signed in as ${res.user.email ?: res.user.displayName}")
                }
                AuthResult.Cancelled -> _cloudSyncState.value = UiState.Idle
                is AuthResult.Failure -> _cloudSyncState.value = UiState.Error(res.message)
            }
        }
    }

    fun signOut(context: android.content.Context) {
        viewModelScope.launch {
            AuthHelper.signOut(context)
            _currentUser.value = null
            _cloudSyncState.value = UiState.Idle
            _adminUsersState.value = UiState.Idle
        }
    }

    fun syncToCloud() {
        viewModelScope.launch {
            _cloudSyncState.value = UiState.Loading
            val res = cloudRepo.syncUserWellness(_state.value, currentStreakDays())
            _cloudSyncState.value = res.fold(
                onSuccess = { UiState.Success(it) },
                onFailure = { UiState.Error(it.message ?: "Cloud sync failed.") },
            )
        }
    }

    fun loadAdminOverview() {
        viewModelScope.launch {
            _adminUsersState.value = UiState.Loading
            val res = cloudRepo.fetchAdminUsersOverview()
            _adminUsersState.value = res.fold(
                onSuccess = { UiState.Success(it) },
                onFailure = { UiState.Error(it.message ?: "Unable to fetch admin overview.") },
            )
        }
    }

    fun deleteAllLocalData() {
        viewModelScope.launch {
            storage.clear()
            _state.value = storage.initialSeedState()
        }
    }

    fun deleteCloudAccountData() {
        viewModelScope.launch {
            _cloudSyncState.value = UiState.Loading
            val res = cloudRepo.deleteCloudAccountData()
            _cloudSyncState.value = res.fold(
                onSuccess = { UiState.Success("Cloud wellness records deleted.") },
                onFailure = { UiState.Error(it.message ?: "Delete failed.") },
            )
        }
    }

    // --- AI Wellness Coach ---
    fun askAiCoach(prompt: String) {
        if (prompt.isBlank()) return
        aiJob?.cancel()
        _aiState.value = UiState.Loading
        val s = _state.value
        val summary = "Mode: ${s.mode.label}; Completed today: ${s.habits.count { it.completed && !it.paused }}/${s.habits.count { !it.paused }}; " +
            "Streak: ${currentStreakDays()} days; Water today: ${todayWaterMl()}/${s.waterGoalMl} ml (restriction=${s.fluidRestrictionMode}); " +
            "Move today: ${todayMoveMinutes()}/${s.moveGoalMinutes} min; Focus sessions logged: ${s.focusSessions.size}. (Private journals excluded.)"
        aiJob = viewModelScope.launch {
            val sb = StringBuilder()
            try {
                aiRepo.streamAdvice(prompt, summary).collect { chunk ->
                    sb.append(chunk)
                    _aiState.value = UiState.Success(sb.toString())
                }
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                _aiState.value = UiState.Error(e.message ?: "Unable to reach AI Wellness Coach.")
            }
        }
    }

    fun clearAiResponse() {
        aiJob?.cancel()
        _aiState.value = UiState.Idle
    }

    private fun playChimeIfEnabled() {
        if (!_state.value.audioChimeEnabled) return
        runCatching {
            ToneGenerator(AudioManager.STREAM_NOTIFICATION, 55).startTone(ToneGenerator.TONE_PROP_BEEP, 180)
        }
    }

    override fun onCleared() {
        super.onCleared()
        focusJob?.cancel()
        workoutJob?.cancel()
        aiJob?.cancel()
        bleManager.disconnect()
    }
}
