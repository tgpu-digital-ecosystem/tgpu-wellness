import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  FileText,
  FileSpreadsheet,
  CalendarRange,
  BarChart3,
  BookHeart,
  Filter,
  RotateCcw,
  ShieldAlert,
  Search,
  Repeat,
} from 'lucide-react';
import type {
  JournalExportSelection,
  PillarChartExportSelection,
  ReportExportOptions,
} from '../hooks/useWellnessState';
import { buildWellnessReportRows } from '../hooks/useWellnessState';
import { WellnessState } from '../types';

interface ReportCustomizationModalProps {
  open: boolean;
  onClose: () => void;
  state: WellnessState;
  streakDays: number;
  initialOptions?: Partial<ReportExportOptions>;
  onExportPdf: (options: ReportExportOptions) => void;
  onExportCsv: (options: ReportExportOptions) => void;
}

function getDateDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const ReportCustomizationModal: React.FC<ReportCustomizationModalProps> = ({
  open,
  onClose,
  state,
  streakDays,
  initialOptions,
  onExportPdf,
  onExportCsv,
}) => {
  const [options, setOptions] = useState<ReportExportOptions>(() => ({
    range: initialOptions?.range ?? '30d',
    startDate: initialOptions?.startDate ?? getDateDaysAgo(14),
    endDate: initialOptions?.endDate ?? state.todayDate,
    sourceFilter: initialOptions?.sourceFilter ?? 'all',
    searchQuery: initialOptions?.searchQuery ?? '',
    onlyCompleted: initialOptions?.onlyCompleted ?? false,
    includeHabits: initialOptions?.includeHabits ?? true,
    includeMove: initialOptions?.includeMove ?? true,
    includeRest: initialOptions?.includeRest ?? true,
    includeHydrate: initialOptions?.includeHydrate ?? true,
    includeFocus: initialOptions?.includeFocus ?? true,
    includeWearables: initialOptions?.includeWearables ?? true,
    includePrivateJournal: initialOptions?.includePrivateJournal ?? false,
    recurringSchedule: initialOptions?.recurringSchedule ?? 'none',
    pillarCharts: {
      weeklyRhythmStepsSleep:
        initialOptions?.pillarCharts?.weeklyRhythmStepsSleep ?? true,
      hydration7DayArea:
        initialOptions?.pillarCharts?.hydration7DayArea ?? true,
      restSleepStages:
        initialOptions?.pillarCharts?.restSleepStages ?? true,
    },
    journalInclusions: {
      includeMood: initialOptions?.journalInclusions?.includeMood ?? true,
      includeGratitude:
        initialOptions?.journalInclusions?.includeGratitude ?? true,
      includeReflections:
        initialOptions?.journalInclusions?.includeReflections ?? false,
    },
  }));

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const previewRows = useMemo(
    () => buildWellnessReportRows(state, options),
    [state, options]
  );

  if (!open) return null;

  const charts: PillarChartExportSelection = options.pillarCharts ?? {
    weeklyRhythmStepsSleep: true,
    hydration7DayArea: true,
    restSleepStages: true,
  };
  const journalSub: JournalExportSelection = options.journalInclusions ?? {
    includeMood: true,
    includeGratitude: true,
    includeReflections: false,
  };

  const selectedChartCount = Object.values(charts).filter(Boolean).length;

  const toggleChart = (key: keyof PillarChartExportSelection) => {
    setOptions((prev) => ({
      ...prev,
      pillarCharts: {
        ...(prev.pillarCharts ?? charts),
        [key]: !(prev.pillarCharts?.[key] ?? charts[key]),
      },
    }));
  };

  const toggleJournalField = (key: keyof JournalExportSelection) => {
    setOptions((prev) => ({
      ...prev,
      journalInclusions: {
        ...(prev.journalInclusions ?? journalSub),
        [key]: !(prev.journalInclusions?.[key] ?? journalSub[key]),
      },
    }));
  };

  const toggleLogCategory = (
    key: keyof Pick<
      ReportExportOptions,
      | 'includeHabits'
      | 'includeMove'
      | 'includeRest'
      | 'includeHydrate'
      | 'includeFocus'
      | 'includeWearables'
      | 'includePrivateJournal'
    >
  ) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const rangeLabel =
    options.range === 'custom'
      ? `${options.startDate || 'Start'} → ${options.endDate || state.todayDate}`
      : options.range === '7d'
      ? 'Last 7 days'
      : options.range === '30d'
      ? 'Last 30 days'
      : 'All recorded history';

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-custom-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-black/12 bg-white shadow-2xl dark:border-white/15 dark:bg-[#101B14]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-black/8 px-6 py-4 dark:border-white/10">
          <div>
            <h2
              id="report-custom-modal-title"
              className="text-lg font-extrabold text-[#101410] dark:text-[#F2F6F3] sm:text-xl"
            >
              Customize PDF &amp; CSV Wellness Report
            </h2>
            <p className="mt-0.5 text-xs text-[#65736A] dark:text-[#A9B8AF]">
              Select exact date windows, pillar trend charts, journal fields, and recurring export schedules.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report customization modal"
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-black/10 text-[#65736A] hover:bg-black/5 dark:border-white/15 dark:text-[#A9B8AF] dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Configuration Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5 text-xs">
          {/* 1. Date Range Selection */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                <CalendarRange className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                <span>1. Date Range</span>
              </h3>
              <div
                role="group"
                aria-label="Modal report date range presets"
                className="flex flex-wrap items-center gap-1 rounded-xl bg-black/5 p-1 font-semibold dark:bg-white/8"
              >
                {(
                  [
                    { id: '7d', label: '7 Days' },
                    { id: '30d', label: '30 Days' },
                    { id: 'all', label: 'All History' },
                    { id: 'custom', label: 'Custom Range' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setOptions((prev) => ({ ...prev, range: preset.id }))}
                    className={`min-h-[34px] whitespace-nowrap rounded-lg px-3 transition-colors ${
                      options.range === preset.id
                        ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                        : 'text-[#47554D] hover:text-[#101410] dark:text-[#C8D5CD] dark:hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {options.range === 'custom' && (
              <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#059669]/25 bg-[#DDF5D8]/30 p-3.5 dark:border-[#D9F56C]/25 dark:bg-[#15241C]">
                <label className="block font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                  From Date
                  <input
                    type="date"
                    value={options.startDate ?? ''}
                    max={options.endDate || state.todayDate}
                    onChange={(e) => setOptions((prev) => ({ ...prev, startDate: e.target.value }))}
                    className="font-mono-num mt-1 block min-h-[40px] rounded-xl border border-black/15 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#101B14]"
                  />
                </label>
                <label className="block font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                  To Date
                  <input
                    type="date"
                    value={options.endDate ?? ''}
                    max={state.todayDate}
                    onChange={(e) => setOptions((prev) => ({ ...prev, endDate: e.target.value }))}
                    className="font-mono-num mt-1 block min-h-[40px] rounded-xl border border-black/15 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#101B14]"
                  />
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setOptions((prev) => ({
                        ...prev,
                        startDate: state.todayDate,
                        endDate: state.todayDate,
                      }))
                    }
                    className="min-h-[38px] rounded-xl border border-black/12 bg-white px-3 font-semibold text-[#103B2C] dark:border-white/15 dark:bg-[#101B14] dark:text-[#D9F56C]"
                  >
                    Today Only
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOptions((prev) => ({
                        ...prev,
                        startDate: getDateDaysAgo(14),
                        endDate: state.todayDate,
                      }))
                    }
                    className="min-h-[38px] rounded-xl border border-black/12 bg-white px-3 font-semibold text-[#103B2C] dark:border-white/15 dark:bg-[#101B14] dark:text-[#D9F56C]"
                  >
                    Last 14 Days
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* 2. Pillar Charts Selection */}
          <section className="space-y-2.5 border-t border-black/8 pt-4 dark:border-white/10">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                <BarChart3 className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                <span>2. Pillar Charts &amp; Visual Trends</span>
              </h3>
              <span className="font-mono-num text-[#65736A] dark:text-[#A9B8AF]">
                {selectedChartCount} of 3 selected
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {(
                [
                  {
                    key: 'weeklyRhythmStepsSleep',
                    title: 'Weekly Rhythm',
                    detail: 'Check-ins, steps & nightly sleep trend',
                  },
                  {
                    key: 'hydration7DayArea',
                    title: 'Hydration 7-Day Trend',
                    detail: `Water intake vs ${state.waterGoalMl} ml goal`,
                  },
                  {
                    key: 'restSleepStages',
                    title: 'Rest & Sleep Stages',
                    detail: `${state.restLogs.length} sleep windows + Deep/REM/Light`,
                  },
                ] as const
              ).map((item) => {
                const active = charts[item.key];
                return (
                  <label
                    key={item.key}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 transition-colors ${
                      active
                        ? 'border-[#059669]/40 bg-[#DDF5D8]/35 dark:border-[#D9F56C]/35 dark:bg-[#173225]'
                        : 'border-black/10 bg-[#FAFAF6] dark:border-white/10 dark:bg-[#15241C]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() => toggleChart(item.key)}
                      className="mt-0.5 h-4 w-4 accent-[#059669]"
                    />
                    <div>
                      <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#65736A] dark:text-[#A9B8AF]">
                        {item.detail}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Journal & Activity Log Inclusions */}
          <section className="space-y-3 border-t border-black/8 pt-4 dark:border-white/10">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
              <BookHeart className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
              <span>3. Routine Logs &amp; Journal Inclusions</span>
            </h3>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(
                [
                  { key: 'includeHabits', label: 'Daily check-ins' },
                  { key: 'includeMove', label: `Move logs (${state.moveLogs.length})` },
                  { key: 'includeRest', label: `Rest logs (${state.restLogs.length})` },
                  { key: 'includeHydrate', label: 'Hydrate history' },
                  { key: 'includeFocus', label: `Focus blocks (${state.focusSessions.length})` },
                  { key: 'includeWearables', label: `Wearables (${state.wearableReadings.length})` },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-[#FAFAF6] px-3 font-medium dark:border-white/10 dark:bg-[#15241C]"
                >
                  <input
                    type="checkbox"
                    checked={options[item.key]}
                    onChange={() => toggleLogCategory(item.key)}
                    className="h-4 w-4 accent-[#059669]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            {/* Granular Journal Privacy Inclusions */}
            <div
              className={`rounded-2xl border p-3.5 transition-colors ${
                options.includePrivateJournal
                  ? 'border-amber-500/45 bg-amber-50/70 dark:border-amber-400/35 dark:bg-amber-950/25'
                  : 'border-black/10 bg-[#FAFAF6] dark:border-white/10 dark:bg-[#15241C]'
              }`}
            >
              <label className="flex cursor-pointer items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={options.includePrivateJournal}
                    onChange={() => toggleLogCategory('includePrivateJournal')}
                    className="h-4 w-4 accent-[#059669]"
                  />
                  <div>
                    <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">
                      Include Private Feel Journal ({state.feelEntries.length} entries)
                    </p>
                    <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">
                      Local-only personal entries remain excluded by default unless explicitly checked here.
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-amber-800 dark:text-amber-300">
                  {options.includePrivateJournal ? 'Included' : 'Excluded'}
                </span>
              </label>

              {options.includePrivateJournal && (
                <div className="mt-3 flex flex-wrap gap-3 border-t border-amber-500/20 pt-3">
                  <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-[#101410] dark:text-[#F2F6F3]">
                    <input
                      type="checkbox"
                      checked={journalSub.includeMood}
                      onChange={() => toggleJournalField('includeMood')}
                      className="h-4 w-4 accent-[#059669]"
                    />
                    <span>Mood labels</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-[#101410] dark:text-[#F2F6F3]">
                    <input
                      type="checkbox"
                      checked={journalSub.includeGratitude}
                      onChange={() => toggleJournalField('includeGratitude')}
                      className="h-4 w-4 accent-[#059669]"
                    />
                    <span>Gratitude notes</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-1.5 font-semibold text-[#101410] dark:text-[#F2F6F3]">
                    <input
                      type="checkbox"
                      checked={journalSub.includeReflections}
                      onChange={() => toggleJournalField('includeReflections')}
                      className="h-4 w-4 accent-[#059669]"
                    />
                    <span>Full reflection prose</span>
                  </label>
                </div>
              )}
            </div>
          </section>

          {/* 4. Automated Recurring Export Schedule */}
          <section className="space-y-3 border-t border-black/8 pt-4 dark:border-white/10">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
              <Repeat className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
              <span>4. Automated Recurring Export Schedule</span>
            </h3>
            <p className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
              Configure automated summary generation and download reminders.
            </p>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(
                [
                  { id: 'none', label: 'One-time only' },
                  { id: 'daily', label: 'Daily' },
                  { id: 'weekly', label: 'Weekly' },
                  { id: 'biweekly', label: 'Every 2 Weeks' },
                  { id: 'monthly', label: 'Monthly' },
                ] as const
              ).map((sched) => {
                const active = (options.recurringSchedule ?? 'none') === sched.id;
                return (
                  <button
                    key={sched.id}
                    type="button"
                    onClick={() => setOptions((prev) => ({ ...prev, recurringSchedule: sched.id }))}
                    className={`min-h-[42px] rounded-xl border px-2.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#059669] bg-[#103B2C] text-white dark:border-[#D9F56C] dark:bg-[#D9F56C] dark:text-[#101410]'
                        : 'border-black/10 bg-[#FAFAF6] text-[#47554D] dark:border-white/10 dark:bg-[#15241C] dark:text-[#C8D5CD]'
                    }`}
                  >
                    {sched.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Source & Keyword Refinement */}
          <section className="flex flex-col gap-2.5 border-t border-black/8 pt-4 dark:border-white/10 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#65736A]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={options.searchQuery ?? ''}
                onChange={(e) => setOptions((prev) => ({ ...prev, searchQuery: e.target.value }))}
                placeholder="Optional keyword, metric, or device filter..."
                aria-label="Filter report entries by keyword"
                className="min-h-[38px] w-full rounded-xl border border-black/12 bg-[#FAFAF6] pl-8 pr-3 text-xs dark:border-white/15 dark:bg-[#15241C]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-[#65736A]" aria-hidden="true" />
                <select
                  value={options.sourceFilter ?? 'all'}
                  onChange={(e) =>
                    setOptions((prev) => ({
                      ...prev,
                      sourceFilter: e.target.value as ReportExportOptions['sourceFilter'],
                    }))
                  }
                  aria-label="Filter export by source"
                  className="min-h-[38px] rounded-xl border border-black/12 bg-[#FAFAF6] px-2.5 text-xs font-semibold dark:border-white/15 dark:bg-[#15241C]"
                >
                  <option value="all">All Sources</option>
                  <option value="manual">Manual Logs</option>
                  <option value="wearable">Wearable Imports</option>
                </select>
              </div>

              {(options.sourceFilter !== 'all' || options.searchQuery || options.onlyCompleted) && (
                <button
                  type="button"
                  onClick={() =>
                    setOptions((prev) => ({
                      ...prev,
                      sourceFilter: 'all',
                      searchQuery: '',
                      onlyCompleted: false,
                    }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-black/12 px-2.5 font-semibold text-[#47554D] dark:border-white/15 dark:text-[#C8D5CD]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </section>

          {/* Summary Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAFAF6] px-4 py-3 dark:bg-[#15241C]">
            <div>
              <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">
                Ready to export <span className="font-mono-num">{previewRows.length}</span> records ({rangeLabel})
                {options.recurringSchedule && options.recurringSchedule !== 'none'
                  ? ` · Recurring: ${options.recurringSchedule}`
                  : ''}
              </p>
              <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">
                {state.userName} · {streakDays}d rhythm · {selectedChartCount} pillar chart(s) ·{' '}
                {options.includePrivateJournal ? 'Journal included' : 'Journal excluded'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Non-diagnostic export
            </span>
          </div>
        </div>

        {/* Sticky Modal Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-black/8 bg-[#FAFAF6] px-6 py-4 dark:border-white/10 dark:bg-[#0D1611]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-black/12 bg-white px-4 text-xs font-semibold text-[#47554D] dark:border-white/15 dark:bg-[#15241C] dark:text-[#C8D5CD]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onExportCsv(options);
              onClose();
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#103B2C]/30 bg-white px-4 text-xs font-semibold text-[#103B2C] hover:bg-black/5 dark:border-[#D9F56C]/35 dark:bg-[#15241C] dark:text-[#D9F56C]"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onExportPdf(options);
              onClose();
            }}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#103B2C] px-5 text-xs font-semibold text-white transition-transform active:scale-95 dark:bg-[#D9F56C] dark:text-[#101410]"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Export PDF Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
