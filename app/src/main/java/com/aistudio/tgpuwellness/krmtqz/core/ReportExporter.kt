package com.aistudio.tgpuwellness.krmtqz.core

import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import androidx.core.content.FileProvider
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import java.io.File
import java.io.FileOutputStream
import java.time.LocalDate

data class ReportOptions(
    val includeHabits: Boolean = true,
    val includeHydration: Boolean = true,
    val includeMovement: Boolean = true,
    val includeRest: Boolean = true,
    val includeFocus: Boolean = true,
    val includeWearables: Boolean = true,
    val includePrivateNotes: Boolean = false,
)

object ReportExporter {
    private fun exportDir(context: Context): File =
        File(context.cacheDir, "exports").apply { mkdirs() }

    private fun shareFile(context: Context, file: File, mimeType: String, subject: String) {
        val uri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            file,
        )
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, subject)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(intent, subject))
    }

    fun exportCsv(context: Context, state: WellnessPersistedState, opts: ReportOptions = ReportOptions()) {
        val sb = StringBuilder()
        sb.appendLine("Category,Date,Detail,Value,Unit")
        val today = LocalDate.now().toString()
        if (opts.includeHabits) {
            state.habits.forEach {
                val status = if (it.paused) "paused" else if (it.completed) "done" else "pending"
                sb.appendLine("Habit,$today,\"${it.pillar.title}: ${it.goalLabel.replace("\"", "'")}\",$status,status")
            }
        }
        if (opts.includeHydration) {
            state.waterEntries.forEach {
                sb.appendLine("Hydrate,${it.date},Water sip,${it.ml},ml")
            }
        }
        if (opts.includeMovement) {
            state.moveLogs.forEach {
                sb.appendLine("Move,${it.date},\"${it.label.replace("\"", "'")}\",${it.minutes},min")
            }
        }
        if (opts.includeRest) {
            state.restLogs.forEach {
                val total = it.deepHours + it.remHours + it.lightHours
                sb.appendLine("Rest,${it.date},Sleep ${it.bedTarget}-${it.wakeTarget},${"%.1f".format(total)},hours")
            }
        }
        if (opts.includeFocus) {
            state.focusSessions.forEach {
                sb.appendLine("Focus,${it.date},\"${it.label.replace("\"", "'")}\",${it.minutes},min")
            }
        }
        if (opts.includeWearables) {
            state.wearableReadings.forEach {
                sb.appendLine("Wearable,${it.date},\"${it.deviceName.replace("\"", "'")} ${it.metric}\",${it.value},${it.unit}")
            }
        }
        if (opts.includePrivateNotes) {
            state.feelEntries.forEach {
                sb.appendLine("Feel,${it.date},\"${it.mood.label}: ${it.gratitude.replace("\"", "'")}\",1,entry")
            }
        }
        val file = File(exportDir(context), "tgpu-wellness-report-$today.csv")
        file.writeText(sb.toString())
        shareFile(context, file, "text/csv", "TGPU Wellness CSV Report")
    }

    fun exportJson(context: Context, state: WellnessPersistedState, opts: ReportOptions = ReportOptions()) {
        val today = LocalDate.now().toString()
        val exportState = state.copy(
            feelEntries = if (opts.includePrivateNotes) state.feelEntries else emptyList(),
            wearableReadings = if (opts.includeWearables) state.wearableReadings else emptyList(),
        )
        val json = Json { prettyPrint = true; encodeDefaults = true }
        val file = File(exportDir(context), "tgpu-wellness-backup-$today.json")
        file.writeText(json.encodeToString(exportState))
        shareFile(context, file, "application/json", "TGPU Wellness JSON Export")
    }

    fun exportPdf(context: Context, state: WellnessPersistedState, opts: ReportOptions = ReportOptions()) {
        val today = LocalDate.now().toString()
        val pdf = PdfDocument()
        val pageInfo = PdfDocument.PageInfo.Builder(595, 842, 1).create()
        val page = pdf.startPage(pageInfo)
        val canvas = page.canvas

        val headerBg = Paint().apply { color = Color.parseColor("#103B2C") }
        canvas.drawRect(0f, 0f, 595f, 92f, headerBg)

        val titlePaint = Paint().apply {
            color = Color.WHITE
            textSize = 22f
            isFakeBoldText = true
            isAntiAlias = true
        }
        val subPaint = Paint().apply {
            color = Color.parseColor("#D9F56C")
            textSize = 11f
            isAntiAlias = true
        }
        canvas.drawText("TGPU Wellness Summary Report", 36f, 44f, titlePaint)
        canvas.drawText("${state.displayName}  ·  Mode: ${state.mode.label}  ·  Generated: $today", 36f, 68f, subPaint)

        val sectionPaint = Paint().apply {
            color = Color.parseColor("#103B2C")
            textSize = 14f
            isFakeBoldText = true
            isAntiAlias = true
        }
        val bodyPaint = Paint().apply {
            color = Color.parseColor("#101410")
            textSize = 11f
            isAntiAlias = true
        }
        var y = 128f
        if (opts.includeHabits) {
            canvas.drawText("Today's Routine", 36f, y, sectionPaint)
            y += 20f
            state.habits.forEach {
                val mark = if (it.completed) "[Done]" else if (it.paused) "[Paused]" else "[ ]"
                canvas.drawText("$mark ${it.pillar.title}: ${it.goalLabel}", 44f, y, bodyPaint)
                y += 18f
            }
            y += 14f
        }
        if (opts.includeHydration) {
            val todayWater = state.waterEntries.filter { it.date == today }.sumOf { it.ml }
            canvas.drawText("Hydration", 36f, y, sectionPaint)
            y += 18f
            val restriction = if (state.fluidRestrictionMode) " (Fluid Restriction Mode ON)" else ""
            canvas.drawText("Today: $todayWater ml / ${state.waterGoalMl} ml$restriction", 44f, y, bodyPaint)
            y += 26f
        }
        if (opts.includeMovement) {
            val todayMove = state.moveLogs.filter { it.date == today }.sumOf { it.minutes }
            canvas.drawText("Movement", 36f, y, sectionPaint)
            y += 18f
            canvas.drawText("Today: $todayMove min / ${state.moveGoalMinutes} min  (${state.moveLogs.size} total logs)", 44f, y, bodyPaint)
            y += 26f
        }
        if (opts.includeRest) {
            canvas.drawText("Rest & Sleep", 36f, y, sectionPaint)
            y += 18f
            canvas.drawText("Target window: ${state.restBedTarget} – ${state.restWakeTarget} (${state.restLogs.size} logs)", 44f, y, bodyPaint)
            y += 26f
        }
        if (opts.includeFocus) {
            val focusTotal = state.focusSessions.sumOf { it.minutes }
            canvas.drawText("Focus Sessions", 36f, y, sectionPaint)
            y += 18f
            canvas.drawText("${state.focusSessions.size} sessions · $focusTotal total minutes logged", 44f, y, bodyPaint)
            y += 26f
        }
        if (opts.includeWearables && state.connectedDevices.isNotEmpty()) {
            canvas.drawText("Connected Wearables", 36f, y, sectionPaint)
            y += 18f
            state.connectedDevices.take(6).forEach {
                canvas.drawText("• ${it.name} (${it.source})", 44f, y, bodyPaint)
                y += 16f
            }
            y += 14f
        }
        if (opts.includePrivateNotes) {
            canvas.drawText("Private Feel Journal (${state.feelEntries.size} entries)", 36f, y, sectionPaint)
            y += 18f
            state.feelEntries.take(6).forEach {
                canvas.drawText("${it.date} [${it.mood.label}] ${it.gratitude.take(60)}", 44f, y, bodyPaint)
                y += 16f
            }
        }

        val footerPaint = Paint().apply {
            color = Color.parseColor("#65736A")
            textSize = 9f
            isAntiAlias = true
        }
        canvas.drawText(
            "Educational wellbeing summary only — non-diagnostic, non-medical. Generated locally on Android.",
            36f,
            810f,
            footerPaint,
        )

        pdf.finishPage(page)
        val file = File(exportDir(context), "tgpu-wellness-report-$today.pdf")
        FileOutputStream(file).use { pdf.writeTo(it) }
        pdf.close()
        shareFile(context, file, "application/pdf", "TGPU Wellness PDF Report")
    }

    fun buildFhirObservationPreview(state: WellnessPersistedState): String {
        val today = LocalDate.now().toString()
        val observations = buildJsonArray {
            if (state.consent.shareSummarySteps) {
                val latestSteps = state.wearableReadings
                    .filter { it.metric == "steps" }
                    .maxByOrNull { it.timestamp }?.value?.toInt() ?: 0
                add(buildJsonObject {
                    put("resourceType", "Observation")
                    put("status", "final")
                    put("code", buildJsonObject {
                        put("text", "Daily Step Count (Wellness Summary)")
                    })
                    put("effectiveDateTime", today)
                    put("valueQuantity", buildJsonObject {
                        put("value", latestSteps)
                        put("unit", "steps")
                    })
                })
            }
            if (state.consent.shareSummarySleep) {
                val sleepHours = state.restLogs.firstOrNull()?.let { it.deepHours + it.remHours + it.lightHours } ?: 0.0
                add(buildJsonObject {
                    put("resourceType", "Observation")
                    put("status", "final")
                    put("code", buildJsonObject {
                        put("text", "Sleep Duration (Self-Logged)")
                    })
                    put("effectiveDateTime", today)
                    put("valueQuantity", buildJsonObject {
                        put("value", sleepHours)
                        put("unit", "hours")
                    })
                })
            }
            if (state.consent.shareSummaryHeartRate) {
                val latestHr = state.wearableReadings
                    .filter { it.metric == "heart_rate" }
                    .maxByOrNull { it.timestamp }?.value?.toInt() ?: 0
                add(buildJsonObject {
                    put("resourceType", "Observation")
                    put("status", "preliminary")
                    put("code", buildJsonObject {
                        put("text", "Heart Rate (BLE Sensor)")
                    })
                    put("effectiveDateTime", today)
                    put("valueQuantity", buildJsonObject {
                        put("value", latestHr)
                        put("unit", "bpm")
                    })
                })
            }
        }
        val bundle = buildJsonObject {
            put("resourceType", "Bundle")
            put("type", "collection")
            put("meta", buildJsonObject {
                put("profile", "https://wellness.tgpu.my/fhir/preview-only")
                put("consentGranted", state.consent.consentGranted)
            })
            put("entry", observations)
        }
        return Json { prettyPrint = true }.encodeToString(bundle)
    }
}
