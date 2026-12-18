import React from 'react';
import { Volume2, VolumeX, Bell, Sparkles } from 'lucide-react';

interface AudioSettingsCardProps {
  audioEnabled: boolean;
  chimeVolume: number;
  onToggleAudio: () => void;
  onSetVolume: (vol: number) => void;
}

export const AudioSettingsCard: React.FC<AudioSettingsCardProps> = ({
  audioEnabled,
  chimeVolume,
  onToggleAudio,
  onSetVolume,
}) => {
  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
      <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            {audioEnabled ? (
              <Volume2 className="h-5 w-5 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-5 w-5 text-red-600 dark:text-red-400" aria-hidden="true" />
            )}
            <span>Audio &amp; Chime Sound Settings</span>
          </h2>
          <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Customize or mute gentle timer chimes, breathing relaxation cues, and morning stretching guidance sounds.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleAudio}
          className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs font-semibold transition-colors ${
            audioEnabled
              ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
              : 'border border-red-500/30 text-red-700 dark:text-red-400'
          }`}
        >
          {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          <span>{audioEnabled ? 'Audio Chimes Enabled' : 'All Chimes Muted'}</span>
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
            Chime &amp; Relaxation Sound Volume ({Math.round(chimeVolume * 100)}%)
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              disabled={!audioEnabled}
              value={chimeVolume}
              onChange={(e) => onSetVolume(parseFloat(e.target.value))}
              className="mt-2 w-full accent-[#059669] disabled:opacity-50"
            />
          </label>

          <div className="space-y-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            <p className="flex items-center gap-2">
              <Bell className="h-3.5 w-3.5 text-[#059669] dark:text-[#D9F56C]" />
              <span>Plays a soft 528Hz sine wave chime upon focus block completion and habit milestones.</span>
            </p>
            <p className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#059669] dark:text-[#D9F56C]" />
              <span>Morning stretching guidance and breathing relaxation cues sync with sound feedback.</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl bg-[#FAFAF6] p-4 text-xs dark:bg-[#15241C] lg:col-span-5">
          <div>
            <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">Audio Profile Status</p>
            <p className="mt-1 text-[#65736A] dark:text-[#A9B8AF]">
              {audioEnabled
                ? `Active (Volume at ${Math.round(chimeVolume * 100)}%)`
                : 'Muted — silent operation mode'}
            </p>
          </div>
          <p className="mt-4 text-[11px] text-[#65736A] dark:text-[#9FB0A6]">
            Browser audio policies require an initial click interaction before synthesizing custom audio chimes.
          </p>
        </div>
      </div>
    </div>
  );
};
