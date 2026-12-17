import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Moon, Sparkles } from 'lucide-react';
import { WellnessState } from '../types';

interface RestSleepChartProps {
  state: WellnessState;
  onFocusLogForm?: () => void;
}

function getIsoAndLabel(daysBack: number): { iso: string; label: string } {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return {
    iso: `${y}-${m}-${day}`,
    label: daysBack === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' }),
  };
}

function computeWindowMinutes(bedTime: string, wakeTime: string): number {
  const [bh, bm] = bedTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  let diff = wh * 60 + wm - (bh * 60 + bm);
  if (diff <= 0) diff += 24 * 60;
  return diff;
}

export const RestSleepChart: React.FC<RestSleepChartProps> = ({ state, onFocusLogForm }) => {
  const [viewMode, setViewMode] = useState<'stages' | 'duration'>('stages');

  const targetHours = useMemo(() => {
    const mins = computeWindowMinutes(state.restBedTarget, state.restWakeTarget);
    return mins > 0 ? Number((mins / 60).toFixed(1)) : 7.5;
  }, [state.restBedTarget, state.restWakeTarget]);

  const data = useMemo(() => {
    const rows = [];
    for (let offset = 6; offset >= 0; offset--) {
      const { iso, label } = getIsoAndLabel(offset);
      const dayLog = state.restLogs.find((r) => r.date === iso);
      const wearableSleep = state.wearableReadings.find(
        (r) => r.metric === 'sleep_minutes' && r.recordedAt.slice(0, 10) === iso
      );

      let totalMinutes = 0;
      let deepMinutes = 0;
      let remMinutes = 0;
      let lightMinutes = 0;
      let unstagedMinutes = 0;
      let hasStages = false;

      if (dayLog?.sleepStages) {
        deepMinutes = Math.max(0, dayLog.sleepStages.deepMinutes);
        remMinutes = Math.max(0, dayLog.sleepStages.remMinutes);
        lightMinutes = Math.max(0, dayLog.sleepStages.lightMinutes);
        totalMinutes = deepMinutes + remMinutes + lightMinutes;
        if (totalMinutes === 0) {
          totalMinutes = computeWindowMinutes(dayLog.bedTime, dayLog.wakeTime);
          unstagedMinutes = totalMinutes;
        } else {
          hasStages = true;
        }
      } else if (dayLog) {
        totalMinutes = computeWindowMinutes(dayLog.bedTime, dayLog.wakeTime);
        unstagedMinutes = totalMinutes;
      } else if (wearableSleep) {
        totalMinutes = Math.max(0, wearableSleep.value);
        unstagedMinutes = totalMinutes;
      }

      rows.push({
        day: label,
        iso,
        totalHrs: Number((totalMinutes / 60).toFixed(2)),
        deepHrs: Number((deepMinutes / 60).toFixed(2)),
        remHrs: Number((remMinutes / 60).toFixed(2)),
        lightHrs: Number((lightMinutes / 60).toFixed(2)),
        unstagedHrs: Number((unstagedMinutes / 60).toFixed(2)),
        hasStages,
        screenFree: dayLog?.screenFreeWindDown ?? false,
      });
    }
    return rows;
  }, [state.restLogs, state.wearableReadings]);

  const loggedDays = data.filter((d) => d.totalHrs > 0);
  const avgHrs =
    loggedDays.length > 0
      ? (loggedDays.reduce((s, d) => s + d.totalHrs, 0) / loggedDays.length).toFixed(1)
      : '0.0';
  const windDownDays = data.filter((d) => d.screenFree).length;
  const hasAnyStageData = data.some((d) => d.hasStages);

  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-12">
      <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            <Moon className="h-4.5 w-4.5 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            <span>7-Day Sleep Duration &amp; Stage Breakdown</span>
          </h3>
          <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Tracks real Rest journal logs and wearable sleep imports against your {targetHours}h target window.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4 text-xs">
            <div>
              <p className="text-[#65736A] dark:text-[#9FB0A6]">7-Day Avg</p>
              <p className="font-mono-num font-bold text-[#103B2C] dark:text-[#D9F56C]">
                {avgHrs} hrs
              </p>
            </div>
            <div>
              <p className="text-[#65736A] dark:text-[#9FB0A6]">Screen-Free Nights</p>
              <p className="font-mono-num font-bold text-[#101410] dark:text-[#F2F6F3]">
                {windDownDays} / 7
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Sleep chart display mode"
            className="flex items-center gap-1 rounded-lg bg-black/5 p-1 text-[11px] font-semibold dark:bg-white/8"
          >
            <button
              type="button"
              onClick={() => setViewMode('stages')}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 transition-colors ${
                viewMode === 'stages'
                  ? 'bg-white text-[#103B2C] shadow-xs dark:bg-[#101B14] dark:text-[#D9F56C]'
                  : 'text-[#65736A] dark:text-[#9FB0A6]'
              }`}
            >
              Stage Breakdown
            </button>
            <button
              type="button"
              onClick={() => setViewMode('duration')}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 transition-colors ${
                viewMode === 'duration'
                  ? 'bg-white text-[#103B2C] shadow-xs dark:bg-[#101B14] dark:text-[#D9F56C]'
                  : 'text-[#65736A] dark:text-[#9FB0A6]'
              }`}
            >
              Total Duration
            </button>
          </div>
        </div>
      </div>

      {loggedDays.length === 0 && (
        <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-black/15 bg-[#FAFAF6] px-4 py-3 text-xs dark:border-white/15 dark:bg-[#15241C] sm:flex-row sm:items-center">
          <p className="text-[#47554D] dark:text-[#B6C5BC]">
            No sleep logs recorded for the last 7 days yet. Save a sleep log above (with optional wearable stage minutes) or import sleep readings in Wellness Connect to populate this chart.
          </p>
          {onFocusLogForm && (
            <button
              type="button"
              onClick={onFocusLogForm}
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#103B2C] px-3.5 py-2 font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              Log Sleep Window
            </button>
          )}
        </div>
      )}

      <div className="mt-5 h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 12, right: 12, left: -14, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,59,44,0.12)" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: '#65736A' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 11]}
              tick={{ fontSize: 11, fill: '#65736A' }}
              axisLine={false}
              tickLine={false}
              unit="h"
            />
            <Tooltip
              formatter={(value, name) => [`${Number(value ?? 0).toFixed(1)} hrs`, String(name)]}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid rgba(0,0,0,0.08)',
                fontSize: '12px',
              }}
            />
            <ReferenceLine
              y={targetHours}
              stroke="#C5A059"
              strokeDasharray="4 4"
              label={{
                value: `Target (${targetHours}h)`,
                position: 'insideTopRight',
                fill: '#96742E',
                fontSize: 10,
              }}
            />
            {viewMode === 'stages' ? (
              <>
                <Bar
                  dataKey="deepHrs"
                  name="Deep Sleep"
                  stackId="sleep"
                  fill="#103B2C"
                  radius={[0, 0, 0, 0]}
                  barSize={26}
                />
                <Bar
                  dataKey="remHrs"
                  name="REM Sleep"
                  stackId="sleep"
                  fill="#059669"
                  radius={[0, 0, 0, 0]}
                  barSize={26}
                />
                <Bar
                  dataKey="lightHrs"
                  name="Light Sleep"
                  stackId="sleep"
                  fill="#8AD4B1"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
                <Bar
                  dataKey="unstagedHrs"
                  name="Logged Duration (No Stage Data)"
                  stackId="sleep"
                  fill="#C5A059"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
              </>
            ) : (
              <Bar
                dataKey="totalHrs"
                name="Total Sleep"
                fill="#059669"
                radius={[6, 6, 0, 0]}
                barSize={28}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/8 pt-3 text-[11px] text-[#65736A] dark:border-white/10 dark:text-[#9FB0A6]">
        <div className="flex flex-wrap items-center gap-4">
          {viewMode === 'stages' ? (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#103B2C]" aria-hidden="true" />
                Deep
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#059669]" aria-hidden="true" />
                REM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#8AD4B1]" aria-hidden="true" />
                Light
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#C5A059]" aria-hidden="true" />
                Logged (Unstaged)
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#059669]" aria-hidden="true" />
              Total Nightly Sleep (hours)
            </span>
          )}
        </div>

        {!hasAnyStageData && loggedDays.length > 0 && (
          <span className="inline-flex items-center gap-1 text-[#96742E] dark:text-[#F7ED87]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Add optional stage minutes in your Rest log to split Deep / REM / Light cycles.
          </span>
        )}
      </div>
    </div>
  );
};
