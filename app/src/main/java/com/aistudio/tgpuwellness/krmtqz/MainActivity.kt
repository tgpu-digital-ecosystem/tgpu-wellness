package com.aistudio.tgpuwellness.krmtqz

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.MenuBook
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.BluetoothConnected
import androidx.compose.material.icons.rounded.CenterFocusStrong
import androidx.compose.material.icons.rounded.DarkMode
import androidx.compose.material.icons.rounded.LightMode
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.SelfImprovement
import androidx.compose.material.icons.rounded.Today
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.aistudio.tgpuwellness.krmtqz.core.ReportExporter
import com.aistudio.tgpuwellness.krmtqz.core.configureAppCheck
import com.aistudio.tgpuwellness.krmtqz.data.AppTab
import com.aistudio.tgpuwellness.krmtqz.data.Language
import com.aistudio.tgpuwellness.krmtqz.data.Translations
import com.aistudio.tgpuwellness.krmtqz.data.WellnessMode
import com.aistudio.tgpuwellness.krmtqz.ui.components.AiCoachSheet
import com.aistudio.tgpuwellness.krmtqz.ui.components.CustomReportSheet
import com.aistudio.tgpuwellness.krmtqz.ui.components.PublicOverviewSheet
import com.aistudio.tgpuwellness.krmtqz.ui.screens.ConnectScreen
import com.aistudio.tgpuwellness.krmtqz.ui.screens.FocusScreen
import com.aistudio.tgpuwellness.krmtqz.ui.screens.HabitsScreen
import com.aistudio.tgpuwellness.krmtqz.ui.screens.LearnScreen
import com.aistudio.tgpuwellness.krmtqz.ui.screens.ProfileScreen
import com.aistudio.tgpuwellness.krmtqz.ui.screens.TodayScreen
import com.aistudio.tgpuwellness.krmtqz.ui.theme.TgpuWellnessTheme
import com.aistudio.tgpuwellness.krmtqz.viewmodel.WellnessViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // STEP 1: Configure Firebase App Check with launch intent before any UI or ViewModels
        configureAppCheck(this, intent)

        enableEdgeToEdge()
        setContent {
            val vm: WellnessViewModel = viewModel()
            val state by vm.state.collectAsStateWithLifecycle()

            TgpuWellnessTheme(
                darkTheme = state.darkTheme,
                isArabic = state.language == Language.AR,
                isSeniorMode = state.mode == WellnessMode.SENIOR,
            ) {
                TgpuWellnessShell(vm)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TgpuWellnessShell(vm: WellnessViewModel) {
    val state by vm.state.collectAsStateWithLifecycle()
    val currentTab by vm.currentTab.collectAsStateWithLifecycle()
    val habitSubTab by vm.habitSubTab.collectAsStateWithLifecycle()
    val focusTimer by vm.focusTimer.collectAsStateWithLifecycle()
    val workoutTimer by vm.workoutTimer.collectAsStateWithLifecycle()
    val user by vm.currentUser.collectAsStateWithLifecycle()
    val syncState by vm.cloudSyncState.collectAsStateWithLifecycle()
    val adminUsersState by vm.adminUsersState.collectAsStateWithLifecycle()
    val aiState by vm.aiState.collectAsStateWithLifecycle()
    val bleState by vm.bleState.collectAsStateWithLifecycle()
    val hcStatus by vm.healthConnectStatus.collectAsStateWithLifecycle()
    val hcMessage by vm.healthConnectMessage.collectAsStateWithLifecycle()
    val hcPerms by vm.grantedHealthPermissions.collectAsStateWithLifecycle()

    var showAiCoach by remember { mutableStateOf(false) }
    var showCustomReport by remember { mutableStateOf(false) }
    var showOverview by remember { mutableStateOf(false) }

    val strings = Translations.get(state.language)

    if (currentTab != AppTab.TODAY) {
        BackHandler { vm.selectTab(AppTab.TODAY) }
    }

    val navItems = listOf(
        Triple(AppTab.TODAY, strings.tabToday, Icons.Rounded.Today),
        Triple(AppTab.HABITS, strings.tabHabits, Icons.Rounded.SelfImprovement),
        Triple(AppTab.CONNECT, strings.tabConnect, Icons.Rounded.BluetoothConnected),
        Triple(AppTab.FOCUS, strings.tabFocus, Icons.Rounded.CenterFocusStrong),
        Triple(AppTab.LEARN, strings.tabLearn, Icons.AutoMirrored.Rounded.MenuBook),
    )

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val isWide = maxWidth >= 600.dp

        Scaffold(
            contentWindowInsets = WindowInsets.safeDrawing,
            topBar = {
                TopAppBar(
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = MaterialTheme.colorScheme.background,
                    ),
                    navigationIcon = {
                        if (currentTab == AppTab.PROFILE) {
                            IconButton(onClick = { vm.selectTab(AppTab.TODAY) }) {
                                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back")
                            }
                        }
                    },
                    title = {
                        Text(
                            text = if (currentTab == AppTab.PROFILE) strings.profileTitle else "TGPU Wellness",
                            style = MaterialTheme.typography.titleLarge,
                        )
                    },
                    actions = {
                        IconButton(
                            onClick = { showAiCoach = true },
                            modifier = Modifier.testTag("open_ai_coach_btn"),
                        ) {
                            Icon(Icons.Rounded.AutoAwesome, contentDescription = strings.aiCoach, tint = MaterialTheme.colorScheme.primary)
                        }
                        IconButton(
                            onClick = { vm.setDarkTheme(!state.darkTheme) },
                            modifier = Modifier.testTag("toggle_theme_btn"),
                        ) {
                            Icon(
                                if (state.darkTheme) Icons.Rounded.LightMode else Icons.Rounded.DarkMode,
                                contentDescription = "Toggle theme",
                            )
                        }
                        IconButton(
                            onClick = { vm.selectTab(AppTab.PROFILE) },
                            modifier = Modifier.testTag("open_profile_btn"),
                        ) {
                            Icon(Icons.Rounded.Person, contentDescription = strings.profileTitle)
                        }
                    },
                )
            },
            bottomBar = {
                if (!isWide && currentTab != AppTab.PROFILE) {
                    NavigationBar {
                        navItems.forEach { (tab, label, icon) ->
                            NavigationBarItem(
                                selected = currentTab == tab,
                                onClick = { vm.selectTab(tab) },
                                icon = { Icon(icon, contentDescription = label) },
                                label = { Text(label, maxLines = 1) },
                                modifier = Modifier.testTag("nav_${tab.route}"),
                            )
                        }
                    }
                }
            },
        ) { innerPadding ->
            Row(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
                if (isWide && currentTab != AppTab.PROFILE) {
                    NavigationRail {
                        navItems.forEach { (tab, label, icon) ->
                            NavigationRailItem(
                                selected = currentTab == tab,
                                onClick = { vm.selectTab(tab) },
                                icon = { Icon(icon, contentDescription = label) },
                                label = { Text(label, maxLines = 1) },
                            )
                        }
                    }
                }
                Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                    when (currentTab) {
                        AppTab.TODAY -> TodayScreen(state, strings, vm, onOpenReports = { vm.selectTab(AppTab.PROFILE) })
                        AppTab.HABITS -> HabitsScreen(state, habitSubTab, workoutTimer, vm)
                        AppTab.CONNECT -> ConnectScreen(state, bleState, hcStatus, hcMessage, hcPerms.size, vm)
                        AppTab.FOCUS -> FocusScreen(state, focusTimer, vm)
                        AppTab.LEARN -> LearnScreen(state, strings, vm)
                        AppTab.PROFILE -> ProfileScreen(
                            state = state,
                            user = user,
                            syncState = syncState,
                            adminUsersState = adminUsersState,
                            viewModel = vm,
                            onOpenCustomReport = { showCustomReport = true },
                            onOpenPublicOverview = { showOverview = true },
                        )
                    }
                }
            }
        }
    }

    if (showAiCoach) {
        AiCoachSheet(
            aiState = aiState,
            onAsk = { vm.askAiCoach(it) },
            onClear = { vm.clearAiResponse() },
            onDismiss = { showAiCoach = false },
        )
    }
    if (showCustomReport) {
        val ctx = androidx.compose.ui.platform.LocalContext.current
        CustomReportSheet(
            onExportCsv = { ReportExporter.exportCsv(ctx, state, it) },
            onExportPdf = { ReportExporter.exportPdf(ctx, state, it) },
            onExportJson = { ReportExporter.exportJson(ctx, state, it) },
            onDismiss = { showCustomReport = false },
        )
    }
    if (showOverview) {
        PublicOverviewSheet(onDismiss = { showOverview = false })
    }
}
