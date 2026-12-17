import React, { useEffect, useState } from 'react';
import { Battery, BatteryLow, BatteryMedium, Clock, Radio } from 'lucide-react';
import { ConnectedDeviceRecord } from '../types';

interface DeviceSyncBadgeProps {
  device: ConnectedDeviceRecord;
  isLiveSession?: boolean;
  compact?: boolean;
  darkSurface?: boolean;
}

function formatSyncTimestamp(iso: string, nowMs: number): { label: string; isFresh: boolean } {
  const parsed = Date.parse(iso);
  if (Number.isNaN(parsed)) {
    return { label: 'Synced', isFresh: false };
  }
  const diffSec = Math.max(0, Math.floor((nowMs - parsed) / 1000));
  const timeClock = new Date(parsed).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (diffSec < 60) {
    return { label: `Just now · ${timeClock}`, isFresh: true };
  }
  if (diffSec < 3600) {
    const mins = Math.floor(diffSec / 60);
    return { label: `${mins}m ago · ${timeClock}`, isFresh: mins <= 2 };
  }
  if (diffSec < 86400) {
    const hrs = Math.floor(diffSec / 3600);
    return { label: `${hrs}h ago · ${timeClock}`, isFresh: false };
  }
  const dateShort = new Date(parsed).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
  return { label: `${dateShort} · ${timeClock}`, isFresh: false };
}

export const DeviceSyncBadge: React.FC<DeviceSyncBadgeProps> = ({
  device,
  isLiveSession = false,
  compact = false,
  darkSurface = false,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const { label: syncTimeLabel, isFresh } = formatSyncTimestamp(device.lastSyncAt, nowMs);
  const liveActive = isLiveSession || (device.transport === 'web-bluetooth' && isFresh);

  const batteryPct = device.batteryPercent;
  const BatteryIcon =
    batteryPct === null
      ? Battery
      : batteryPct <= 20
      ? BatteryLow
      : batteryPct <= 55
      ? BatteryMedium
      : Battery;

  const batteryColorClass =
    batteryPct === null
      ? darkSurface
        ? 'text-[#9FB0A6]'
        : 'text-[#65736A] dark:text-[#9FB0A6]'
      : batteryPct <= 20
      ? 'text-amber-600 dark:text-amber-400'
      : darkSurface
      ? 'text-[#D9F56C]'
      : 'text-[#059669] dark:text-[#D9F56C]';

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-xl border px-2.5 py-1.5 text-[11px] ${
        darkSurface
          ? 'border-white/12 bg-white/6 text-[#D9E5DD]'
          : 'border-black/8 bg-white text-[#2D3B32] dark:border-white/12 dark:bg-[#101B14] dark:text-[#C8D5CD]'
      }`}
      aria-label={`Sync status: ${liveActive ? 'Live sync' : 'Synced'}, Battery: ${
        batteryPct !== null ? `${batteryPct}%` : 'Unavailable'
      }, Last sync: ${syncTimeLabel}`}
    >
      {/* Live telemetry indicator */}
      <span className="inline-flex items-center gap-1.5 font-semibold">
        <span className="relative flex h-2 w-2 shrink-0">
          {liveActive && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#059669] opacity-65 dark:bg-[#D9F56C]" />
          )}
          <span
            className={`relative inline-flex h-2 w-2 rounded-full ${
              liveActive
                ? 'bg-[#059669] dark:bg-[#D9F56C]'
                : device.transport === 'web-bluetooth'
                ? 'bg-[#059669]/80 dark:bg-[#D9F56C]/80'
                : 'bg-[#65736A] dark:bg-[#9FB0A6]'
            }`}
          />
        </span>
        <span className={darkSurface ? 'text-[#D9F56C]' : 'text-[#103B2C] dark:text-[#D9F56C]'}>
          {liveActive ? 'Live Sync' : device.transport === 'web-bluetooth' ? 'BLE Ready' : 'Synced'}
        </span>
      </span>

      <span className="opacity-35" aria-hidden="true">
        ·
      </span>

      {/* Battery Level */}
      <span className={`font-mono-num inline-flex items-center gap-1 font-semibold ${batteryColorClass}`}>
        <BatteryIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{batteryPct !== null ? `${batteryPct}%` : 'Batt —'}</span>
      </span>

      {!compact && (
        <>
          <span className="opacity-35" aria-hidden="true">
            ·
          </span>

          {/* Last Successful Sync Timestamp */}
          <span
            className={`font-mono-num inline-flex items-center gap-1 ${
              darkSurface ? 'text-[#B6C5BC]' : 'text-[#65736A] dark:text-[#9FB0A6]'
            }`}
            title={new Date(device.lastSyncAt).toLocaleString()}
          >
            {liveActive ? (
              <Radio className="h-3 w-3 shrink-0 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            ) : (
              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{syncTimeLabel}</span>
          </span>
        </>
      )}
    </div>
  );
};
