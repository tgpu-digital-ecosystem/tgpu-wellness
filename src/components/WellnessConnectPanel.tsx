import { validateWearableImport } from '../data/wearableImport';
import React, { useRef, useState } from 'react';
import {
  Watch,
  Bluetooth,
  Upload,
  ShieldCheck,
  Trash2,
  Star,
  Unplug,
  HeartPulse,
  Footprints,
  Moon,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { WEARABLE_COMPATIBILITY_MATRIX } from '../data/wearables';
import {
  CompatibilityStatus,
  ConnectedDeviceRecord,
  HealthcareConsentState,
  MoveEntry,
  RestEntry,
  SyncConflictPolicy,
  SyncConflictRecord,
  SyncLogEntry,
  WearableReading,
} from '../types';
import { DeviceSyncBadge } from './DeviceSyncBadge';
import { SyncActivityLogViewer } from './SyncActivityLogViewer';

interface WellnessConnectPanelProps {
  devices: ConnectedDeviceRecord[];
  readings: WearableReading[];
  syncLogs: SyncLogEntry[];
  conflictPolicy: SyncConflictPolicy;
  syncConflicts: SyncConflictRecord[];
  healthcareConsent: HealthcareConsentState;
  userName: string;
  onRegisterDevice: (device: ConnectedDeviceRecord) => void;
  onAddReadings: (readings: WearableReading[]) => { added: number; deduplicated: number };
  onChangeConflictPolicy: (policy: SyncConflictPolicy) => void;
  onResolveConflict: (
    conflictId: string,
    decision: 'kept-existing' | 'accepted-incoming' | 'kept-both'
  ) => void;
  onScanConflicts: () => void;
  onClearLogs: () => void;
  onUpdatePermissions: (id: string, permissions: ConnectedDeviceRecord['permissions']) => void;
  onSetPrimaryDevice: (id: string) => void;
  onDisconnectDevice: (id: string) => void;
  onDeleteReadings: (deviceId?: string) => void;
  onImportToMove: (type: MoveEntry['type'], label: string, minutes: number, source: string) => void;
  onImportToRest: (
    bed: string,
    wake: string,
    screenFree: boolean,
    note: string,
    source: string,
    sleepStages?: RestEntry['sleepStages']
  ) => void;
  onUpdateHealthcareConsent: (patch: Partial<HealthcareConsentState>) => void;
  onRevokeHealthcareConsent: () => void;
}

interface GattServerLike {
  disconnect?: () => void;
  connected?: boolean;
  getPrimaryService: (uuid: number | string) => Promise<{
    getCharacteristic: (uuid: number | string) => Promise<{
      readValue: () => Promise<DataView>;
      startNotifications?: () => Promise<unknown>;
      addEventListener?: (type: string, listener: (e: Event) => void) => void;
    }>;
  }>;
}

interface BluetoothNavigator extends Navigator {
  bluetooth?: {
    requestDevice: (options: {
      filters?: Array<{ services: Array<number | string> }>;
      optionalServices?: Array<number | string>;
    }) => Promise<{
      id: string;
      name?: string;
      gatt?: {
        connect: () => Promise<GattServerLike>;
      };
    }>;
  };
}

export const WellnessConnectPanel: React.FC<WellnessConnectPanelProps> = ({
  devices,
  readings,
  syncLogs,
  conflictPolicy,
  syncConflicts,
  onRegisterDevice,
  onAddReadings,
  onChangeConflictPolicy,
  onResolveConflict,
  onScanConflicts,
  onClearLogs,
  onUpdatePermissions,
  onSetPrimaryDevice,
  onDisconnectDevice,
  onDeleteReadings,
}) => {
  const [bleStatus, setBleStatus] = useState<string>('');
  const [bleError, setBleError] = useState<string>('');
  const [bleBusy, setBleBusy] = useState(false);
  const [importStatus, setImportStatus] = useState<string>('');
  const [matrixFilter, setMatrixFilter] = useState<'all' | CompatibilityStatus>('all');
  const [liveDeviceIds, setLiveDeviceIds] = useState<string[]>([]);
  const [syncingDeviceId, setSyncingDeviceId] = useState<string | null>(null);
  const liveServersRef = useRef<Map<string, GattServerLike>>(new Map());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const webBluetoothAvailable =
    typeof navigator !== 'undefined' && 'bluetooth' in (navigator as BluetoothNavigator);

  const handleWebBluetoothPair = async () => {
    setBleError('');
    setBleStatus('');
    const nav = navigator as BluetoothNavigator;
    if (!nav.bluetooth) {
      setBleError(
        'Web Bluetooth is unavailable in this browser or context (iOS Safari and Firefox do not expose navigator.bluetooth). Use Chromium on Android/desktop or a native Capacitor wrapper for Apple HealthKit / Android Health Connect.'
      );
      return;
    }

    setBleBusy(true);
    try {
      const device = await nav.bluetooth.requestDevice({
        filters: [{ services: [0x180d] }], // Standard Heart Rate Service
        optionalServices: [0x180f], // Battery Service
      });
      const deviceId = device.id || `ble-${Date.now()}`;
      const deviceName = device.name || 'BLE Heart Rate Wearable';
      const nowIso = new Date().toISOString();

      let batteryPercent: number | null = null;
      let listening = false;
      const newReadings: WearableReading[] = [];

      if (!device.gatt) throw new Error('Device did not provide a Bluetooth GATT connection.');
      {
        const server = await device.gatt.connect();

        try {
          const batterySvc = await server.getPrimaryService(0x180f);
          const batteryChar = await batterySvc.getCharacteristic(0x2a19);
          const battView = await batteryChar.readValue();
          batteryPercent = battView.getUint8(0);
          newReadings.push({
            id: `rd-${Date.now()}-batt`,
            deviceId,
            deviceName,
            metric: 'battery_percent',
            value: batteryPercent,
            unit: '%',
            recordedAt: nowIso,
            importedAt: nowIso,
          });
        } catch {
          // Optional battery service not exposed
        }

        try {
          const hrSvc = await server.getPrimaryService(0x180d);
          const hrChar = await hrSvc.getCharacteristic(0x2a37);
          const parseHeartRate = (view: DataView) => {
            const flags = view.getUint8(0);
            const is16Bit = (flags & 0x01) !== 0;
            return is16Bit ? view.getUint16(1, true) : view.getUint8(1);
          };

          if (hrChar.startNotifications && hrChar.addEventListener) {
            await hrChar.startNotifications();
            listening = true;
            hrChar.addEventListener('characteristicvaluechanged', (ev: Event) => {
              const target = ev.target as { value?: DataView } | null;
              if (!target?.value || target.value.byteLength < 2 || ((target.value.getUint8(0) & 1) && target.value.byteLength < 3)) return;
              const bpm = parseHeartRate(target.value);
              const ts = new Date().toISOString();
              onAddReadings([
                {
                  id: `rd-${Date.now()}-hr`,
                  deviceId,
                  deviceName,
                  metric: 'heart_rate_bpm',
                  value: bpm,
                  unit: 'bpm',
                  recordedAt: ts,
                  importedAt: ts,
                },
              ]);
            });
          }
        } catch {
          // A connection without active notifications is not live HR pairing.
        }
        if (!listening) {
          server.disconnect?.();
          throw new Error('This device did not start supported heart-rate notifications.');
        }
        liveServersRef.current.set(deviceId, server);
        setLiveDeviceIds((prev) => (prev.includes(deviceId) ? prev : [...prev, deviceId]));
      }

      onRegisterDevice({
        id: deviceId,
        name: deviceName,
        platformId: 'ble-standard',
        transport: 'web-bluetooth',
        connectedAt: nowIso,
        lastSyncAt: nowIso,
        batteryPercent,
        isPrimary: devices.length === 0,
        permissions: {
          stepsAndMovement: false,
          sleep: false,
          heartRate: true,
        },
      });

      if (newReadings.length > 0) {
        onAddReadings(newReadings);
      }
      setBleStatus(`Connected to ${deviceName}. Listening for real GATT Heart Rate measurements.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Pairing cancelled or failed.';
      setBleError(`Bluetooth pairing not completed: ${msg}`);
    } finally {
      setBleBusy(false);
    }
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportStatus('');
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      if (file.size > 512 * 1024) {
        setImportStatus('Import not accepted: choose a JSON file under 512 KB.');
        return;
      }
      const parsed = validateWearableImport(await file.text());
      const deviceName = parsed.deviceName || file.name.replace(/\.json$/i, '').slice(0, 60) || 'Imported readings';
      // A file is user-supplied evidence, not a paired or verified device.
      const deviceId = 'file-' + (deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0,50) || 'unnamed');
      const nowIso = new Date().toISOString();
      const normalized: WearableReading[] = parsed.readings.map((r) => ({
        ...r, id: crypto.randomUUID(), deviceId, deviceName, importedAt: nowIso,
      }));
      onRegisterDevice({
        id: deviceId, name: deviceName, platformId: 'file-import', transport: 'file-import',
        connectedAt: nowIso, lastSyncAt: nowIso, batteryPercent: null,
        isPrimary: devices.length === 0,
        permissions: { stepsAndMovement: false, sleep: false, heartRate: false },
      });
      const { added, deduplicated } = onAddReadings(normalized);
      // Do not infer walk duration or fabricate sleep start/end from totals.

      setImportStatus(
        `Processed ${normalized.length} reading(s) from ${deviceName}: ${added} added, ${deduplicated} duplicate(s) skipped.`
      );
    } catch {
      setImportStatus('Import not accepted. Use valid metric, unit, value and ISO timestamp fields for each reading.');
    } finally {
      e.target.value = '';
    }
  };

  const handleRefreshLiveSync = async (dev: ConnectedDeviceRecord) => {
    const server = liveServersRef.current.get(dev.id);
    if (!server) return;
    setSyncingDeviceId(dev.id);
    try {
      let batteryPercent = dev.batteryPercent;
      try {
        const batterySvc = await server.getPrimaryService(0x180f);
        const batteryChar = await batterySvc.getCharacteristic(0x2a19);
        const battView = await batteryChar.readValue();
        batteryPercent = battView.getUint8(0);
        const nowIso = new Date().toISOString();
        onAddReadings([
          {
            id: `rd-${Date.now()}-batt`,
            deviceId: dev.id,
            deviceName: dev.name,
            metric: 'battery_percent',
            value: batteryPercent,
            unit: '%',
            recordedAt: nowIso,
            importedAt: nowIso,
          },
        ]);
      } catch {
        // Optional battery read unavailable
      }
      onRegisterDevice({
        ...dev,
        lastSyncAt: new Date().toISOString(),
        batteryPercent,
      });
    } finally {
      setSyncingDeviceId(null);
    }
  };

  const latestHr = readings.find((r) => r.metric === 'heart_rate_bpm');
  const latestSteps = readings.find((r) => r.metric === 'steps');
  const latestSleep = readings.find((r) => r.metric === 'sleep_minutes');
  const hrSeries = readings
    .filter((r) => r.metric === 'heart_rate_bpm')
    .slice(0, 10)
    .reverse();

  const filteredMatrix = WEARABLE_COMPATIBILITY_MATRIX.filter(
    (item) => matrixFilter === 'all' || item.status === matrixFilter
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="promo-lime-card rounded-3xl border border-black/8 p-6 dark:border-white/10 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#103B2C] dark:text-[#D9F56C]">
              WELLNESS CONNECT · Your wellbeing, beautifully connected.
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-[#101410] dark:text-white sm:text-3xl">
              Connected Devices &amp; Honest Wearable Integration
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#2D3B32] dark:text-[#C8D5CD]">
              Pair compatible Bluetooth Low Energy heart-rate wearables directly in Chromium browsers, import validated health export files, and manage explicit Healthcare OS consent—with zero fabricated sensor readings.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={bleBusy}
              onClick={() => void handleWebBluetoothPair()}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#103B2C] px-5 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60 dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              <Bluetooth className="h-4 w-4" aria-hidden="true" />
              <span>{bleBusy ? 'Scanning BLE...' : 'Pair BLE Heart-Rate Device'}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-black/15 bg-white/90 px-4 text-xs font-semibold text-[#101410] dark:border-white/20 dark:bg-[#101B14] dark:text-white"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Import Health JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportJsonFile(e)}
              className="hidden"
            />
          </div>
        </div>

        {(bleStatus || bleError || importStatus) && (
          <div className="mt-4 rounded-2xl border border-black/10 bg-white/90 p-3.5 text-xs text-[#101410] dark:border-white/15 dark:bg-[#101B14] dark:text-[#F2F6F3]">
            {bleStatus && (
              <p className="flex items-center gap-2 font-medium text-[#059669] dark:text-[#D9F56C]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{bleStatus}</span>
              </p>
            )}
            {bleError && (
              <p className="flex items-start gap-2 font-medium text-amber-800 dark:text-amber-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{bleError}</span>
              </p>
            )}
            {importStatus && <p className="mt-1 font-medium">{importStatus}</p>}
          </div>
        )}
      </div>

      {/* Live Connected Measurements (Never fabricated — shows empty state when no device data exists) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-black/8 bg-white p-5 dark:border-white/10 dark:bg-[#101B14]">
          <div className="flex items-center justify-between text-xs text-[#65736A] dark:text-[#A9B8AF]">
            <span className="font-semibold">Heart Rate (Non-diagnostic)</span>
            <HeartPulse className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
          </div>
          {latestHr ? (
            <>
              <p className="font-mono-num mt-3 text-3xl font-extrabold text-[#101410] dark:text-[#F2F6F3]">
                {latestHr.value} <span className="text-sm font-medium">bpm</span>
              </p>
              <p className="mt-1 text-xs text-[#65736A] dark:text-[#9FB0A6]">
                {latestHr.deviceName} · {new Date(latestHr.recordedAt).toLocaleString()}
              </p>
              {hrSeries.length > 1 && (
                <div className="mt-4 flex h-12 items-end gap-1" aria-label="Heart rate trend bars">
                  {hrSeries.map((pt) => (
                    <div
                      key={pt.id}
                      className="flex-1 rounded-sm bg-[#059669]/80 dark:bg-[#D9F56C]/80"
                      style={{ height: `${Math.min(100, Math.max(20, ((pt.value - 45) / 110) * 100))}%` }}
                      title={`${pt.value} bpm`}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[#65736A] dark:text-[#9FB0A6]">
              No heart rate readings recorded yet. Pair a BLE heart-rate wearable or import a health export file.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-black/8 bg-white p-5 dark:border-white/10 dark:bg-[#101B14]">
          <div className="flex items-center justify-between text-xs text-[#65736A] dark:text-[#A9B8AF]">
            <span className="font-semibold">Imported Steps (Move)</span>
            <Footprints className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
          </div>
          {latestSteps ? (
            <>
              <p className="font-mono-num mt-3 text-3xl font-extrabold text-[#101410] dark:text-[#F2F6F3]">
                {latestSteps.value.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[#65736A] dark:text-[#9FB0A6]">
                {latestSteps.deviceName} · {new Date(latestSteps.recordedAt).toLocaleString()}
              </p>
            </>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[#65736A] dark:text-[#9FB0A6]">
              No wearable step count imported. Manual movement tracking remains active in Move.
            </p>
          )}
        </div>

        <div className="rounded-3xl border border-black/8 bg-white p-5 dark:border-white/10 dark:bg-[#101B14]">
          <div className="flex items-center justify-between text-xs text-[#65736A] dark:text-[#A9B8AF]">
            <span className="font-semibold">Imported Sleep (Rest)</span>
            <Moon className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
          </div>
          {latestSleep ? (
            <>
              <p className="font-mono-num mt-3 text-3xl font-extrabold text-[#101410] dark:text-[#F2F6F3]">
                {(latestSleep.value / 60).toFixed(1)} <span className="text-sm font-medium">hrs</span>
              </p>
              <p className="mt-1 text-xs text-[#65736A] dark:text-[#9FB0A6]">
                {latestSleep.deviceName} · {new Date(latestSleep.recordedAt).toLocaleString()}
              </p>
            </>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-[#65736A] dark:text-[#9FB0A6]">
              No wearable sleep logs imported. Use Rest to log sleep windows manually.
            </p>
          )}
        </div>
      </div>

      {/* Connected Devices Management Centre */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
                Connected Devices &amp; Permissions
              </h2>
              <p className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                Read-only wearable access by default · Web Bluetooth support: {webBluetoothAvailable ? 'Available in this browser' : 'Native app / Chromium required'}
              </p>
            </div>
            {readings.length > 0 && (
              <button
                type="button"
                onClick={() => onDeleteReadings()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-500/25 px-3 text-xs font-semibold text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Imported Readings</span>
              </button>
            )}
          </div>

          {devices.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-black/15 p-6 text-center dark:border-white/15">
              <Watch className="mx-auto h-7 w-7 text-[#65736A]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[#101410] dark:text-[#F2F6F3]">
                No connected devices yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs text-[#65736A] dark:text-[#A9B8AF]">
                Connect a BLE heart-rate strap/watch in Chrome/Edge, or import a JSON health export. Apple HealthKit and Android Health Connect require a native mobile app wrapper.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {devices.map((dev) => {
                const isLive = liveDeviceIds.includes(dev.id);
                return (
                  <div
                    key={dev.id}
                    className="rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 dark:border-white/10 dark:bg-[#15241C]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                          <span>{dev.name}</span>
                          {dev.isPrimary && (
                            <span className="text-xs font-semibold text-[#059669] dark:text-[#D9F56C]">
                              · Primary
                            </span>
                          )}
                        </div>

                        {/* Subtle live sync status indicator badge (sync state, battery level, timestamp) */}
                        <DeviceSyncBadge device={dev} isLiveSession={isLive} />

                        <p className="text-[11px] text-[#65736A] dark:text-[#9FB0A6]">
                          Transport: {dev.transport === 'web-bluetooth' ? 'Web Bluetooth GATT' : 'Validated File Import'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {isLive && (
                          <button
                            type="button"
                            disabled={syncingDeviceId === dev.id}
                            onClick={() => void handleRefreshLiveSync(dev)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-black/10 px-2.5 text-xs font-semibold text-[#103B2C] disabled:opacity-50 dark:border-white/15 dark:text-[#D9F56C]"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${syncingDeviceId === dev.id ? 'animate-spin' : ''}`}
                              aria-hidden="true"
                            />
                            <span>Sync</span>
                          </button>
                        )}
                        {!dev.isPrimary && (
                          <button
                            type="button"
                            onClick={() => onSetPrimaryDevice(dev.id)}
                            title="Set as primary device"
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-black/10 px-2.5 text-xs font-semibold dark:border-white/15"
                          >
                            <Star className="h-3.5 w-3.5" />
                            <span>Primary</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            liveServersRef.current.delete(dev.id);
                            setLiveDeviceIds((prev) => prev.filter((id) => id !== dev.id));
                            onDisconnectDevice(dev.id);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-500/25 px-2.5 text-xs font-semibold text-red-700 dark:text-red-400"
                        >
                          <Unplug className="h-3.5 w-3.5" />
                          <span>Disconnect</span>
                        </button>
                      </div>
                    </div>

                  {/* Granular Permission Controls */}
                  <div className="mt-3 flex flex-wrap gap-3 border-t border-black/6 pt-3 text-xs dark:border-white/8">
                    {(
                      [
                        { key: 'stepsAndMovement', label: 'Import Move / Steps' },
                        { key: 'sleep', label: 'Import Rest / Sleep' },
                        { key: 'heartRate', label: 'Import Heart Rate' },
                      ] as const
                    ).map((perm) => (
                      <label key={perm.key} className="flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={dev.permissions[perm.key]}
                          onChange={() =>
                            onUpdatePermissions(dev.id, {
                              ...dev.permissions,
                              [perm.key]: !dev.permissions[perm.key],
                            })
                          }
                          className="h-4 w-4 accent-[#059669]"
                        />
                        <span>{perm.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detailed Sync Activity & Conflict Resolution Viewer */}
        <SyncActivityLogViewer
          syncLogs={syncLogs}
          conflictPolicy={conflictPolicy}
          syncConflicts={syncConflicts}
          onChangeConflictPolicy={onChangeConflictPolicy}
          onResolveConflict={onResolveConflict}
          onScanConflicts={onScanConflicts}
          onClearLogs={onClearLogs}
        />
      </div>

      <section className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <ShieldCheck className="h-5 w-5 text-[#059669]" aria-hidden="true" />
          Healthcare OS connection
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#65736A] dark:text-[#BBD0C2]">
          Not connected. Wellness does not send records to Healthcare OS. Verified account linking and revocable consent are required before sharing can be enabled. Private journals are outside the planned sharing scope.
        </p>
      </section>

      {/* Honest Device Compatibility Matrix */}
      <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
              Wearable Platform Compatibility Matrix
            </h2>
            <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
              Transparent technical classification — no simulated pairing or unverified manufacturer claims.
            </p>
          </div>
          <select
            value={matrixFilter}
            onChange={(e) => setMatrixFilter(e.target.value as 'all' | CompatibilityStatus)}
            aria-label="Filter compatibility status"
            className="min-h-[42px] rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-xs font-semibold dark:border-white/15 dark:bg-[#15241C]"
          >
            <option value="all">All statuses</option>
            <option value="Technically feasible">Technically feasible (Web/OAuth)</option>
            <option value="Requires native application">Requires native application</option>
            <option value="Requires manufacturer approval">Requires manufacturer approval</option>
          </select>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-black/10 text-[#65736A] dark:border-white/10 dark:text-[#9FB0A6]">
                <th className="pb-3 pr-4 font-semibold">Platform / Device</th>
                <th className="pb-3 pr-4 font-semibold">Classification</th>
                <th className="pb-3 pr-4 font-semibold">Integration Path</th>
                <th className="pb-3 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/6 dark:divide-white/8">
              {filteredMatrix.map((row) => (
                <tr key={row.id}>
                  <td className="py-3.5 pr-4 font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {row.name}
                  </td>
                  <td className="py-3.5 pr-4">
                    <span
                      className={`font-semibold ${
                        row.status === 'Technically feasible'
                          ? 'text-[#059669] dark:text-[#D9F56C]'
                          : 'text-[#65736A] dark:text-[#C8D5CD]'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-[#47554D] dark:text-[#B6C5BC]">
                    {row.bridgeMethod}
                  </td>
                  <td className="py-3.5 text-[#65736A] dark:text-[#9FB0A6]">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
