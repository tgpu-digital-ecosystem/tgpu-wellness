import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
} from 'recharts';
import { Footprints, Moon, Watch } from 'lucide-react';
import { WellnessState } from '../types';

interface WeeklyRhythmChartProps {
  state: WellnessState;
  todayMoveMinutes: number;
  onOpenConnect: () => void;
  onOpenRest: () => void;
}

function getIsoDateOffset(daysBack: number): { iso: string; shortLabel: string } {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const shortLabel = d.toLocaleDateString(undefined, { weekday: 'short' });
  return { iso: `${y}-${m}-${day}`, shortLabel };
}

function computeSleepHours(bed: string, wake: string): number {
  const [bh, bm] = bed.split(':').map(Number);
  const [wh, wm] = wake.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;
  let diffMin = wh * 60 + wm - (bh * 60 + bm);
  if (diffMin <= 0) diffMin += 24 * 60;
  return Number((diffMin / 60).toFixed(1));
}

export const WeeklyRhythmChart: React.FC<WeeklyRhythmChartProps> = ({
  state,
  todayMoveMinutes,
  onOpenConnect,
  onOpenRest,
}) => {
  const [chartView, setChartView] = useState<'steps_sleep' | 'habits'>('steps_sleep');

  const chartData = useMemo(() => {
    const days = [];
    for (let offset = 6; offset >= 0; offset--) {
      const { iso, shortLabel } = getIsoDateOffset(offset);
      const dayStepReadings = state.wearableReadings.filter(
        (r) => r.metric === 'steps' && r.recordedAt.slice(0, 10) === iso
      );
      const stepsValue =
        dayStepReadings.length > 0
          ? dayStepReadings.reduce((max, r) => Math.max(max, r.value), 0)
          : null;

      const daySleepReadings = state.wearableReadings.filter(
        (r) => r.metric === 'sleep_minutes' && r.recordedAt.slice(0, 10) === iso
      );
      const dayManualRest = state.restLogs.find((r) => r.date === iso);

      let sleepHours: number | null = null;
      if (daySleepReadings.length > 0) {
        sleepHours = Number((daySleepReadings[0].value / 60).toFixed(1));
      } else if (dayManualRest) {
        sleepHours = computeSleepHours(dayManualRest.bedTime, dayManualRest.wakeTime);
      }

      const habitIndex = 6 - offset;
      const completedHabits = state.weeklyBalance[habitIndex] ?? 0;

      days.push({
        day: shortLabel,
        iso,
        steps: stepsValue,
        sleepHours,
        completedHabits,
      });
    }
    return days;
  }, [state.wearableReadings, state.restLogs, state.weeklyBalance]);

  const hasStepsOrSleep = chartData.some((d) => d.steps !== null || d.sleepHours !== null);

  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
            Weekly Rhythm Trends
          </h2>
          <p className="text-xs text-[#65736A] dark:text-[#9FB0A6]">
            Steps vs. sleep duration · {todayMoveMinutes}m moved today
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-black/5 p-1 text-[11px] font-semibold dark:bg-white/8">
          <button
            type="button"
            onClick={() => setChartView('steps_sleep')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              chartView === 'steps_sleep'
                ? 'bg-white text-[#103B2C] shadow-xs dark:bg-[#101B14] dark:text-[#D9F56C]'
                : 'text-[#65736A] dark:text-[#9FB0A6]'
            }`}
          >
            Steps &amp; Sleep
          </button>
          <button
            type="button"
            onClick={() => setChartView('habits')}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              chartView === 'habits'
                ? 'bg-white text-[#103B2C] shadow-xs dark:bg-[#101B14] dark:text-[#D9F56C]'
                : 'text-[#65736A] dark:text-[#9FB0A6]'
            }`}
          >
            Check-Ins
          </button>
        </div>
      </div>

      {chartView === 'steps_sleep' ? (
        hasStepsOrSleep ? (
          <div className="mt-4 h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,59,44,0.12)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: '#65736A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="steps"
                  tick={{ fontSize: 10, fill: '#65736A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="sleep"
                  orientation="right"
                  domain={[0, 12]}
                  tick={{ fontSize: 10, fill: '#C5A059' }}
                  axisLine={false}
                  tickLine={false}
                  unit="h"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(0,0,0,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  yAxisId="steps"
                  dataKey="steps"
                  name="Steps"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Line
                  yAxisId="sleep"
                  type="monotone"
                  dataKey="sleepHours"
                  name="Sleep (hrs)"
                  stroke="#C5A059"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: '#C5A059' }}
                  connectNulls
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-[#FAFAF6] p-4 text-xs dark:border-white/15 dark:bg-[#15241C]">
            <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">
              No real step or sleep logs recorded this week yet
            </p>
            <p className="mt-1 leading-relaxed text-[#65736A] dark:text-[#A9B8AF]">
              Trends stay empty until real wearable step/sleep exports or manual Rest sleep logs are recorded—zero numbers are fabricated.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenConnect}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#103B2C] px-3 font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
              >
                <Watch className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Connect / Import Wearable</span>
              </button>
              <button
                type="button"
                onClick={onOpenRest}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-black/15 px-3 font-semibold text-[#101410] dark:border-white/15 dark:text-[#F2F6F3]"
              >
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log Sleep Window</span>
              </button>
            </div>
          </div>
        )
      ) : (
        <div className="mt-4 h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,59,44,0.12)" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: '#65736A' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 4]}
                ticks={[0, 1, 2, 3, 4]}
                tick={{ fontSize: 10, fill: '#65736A' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(0,0,0,0.08)',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="completedHabits"
                name="Habits checked"
                fill="#103B2C"
                radius={[6, 6, 0, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#65736A] dark:text-[#9FB0A6]">
        <span className="inline-flex items-center gap-1">
          <Footprints className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
          Steps bar (wearable source)
        </span>
        <span className="inline-flex items-center gap-1">
          <Moon className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
          Sleep hours trend (wearable / Rest)
        </span>
      </div>
    </div>
  );
};
