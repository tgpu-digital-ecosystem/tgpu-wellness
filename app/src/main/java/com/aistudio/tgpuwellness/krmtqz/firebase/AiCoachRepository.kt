package com.aistudio.tgpuwellness.krmtqz.firebase

import android.util.Log
import com.google.firebase.Firebase
import com.google.firebase.ai.GenerativeModel
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Content
import com.google.firebase.ai.type.ThinkingLevel
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import com.google.firebase.ai.type.thinkingConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withTimeoutOrNull

class AiCoachRepository {
    private val primaryModel: GenerativeModel by lazy {
        Firebase.ai.generativeModel(
            modelName = "gemini-4-hydrogen",
            generationConfig = generationConfig {
                temperature = 0.6f
                maxOutputTokens = 600
                thinkingConfig = thinkingConfig {
                    thinkingLevel = ThinkingLevel.LOW
                }
            },
            systemInstruction = systemPrompt(),
        )
    }

    private val fallbackModel: GenerativeModel by lazy {
        Firebase.ai.generativeModel(
            modelName = "gemini-3.5-flash-lite",
            generationConfig = generationConfig {
                temperature = 0.6f
                maxOutputTokens = 550
                thinkingConfig = thinkingConfig {
                    thinkingLevel = ThinkingLevel.MINIMAL
                }
            },
            systemInstruction = systemPrompt(),
        )
    }

    private fun systemPrompt(): Content = content {
        text(
            "You are the TGPU Wellness Coach — a warm, concise, youth-safe, non-diagnostic educational wellbeing companion for students, families, and older adults. " +
                "Never diagnose medical or mental health conditions, never prescribe medications, never mention calorie counts, BMI, or weight-loss targets, and never invent measurements that were not provided. " +
                "If a user describes severe distress or medical warning signs, encourage contacting a qualified professional or Malaysian helplines (Befrienders KL 03-7627 2929, Talian HEAL 15555, Talian Kasih 15999). " +
                "Keep answers practical, encouraging, and structured in short bullet points.",
        )
    }

    fun streamAdvice(userPrompt: String, contextSummary: String): Flow<String> = flow {
        val fullPrompt = "Current non-PII daily wellness snapshot:\n$contextSummary\n\nUser question:\n$userPrompt"
        val receivedPrimary = streamFromModel(primaryModel, fullPrompt, 25_000L) { chunk ->
            emit(chunk)
        }
        if (!receivedPrimary) {
            Log.w("AiCoach", "Primary model timed out; failing over to gemini-3.5-flash-lite.")
            val receivedFallback = streamFromModel(fallbackModel, fullPrompt, 35_000L) { chunk ->
                emit(chunk)
            }
            if (!receivedFallback) {
                throw IllegalStateException("AI Coach timed out before returning guidance. Please retry.")
            }
        }
    }

    private suspend fun streamFromModel(
        model: GenerativeModel,
        prompt: String,
        timeoutMs: Long,
        onChunk: suspend (String) -> Unit,
    ): Boolean {
        var emitted = false
        val completed = withTimeoutOrNull(timeoutMs) {
            try {
                model.generateContentStream(prompt).collect { response ->
                    val piece = response.text
                    if (!piece.isNullOrEmpty()) {
                        emitted = true
                        onChunk(piece)
                    }
                }
                true
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                val msg = e.message.orEmpty()
                val isConfigOrAuthError =
                    msg.contains("400") || msg.contains("403") || msg.contains("App Check", ignoreCase = true) ||
                        msg.contains("PERMISSION_DENIED", ignoreCase = true)
                if (isConfigOrAuthError) {
                    // Never mask config/App Check/HTTP 400-403 errors with fallback
                    throw e
                }
                Log.w("AiCoach", "Model error (${e.javaClass.simpleName}): ${e.message}")
                false
            }
        }
        return (completed == true) && emitted
    }
}
