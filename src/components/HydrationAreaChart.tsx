import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Droplets } from 'lucide-react';
import { WellnessState } from '../types';

interface HydrationAreaChartProps {
  state: WellnessState;
}

function getIsoAndLabel(daysBack: number): { iso: string; label: string } {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return {
    iso: `${y}-${m}-${day}`,
    label: d.toLocaleDateString(undefined, { weekday: 'short' }),
  };
}

export const HydrationAreaChart: React.FC<HydrationAreaChartProps> = ({ state }) => {
  const isCups = state.waterUnit === 'cups';

  const data = useMemo(() => {
    const rows = [];
    for (let offset = 6; offset >= 0; offset--) {
      const { iso, label } = getIsoAndLabel(offset);
      const ml =
        iso === state.todayDate ? state.waterMl : Number(state.waterHistory?.[iso] ?? 0);
      const displayVal = isCups ? Number((ml / 250).toFixed(1)) : ml;
      rows.push({
        day: offset === 0 ? 'Today' : label,
        iso,
        intake: displayVal,
        ml,
      });
    }
    return rows;
  }, [state.todayDate, state.waterMl, state.waterHistory, isCups]);

  const targetVal = isCups ? Number((state.waterGoalMl / 250).toFixed(1)) : state.waterGoalMl;
  const totalWeekMl = data.reduce((sum, d) => sum + d.ml, 0);
  const avgDailyMl = Math.round(totalWeekMl / 7);

  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-12">
      <div className="flex flex-col justify-between gap-3 border-b border-black/8 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            <Droplets className="h-4.5 w-4.5 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            <span>7-Day Hydration Intake Trend</span>
          </h3>
          <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Interactive daily water volume compared against your custom daily target ({targetVal}{' '}
            {isCups ? 'cups' : 'ml'}).
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs">
          <div>
            <p className="text-[#65736A] dark:text-[#9FB0A6]">7-Day Total</p>
            <p className="font-mono-num font-bold text-[#103B2C] dark:text-[#D9F56C]">
              {isCups ? `${(totalWeekMl / 250).toFixed(1)} cups` : `${totalWeekMl} ml`}
            </p>
          </div>
          <div>
            <p className="text-[#65736A] dark:text-[#9FB0A6]">Daily Avg</p>
            <p className="font-mono-num font-bold text-[#101410] dark:text-[#F2F6F3]">
              {isCups ? `${(avgDailyMl / 250).toFixed(1)} cups` : `${avgDailyMl} ml`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="hydrateFillGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(16,59,44,0.12)" vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fontSize: 11, fill: '#65736A' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#65736A' }}
              axisLine={false}
              tickLine={false}
              unit={isCups ? 'c' : ''}
            />
            <Tooltip
              formatter={(value) => [
                `${value ?? 0} ${isCups ? 'cups' : 'ml'}`,
                'Water Intake',
              ]}
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid rgba(0,0,0,0.08)',
                fontSize: '12px',
              }}
            />
            <ReferenceLine
              y={targetVal}
              stroke="#C5A059"
              strokeDasharray="4 4"
              label={{
                value: `Target (${targetVal}${isCups ? 'c' : 'ml'})`,
                position: 'insideTopRight',
                fill: '#96742E',
                fontSize: 10,
              }}
            />
            <Area
              type="monotone"
              dataKey="intake"
              stroke="#059669"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#hydrateFillGrad)"
              activeDot={{ r: 5, fill: '#103B2C', stroke: '#D9F56C', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
