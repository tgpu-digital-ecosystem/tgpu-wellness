package com.aistudio.tgpuwellness.krmtqz.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccountCircle
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.DeleteForever
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Info
import androidx.compose.material.icons.rounded.Logout
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import com.aistudio.tgpuwellness.krmtqz.core.ReportExporter
import com.aistudio.tgpuwellness.krmtqz.data.FirestoreUserProfile
import com.aistudio.tgpuwellness.krmtqz.data.Language
import com.aistudio.tgpuwellness.krmtqz.data.UiState
import com.aistudio.tgpuwellness.krmtqz.data.WellnessMode
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel
import com.google.firebase.auth.FirebaseUser

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ProfileScreen(
    state: WellnessPersistedState,
    user: FirebaseUser?,
    syncState: UiState<String>,
    adminUsersState: UiState<List<FirestoreUserProfile>>,
    viewModel: WellnessViewModel,
    onOpenCustomReport: () -> Unit,
    onOpenPublicOverview: () -> Unit,
) {
    val context = LocalContext.current
    var nameInput by remember(state.displayName) { mutableStateOf(state.displayName) }
    var confirmDeleteLocal by remember { mutableStateOf(false) }
    var confirmDeleteCloud by remember { mutableStateOf(false) }

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        // Firebase Google Sign-In & Cloud Sync Card
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(if (user != null) Icons.Rounded.CloudDone else Icons.Rounded.AccountCircle, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Text("Optional cloud sync (Firebase)", style = MaterialTheme.typography.titleMedium)
                    }
                    if (user == null) {
                        Text(
                            "Sign in with Google to back up routine summaries and reminder schedules. Private Feel journal text is always excluded.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Button(
                            onClick = { viewModel.signInWithGoogle(context) },
                            modifier = Modifier.fillMaxWidth().testTag("google_signin_btn"),
                        ) { Text("Sign in with Google") }
                    } else {
                        Text(
                            "${user.displayName ?: "User"} · ${user.email.orEmpty()}",
                            style = MaterialTheme.typography.titleSmall,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(onClick = { viewModel.syncToCloud() }, modifier = Modifier.weight(1f).testTag("sync_cloud_btn")) {
                                Text("Sync summary")
                            }
                            OutlinedButton(onClick = { viewModel.signOut(context) }, modifier = Modifier.weight(1f)) {
                                Icon(Icons.Rounded.Logout, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text(" Sign out")
                            }
                        }
                        if (user.email == "moesaffin@gmail.com" && user.isEmailVerified) {
                            OutlinedButton(onClick = { viewModel.loadAdminOverview() }, modifier = Modifier.fillMaxWidth()) {
                                Text("Load Admin Users Overview")
                            }
                        }
                        TextButton(onClick = { confirmDeleteCloud = true }) {
                            Text("Delete cloud account records", color = MaterialTheme.colorScheme.error)
                        }
                    }

                    when (syncState) {
                        UiState.Idle -> Unit
                        UiState.Loading -> Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                            Text("Syncing...", style = MaterialTheme.typography.bodySmall)
                        }
                        is UiState.Success -> Text(syncState.data, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.secondary)
                        is UiState.Error -> Text(syncState.message, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
                    }

                    if (adminUsersState is UiState.Success) {
                        Surface(shape = MaterialTheme.shapes.small, color = MaterialTheme.colorScheme.surfaceVariant, modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text("Admin Overview (${adminUsersState.data.size} users)", style = MaterialTheme.typography.labelLarge)
                                adminUsersState.data.take(10).forEach { p ->
                                    Text("• ${p.displayName} (${p.mode}) — streak ${p.streakDays}d, water ${p.waterMl}ml", style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Wellness Reports Export
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Icon(Icons.Rounded.Description, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Text("Wellness reports & export", style = MaterialTheme.typography.titleMedium)
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(onClick = { ReportExporter.exportPdf(context, state) }, modifier = Modifier.weight(1f).testTag("export_pdf_btn")) { Text("PDF") }
                        OutlinedButton(onClick = { ReportExporter.exportCsv(context, state) }, modifier = Modifier.weight(1f)) { Text("CSV") }
                        OutlinedButton(onClick = { ReportExporter.exportJson(context, state) }, modifier = Modifier.weight(1f)) { Text("JSON") }
                    }
                    OutlinedButton(onClick = onOpenCustomReport, modifier = Modifier.fillMaxWidth()) {
                        Text("Custom report builder")
                    }
                }
            }
        }

        // Personalization: Name, Modes, Language, Theme, Audio
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Personalization", style = MaterialTheme.typography.titleMedium)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        OutlinedTextField(value = nameInput, onValueChange = { nameInput = it }, label = { Text("Display name") }, modifier = Modifier.weight(1f), singleLine = true)
                        Button(onClick = { viewModel.setDisplayName(nameInput) }) { Text("Save") }
                    }
                    Text("Wellness mode", style = MaterialTheme.typography.labelLarge)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        WellnessMode.entries.forEach { m ->
                            FilterChip(selected = state.mode == m, onClick = { viewModel.setMode(m) }, label = { Text(m.label) })
                        }
                    }
                    Text("Language (Arabic enables full RTL)", style = MaterialTheme.typography.labelLarge)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Language.entries.forEach { lang ->
                            FilterChip(selected = state.language == lang, onClick = { viewModel.setLanguage(lang) }, label = { Text(lang.label) })
                        }
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Dark mode", style = MaterialTheme.typography.bodyMedium)
                        Switch(checked = state.darkTheme, onCheckedChange = { viewModel.setDarkTheme(it) })
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Text("Gentle completion chime", style = MaterialTheme.typography.bodyMedium)
                        Switch(checked = state.audioChimeEnabled, onCheckedChange = { viewModel.setAudioChime(it) })
                    }
                }
            }
        }

        // Public Overview & Delete Data
        item {
            Card(shape = MaterialTheme.shapes.large, colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedButton(onClick = onOpenPublicOverview, modifier = Modifier.fillMaxWidth()) {
                        Icon(Icons.Rounded.Info, contentDescription = null)
                        Text(" Safety, privacy & proposed tiers")
                    }
                    Button(
                        onClick = { confirmDeleteLocal = true },
                        colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.errorContainer, contentColor = MaterialTheme.colorScheme.onErrorContainer),
                        modifier = Modifier.fillMaxWidth().testTag("delete_local_btn"),
                    ) {
                        Icon(Icons.Rounded.DeleteForever, contentDescription = null)
                        Text(" Delete all local data")
                    }
                }
            }
        }
    }

    if (confirmDeleteLocal) {
        AlertDialog(
            onDismissRequest = { confirmDeleteLocal = false },
            title = { Text("Delete all local data?") },
            text = { Text("This clears habits, hydration, movement, focus sessions, and private Feel journal entries stored on this device.") },
            confirmButton = {
                TextButton(onClick = { viewModel.deleteAllLocalData(); confirmDeleteLocal = false }) {
                    Text("Delete", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = { TextButton(onClick = { confirmDeleteLocal = false }) { Text("Cancel") } },
        )
    }
    if (confirmDeleteCloud) {
        AlertDialog(
            onDismissRequest = { confirmDeleteCloud = false },
            title = { Text("Delete cloud records?") },
            text = { Text("Deletes your synced profile summary and notification schedules from Firestore.") },
            confirmButton = {
                TextButton(onClick = { viewModel.deleteCloudAccountData(); confirmDeleteCloud = false }) {
                    Text("Delete", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = { TextButton(onClick = { confirmDeleteCloud = false }) { Text("Cancel") } },
        )
    }
}
