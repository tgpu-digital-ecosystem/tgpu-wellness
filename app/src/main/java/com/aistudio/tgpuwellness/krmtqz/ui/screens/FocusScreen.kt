package com.aistudio.tgpuwellness.krmtqz.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.RestartAlt
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.viewmodel.FocusTimerState
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FocusScreen(
    state: WellnessPersistedState,
    timer: FocusTimerState,
    viewModel: WellnessViewModel,
) {
    var title by remember { mutableStateOf("") }
    var course by remember { mutableStateOf("") }
    var due by remember { mutableStateOf("") }

    val mins = timer.remainingSeconds / 60
    val secs = timer.remainingSeconds % 60
    val totalSecs = (if (timer.isBreakMode) 5 else timer.totalMinutes) * 60
    val progress = 1f - (timer.remainingSeconds.toFloat() / totalSecs.coerceAtLeast(1))

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Card(shape = MaterialTheme.shapes.extraLarge, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.primaryContainer) {
                        Text(
                            text = if (timer.isBreakMode) "5-min eye & neck break" else "Calm Pomodoro focus",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp),
                        )
                    }
                    Text(
                        text = "%02d:%02d".format(mins, secs),
                        style = MaterialTheme.typography.displaySmall,
                        color = MaterialTheme.colorScheme.primary,
                    )
                    LinearProgressIndicator(
                        progress = { progress.coerceIn(0f, 1f) },
                        modifier = Modifier.fillMaxWidth().clip(MaterialTheme.shapes.small),
                    )
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(15, 25, 50).forEach { preset ->
                            FilterChip(
                                selected = timer.totalMinutes == preset && !timer.isBreakMode,
                                onClick = { viewModel.setFocusPreset(preset) },
                                label = { Text("${preset}m") },
                            )
                        }
                    }
                    OutlinedTextField(
                        value = timer.label,
                        onValueChange = { viewModel.setFocusLabel(it) },
                        label = { Text("Session label") },
                        modifier = Modifier.fillMaxWidth(),
                        singleLine = true,
                    )
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { viewModel.toggleFocusTimer() },
                            modifier = Modifier.weight(1f).testTag("focus_toggle_btn"),
                        ) {
                            Icon(if (timer.isRunning) Icons.Rounded.Pause else Icons.Rounded.PlayArrow, contentDescription = null)
                            Text(if (timer.isRunning) " Pause" else " Start")
                        }
                        OutlinedButton(onClick = { viewModel.resetFocusTimer() }, modifier = Modifier.weight(1f)) {
                            Icon(Icons.Rounded.RestartAlt, contentDescription = null)
                            Text(" Reset")
                        }
                    }
                }
            }
        }

        if (state.focusSessions.isNotEmpty()) {
            item {
                Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Recent focus sessions (${state.focusSessions.size})", style = MaterialTheme.typography.titleMedium)
                        state.focusSessions.take(5).forEach { s ->
                            Text("• ${s.date}: ${s.label} (${s.minutes} min)", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }

        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Assignment & exam planner", style = MaterialTheme.typography.titleMedium)
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Task or exam topic") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = course, onValueChange = { course = it }, label = { Text("Course") }, modifier = Modifier.weight(1f), singleLine = true)
                        OutlinedTextField(value = due, onValueChange = { due = it }, label = { Text("Due date") }, modifier = Modifier.weight(1f), singleLine = true)
                    }
                    Button(
                        onClick = {
                            viewModel.addAssignment(title, course, due)
                            title = ""; course = ""; due = ""
                        },
                        modifier = Modifier.fillMaxWidth().testTag("add_assignment_btn"),
                    ) { Text("Add to planner") }
                }
            }
        }

        items(state.assignments, key = { it.id }) { item ->
            Card(shape = MaterialTheme.shapes.medium, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(modifier = Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { viewModel.toggleAssignment(item.id) }) {
                        Icon(
                            imageVector = if (item.completed) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                            contentDescription = "Toggle task",
                            tint = if (item.completed) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            item.title,
                            style = MaterialTheme.typography.bodyMedium,
                            textDecoration = if (item.completed) TextDecoration.LineThrough else null,
                        )
                        if (item.course.isNotBlank() || item.dueDate.isNotBlank()) {
                            Text("${item.course} · ${item.dueDate}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    IconButton(onClick = { viewModel.deleteAssignment(item.id) }) {
                        Icon(Icons.Rounded.Delete, contentDescription = "Delete assignment")
                    }
                }
            }
        }
    }
}
