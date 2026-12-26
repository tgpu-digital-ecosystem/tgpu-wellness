package com.aistudio.tgpuwellness.krmtqz.core

import android.util.Log
import com.google.firebase.auth.FirebaseAuth
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

enum class OperationType {
    CREATE,
    UPDATE,
    DELETE,
    LIST,
    GET,
    WRITE,
}

@Serializable
data class FirestoreErrorInfo(
    val error: String,
    val operationType: String,
    val path: String?,
    val userId: String?,
    val email: String?,
    val emailVerified: Boolean?,
)

fun handleFirestoreError(
    error: Throwable,
    operationType: OperationType,
    path: String?,
): Exception {
    val user = FirebaseAuth.getInstance().currentUser
    val info = FirestoreErrorInfo(
        error = error.message ?: error.javaClass.simpleName,
        operationType = operationType.name.lowercase(),
        path = path,
        userId = user?.uid,
        email = user?.email,
        emailVerified = user?.isEmailVerified,
    )
    val payload = Json.encodeToString(info)
    Log.e("FirestoreError", payload, error)
    return Exception(payload, error)
}
