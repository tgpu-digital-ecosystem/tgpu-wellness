package com.aistudio.tgpuwellness.krmtqz

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.aistudio.tgpuwellness.krmtqz.ui.theme.TgpuWellnessTheme

class PermissionsRationaleActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            TgpuWellnessTheme(darkTheme = isSystemInDarkTheme()) {
                Scaffold { padding ->
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(padding)
                            .padding(24.dp)
                            .verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Text(
                            text = "TGPU Wellness Health Data Privacy",
                            style = MaterialTheme.typography.headlineMedium,
                            color = MaterialTheme.colorScheme.primary,
                        )
                        Text(
                            text = "TGPU Wellness requests read-only access to selected Health Connect metrics (steps, distance, sleep duration, heart rate, resting heart rate, HRV, and blood oxygen) solely to display your personal wellness trends inside this app.",
                            style = MaterialTheme.typography.bodyLarge,
                        )
                        Text(
                            text = "Local-first guarantee: Health Connect records remain on your device by default and are never transmitted for advertising, profiling, or automatic institutional disclosure. Cloud sync to your personal Firebase account is optional and excludes private emotional journals.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Text(
                            text = "You may grant, deny, or revoke any individual Health Connect permission at any time in Android Settings → Health Connect.",
                            style = MaterialTheme.typography.bodyMedium,
                        )
                        Text(
                            text = "Non-diagnostic notice: TGPU Wellness is an educational wellbeing companion only and does not diagnose, treat, cure, or prevent medical conditions.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Button(
                            onClick = { finish() },
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Text("Close")
                        }
                    }
                }
            }
        }
    }
}
