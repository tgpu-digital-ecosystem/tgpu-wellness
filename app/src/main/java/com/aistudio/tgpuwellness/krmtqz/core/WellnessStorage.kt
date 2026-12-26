package com.aistudio.tgpuwellness.krmtqz.core

import android.content.Context
import com.aistudio.tgpuwellness.krmtqz.data.HabitPacks
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.time.LocalDate

class WellnessStorage(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        encodeDefaults = true
        prettyPrint = false
    }

    private val stateFile: File
        get() = File(context.filesDir, "tgpu_wellness_state_v1.json")

    suspend fun load(): WellnessPersistedState = withContext(Dispatchers.IO) {
        if (!stateFile.exists()) {
            return@withContext initialSeedState()
        }
        runCatching {
            val raw = stateFile.readText()
            val parsed = json.decodeFromString<WellnessPersistedState>(raw)
            if (parsed.habits.isEmpty()) parsed.copy(habits = HabitPacks.defaultHabits()) else parsed
        }.getOrElse {
            initialSeedState()
        }
    }

    suspend fun save(state: WellnessPersistedState) = withContext(Dispatchers.IO) {
        runCatching {
            val tmp = File(context.filesDir, "tgpu_wellness_state_v1.tmp")
            tmp.writeText(json.encodeToString(state))
            if (!tmp.renameTo(stateFile)) {
                stateFile.writeText(tmp.readText())
                tmp.delete()
            }
        }
    }

    suspend fun clear() = withContext(Dispatchers.IO) {
        runCatching {
            if (stateFile.exists()) stateFile.delete()
        }
    }

    fun initialSeedState(): WellnessPersistedState {
        val today = LocalDate.now()
        val sampleHistory = mutableMapOf<String, Int>()
        for (i in 1..6) {
            val d = today.minusDays(i.toLong()).toString()
            sampleHistory[d] = listOf(2, 3, 4, 2, 3, 3)[i - 1]
        }
        sampleHistory[today.toString()] = 0
        return WellnessPersistedState(
            habits = HabitPacks.defaultHabits(),
            streakHistory = sampleHistory,
        )
    }
}
