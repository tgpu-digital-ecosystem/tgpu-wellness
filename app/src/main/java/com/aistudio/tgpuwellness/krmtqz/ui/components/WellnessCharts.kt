package com.aistudio.tgpuwellness.krmtqz.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.data.RestLog
import com.aistudio.tgpuwellness.krmtqz.data.WaterEntry
import com.aistudio.tgpuwellness.krmtqz.ui.theme.ChartHydrate
import com.aistudio.tgpuwellness.krmtqz.ui.theme.ChartRestDeep
import com.aistudio.tgpuwellness.krmtqz.ui.theme.ChartRestLight
import com.aistudio.tgpuwellness.krmtqz.ui.theme.ChartRestRem
import java.time.LocalDate
import java.time.format.TextStyle
import java.util.Locale

@Composable
fun WeeklyRhythmChartCard(
    streakHistory: Map<String, Int>,
    maxHabits: Int,
    modifier: Modifier = Modifier,
) {
    val days = (6 downTo 0).map { LocalDate.now().minusDays(it.toLong()) }
    val values = days.map { (streakHistory[it.toString()] ?: 0).coerceAtLeast(0) }
    val safeMax = maxHabits.coerceAtLeast(4).toFloat()
    val barColor = MaterialTheme.colorScheme.primary
    val trackColor = MaterialTheme.colorScheme.surfaceVariant
    val todayColor = MaterialTheme.colorScheme.secondary

    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = MaterialTheme.shapes.large,
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Weekly rhythm", style = MaterialTheme.typography.titleMedium)
                Text(
                    text = "${values.sum()} check-ins",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Spacer(modifier = Modifier.height(14.dp))
            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(110.dp),
            ) {
                val count = values.size
                val slotWidth = size.width / count
                val barWidth = (slotWidth * 0.48f).coerceAtMost(32.dp.toPx())
                val radius = CornerRadius(barWidth / 2f, barWidth / 2f)

                values.forEachIndexed { idx, v ->
                    val x = idx * slotWidth + (slotWidth - barWidth) / 2f
                    drawRoundRect(
                        color = trackColor,
                        topLeft = Offset(x, 0f),
                        size = Size(barWidth, size.height),
                        cornerRadius = radius,
                    )
                    val frac = (v / safeMax).coerceIn(0f, 1f)
                    val h = (size.height * frac).coerceAtLeast(if (v > 0) 10.dp.toPx() else 0f)
                    if (h > 0f) {
                        drawRoundRect(
                            color = if (idx == count - 1) todayColor else barColor,
                            topLeft = Offset(x, size.height - h),
                            size = Size(barWidth, h),
                            cornerRadius = radius,
                        )
                    }
                }
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                days.forEachIndexed { idx, date ->
                    val lbl = date.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.getDefault()).take(2)
                    Text(
                        text = lbl,
                        style = MaterialTheme.typography.labelSmall,
                        color = if (idx == days.lastIndex) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

@Composable
fun HydrationAreaChartCard(
    entries: List<WaterEntry>,
    goalMl: Int,
    modifier: Modifier = Modifier,
) {
    val days = (6 downTo 0).map { LocalDate.now().minusDays(it.toLong()) }
    val totals = days.map { d -> entries.filter { it.date == d.toString() }.sumOf { it.ml } }
    val peak = maxOf(goalMl, totals.maxOrNull() ?: 0, 1000).toFloat()
    val gridColor = MaterialTheme.colorScheme.outlineVariant

    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = MaterialTheme.shapes.large,
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("7-day hydration trend", style = MaterialTheme.typography.titleMedium)
                Text("Goal ${goalMl} ml", style = MaterialTheme.typography.labelMedium, color = ChartHydrate)
            }
            Spacer(modifier = Modifier.height(12.dp))
            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(110.dp),
            ) {
                val goalY = size.height * (1f - (goalMl / peak).coerceIn(0f, 1f))
                drawLine(
                    color = gridColor,
                    start = Offset(0f, goalY),
                    end = Offset(size.width, goalY),
                    strokeWidth = 1.5.dp.toPx(),
                )
                val stepX = if (totals.size > 1) size.width / (totals.size - 1) else size.width
                val points = totals.mapIndexed { idx, ml ->
                    Offset(idx * stepX, size.height * (1f - (ml / peak).coerceIn(0f, 1f)))
                }
                val linePath = Path().apply {
                    points.forEachIndexed { idx, pt ->
                        if (idx == 0) moveTo(pt.x, pt.y) else lineTo(pt.x, pt.y)
                    }
                }
                val fillPath = Path().apply {
                    addPath(linePath)
                    lineTo(size.width, size.height)
                    lineTo(0f, size.height)
                    close()
                }
                drawPath(
                    path = fillPath,
                    brush = Brush.verticalGradient(
                        colors = listOf(ChartHydrate.copy(alpha = 0.28f), Color.Transparent),
                    ),
                )
                drawPath(
                    path = linePath,
                    color = ChartHydrate,
                    style = Stroke(width = 2.5.dp.toPx(), cap = StrokeCap.Round),
                )
                points.forEach { pt ->
                    drawCircle(color = ChartHydrate, radius = 4.dp.toPx(), center = pt)
                }
            }
            Spacer(modifier = Modifier.height(6.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                days.forEach { d ->
                    Text(
                        text = d.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.getDefault()).take(2),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

@Composable
fun SleepStageChartCard(
    restLogs: List<RestLog>,
    modifier: Modifier = Modifier,
) {
    val days = (6 downTo 0).map { LocalDate.now().minusDays(it.toLong()) }
    val byDay = days.map { d -> restLogs.firstOrNull { it.date == d.toString() } }
    val maxHours = 10f
    val trackColor = MaterialTheme.colorScheme.surfaceVariant

    Card(
        modifier = modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        shape = MaterialTheme.shapes.large,
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text("7-day sleep stages (logged)", style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
                LegendDot("Deep", ChartRestDeep)
                LegendDot("REM", ChartRestRem)
                LegendDot("Light", ChartRestLight)
            }
            Spacer(modifier = Modifier.height(12.dp))
            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(110.dp),
            ) {
                val slotWidth = size.width / byDay.size
                val barWidth = (slotWidth * 0.48f).coerceAtMost(28.dp.toPx())
                byDay.forEachIndexed { idx, log ->
                    val x = idx * slotWidth + (slotWidth - barWidth) / 2f
                    drawRoundRect(
                        color = trackColor,
                        topLeft = Offset(x, 0f),
                        size = Size(barWidth, size.height),
                        cornerRadius = CornerRadius(6.dp.toPx(), 6.dp.toPx()),
                    )
                    if (log != null) {
                        var cursorY = size.height
                        val segments = listOf(
                            log.deepHours.toFloat() to ChartRestDeep,
                            log.remHours.toFloat() to ChartRestRem,
                            log.lightHours.toFloat() to ChartRestLight,
                        )
                        segments.forEach { (hours, col) ->
                            val segH = (hours / maxHours).coerceIn(0f, 1f) * size.height
                            if (segH > 1f) {
                                cursorY -= segH
                                drawRect(
                                    color = col,
                                    topLeft = Offset(x, cursorY.coerceAtLeast(0f)),
                                    size = Size(barWidth, segH),
                                )
                            }
                        }
                    }
                }
            }
            Spacer(modifier = Modifier.height(6.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                days.forEach { d ->
                    Text(
                        text = d.dayOfWeek.getDisplayName(TextStyle.SHORT, Locale.getDefault()).take(2),
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                }
            }
        }
    }
}

@Composable
private fun LegendDot(label: String, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        Box(modifier = Modifier.size(8.dp).background(color, CircleShape))
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
