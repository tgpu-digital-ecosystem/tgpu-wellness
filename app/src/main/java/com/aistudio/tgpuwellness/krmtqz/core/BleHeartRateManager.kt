package com.aistudio.tgpuwellness.krmtqz.core

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothGattDescriptor
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanFilter
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import android.os.ParcelUuid
import android.util.Log
import androidx.core.content.ContextCompat
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.UUID

data class BleScanState(
    val isScanning: Boolean = false,
    val discoveredDevices: List<Pair<String, String>> = emptyList(), // address to name
    val statusMessage: String = "Ready to scan for BLE heart rate sensors (0x180D).",
    val connectedAddress: String? = null,
    val liveHeartRateBpm: Int? = null,
    val liveBatteryPct: Int? = null,
)

class BleHeartRateManager(private val context: Context) {
    private val hrServiceUuid = UUID.fromString("0000180d-0000-1000-8000-00805f9b34fb")
    private val hrCharUuid = UUID.fromString("00002a37-0000-1000-8000-00805f9b34fb")
    private val batteryServiceUuid = UUID.fromString("0000180f-0000-1000-8000-00805f9b34fb")
    private val batteryCharUuid = UUID.fromString("00002a19-0000-1000-8000-00805f9b34fb")
    private val cccdUuid = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb")

    private val _state = MutableStateFlow(BleScanState())
    val state: StateFlow<BleScanState> = _state.asStateFlow()

    private var activeGatt: BluetoothGatt? = null
    private var scanCallback: ScanCallback? = null

    private val bluetoothAdapter: BluetoothAdapter?
        get() = (context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter

    fun requiredPermissions(): Array<String> {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            arrayOf(
                Manifest.permission.BLUETOOTH_SCAN,
                Manifest.permission.BLUETOOTH_CONNECT,
            )
        } else {
            emptyArray()
        }
    }

    fun hasBlePermissions(): Boolean {
        return requiredPermissions().all {
            ContextCompat.checkSelfPermission(context, it) == PackageManager.PERMISSION_GRANTED
        }
    }

    @SuppressLint("MissingPermission")
    fun startScan() {
        val adapter = bluetoothAdapter
        if (adapter == null) {
            _state.value = _state.value.copy(
                isScanning = false,
                statusMessage = "Bluetooth hardware is unavailable on this device/emulator.",
            )
            return
        }
        if (!adapter.isEnabled) {
            _state.value = _state.value.copy(
                isScanning = false,
                statusMessage = "Please enable Bluetooth in device settings to scan.",
            )
            return
        }
        if (!hasBlePermissions()) {
            _state.value = _state.value.copy(
                isScanning = false,
                statusMessage = "Bluetooth permission is required to scan for wearables.",
            )
            return
        }
        val scanner = adapter.bluetoothLeScanner
        if (scanner == null) {
            _state.value = _state.value.copy(
                isScanning = false,
                statusMessage = "BLE scanner is unavailable on this device.",
            )
            return
        }
        stopScan()
        val found = linkedMapOf<String, String>()
        val cb = object : ScanCallback() {
            override fun onScanResult(callbackType: Int, result: ScanResult) {
                val device = result.device ?: return
                val name = runCatching { device.name }.getOrNull() ?: "BLE Sensor (${device.address.takeLast(5)})"
                found[device.address] = name
                _state.value = _state.value.copy(
                    discoveredDevices = found.entries.map { it.key to it.value },
                    statusMessage = "Found ${found.size} BLE sensor(s)...",
                )
            }

            override fun onScanFailed(errorCode: Int) {
                _state.value = _state.value.copy(
                    isScanning = false,
                    statusMessage = "BLE scan failed (code $errorCode).",
                )
            }
        }
        scanCallback = cb
        val filter = ScanFilter.Builder().setServiceUuid(ParcelUuid(hrServiceUuid)).build()
        val settings = ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build()
        try {
            scanner.startScan(listOf(filter), settings, cb)
            _state.value = _state.value.copy(
                isScanning = true,
                discoveredDevices = emptyList(),
                statusMessage = "Scanning for Heart Rate (0x180D) devices...",
            )
        } catch (e: Exception) {
            Log.w("BleManager", "Scan start error", e)
            _state.value = _state.value.copy(
                isScanning = false,
                statusMessage = "Unable to start BLE scan: ${e.message}",
            )
        }
    }

    @SuppressLint("MissingPermission")
    fun stopScan() {
        val cb = scanCallback ?: return
        runCatching { bluetoothAdapter?.bluetoothLeScanner?.stopScan(cb) }
        scanCallback = null
        _state.value = _state.value.copy(isScanning = false)
    }

    @SuppressLint("MissingPermission")
    fun connect(address: String, onReading: (bpm: Int?, batteryPct: Int?, name: String) -> Unit) {
        if (!hasBlePermissions()) return
        stopScan()
        val device: BluetoothDevice = runCatching { bluetoothAdapter?.getRemoteDevice(address) }.getOrNull()
            ?: return
        val deviceName = runCatching { device.name }.getOrNull() ?: "BLE Sensor"
        activeGatt?.close()
        activeGatt = device.connectGatt(context, false, object : BluetoothGattCallback() {
            override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
                if (newState == BluetoothProfile.STATE_CONNECTED) {
                    _state.value = _state.value.copy(
                        connectedAddress = address,
                        statusMessage = "Connected to $deviceName. Discovering services...",
                    )
                    gatt.discoverServices()
                } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                    _state.value = _state.value.copy(
                        connectedAddress = null,
                        statusMessage = "Disconnected from $deviceName.",
                    )
                }
            }

            override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
                val hrChar = gatt.getService(hrServiceUuid)?.getCharacteristic(hrCharUuid)
                if (hrChar != null) {
                    gatt.setCharacteristicNotification(hrChar, true)
                    val desc = hrChar.getDescriptor(cccdUuid)
                    if (desc != null) {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                            gatt.writeDescriptor(desc, BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE)
                        } else {
                            @Suppress("DEPRECATION")
                            desc.value = BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE
                            @Suppress("DEPRECATION")
                            gatt.writeDescriptor(desc)
                        }
                    }
                }
                val batChar = gatt.getService(batteryServiceUuid)?.getCharacteristic(batteryCharUuid)
                if (batChar != null) {
                    gatt.readCharacteristic(batChar)
                }
                _state.value = _state.value.copy(statusMessage = "Streaming from $deviceName")
            }

            override fun onCharacteristicChanged(
                gatt: BluetoothGatt,
                characteristic: BluetoothGattCharacteristic,
                value: ByteArray,
            ) {
                if (characteristic.uuid == hrCharUuid && value.size >= 2) {
                    val isUint16 = (value[0].toInt() and 0x01) != 0
                    val bpm = if (isUint16 && value.size >= 3) {
                        (value[1].toInt() and 0xFF) or ((value[2].toInt() and 0xFF) shl 8)
                    } else {
                        value[1].toInt() and 0xFF
                    }
                    _state.value = _state.value.copy(liveHeartRateBpm = bpm)
                    onReading(bpm, _state.value.liveBatteryPct, deviceName)
                }
            }

            override fun onCharacteristicRead(
                gatt: BluetoothGatt,
                characteristic: BluetoothGattCharacteristic,
                value: ByteArray,
                status: Int,
            ) {
                if (characteristic.uuid == batteryCharUuid && value.isNotEmpty()) {
                    val pct = value[0].toInt() and 0xFF
                    _state.value = _state.value.copy(liveBatteryPct = pct)
                    onReading(_state.value.liveHeartRateBpm, pct, deviceName)
                }
            }
        })
    }

    @SuppressLint("MissingPermission")
    fun disconnect() {
        stopScan()
        runCatching {
            activeGatt?.disconnect()
            activeGatt?.close()
        }
        activeGatt = null
        _state.value = _state.value.copy(
            connectedAddress = null,
            liveHeartRateBpm = null,
            liveBatteryPct = null,
            statusMessage = "Disconnected.",
        )
    }
}
