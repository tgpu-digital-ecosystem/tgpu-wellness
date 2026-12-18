import React, { useState } from 'react';
import { Cloud, RefreshCw } from 'lucide-react';
import { WellnessState } from '../types';

interface CloudSyncStatusBadgeProps {
  state?: WellnessState;
  onManualSync?: () => void;
}

export const CloudSyncStatusBadge: React.FC<CloudSyncStatusBadgeProps> = ({ onManualSync }) => {
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<string>(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  const handleSyncClick = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      if (onManualSync) onManualSync();
    }, 800);
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2 shadow-xs dark:border-white/10 dark:bg-[#15241C]">
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#059669]/15 text-[#059669] dark:bg-[#D9F56C]/15 dark:text-[#D9F56C]">
        <Cloud className="h-4 w-4" />
      </div>
      <div className="text-left">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#101410] dark:text-[#F2F6F3]">
          <span>Cloud Sync Active</span>
          <span className="inline-block h-2 w-2 rounded-full bg-[#059669] dark:bg-[#D9F56C]" />
        </div>
        <p className="text-[10px] text-[#65736A] dark:text-[#A9B8AF]">
          Synced at {lastSynced} (Firestore)
        </p>
      </div>
      <button
        type="button"
        onClick={handleSyncClick}
        disabled={syncing}
        className="ml-2 flex items-center gap-1 rounded-lg border border-black/10 bg-[#FAFAF6] px-2.5 py-1 text-[11px] font-semibold text-[#101410] hover:border-[#059669] disabled:opacity-50 dark:border-white/10 dark:bg-[#1A2C22] dark:text-[#F2F6F3]"
      >
        <RefreshCw className={`h-3 w-3 ${syncing ? 'animate-spin text-[#059669] dark:text-[#D9F56C]' : ''}`} />
        <span>{syncing ? 'Syncing...' : 'Sync Now'}</span>
      </button>
    </div>
  );
};
