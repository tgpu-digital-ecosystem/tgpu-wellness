package com.aistudio.tgpuwellness.krmtqz.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.material.icons.rounded.Bluetooth
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.HealthAndSafety
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material.icons.rounded.UploadFile
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.health.connect.client.PermissionController
import com.aistudio.tgpuwellness.krmtqz.core.BleScanState
import com.aistudio.tgpuwellness.krmtqz.core.ReportExporter
import com.aistudio.tgpuwellness.krmtqz.data.ConflictPolicy
import com.aistudio.tgpuwellness.krmtqz.data.ProviderStatus
import com.aistudio.tgpuwellness.krmtqz.data.WearableCatalog
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ConnectScreen(
    state: WellnessPersistedState,
    bleState: BleScanState,
    hcStatus: ProviderStatus,
    hcMessage: String,
    grantedHcCount: Int,
    viewModel: WellnessViewModel,
) {
    val context = LocalContext.current
    var matrixFilter by remember { mutableStateOf("All") }
    var linkedEmail by remember { mutableStateOf(state.consent.linkedEmail) }
    var showFhirPreview by remember { mutableStateOf(false) }

    val hcPermissionLauncher = rememberLauncherForActivityResult(
        contract = PermissionController.createRequestPermissionResultContract(),
    ) {
        viewModel.refreshHealthConnectStatus()
        viewModel.syncHealthConnect()
    }

    val blePermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions(),
    ) { results ->
        if (results.values.all { it }) viewModel.startBleScan()
    }

    val jsonPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument(),
    ) { uri ->
        if (uri != null) viewModel.importWearableJson(uri)
    }

    val filteredMatrix = WearableCatalog.COMPATIBILITY_MATRIX.filter {
        matrixFilter == "All" || it.status.contains(matrixFilter, ignoreCase = true)
    }
    val timeFmt = remember { SimpleDateFormat("HH:mm:ss", Locale.getDefault()) }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        // Real Android Health Connect 1.1.0 Card
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Rounded.HealthAndSafety, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                            Text("Android Health Connect", style = MaterialTheme.typography.titleMedium)
                        }
                        Surface(
                            shape = MaterialTheme.shapes.small,
                            color = if (hcStatus == ProviderStatus.CONNECTED) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.surfaceVariant,
                        ) {
                            Text(
                                text = hcStatus.label,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (hcStatus == ProviderStatus.CONNECTED) MaterialTheme.colorScheme.onPrimaryContainer else MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                    }
                    Text(hcMessage, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    state.lastHealthConnectSyncAt?.let { ts ->
                        Text("Last sync: ${timeFmt.format(Date(ts))} · $grantedHcCount permissions", style = MaterialTheme.typography.labelSmall)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = { hcPermissionLauncher.launch(viewModel.healthConnect.permissions) },
                            modifier = Modifier.weight(1f).testTag("hc_connect_btn"),
                        ) {
                            Icon(Icons.Rounded.Sync, contentDescription = null)
                            Text(" Grant / Sync")
                        }
                        OutlinedButton(onClick = { viewModel.syncHealthConnect() }, modifier = Modifier.weight(1f)) {
                            Text("Refresh sync")
                        }
                    }
                    if (grantedHcCount > 0) {
                        OutlinedButton(onClick = { viewModel.revokeHealthConnect() }, modifier = Modifier.fillMaxWidth()) {
                            Text("Revoke Health Connect access")
                        }
                    }
                }
            }
        }

        // BLE GATT Scanner & JSON Import
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Rounded.Bluetooth, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Text("BLE Heart Rate & JSON Import", style = MaterialTheme.typography.titleMedium)
                    }
                    Text(bleState.statusMessage, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (bleState.liveHeartRateBpm != null || bleState.liveBatteryPct != null) {
                        Text(
                            "Live: ${bleState.liveHeartRateBpm ?: "—"} bpm · Battery: ${bleState.liveBatteryPct ?: "—"}%",
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary,
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                if (bleState.isScanning) {
                                    viewModel.stopBleScan()
                                } else if (viewModel.bleManager.hasBlePermissions()) {
                                    viewModel.startBleScan()
                                } else {
                                    blePermissionLauncher.launch(viewModel.bleManager.requiredPermissions())
                                }
                            },
                            modifier = Modifier.weight(1f).testTag("ble_scan_btn"),
                        ) { Text(if (bleState.isScanning) "Stop scan" else "Scan BLE") }
                        OutlinedButton(
                            onClick = { jsonPickerLauncher.launch(arrayOf("application/json", "*/*")) },
                            modifier = Modifier.weight(1f).testTag("import_json_btn"),
                        ) {
                            Icon(Icons.Rounded.UploadFile, contentDescription = null)
                            Text(" Import JSON")
                        }
                    }
                    bleState.discoveredDevices.forEach { (addr, name) ->
                        Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.fillMaxWidth()) {
                            Row(modifier = Modifier.padding(10.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Column {
                                    Text(name, style = MaterialTheme.typography.titleSmall)
                                    Text(addr, style = MaterialTheme.typography.labelSmall)
                                }
                                Button(onClick = { viewModel.connectBleDevice(addr) }) { Text("Pair") }
                            }
                        }
                    }
                }
            }
        }

        // Connected Devices, Conflict Policy & Sync Log
        if (state.connectedDevices.isNotEmpty() || state.syncConflicts.isNotEmpty()) {
            item {
                Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("Connected sources (${state.connectedDevices.size})", style = MaterialTheme.typography.titleMedium)
                            IconButton(onClick = { viewModel.clearWearableReadings() }) {
                                Icon(Icons.Rounded.Delete, contentDescription = "Clear readings")
                            }
                        }
                        state.connectedDevices.forEach { dev ->
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(dev.name + if (dev.isPrimary) " (Primary)" else "", style = MaterialTheme.typography.titleSmall)
                                    Text(dev.source, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                if (!dev.isPrimary) {
                                    OutlinedButton(onClick = { viewModel.setPrimaryDevice(dev.id) }) { Text("Primary") }
                                }
                                IconButton(onClick = { viewModel.disconnectDevice(dev.id) }) {
                                    Icon(Icons.Rounded.Delete, contentDescription = "Disconnect device")
                                }
                            }
                        }
                        Text("Conflict resolution policy", style = MaterialTheme.typography.labelLarge)
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            ConflictPolicy.entries.forEach { pol ->
                                FilterChip(selected = state.conflictPolicy == pol, onClick = { viewModel.setConflictPolicy(pol) }, label = { Text(pol.label) })
                            }
                        }
                        state.syncConflicts.forEach { c ->
                            Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.tertiaryContainer, modifier = Modifier.fillMaxWidth()) {
                                Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Text("Conflict: ${c.metric} on ${c.date}", style = MaterialTheme.typography.labelLarge)
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedButton(onClick = { viewModel.resolveConflict(c.id, c.candidateA.id) }) {
                                            Text("${c.candidateA.value} ${c.unit}")
                                        }
                                        OutlinedButton(onClick = { viewModel.resolveConflict(c.id, c.candidateB.id) }) {
                                            Text("${c.candidateB.value} ${c.unit}")
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Consent & FHIR R4 Preview
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Healthcare OS consent & FHIR R4 preview", style = MaterialTheme.typography.titleMedium)
                    Text(WearableCatalog.HEALTHCARE_AUDIT_CONCLUSION, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Allow FHIR preview export", style = MaterialTheme.typography.bodyMedium)
                        Switch(checked = state.consent.consentGranted, onCheckedChange = { viewModel.setConsent(it, linkedEmail) })
                    }
                    OutlinedTextField(
                        value = linkedEmail,
                        onValueChange = { linkedEmail = it },
                        label = { Text("Healthcare OS email (optional)") },
                        modifier = Modifier.fillMaxWidth(),
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { showFhirPreview = !showFhirPreview }, modifier = Modifier.weight(1f)) {
                            Text(if (showFhirPreview) "Hide FHIR JSON" else "Preview FHIR JSON")
                        }
                        Button(
                            onClick = {
                                val json = ReportExporter.buildFhirObservationPreview(state)
                                val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                cm.setPrimaryClip(ClipData.newPlainText("FHIR Preview", json))
                            },
                            modifier = Modifier.weight(1f),
                        ) {
                            Icon(Icons.Rounded.ContentCopy, contentDescription = null)
                            Text(" Copy")
                        }
                    }
                    if (showFhirPreview) {
                        Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.fillMaxWidth()) {
                            Text(
                                ReportExporter.buildFhirObservationPreview(state),
                                style = MaterialTheme.typography.labelMedium,
                                modifier = Modifier.padding(10.dp),
                            )
                        }
                    }
                }
            }
        }

        // Sync Activity Log
        if (state.syncLogs.isNotEmpty()) {
            item {
                Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Recent sync log", style = MaterialTheme.typography.titleMedium)
                        state.syncLogs.take(5).forEach { log ->
                            Text("• [${timeFmt.format(Date(log.timestamp))}] ${log.message}", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            }
        }

        // 10-Platform Compatibility Matrix
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Wearable ecosystem matrix", style = MaterialTheme.typography.titleMedium)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("All", "Supported", "Play", "manufacturer", "feasible").forEach { f ->
                        FilterChip(selected = matrixFilter == f, onClick = { matrixFilter = f }, label = { Text(f.replaceFirstChar { it.uppercase() }) })
                    }
                }
            }
        }

        items(filteredMatrix, key = { it.id }) { spec ->
            Card(shape = MaterialTheme.shapes.medium, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text(spec.name, style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f))
                        Surface(shape = MaterialTheme.shapes.extraSmall, color = MaterialTheme.colorScheme.surfaceVariant) {
                            Text(spec.status, style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }
                    Text("${spec.ecosystem} · ${spec.bridgeMethod}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                    Text(spec.notes, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}
