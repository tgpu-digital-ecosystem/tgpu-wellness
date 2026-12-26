package com.aistudio.tgpuwellness.krmtqz.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.core.ReportOptions
import com.aistudio.tgpuwellness.krmtqz.data.WearableCatalog

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CustomReportSheet(
    onExportCsv: (ReportOptions) -> Unit,
    onExportPdf: (ReportOptions) -> Unit,
    onExportJson: (ReportOptions) -> Unit,
    onDismiss: () -> Unit,
) {
    var includeHabits by remember { mutableStateOf(true) }
    var includeHydration by remember { mutableStateOf(true) }
    var includeMovement by remember { mutableStateOf(true) }
    var includeRest by remember { mutableStateOf(true) }
    var includeFocus by remember { mutableStateOf(true) }
    var includeWearables by remember { mutableStateOf(true) }
    var includePrivateNotes by remember { mutableStateOf(false) }

    val opts = ReportOptions(
        includeHabits, includeHydration, includeMovement, includeRest,
        includeFocus, includeWearables, includePrivateNotes,
    )

    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Text("Custom wellness report", style = MaterialTheme.typography.headlineSmall)
            Text(
                "Generated locally on your device. Private Feel journal notes are excluded by default.",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            ToggleCheckRow("Today's routine habits", includeHabits) { includeHabits = it }
            ToggleCheckRow("Hydration logs", includeHydration) { includeHydration = it }
            ToggleCheckRow("Movement & workout logs", includeMovement) { includeMovement = it }
            ToggleCheckRow("Rest & sleep logs", includeRest) { includeRest = it }
            ToggleCheckRow("Focus sessions", includeFocus) { includeFocus = it }
            ToggleCheckRow("Wearable & Health Connect readings", includeWearables) { includeWearables = it }
            ToggleCheckRow("Include private Feel journal notes", includePrivateNotes) { includePrivateNotes = it }
            Spacer(modifier = Modifier.height(6.dp))
            Button(onClick = { onExportPdf(opts); onDismiss() }, modifier = Modifier.fillMaxWidth()) {
                Text("Export & Share PDF")
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(onClick = { onExportCsv(opts); onDismiss() }, modifier = Modifier.weight(1f)) {
                    Text("Export CSV")
                }
                OutlinedButton(onClick = { onExportJson(opts); onDismiss() }, modifier = Modifier.weight(1f)) {
                    Text("Export JSON")
                }
            }
        }
    }
}

@Composable
private fun ToggleCheckRow(label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Checkbox(checked = checked, onCheckedChange = onChange)
        Text(label, style = MaterialTheme.typography.bodyMedium)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PublicOverviewSheet(onDismiss: () -> Unit) {
    ModalBottomSheet(onDismissRequest = onDismiss) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text("About TGPU Wellness", style = MaterialTheme.typography.headlineSmall)
            Text(
                "One thoughtful space for students, families, and older adults to build healthier routines across Move, Rest, Hydrate, Focus, Feel, and Learn — privacy-first, youth-safe, and non-diagnostic.",
                style = MaterialTheme.typography.bodyMedium,
            )
            Surface(
                shape = MaterialTheme.shapes.medium,
                color = MaterialTheme.colorScheme.primaryContainer,
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Safety commitments", style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    Text("• Zero calorie counting, BMI, or weight-loss targets", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    Text("• Private Feel journals stay strictly on-device", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onPrimaryContainer)
                    Text("• No ads, no medical claims, no billing active", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onPrimaryContainer)
                }
            }
            Text("Proposed validation tiers (no payment active)", style = MaterialTheme.typography.titleMedium)
            WearableCatalog.PRICING_TIERS.forEach { (name, price, desc) ->
                Surface(
                    shape = MaterialTheme.shapes.medium,
                    color = MaterialTheme.colorScheme.surfaceVariant,
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(name, style = MaterialTheme.typography.titleSmall)
                            Text(price, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                        }
                        Text(desc, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
            Button(onClick = onDismiss, modifier = Modifier.fillMaxWidth()) {
                Text("Close")
            }
        }
    }
}
