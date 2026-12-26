package com.aistudio.tgpuwellness.krmtqz.core

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat

object ReminderNotifier {
    private const val CHANNEL_ID = "tgpu_wellness_reminders"

    fun ensureChannel(context: Context) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val channel = NotificationChannel(
            CHANNEL_ID,
            "Gentle Wellness Reminders",
            NotificationManager.IMPORTANCE_DEFAULT,
        ).apply {
            description = "Calm Move, Rest, and Hydrate reminders"
        }
        manager.createNotificationChannel(channel)
    }

    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
    }

    fun sendGentleReminder(context: Context, title: String, body: String): Boolean {
        ensureChannel(context)
        if (!hasNotificationPermission(context)) return false
        return runCatching {
            val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(title)
                .setContentText(body)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                .setAutoCancel(true)
                .build()
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) !=
                    PackageManager.PERMISSION_GRANTED
            ) return false
            try {
                NotificationManagerCompat.from(context).notify(System.currentTimeMillis().toInt(), notification)
                true
            } catch (_: SecurityException) {
                // Permission may be revoked between the check and delivery.
                false
            }
        }.getOrDefault(false)
    }
}
