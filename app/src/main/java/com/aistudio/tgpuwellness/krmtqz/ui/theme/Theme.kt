package com.aistudio.tgpuwellness.krmtqz.ui.theme

import android.app.Activity
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat

private val LightWellnessScheme = lightColorScheme(
    primary = ForestPrimary,
    onPrimary = Color.White,
    primaryContainer = ForestContainerLight,
    onPrimaryContainer = ForestOnContainerLight,
    secondary = EmeraldAccent,
    onSecondary = Color.White,
    secondaryContainer = EmeraldSoft,
    onSecondaryContainer = ForestDeep,
    tertiary = SakinahGoldDeep,
    onTertiary = Color.White,
    tertiaryContainer = SakinahGoldContainerLight,
    onTertiaryContainer = SakinahGoldDeep,
    background = IvoryBackground,
    onBackground = LightInk,
    surface = LightSurface,
    onSurface = LightInk,
    surfaceVariant = LightSurfaceVariant,
    onSurfaceVariant = LightMuted,
    surfaceContainerLow = Color(0xFFF6F8F3),
    surfaceContainer = LightSurfaceVariant,
    surfaceContainerHigh = Color(0xFFE9EEE6),
    outline = LightOutline,
    outlineVariant = Color(0xFFE4EAE2),
    error = SoftCoral,
    onError = Color.White,
    errorContainer = SoftCoralBg,
    onErrorContainer = Color(0xFF7F1D1D),
)

private val DarkWellnessScheme = darkColorScheme(
    primary = LimeAccent,
    onPrimary = LimeOnAccent,
    primaryContainer = Color(0xFF1A3A2B),
    onPrimaryContainer = LimeAccent,
    secondary = EmeraldOnDark,
    onSecondary = ForestDeep,
    secondaryContainer = Color(0xFF133326),
    onSecondaryContainer = EmeraldOnDark,
    tertiary = SakinahGold,
    onTertiary = Color(0xFF1E170A),
    tertiaryContainer = SakinahGoldContainerDark,
    onTertiaryContainer = Color(0xFFF0D594),
    background = DeepForestBackground,
    onBackground = DarkInk,
    surface = DarkSurface,
    onSurface = DarkInk,
    surfaceVariant = DarkSurfaceElevated,
    onSurfaceVariant = DarkMuted,
    surfaceContainerLow = Color(0xFF0E1812),
    surfaceContainer = DarkSurfaceElevated,
    surfaceContainerHigh = Color(0xFF1C2E24),
    outline = DarkOutline,
    outlineVariant = Color(0xFF1B2B22),
    error = Color(0xFFFCA5A5),
    onError = Color(0xFF450A0A),
    errorContainer = SoftCoralDarkBg,
    onErrorContainer = Color(0xFFFECACA),
)

val WellnessShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(18.dp),
    large = RoundedCornerShape(24.dp),
    extraLarge = RoundedCornerShape(28.dp),
)

@Composable
fun TgpuWellnessTheme(
    darkTheme: Boolean,
    isArabic: Boolean = false,
    isSeniorMode: Boolean = false,
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) DarkWellnessScheme else LightWellnessScheme
    val layoutDirection = if (isArabic) LayoutDirection.Rtl else LayoutDirection.Ltr
    val view = LocalView.current

    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window
            if (window != null) {
                val controller = WindowCompat.getInsetsController(window, view)
                controller.isAppearanceLightStatusBars = !darkTheme
                controller.isAppearanceLightNavigationBars = !darkTheme
            }
        }
    }

    CompositionLocalProvider(LocalLayoutDirection provides layoutDirection) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = wellnessTypography(isArabic = isArabic, isSenior = isSeniorMode),
            shapes = WellnessShapes,
            content = content,
        )
    }
}
