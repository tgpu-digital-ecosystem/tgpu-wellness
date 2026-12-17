import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  GitMerge,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { SyncConflictPolicy, SyncConflictRecord, SyncLogEntry } from '../types';

interface SyncActivityLogViewerProps {
  syncLogs: SyncLogEntry[];
  conflictPolicy: SyncConflictPolicy;
  syncConflicts: SyncConflictRecord[];
  onChangeConflictPolicy: (policy: SyncConflictPolicy) => void;
  onResolveConflict: (
    conflictId: string,
    decision: 'kept-existing' | 'accepted-incoming' | 'kept-both'
  ) => void;
  onScanConflicts: () => void;
  onClearLogs: () => void;
}

export const SyncActivityLogViewer: React.FC<SyncActivityLogViewerProps> = ({
  syncLogs,
  conflictPolicy,
  syncConflicts,
  onChangeConflictPolicy,
  onResolveConflict,
  onScanConflicts,
  onClearLogs,
}) => {
  const [actionFilter, setActionFilter] = useState<'all' | SyncLogEntry['action']>('all');
  const [query, setQuery] = useState('');

  const unresolvedConflicts = syncConflicts.filter((c) => c.status === 'unresolved');
  const resolvedConflicts = syncConflicts.filter((c) => c.status === 'resolved');

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return syncLogs.filter((log) => {
      if (actionFilter !== 'all' && log.action !== actionFilter) return false;
      if (q) {
        const hay = `${log.deviceName} ${log.action} ${log.detail} ${log.conflictNote ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [syncLogs, actionFilter, query]);

  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            Sync Activity &amp; Conflict Resolution
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onScanConflicts}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-black/12 px-2.5 text-[11px] font-semibold text-[#103B2C] hover:bg-black/5 dark:border-white/15 dark:text-[#D9F56C]"
          >
            <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Scan Overlaps</span>
          </button>
          {syncLogs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              aria-label="Clear sync activity logs"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-black/12 px-2 text-[11px] font-semibold text-[#65736A] hover:text-red-600 dark:border-white/15 dark:text-[#9FB0A6]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Conflict Resolution Strategy Selector */}
      <div className="mt-4 rounded-2xl border border-black/8 bg-[#FAFAF6] p-3.5 dark:border-white/10 dark:bg-[#15241C]">
        <p className="text-[11px] font-bold text-[#101410] dark:text-[#F2F6F3]">
          Overlap &amp; Conflict Resolution Policy
        </p>
        <p className="mt-0.5 text-[11px] text-[#65736A] dark:text-[#9FB0A6]">
          Exact timestamp duplicates are skipped automatically. Choose how multi-device overlaps are resolved:
        </p>
        <div
          role="group"
          aria-label="Wearable sync conflict policy"
          className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-3"
        >
          {(
            [
              { id: 'prefer-primary', label: 'Prefer Primary' },
              { id: 'keep-latest', label: 'Keep Latest' },
              { id: 'manual-review', label: 'Manual Queue' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeConflictPolicy(opt.id)}
              className={`min-h-[36px] whitespace-nowrap rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                conflictPolicy === opt.id
                  ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                  : 'border border-black/10 bg-white text-[#47554D] dark:border-white/15 dark:bg-[#101B14] dark:text-[#C8D5CD]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conflict Queue (Manual Review + Recent Resolutions) */}
      {(unresolvedConflicts.length > 0 || resolvedConflicts.length > 0) && (
        <div className="mt-4 space-y-2.5">
          {unresolvedConflicts.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-amber-500/35 bg-amber-50/70 p-3.5 text-xs dark:bg-amber-950/25"
            >
              <div className="flex items-center justify-between gap-2 font-bold text-amber-950 dark:text-amber-200">
                <span className="inline-flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Conflict: {c.metric} · {c.day}
                </span>
                <span className="font-mono-num text-[10px]">
                  {new Date(c.detectedAt).toLocaleTimeString()}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-white/80 p-2 dark:bg-[#101B14]">
                  <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">Existing</p>
                  <p className="text-[#65736A] dark:text-[#9FB0A6]">{c.existingSource}</p>
                  <p className="font-mono-num font-bold text-[#103B2C] dark:text-[#D9F56C]">
                    {c.existingValue} {c.existingUnit}
                  </p>
                </div>
                <div className="rounded-lg bg-white/80 p-2 dark:bg-[#101B14]">
                  <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">Incoming</p>
                  <p className="text-[#65736A] dark:text-[#9FB0A6]">{c.incomingSource}</p>
                  <p className="font-mono-num font-bold text-[#059669] dark:text-[#D9F56C]">
                    {c.incomingValue} {c.incomingUnit}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onResolveConflict(c.id, 'kept-existing')}
                  className="min-h-[34px] rounded-lg border border-black/15 bg-white px-2.5 text-[11px] font-semibold text-[#101410] dark:border-white/20 dark:bg-[#101B14] dark:text-white"
                >
                  Keep Existing
                </button>
                <button
                  type="button"
                  onClick={() => onResolveConflict(c.id, 'accepted-incoming')}
                  className="min-h-[34px] rounded-lg bg-[#103B2C] px-2.5 text-[11px] font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                >
                  Use Incoming
                </button>
                <button
                  type="button"
                  onClick={() => onResolveConflict(c.id, 'kept-both')}
                  className="min-h-[34px] rounded-lg border border-black/15 px-2.5 text-[11px] font-semibold text-[#47554D] dark:border-white/20 dark:text-[#C8D5CD]"
                >
                  Keep Both
                </button>
              </div>
            </div>
          ))}

          {resolvedConflicts.slice(0, 2).map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#059669]/25 bg-[#DDF5D8]/40 px-3 py-2 text-[11px] dark:bg-[#173225]"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-[#103B2C] dark:text-[#D9F56C]">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Resolved {c.metric} ({c.day}): {c.resolution}
              </span>
              {c.resolvedAt && (
                <span className="font-mono-num text-[#65736A] dark:text-[#9FB0A6]">
                  {new Date(c.resolvedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Activity Log Filter Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[140px] flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#65736A]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter activity..."
            aria-label="Filter synchronisation activity"
            className="min-h-[36px] w-full rounded-xl border border-black/12 bg-[#FAFAF6] pl-8 pr-2.5 text-xs dark:border-white/15 dark:bg-[#15241C]"
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value as 'all' | SyncLogEntry['action'])}
          aria-label="Filter by sync event type"
          className="min-h-[36px] rounded-xl border border-black/12 bg-[#FAFAF6] px-2.5 text-xs font-semibold dark:border-white/15 dark:bg-[#15241C]"
        >
          <option value="all">All events</option>
          <option value="connected">Connected</option>
          <option value="synced">Synced</option>
          <option value="imported">Imported</option>
          <option value="deduplicated">Deduplicated</option>
          <option value="resolved">Resolved</option>
          <option value="disconnected">Disconnected</option>
          <option value="revoked">Revoked</option>
        </select>
      </div>

      {/* Detailed Timestamped Event Timeline */}
      {filteredLogs.length === 0 ? (
        <p className="mt-5 text-xs text-[#65736A] dark:text-[#9FB0A6]">
          {syncLogs.length === 0
            ? 'No synchronisation events recorded yet. Pair a BLE device or import a health file to inspect activity.'
            : 'No events matched your search or action filter.'}
        </p>
      ) : (
        <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto text-xs">
          {filteredLogs.map((log) => (
            <li
              key={log.id}
              className="rounded-xl border border-black/6 bg-[#FAFAF6] px-3 py-2.5 dark:border-white/8 dark:bg-[#15241C]"
            >
              <div className="flex items-center justify-between gap-2 font-semibold text-[#101410] dark:text-[#F2F6F3]">
                <span className="truncate">{log.deviceName}</span>
                <span className="shrink-0 capitalize text-[#059669] dark:text-[#D9F56C]">
                  {log.action}
                </span>
              </div>
              <p className="mt-0.5 text-[#65736A] dark:text-[#A9B8AF]">{log.detail}</p>
              {log.conflictNote && (
                <p className="mt-1 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                  {log.conflictNote}
                </p>
              )}
              <p className="font-mono-num mt-1 inline-flex items-center gap-1 text-[10px] text-[#65736A] dark:text-[#9FB0A6]">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>{new Date(log.timestamp).toLocaleString()}</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
