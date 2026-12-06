package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme =
  darkColorScheme(
    primary = DarkGreenLight,
    onPrimary = Color.White,
    secondary = TerracottaAccent,
    onSecondary = Color.White,
    background = DarkBg,
    onBackground = CreamText,
    surface = DarkSurface,
    onSurface = CreamText,
  )

private val LightColorScheme =
  lightColorScheme(
    primary = DarkGreenPrimary,
    onPrimary = Color.White,
    secondary = TerracottaAccent,
    onSecondary = Color.White,
    background = CreamBackground,
    onBackground = InkDark,
    surface = WarmSurface,
    onSurface = InkDark,
    surfaceVariant = WarmSurfaceVariant,
  )

@Composable
fun MyApplicationTheme(
  darkTheme: Boolean = isSystemInDarkTheme(),
  content: @Composable () -> Unit,
) {
  val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
  MaterialTheme(colorScheme = colorScheme, typography = Typography, content = content)
}
