package com.aistudio.tgpuwellness.krmtqz.core

import android.content.Context
import android.util.Log
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.DistanceRecord
import androidx.health.connect.client.records.HeartRateRecord
import androidx.health.connect.client.records.HeartRateVariabilityRmssdRecord
import androidx.health.connect.client.records.OxygenSaturationRecord
import androidx.health.connect.client.records.RestingHeartRateRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.ReadRecordsRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.aistudio.tgpuwellness.krmtqz.data.WearableReading
import kotlinx.coroutines.CancellationException
import java.time.Duration
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

enum class HealthConnectAvailability {
    AVAILABLE,
    UPDATE_REQUIRED,
    UNAVAILABLE,
}

data class HealthConnectSyncResult(
    val readings: List<WearableReading>,
    val grantedPermissions: Set<String>,
    val syncedAtMillis: Long,
    val message: String,
)

class HealthConnectManager(private val context: Context) {
    val permissions: Set<String> = setOf(
        HealthPermission.getReadPermission(StepsRecord::class),
        HealthPermission.getReadPermission(DistanceRecord::class),
        HealthPermission.getReadPermission(SleepSessionRecord::class),
        HealthPermission.getReadPermission(HeartRateRecord::class),
        HealthPermission.getReadPermission(RestingHeartRateRecord::class),
        HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class),
        HealthPermission.getReadPermission(OxygenSaturationRecord::class),
    )

    fun checkAvailability(): HealthConnectAvailability {
        return try {
            when (HealthConnectClient.getSdkStatus(context)) {
                HealthConnectClient.SDK_AVAILABLE -> HealthConnectAvailability.AVAILABLE
                HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED ->
                    HealthConnectAvailability.UPDATE_REQUIRED
                else -> HealthConnectAvailability.UNAVAILABLE
            }
        } catch (e: Exception) {
            Log.w("HealthConnect", "Availability check failed", e)
            HealthConnectAvailability.UNAVAILABLE
        }
    }

    private fun clientOrNull(): HealthConnectClient? {
        return if (checkAvailability() == HealthConnectAvailability.AVAILABLE) {
            runCatching { HealthConnectClient.getOrCreate(context) }.getOrNull()
        } else {
            null
        }
    }

    suspend fun getGrantedPermissions(): Set<String> {
        val client = clientOrNull() ?: return emptySet()
        return try {
            client.permissionController.getGrantedPermissions()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w("HealthConnect", "Failed reading granted permissions", e)
            emptySet()
        }
    }

    suspend fun revokeAllPermissions() {
        val client = clientOrNull() ?: return
        try {
            client.permissionController.revokeAllPermissions()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w("HealthConnect", "Failed revoking permissions", e)
        }
    }

    suspend fun readRecentRecords(daysBack: Long = 7): HealthConnectSyncResult {
        val client = clientOrNull()
            ?: return HealthConnectSyncResult(
                readings = emptyList(),
                grantedPermissions = emptySet(),
                syncedAtMillis = System.currentTimeMillis(),
                message = "Health Connect is unavailable on this device.",
            )

        val granted = try {
            client.permissionController.getGrantedPermissions()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w("HealthConnect", "Permission read error", e)
            emptySet()
        }

        if (granted.isEmpty()) {
            return HealthConnectSyncResult(
                readings = emptyList(),
                grantedPermissions = emptySet(),
                syncedAtMillis = System.currentTimeMillis(),
                message = "No Health Connect permissions granted yet.",
            )
        }

        val endTime = Instant.now()
        val startTime = endTime.minus(Duration.ofDays(daysBack))
        val range = TimeRangeFilter.between(startTime, endTime)
        val zone = ZoneId.systemDefault()
        val out = mutableListOf<WearableReading>()

        try {
            if (HealthPermission.getReadPermission(StepsRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(StepsRecord::class, range))
                res.records.groupBy { it.startTime.atZone(zone).toLocalDate().toString() }
                    .forEach { (date, recs) ->
                        val total = recs.sumOf { it.count }
                        if (total > 0) {
                            val origin = recs.firstOrNull()?.metadata?.dataOrigin?.packageName ?: "Health Connect"
                            out.add(
                                WearableReading(
                                    id = "hc-steps-$date",
                                    deviceId = "health-connect",
                                    deviceName = "Health Connect ($origin)",
                                    date = date,
                                    metric = "steps",
                                    value = total.toDouble(),
                                    unit = "steps",
                                    timestamp = endTime.toEpochMilli(),
                                ),
                            )
                        }
                    }
            }
            if (HealthPermission.getReadPermission(DistanceRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(DistanceRecord::class, range))
                res.records.groupBy { it.startTime.atZone(zone).toLocalDate().toString() }
                    .forEach { (date, recs) ->
                        val km = recs.sumOf { it.distance.inKilometers }
                        if (km > 0.0) {
                            out.add(
                                WearableReading(
                                    id = "hc-distance-$date",
                                    deviceId = "health-connect",
                                    deviceName = "Health Connect",
                                    date = date,
                                    metric = "distance_km",
                                    value = km,
                                    unit = "km",
                                    timestamp = endTime.toEpochMilli(),
                                ),
                            )
                        }
                    }
            }
            if (HealthPermission.getReadPermission(SleepSessionRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(SleepSessionRecord::class, range))
                res.records.forEach { rec ->
                    val hours = Duration.between(rec.startTime, rec.endTime).toMinutes() / 60.0
                    val date = rec.endTime.atZone(zone).toLocalDate().toString()
                    out.add(
                        WearableReading(
                            id = "hc-sleep-${rec.metadata.id}",
                            deviceId = "health-connect",
                            deviceName = "Health Connect (${rec.metadata.dataOrigin.packageName})",
                            date = date,
                            metric = "sleep_hours",
                            value = hours,
                            unit = "hours",
                            timestamp = rec.endTime.toEpochMilli(),
                        ),
                    )
                }
            }
            if (HealthPermission.getReadPermission(HeartRateRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(HeartRateRecord::class, range))
                res.records.flatMap { rec -> rec.samples.map { rec to it } }
                    .maxByOrNull { it.second.time }?.let { (rec, sample) ->
                        out.add(
                            WearableReading(
                                id = "hc-hr-${sample.time.toEpochMilli()}",
                                deviceId = "health-connect",
                                deviceName = "Health Connect (${rec.metadata.dataOrigin.packageName})",
                                date = sample.time.atZone(zone).toLocalDate().toString(),
                                metric = "heart_rate",
                                value = sample.beatsPerMinute.toDouble(),
                                unit = "bpm",
                                timestamp = sample.time.toEpochMilli(),
                            ),
                        )
                    }
            }
            if (HealthPermission.getReadPermission(RestingHeartRateRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(RestingHeartRateRecord::class, range))
                res.records.maxByOrNull { it.time }?.let { rec ->
                    out.add(
                        WearableReading(
                            id = "hc-rhr-${rec.time.toEpochMilli()}",
                            deviceId = "health-connect",
                            deviceName = "Health Connect (${rec.metadata.dataOrigin.packageName})",
                            date = rec.time.atZone(zone).toLocalDate().toString(),
                            metric = "resting_hr",
                            value = rec.beatsPerMinute.toDouble(),
                            unit = "bpm",
                            timestamp = rec.time.toEpochMilli(),
                        ),
                    )
                }
            }
            if (HealthPermission.getReadPermission(HeartRateVariabilityRmssdRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(HeartRateVariabilityRmssdRecord::class, range))
                res.records.maxByOrNull { it.time }?.let { rec ->
                    out.add(
                        WearableReading(
                            id = "hc-hrv-${rec.time.toEpochMilli()}",
                            deviceId = "health-connect",
                            deviceName = "Health Connect",
                            date = rec.time.atZone(zone).toLocalDate().toString(),
                            metric = "hrv_ms",
                            value = rec.heartRateVariabilityMillis,
                            unit = "ms",
                            timestamp = rec.time.toEpochMilli(),
                        ),
                    )
                }
            }
            if (HealthPermission.getReadPermission(OxygenSaturationRecord::class) in granted) {
                val res = client.readRecords(ReadRecordsRequest(OxygenSaturationRecord::class, range))
                res.records.maxByOrNull { it.time }?.let { rec ->
                    out.add(
                        WearableReading(
                            id = "hc-spo2-${rec.time.toEpochMilli()}",
                            deviceId = "health-connect",
                            deviceName = "Health Connect",
                            date = rec.time.atZone(zone).toLocalDate().toString(),
                            metric = "spo2_pct",
                            value = rec.percentage.value,
                            unit = "%",
                            timestamp = rec.time.toEpochMilli(),
                        ),
                    )
                }
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e("HealthConnect", "Failed reading records", e)
            return HealthConnectSyncResult(
                readings = emptyList(),
                grantedPermissions = granted,
                syncedAtMillis = System.currentTimeMillis(),
                message = "Sync failed: ${e.message ?: "Unable to read records"}",
            )
        }

        val message = if (out.isEmpty()) {
            "Connected to Health Connect (${granted.size} permissions). No records found in the past $daysBack days."
        } else {
            "Synced ${out.size} real records from Health Connect (${LocalDate.now()})."
        }
        return HealthConnectSyncResult(
            readings = out,
            grantedPermissions = granted,
            syncedAtMillis = System.currentTimeMillis(),
            message = message,
        )
    }
}
