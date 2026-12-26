package com.aistudio.tgpuwellness.krmtqz.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.R
import com.aistudio.tgpuwellness.krmtqz.data.HabitSubTab
import com.aistudio.tgpuwellness.krmtqz.data.MoodType
import com.aistudio.tgpuwellness.krmtqz.data.SeedContent
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.ui.components.HydrationAreaChartCard
import com.aistudio.tgpuwellness.krmtqz.ui.components.SleepStageChartCard
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WorkoutTimerState

@Composable
fun HabitsScreen(
    state: WellnessPersistedState,
    activeSubTab: HabitSubTab,
    workoutTimer: WorkoutTimerState,
    viewModel: WellnessViewModel,
) {
    Column {
        TabRow(selectedTabIndex = activeSubTab.ordinal) {
            HabitSubTab.entries.forEach { tab ->
                Tab(
                    selected = tab == activeSubTab,
                    onClick = { viewModel.selectHabitSubTab(tab) },
                    text = { Text(tab.name.lowercase().replaceFirstChar { it.uppercase() }) },
                    modifier = Modifier.testTag("habit_subtab_${tab.name.lowercase()}"),
                )
            }
        }

        LazyColumn(
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            when (activeSubTab) {
                HabitSubTab.MOVE -> item { MoveSection(state, workoutTimer, viewModel) }
                HabitSubTab.REST -> item { RestSection(state, viewModel) }
                HabitSubTab.HYDRATE -> item { HydrateSection(state, viewModel) }
                HabitSubTab.FEEL -> item { FeelSection(state, viewModel) }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun MoveSection(
    state: WellnessPersistedState,
    workout: WorkoutTimerState,
    viewModel: WellnessViewModel,
) {
    var moveLabel by remember { mutableStateOf("") }
    var moveMins by remember { mutableStateOf("10") }
    var mealDesc by remember { mutableStateOf("") }
    var mealType by remember { mutableStateOf("Lunch") }
    var measureValue by remember { mutableStateOf("") }
    var measureType by remember { mutableStateOf("resting_hr_bpm") }
    val todayMove = viewModel.todayMoveMinutes()
    val stepsToday = state.wearableReadings
        .firstOrNull { it.date == viewModel.todayKey() && it.metric == "steps" }?.value?.toInt()

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        if (stepsToday != null) {
            Surface(
                shape = MaterialTheme.shapes.large,
                color = MaterialTheme.colorScheme.secondaryContainer,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Text(
                    text = "Synced steps today: $stepsToday (from Health Connect / wearable)",
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSecondaryContainer,
                    modifier = Modifier.padding(14.dp),
                )
            }
        }

        // Live Workout Tracker
        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Workout tracker", style = MaterialTheme.typography.titleMedium)
                val mins = workout.elapsedSeconds / 60
                val secs = workout.elapsedSeconds % 60
                Text(
                    text = if (workout.isActive) "${workout.activityType} · %02d:%02d".format(mins, secs) else "Ready · Goal ${state.moveGoalMinutes} min/day ($todayMove done)",
                    style = MaterialTheme.typography.headlineSmall,
                    color = MaterialTheme.colorScheme.primary,
                )
                LinearProgressIndicator(
                    progress = { (todayMove.toFloat() / state.moveGoalMinutes.coerceAtLeast(1)).coerceIn(0f, 1f) },
                    modifier = Modifier.fillMaxWidth().height(8.dp).clip(CircleShape),
                )
                if (!workout.isActive) {
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("Walk", "Stretch", "Mobility", "Run", "Cycling").forEach { kind ->
                            AssistChip(
                                onClick = { viewModel.startWorkout(kind) },
                                label = { Text("Start $kind") },
                            )
                        }
                    }
                } else {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { viewModel.togglePauseWorkout() }, modifier = Modifier.weight(1f)) {
                            Icon(if (workout.isPaused) Icons.Rounded.PlayArrow else Icons.Rounded.Pause, contentDescription = null)
                            Text(if (workout.isPaused) " Resume" else " Pause")
                        }
                        OutlinedButton(onClick = { viewModel.endWorkout() }, modifier = Modifier.weight(1f)) {
                            Icon(Icons.Rounded.Stop, contentDescription = null)
                            Text(" End & save")
                        }
                    }
                }
            }
        }

        // Quick Log Movement
        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Log movement (user-entered)", style = MaterialTheme.typography.titleMedium)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("5m desk stretch" to 5, "15m walk" to 15, "10m seated mobility" to 10).forEach { (lbl, m) ->
                        AssistChip(onClick = { viewModel.logMovement("Quick", lbl, m) }, label = { Text("+$lbl") })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = moveLabel,
                        onValueChange = { moveLabel = it },
                        label = { Text("Activity") },
                        modifier = Modifier.weight(1f),
                    )
                    OutlinedTextField(
                        value = moveMins,
                        onValueChange = { moveMins = it.filter(Char::isDigit) },
                        label = { Text("Min") },
                        modifier = Modifier.size(width = 84.dp, height = 64.dp),
                    )
                }
                Button(
                    onClick = {
                        viewModel.logMovement("Custom", moveLabel.ifBlank { "Movement" }, moveMins.toIntOrNull() ?: 10)
                        moveLabel = ""
                    },
                    modifier = Modifier.fillMaxWidth().testTag("log_move_btn"),
                ) {
                    Text("Save movement")
                }
                state.moveLogs.take(4).forEach { log ->
                    Text("• ${log.date}: ${log.label} (${log.minutes} min)", style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        // Mindful Nutrition Notes (Zero calorie pressure / no BMI)
        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Nutrition journal (non-calorie)", style = MaterialTheme.typography.titleMedium)
                Text("Optional meal note — no calories or weight-loss targets.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("Breakfast", "Lunch", "Dinner", "Snack").forEach { mt ->
                        FilterChip(selected = mealType == mt, onClick = { mealType = mt }, label = { Text(mt) })
                    }
                }
                OutlinedTextField(value = mealDesc, onValueChange = { mealDesc = it }, label = { Text("Meal note (e.g., rice, greens, fruit)") }, modifier = Modifier.fillMaxWidth())
                OutlinedButton(onClick = { viewModel.addNutritionEntry(mealType, mealDesc); mealDesc = "" }, modifier = Modifier.fillMaxWidth()) {
                    Text("Save meal note")
                }
                state.nutritionLogs.take(3).forEach {
                    Text("• ${it.mealType}: ${it.description} (${it.source})", style = MaterialTheme.typography.bodySmall)
                }
            }
        }

        // Optional Personal Measurements (strictly user-entered; never fabricated)
        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Personal measurements (optional)", style = MaterialTheme.typography.titleMedium)
                Text("Only saved when you enter a value or import from Health Connect.", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf(
                        "resting_hr_bpm" to "RHR (bpm)",
                        "hrv_ms" to "HRV (ms)",
                        "spo2_pct" to "SpO2 (%)",
                        "weight_kg" to "Weight (kg)",
                        "height_cm" to "Height (cm)",
                    ).forEach { (id, lbl) ->
                        FilterChip(selected = measureType == id, onClick = { measureType = id }, label = { Text(lbl) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(value = measureValue, onValueChange = { measureValue = it }, label = { Text("Value") }, modifier = Modifier.weight(1f))
                    Button(onClick = {
                        val v = measureValue.toDoubleOrNull()
                        if (v != null && v > 0) {
                            val unit = when (measureType) {
                                "resting_hr_bpm" -> "bpm"
                                "hrv_ms" -> "ms"
                                "spo2_pct" -> "%"
                                "weight_kg" -> "kg"
                                else -> "cm"
                            }
                            viewModel.addMeasurement(measureType, v, unit)
                            measureValue = ""
                        }
                    }) { Text("Save") }
                }
                state.measurements.take(4).forEach {
                    Text("• ${it.date} ${it.metricType}: ${it.value} ${it.unit} (${it.source})", style = MaterialTheme.typography.bodySmall)
                }
            }
        }
    }
}

@Composable
private fun RestSection(state: WellnessPersistedState, viewModel: WellnessViewModel) {
    var bed by remember { mutableStateOf(state.restBedTarget) }
    var wake by remember { mutableStateOf(state.restWakeTarget) }
    var screenFree by remember { mutableStateOf(true) }
    var deep by remember { mutableStateOf("1.5") }
    var rem by remember { mutableStateOf("1.6") }
    var light by remember { mutableStateOf("4.1") }
    var note by remember { mutableStateOf("") }
    var breathingActive by remember { mutableStateOf(false) }

    val infiniteTransition = rememberInfiniteTransition(label = "breath")
    val pulse by infiniteTransition.animateFloat(
        initialValue = 0.85f,
        targetValue = 1.25f,
        animationSpec = infiniteRepeatable(tween(4000), RepeatMode.Reverse),
        label = "breath_scale",
    )

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Image(
            painter = painterResource(R.drawable.bento_rest_morning),
            contentDescription = "Calm morning rest",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxWidth().height(120.dp).clip(MaterialTheme.shapes.large),
        )
        SleepStageChartCard(state.restLogs)

        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Calm 4–6 breathing", style = MaterialTheme.typography.titleMedium)
                Box(
                    modifier = Modifier
                        .size(88.dp)
                        .scale(if (breathingActive) pulse else 1f)
                        .background(MaterialTheme.colorScheme.primaryContainer, CircleShape),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        if (breathingActive) "Breathe" else "Ready",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onPrimaryContainer,
                    )
                }
                OutlinedButton(onClick = { breathingActive = !breathingActive }) {
                    Text(if (breathingActive) "Stop breathing guide" else "Start 4–6 breathing")
                }
            }
        }

        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Log rest & wind-down", style = MaterialTheme.typography.titleMedium)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = bed, onValueChange = { bed = it }, label = { Text("Bedtime") }, modifier = Modifier.weight(1f))
                    OutlinedTextField(value = wake, onValueChange = { wake = it }, label = { Text("Wake") }, modifier = Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = deep, onValueChange = { deep = it }, label = { Text("Deep h") }, modifier = Modifier.weight(1f))
                    OutlinedTextField(value = rem, onValueChange = { rem = it }, label = { Text("REM h") }, modifier = Modifier.weight(1f))
                    OutlinedTextField(value = light, onValueChange = { light = it }, label = { Text("Light h") }, modifier = Modifier.weight(1f))
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = screenFree, onCheckedChange = { screenFree = it })
                    Text("20 min screen-free wind-down", style = MaterialTheme.typography.bodySmall)
                }
                OutlinedTextField(value = note, onValueChange = { note = it }, label = { Text("Evening note (optional)") }, modifier = Modifier.fillMaxWidth())
                Button(
                    onClick = {
                        viewModel.logRest(bed, wake, screenFree, deep.toDoubleOrNull() ?: 1.4, rem.toDoubleOrNull() ?: 1.6, light.toDoubleOrNull() ?: 4.0, note)
                        note = ""
                    },
                    modifier = Modifier.fillMaxWidth().testTag("log_rest_btn"),
                ) { Text("Save rest log") }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun HydrateSection(state: WellnessPersistedState, viewModel: WellnessViewModel) {
    val todayMl = viewModel.todayWaterMl()
    val progress by animateFloatAsState(
        targetValue = (todayMl.toFloat() / state.waterGoalMl.coerceAtLeast(1)).coerceIn(0f, 1f),
        label = "water_prog",
    )
    val displayValue = if (state.useCupsUnit) "${"%.1f".format(todayMl / 250.0)} cups" else "$todayMl ml"
    val goalLabel = if (state.useCupsUnit) "${"%.1f".format(state.waterGoalMl / 250.0)} cups" else "${state.waterGoalMl} ml"

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Image(
            painter = painterResource(R.drawable.bento_hydrate_mindful),
            contentDescription = "Mindful hydration",
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxWidth().height(120.dp).clip(MaterialTheme.shapes.large),
        )

        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Medical fluid restriction mode", style = MaterialTheme.typography.titleSmall)
                    Switch(checked = state.fluidRestrictionMode, onCheckedChange = { viewModel.setFluidRestriction(it) })
                }
                if (state.fluidRestrictionMode) {
                    Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.tertiaryContainer) {
                        Text(
                            "Hydration targets and reminders are paused. Follow your clinician's guidance.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onTertiaryContainer,
                            modifier = Modifier.padding(12.dp),
                        )
                    }
                } else {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("$displayValue / $goalLabel", style = MaterialTheme.typography.headlineSmall, color = MaterialTheme.colorScheme.primary)
                        AssistChip(onClick = { viewModel.toggleWaterUnits() }, label = { Text(if (state.useCupsUnit) "Use ml" else "Use cups") })
                    }
                    LinearProgressIndicator(progress = { progress }, modifier = Modifier.fillMaxWidth().height(10.dp).clip(CircleShape))
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(250, 330, 500, 750).forEach { ml ->
                            Button(onClick = { viewModel.addWater(ml) }, modifier = Modifier.testTag("add_water_$ml")) {
                                Text("+$ml ml")
                            }
                        }
                        OutlinedButton(onClick = { viewModel.addWater(-250) }) { Text("Undo") }
                    }
                }
            }
        }
        HydrationAreaChartCard(state.waterEntries, state.waterGoalMl)
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun FeelSection(state: WellnessPersistedState, viewModel: WellnessViewModel) {
    val context = LocalContext.current
    var mood by remember { mutableStateOf(MoodType.CALM) }
    var gratitude by remember { mutableStateOf("") }
    var reflection by remember { mutableStateOf("") }

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Surface(
            shape = MaterialTheme.shapes.large,
            color = MaterialTheme.colorScheme.primaryContainer,
            modifier = Modifier.fillMaxWidth(),
        ) {
            Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Icon(Icons.Rounded.Lock, contentDescription = null, tint = MaterialTheme.colorScheme.onPrimaryContainer)
                Text(
                    "Strictly private & local-only. Feel journals are never uploaded to the cloud or shared with institutions.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onPrimaryContainer,
                )
            }
        }

        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Private emotional check-in", style = MaterialTheme.typography.titleMedium)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    MoodType.entries.forEach { m ->
                        FilterChip(selected = mood == m, onClick = { mood = m }, label = { Text(m.label) })
                    }
                }
                OutlinedTextField(value = gratitude, onValueChange = { gratitude = it }, label = { Text("One thing I'm grateful for") }, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = reflection, onValueChange = { reflection = it }, label = { Text("Quiet reflection") }, modifier = Modifier.fillMaxWidth(), minLines = 2)
                Button(
                    onClick = { viewModel.addFeelEntry(mood, gratitude, reflection); gratitude = ""; reflection = "" },
                    modifier = Modifier.fillMaxWidth().testTag("save_feel_btn"),
                ) { Text("Save private entry") }
            }
        }

        state.feelEntries.forEach { entry ->
            Card(shape = MaterialTheme.shapes.medium, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(modifier = Modifier.fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.Top) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("${entry.date} · ${entry.mood.label}", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                        if (entry.gratitude.isNotBlank()) Text("Grateful: ${entry.gratitude}", style = MaterialTheme.typography.bodyMedium)
                        if (entry.reflection.isNotBlank()) Text(entry.reflection, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                    IconButton(onClick = { viewModel.deleteFeelEntry(entry.id) }) {
                        Icon(Icons.Rounded.Delete, contentDescription = "Delete journal entry")
                    }
                }
            }
        }

        Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Verified support resources (Malaysia)", style = MaterialTheme.typography.titleMedium)
                SeedContent.SUPPORT_DIRECTORY.forEach { res ->
                    Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.fillMaxWidth()) {
                        Row(modifier = Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(res.name, style = MaterialTheme.typography.titleSmall)
                                Text(res.contact, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                                Text(res.note, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            }
                            if (res.phoneDial != null) {
                                IconButton(
                                    onClick = {
                                        val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${res.phoneDial}"))
                                        context.startActivity(intent)
                                    },
                                ) {
                                    Icon(Icons.Rounded.Call, contentDescription = "Call ${res.name}", tint = MaterialTheme.colorScheme.primary)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
