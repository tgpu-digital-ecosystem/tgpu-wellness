package com.aistudio.tgpuwellness.krmtqz.firebase

import android.content.Context
import com.aistudio.tgpuwellness.krmtqz.R
import com.aistudio.tgpuwellness.krmtqz.core.OperationType
import com.aistudio.tgpuwellness.krmtqz.core.handleFirestoreError
import com.aistudio.tgpuwellness.krmtqz.data.FirestoreNotificationSetting
import com.aistudio.tgpuwellness.krmtqz.data.FirestorePrivateAccount
import com.aistudio.tgpuwellness.krmtqz.data.FirestoreUserProfile
import com.aistudio.tgpuwellness.krmtqz.data.WellnessPersistedState
import com.google.firebase.Firebase
import com.google.firebase.Timestamp
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.SetOptions
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.tasks.await
import java.time.LocalDate

class WellnessCloudRepository(private val context: Context) {
    private val db: FirebaseFirestore by lazy {
        FirebaseFirestore.getInstance(context.getString(R.string.firestore_database_id))
    }

    suspend fun syncUserWellness(state: WellnessPersistedState, streakDays: Int): Result<String> {
        val user = Firebase.auth.currentUser
            ?: return Result.failure(IllegalStateException("Sign in with Google first to sync to the cloud."))
        if (!user.isEmailVerified) {
            return Result.failure(IllegalStateException("Please verify your email address before syncing."))
        }
        val uid = user.uid
        val today = LocalDate.now().toString()
        val now = Timestamp.now()
        val completedToday = state.habits.count { it.completed && !it.paused }
        val todayWaterMl = state.waterEntries.filter { it.date == today }.sumOf { it.ml }

        val userPath = "users/$uid"
        return try {
            val userRef = db.collection("users").document(uid)
            val existing = userRef.get().await()
            val createdAt = existing.getTimestamp("createdAt") ?: now

            val profile = hashMapOf(
                "uid" to uid,
                "displayName" to state.displayName.take(80).ifBlank { "Friend" },
                "mode" to state.mode.id,
                "streakDays" to streakDays.coerceIn(0, 36500).toLong(),
                "completedTodayCount" to completedToday.coerceIn(0, 20).toLong(),
                "waterMl" to todayWaterMl.coerceIn(0, 20000).toLong(),
                "waterGoalMl" to state.waterGoalMl.coerceIn(250, 5000).toLong(),
                "moveGoalMinutes" to state.moveGoalMinutes.coerceIn(5, 240).toLong(),
                "connectedDeviceCount" to state.connectedDevices.size.coerceIn(0, 50).toLong(),
                "createdAt" to createdAt,
                "updatedAt" to now,
            )
            userRef.set(profile, SetOptions.merge()).await()

            val privateRef = userRef.collection("private").document("account")
            val privateExisting = privateRef.get().await()
            val privateCreatedAt = privateExisting.getTimestamp("createdAt") ?: now
            val privatePayload = hashMapOf<String, Any>(
                "uid" to uid,
                "email" to (user.email ?: "unknown@example.com").take(160),
                "consentGranted" to state.consent.consentGranted,
                "createdAt" to privateCreatedAt,
                "updatedAt" to now,
            )
            if (state.consent.linkedEmail.isNotBlank()) {
                privatePayload["linkedHealthcareEmail"] = state.consent.linkedEmail.take(160)
            }
            privateRef.set(privatePayload, SetOptions.merge()).await()

            // Sync notification schedules (non-PII)
            state.reminders.forEach { reminder ->
                val settingRef = userRef.collection("notificationSettings").document(reminder.pillar)
                val existingSetting = settingRef.get().await()
                val settingCreatedAt = existingSetting.getTimestamp("createdAt") ?: now
                val setting = hashMapOf(
                    "uid" to uid,
                    "pillar" to reminder.pillar,
                    "enabled" to reminder.enabled,
                    "timeOfDay" to reminder.timeOfDay,
                    "intervalMinutes" to reminder.intervalMinutes.coerceIn(15, 1440).toLong(),
                    "label" to reminder.label.take(120).ifBlank { "Gentle reminder" },
                    "createdAt" to settingCreatedAt,
                    "updatedAt" to now,
                )
                settingRef.set(setting, SetOptions.merge()).await()
            }

            Result.success("Synced wellness summary & schedules to cloud (private Feel journals excluded).")
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Result.failure(handleFirestoreError(e, OperationType.WRITE, userPath))
        }
    }

    suspend fun fetchAdminUsersOverview(): Result<List<FirestoreUserProfile>> {
        val user = Firebase.auth.currentUser
            ?: return Result.failure(IllegalStateException("Not signed in."))
        return try {
            if (user.email != "moesaffin@gmail.com" || !user.isEmailVerified) {
                return Result.failure(SecurityException("Admin overview requires verified admin account."))
            }
            val snap = db.collection("users").get().await()
            val list = snap.documents.mapNotNull { doc ->
                runCatching { doc.toObject(FirestoreUserProfile::class.java) }.getOrNull()
            }
            Result.success(list)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Result.failure(handleFirestoreError(e, OperationType.LIST, "users"))
        }
    }

    suspend fun deleteCloudAccountData(): Result<Unit> {
        val user = Firebase.auth.currentUser
            ?: return Result.failure(IllegalStateException("Not signed in."))
        val uid = user.uid
        return try {
            val userRef = db.collection("users").document(uid)
            val privateDocs = userRef.collection("private").get().await()
            privateDocs.documents.forEach { it.reference.delete().await() }
            val notifDocs = userRef.collection("notificationSettings").get().await()
            notifDocs.documents.forEach { it.reference.delete().await() }
            val logDocs = userRef.collection("wellnessLogs").get().await()
            logDocs.documents.forEach { it.reference.delete().await() }
            userRef.delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Result.failure(handleFirestoreError(e, OperationType.DELETE, "users/$uid"))
        }
    }
}
