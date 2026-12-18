import React, { useState } from 'react';
import {
  Activity,
  Moon,
  Droplets,
  Timer,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { WellnessState } from '../types';

interface PillarWeeklySummaryCardsProps {
  state: WellnessState;
  onOpenPillar: (pillar: 'move' | 'rest' | 'hydrate' | 'focus') => void;
}

function getIsoDateOffset(daysBack: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const PillarWeeklySummaryCards: React.FC<PillarWeeklySummaryCardsProps> = ({
  state,
  onOpenPillar,
}) => {
  const [expandedPillar, setExpandedPillar] = useState<'move' | 'rest' | 'hydrate' | 'focus' | null>(null);

  const toggleExpand = (pillar: 'move' | 'rest' | 'hydrate' | 'focus') => {
    setExpandedPillar((curr) => (curr === pillar ? null : pillar));
  };

  // Compute 7-day data arrays
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const daysBack = 6 - i;
    const iso = getIsoDateOffset(daysBack);
    const label = new Date(iso).toLocaleDateString(undefined, { weekday: 'short' });
    return { iso, label, daysBack };
  });

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* 1. Move Pillar Summary */}
      <div className="rounded-3xl border border-black/8 bg-white p-5 transition-all dark:border-white/10 dark:bg-[#101B14]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DDF5D8] text-[#059669] dark:bg-[#1A3828] dark:text-[#D9F56C]">
              <Activity className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">Move Summary</h3>
              <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">Goal: {state.moveGoalMinutes}m/day</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleExpand('move')}
            aria-label="Expand Move 7-day trend"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] hover:bg-black/5 dark:border-white/15 dark:text-[#A9B8AF]"
          >
            {expandedPillar === 'move' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <p className="font-mono-num text-2xl font-extrabold text-[#103B2C] dark:text-[#D9F56C]">
              {state.moveLogs
                .filter((l) => l.date === state.todayDate)
                .reduce((s, l) => s + l.minutes, 0)}{' '}
              <span className="text-xs font-normal text-[#65736A]">min today</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPillar('move')}
            className="text-xs font-semibold text-[#059669] hover:underline dark:text-[#D9F56C]"
          >
            Log Move →
          </button>
        </div>

        {expandedPillar === 'move' && (
          <div className="mt-4 space-y-2 border-t border-black/8 pt-3 text-xs dark:border-white/10">
            <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">7-Day Activity Trend</p>
            <div className="space-y-1.5">
              {last7Days.map((d) => {
                const dayMins = state.moveLogs
                  .filter((l) => l.date === d.iso)
                  .reduce((sum, l) => sum + l.minutes, 0);
                const pct = Math.min(100, Math.round((dayMins / Math.max(1, state.moveGoalMinutes)) * 100));
                return (
                  <div key={d.iso} className="flex items-center justify-between text-[11px]">
                    <span className="w-8 text-[#65736A]">{d.label}</span>
                    <div className="mx-2 h-2 flex-1 overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                      <div
                        className="h-full bg-[#059669] dark:bg-[#D9F56C]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-num font-semibold w-12 text-right">{dayMins}m</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 2. Rest Pillar Summary */}
      <div className="rounded-3xl border border-black/8 bg-white p-5 transition-all dark:border-white/10 dark:bg-[#101B14]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <Moon className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">Rest Summary</h3>
              <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">Target: {state.restBedTarget}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleExpand('rest')}
            aria-label="Expand Rest 7-day trend"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] hover:bg-black/5 dark:border-white/15 dark:text-[#A9B8AF]"
          >
            {expandedPillar === 'rest' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <p className="font-mono-num text-2xl font-extrabold text-[#103B2C] dark:text-[#D9F56C]">
              {state.restLogs.length > 0 ? `${state.restLogs.length} logged` : '0 nights'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPillar('rest')}
            className="text-xs font-semibold text-[#059669] hover:underline dark:text-[#D9F56C]"
          >
            Log Rest →
          </button>
        </div>

        {expandedPillar === 'rest' && (
          <div className="mt-4 space-y-2 border-t border-black/8 pt-3 text-xs dark:border-white/10">
            <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">7-Day Wind-Down &amp; Sleep</p>
            <div className="space-y-1.5">
              {last7Days.map((d) => {
                const dayRest = state.restLogs.find((r) => r.date === d.iso);
                return (
                  <div key={d.iso} className="flex items-center justify-between text-[11px]">
                    <span className="w-8 text-[#65736A]">{d.label}</span>
                    <span className="font-mono-num font-semibold text-[#101410] dark:text-[#F2F6F3]">
                      {dayRest ? `${dayRest.bedTime} → ${dayRest.wakeTime}` : 'No log'}
                    </span>
                    <span className="text-[10px] text-[#059669] dark:text-[#D9F56C]">
                      {dayRest?.screenFreeWindDown ? 'Screen-free' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Hydrate Pillar Summary */}
      <div className="rounded-3xl border border-black/8 bg-white p-5 transition-all dark:border-white/10 dark:bg-[#101B14]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300">
              <Droplets className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">Hydration Summary</h3>
              <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">Goal: {state.waterGoalMl} ml</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleExpand('hydrate')}
            aria-label="Expand Hydration 7-day trend"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] hover:bg-black/5 dark:border-white/15 dark:text-[#A9B8AF]"
          >
            {expandedPillar === 'hydrate' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <p className="font-mono-num text-2xl font-extrabold text-[#103B2C] dark:text-[#D9F56C]">
              {state.fluidRestrictionMode ? 'Restricted' : `${state.waterMl} ml`}{' '}
              <span className="text-xs font-normal text-[#65736A]">today</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPillar('hydrate')}
            className="text-xs font-semibold text-[#059669] hover:underline dark:text-[#D9F56C]"
          >
            Hydrate →
          </button>
        </div>

        {expandedPillar === 'hydrate' && (
          <div className="mt-4 space-y-2 border-t border-black/8 pt-3 text-xs dark:border-white/10">
            <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">7-Day Hydration History</p>
            <div className="space-y-1.5">
              {last7Days.map((d) => {
                const ml = d.iso === state.todayDate ? state.waterMl : Number(state.waterHistory?.[d.iso] ?? 0);
                const pct = Math.min(100, Math.round((ml / Math.max(1, state.waterGoalMl)) * 100));
                return (
                  <div key={d.iso} className="flex items-center justify-between text-[11px]">
                    <span className="w-8 text-[#65736A]">{d.label}</span>
                    <div className="mx-2 h-2 flex-1 overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                      <div
                        className="h-full bg-sky-500 dark:bg-sky-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-num font-semibold w-14 text-right">{ml} ml</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 4. Focus Pillar Summary */}
      <div className="rounded-3xl border border-black/8 bg-white p-5 transition-all dark:border-white/10 dark:bg-[#101B14]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
              <Timer className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">Focus Summary</h3>
              <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">{state.focusPresetMinutes}m blocks</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleExpand('focus')}
            aria-label="Expand Focus 7-day trend"
            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] hover:bg-black/5 dark:border-white/15 dark:text-[#A9B8AF]"
          >
            {expandedPillar === 'focus' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <p className="font-mono-num text-2xl font-extrabold text-[#103B2C] dark:text-[#D9F56C]">
              {state.focusSessions
                .filter((s) => s.date === state.todayDate)
                .reduce((sum, s) => sum + s.minutes, 0)}{' '}
              <span className="text-xs font-normal text-[#65736A]">min today</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPillar('focus')}
            className="text-xs font-semibold text-[#059669] hover:underline dark:text-[#D9F56C]"
          >
            Focus →
          </button>
        </div>

        {expandedPillar === 'focus' && (
          <div className="mt-4 space-y-2 border-t border-black/8 pt-3 text-xs dark:border-white/10">
            <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">7-Day Focus Blocks</p>
            <div className="space-y-1.5">
              {last7Days.map((d) => {
                const dayMins = state.focusSessions
                  .filter((s) => s.date === d.iso)
                  .reduce((sum, s) => sum + s.minutes, 0);
                return (
                  <div key={d.iso} className="flex items-center justify-between text-[11px]">
                    <span className="w-8 text-[#65736A]">{d.label}</span>
                    <span className="font-mono-num font-semibold text-[#101410] dark:text-[#F2F6F3]">
                      {minToHoursText(dayMins)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function minToHoursText(min: number): string {
  if (min === 0) return '0 mins';
  return `${min} mins`;
}
