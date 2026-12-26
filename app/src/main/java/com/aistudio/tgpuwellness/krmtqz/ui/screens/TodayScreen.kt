package com.aistudio.tgpuwellness.krmtqz.ui.screens

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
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
import androidx.compose.material.icons.rounded.ArrowDownward
import androidx.compose.material.icons.rounded.ArrowUpward
import androidx.compose.material.icons.rounded.Bedtime
import androidx.compose.material.icons.rounded.CenterFocusStrong
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.DirectionsWalk
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.PauseCircle
import androidx.compose.material.icons.rounded.PlayCircle
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.RestartAlt
import androidx.compose.material.icons.rounded.WaterDrop
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.R
import com.aistudio.tgpuwellness.krmtqz.data.AppStrings
import com.aistudio.tgpuwellness.krmtqz.data.AppTab
import com.aistudio.tgpuwellness.krmtqz.data.HabitPillar
import com.aistudio.tgpuwellness.krmtqz.data.HabitSubTab
import com.aistudio.tgpuwellness.krmtqz.data.SeedContent
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.ui.components.HabitPackSelectorRow
import com.aistudio.tgpuwellness.krmtqz.ui.components.NotificationRemindersCard
import com.aistudio.tgpuwellness.krmtqz.ui.components.StreakHeroCard
import com.aistudio.tgpuwellness.krmtqz.ui.components.WeeklyRhythmChartCard
import com.aistudio.tgpuwellness.krmtqz.ui.theme.ArabicFontFamily
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel

@Composable
fun TodayScreen(
    state: WellnessPersistedState,
    strings: AppStrings,
    viewModel: WellnessViewModel,
    onOpenReports: () -> Unit,
) {
    val activeHabits = state.habits.filter { !it.paused }
    val completedCount = activeHabits.count { it.completed }
    val streakDays = viewModel.currentStreakDays()

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        item {
            Card(
                shape = MaterialTheme.shapes.extraLarge,
                modifier = Modifier.fillMaxWidth(),
            ) {
                Box(modifier = Modifier.fillMaxWidth().height(132.dp)) {
                    Image(
                        painter = painterResource(
                            if (state.mode.id == "student") R.drawable.hero_student_calm
                            else R.drawable.hero_outdoor_walk,
                        ),
                        contentDescription = "Calm daily wellness scene",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxWidth().height(132.dp),
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(132.dp)
                            .background(
                                Brush.horizontalGradient(
                                    listOf(
                                        Color(0xD90B2A1F),
                                        Color(0x660B2A1F),
                                        Color.Transparent,
                                    ),
                                ),
                            ),
                    )
                    Column(
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Surface(
                            shape = CircleShape,
                            color = Color(0xFFD9F56C),
                        ) {
                            Text(
                                text = "${state.mode.label} mode",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFF103B2C),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            )
                        }
                        Text(
                            text = "${strings.greetingPrefix}, ${state.displayName}",
                            style = MaterialTheme.typography.headlineSmall,
                            color = Color.White,
                        )
                        Text(
                            text = "Water: ${viewModel.todayWaterMl()} ml · Move: ${viewModel.todayMoveMinutes()} min",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.9f),
                        )
                    }
                }
            }
        }

        item {
            StreakHeroCard(
                streakDays = streakDays,
                completedCount = completedCount,
                totalCount = activeHabits.size,
                onQuickWater = { viewModel.addWater(250) },
                onQuickStretch = { viewModel.logMovement("Stretch", "Quick 5m desk stretch", 5) },
                onOpenConnect = { viewModel.selectTab(AppTab.CONNECT) },
                onOpenReports = onOpenReports,
            )
        }

        item {
            WeeklyRhythmChartCard(
                streakHistory = state.streakHistory,
                maxHabits = state.habits.size.coerceAtLeast(4),
            )
        }

        item {
            HabitPackSelectorRow(
                activePackId = state.activePackId,
                onSelectPack = { viewModel.applyHabitPack(it) },
            )
        }

        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.large,
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("Today's routine", style = MaterialTheme.typography.titleMedium)
                        TextButton(
                            onClick = { viewModel.resetTodayHabits() },
                            modifier = Modifier.testTag("reset_today_btn"),
                        ) {
                            Icon(Icons.Rounded.RestartAlt, contentDescription = null, modifier = Modifier.size(16.dp))
                            Text(" Reset")
                        }
                    }

                    state.habits.forEachIndexed { idx, habit ->
                        val bgColor by animateColorAsState(
                            targetValue = when {
                                habit.paused -> MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.6f)
                                habit.completed -> MaterialTheme.colorScheme.primaryContainer
                                else -> MaterialTheme.colorScheme.surfaceContainerLow
                            },
                            label = "habit_bg",
                        )
                        val icon = when (habit.pillar) {
                            HabitPillar.MOVE -> Icons.Rounded.DirectionsWalk
                            HabitPillar.REST -> Icons.Rounded.Bedtime
                            HabitPillar.HYDRATE -> Icons.Rounded.WaterDrop
                            HabitPillar.FOCUS -> Icons.Rounded.CenterFocusStrong
                        }
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(MaterialTheme.shapes.medium)
                                .clickable(enabled = !habit.paused) { viewModel.toggleHabit(habit.id) }
                                .testTag("habit_row_${habit.id}"),
                            shape = MaterialTheme.shapes.medium,
                            color = bgColor,
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Icon(
                                    imageVector = when {
                                        habit.paused -> Icons.Rounded.PauseCircle
                                        habit.completed -> Icons.Rounded.CheckCircle
                                        else -> Icons.Rounded.RadioButtonUnchecked
                                    },
                                    contentDescription = if (habit.completed) "Completed" else "Toggle habit",
                                    tint = if (habit.completed) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                                    modifier = Modifier.size(24.dp),
                                )
                                Spacer(modifier = Modifier.size(10.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Icon(icon, contentDescription = null, modifier = Modifier.size(14.dp), tint = MaterialTheme.colorScheme.primary)
                                        Text(habit.pillar.title, style = MaterialTheme.typography.labelLarge)
                                        if (habit.paused) {
                                            Text("· Paused", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                    Text(
                                        text = habit.goalLabel,
                                        style = MaterialTheme.typography.bodySmall,
                                        textDecoration = if (habit.completed) TextDecoration.LineThrough else null,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                                    )
                                }
                                IconButton(
                                    onClick = { viewModel.togglePauseHabit(habit.id) },
                                ) {
                                    Icon(
                                        imageVector = if (habit.paused) Icons.Rounded.PlayCircle else Icons.Rounded.PauseCircle,
                                        contentDescription = if (habit.paused) "Resume habit" else "Pause habit",
                                        modifier = Modifier.size(20.dp),
                                    )
                                }
                                if (idx > 0) {
                                    IconButton(onClick = { viewModel.moveHabitOrder(habit.id, -1) }) {
                                        Icon(Icons.Rounded.ArrowUpward, contentDescription = "Move up", modifier = Modifier.size(18.dp))
                                    }
                                }
                                if (idx < state.habits.lastIndex) {
                                    IconButton(onClick = { viewModel.moveHabitOrder(habit.id, 1) }) {
                                        Icon(Icons.Rounded.ArrowDownward, contentDescription = "Move down", modifier = Modifier.size(18.dp))
                                    }
                                }
                                IconButton(
                                    onClick = {
                                        when (habit.pillar) {
                                            HabitPillar.MOVE -> viewModel.openHabitPillar(HabitSubTab.MOVE)
                                            HabitPillar.REST -> viewModel.openHabitPillar(HabitSubTab.REST)
                                            HabitPillar.HYDRATE -> viewModel.openHabitPillar(HabitSubTab.HYDRATE)
                                            HabitPillar.FOCUS -> viewModel.selectTab(AppTab.FOCUS)
                                        }
                                    },
                                ) {
                                    Icon(Icons.Rounded.OpenInNew, contentDescription = "Open pillar", modifier = Modifier.size(18.dp))
                                }
                            }
                        }
                    }
                }
            }
        }

        if (state.sakinahAdhkarEnabled) {
            val item = SeedContent.SAKINAH_ITEMS.first()
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.large,
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.tertiaryContainer),
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = "Sakinah reflection · ${item.source}",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.onTertiaryContainer,
                        )
                        Text(
                            text = item.arabic,
                            fontFamily = ArabicFontFamily,
                            style = MaterialTheme.typography.headlineSmall,
                            color = MaterialTheme.colorScheme.onTertiaryContainer,
                        )
                        Text(
                            text = item.transliteration,
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onTertiaryContainer.copy(alpha = 0.85f),
                        )
                        Text(
                            text = item.meaning.get(state.language),
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onTertiaryContainer,
                        )
                    }
                }
            }
        }

        item {
            NotificationRemindersCard(
                reminders = state.reminders,
                quietHours = state.quietHours,
                onToggleReminder = { p, en -> viewModel.toggleReminder(p, en) },
                onToggleQuietHours = { en -> viewModel.setQuietHours(en, state.quietHours.startTime, state.quietHours.endTime) },
                onTestReminder = { p -> viewModel.sendTestReminder(p) },
            )
        }

        item {
            Text(
                text = strings.nonDiagnosticNotice,
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(horizontal = 4.dp, vertical = 4.dp),
            )
        }
    }
}
