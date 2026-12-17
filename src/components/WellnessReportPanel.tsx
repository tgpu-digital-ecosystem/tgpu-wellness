import React, { useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  Download,
  ShieldAlert,
  Printer,
  CalendarRange,
  Search,
  Filter,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { buildWellnessReportRows, ReportExportOptions } from '../hooks/useWellnessState';
import { WellnessState } from '../types';

interface WellnessReportPanelProps {
  state: WellnessState;
  streakDays: number;
  onExportCsv: (options: ReportExportOptions) => void;
  onExportPdf: (options: ReportExportOptions) => void;
  onExportJson: () => void;
  onOpenCustomModal?: () => void;
}

function getDateDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const WellnessReportPanel: React.FC<WellnessReportPanelProps> = ({
  state,
  streakDays,
  onExportCsv,
  onExportPdf,
  onExportJson,
  onOpenCustomModal,
}) => {
  const [options, setOptions] = useState<ReportExportOptions>({
    range: '30d',
    startDate: getDateDaysAgo(14),
    endDate: state.todayDate,
    sourceFilter: 'all',
    searchQuery: '',
    onlyCompleted: false,
    includeHabits: true,
    includeMove: true,
    includeRest: true,
    includeHydrate: true,
    includeFocus: true,
    includeWearables: true,
    includePrivateJournal: false,
  });
  const [lastExportNotice, setLastExportNotice] = useState<string | null>(null);

  const toggleOpt = (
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

  const previewRows = useMemo(() => buildWellnessReportRows(state, options), [state, options]);

  const hasAdvancedFilter =
    (options.sourceFilter && options.sourceFilter !== 'all') ||
    Boolean(options.searchQuery?.trim()) ||
    Boolean(options.onlyCompleted);

  const resetAdvancedFilters = () => {
    setOptions((prev) => ({
      ...prev,
      sourceFilter: 'all',
      searchQuery: '',
      onlyCompleted: false,
    }));
  };

  const rangeSummary =
    options.range === 'custom'
      ? `${options.startDate || 'Start'} → ${options.endDate || state.todayDate}`
      : options.range === '7d'
      ? 'Last 7 days'
      : options.range === '30d'
      ? 'Last 30 days'
      : 'All recorded history';

  return (
    <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
      <div className="flex flex-col justify-between gap-4 border-b border-black/8 pb-4 dark:border-white/10 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
            Export Wellness Logs (PDF, CSV &amp; JSON)
          </h2>
          <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Choose preset or custom date ranges and filter by category, source, or keyword before exporting.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {onOpenCustomModal && (
            <button
              type="button"
              onClick={onOpenCustomModal}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#103B2C] px-4 text-xs font-semibold text-white transition-transform active:scale-95 dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Customize Report Modal</span>
            </button>
          )}
          <div
            role="group"
            aria-label="Report date range selector"
            className="flex flex-wrap items-center gap-1 rounded-xl bg-black/5 p-1 text-xs font-semibold dark:bg-white/8"
          >
            {(
              [
                { id: '7d', label: '7 Days' },
                { id: '30d', label: '30 Days' },
                { id: 'all', label: 'All History' },
                { id: 'custom', label: 'Custom Range' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setOptions((prev) => ({ ...prev, range: r.id }))}
                className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 transition-colors ${
                  options.range === r.id
                    ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                    : 'text-[#47554D] hover:text-[#101410] dark:text-[#C8D5CD] dark:hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Custom Date Range Pickers */}
      {options.range === 'custom' && (
        <div className="no-print mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-[#059669]/25 bg-[#DDF5D8]/35 p-4 dark:border-[#D9F56C]/25 dark:bg-[#15241C]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#103B2C] dark:text-[#D9F56C] sm:mb-2.5">
            <CalendarRange className="h-4 w-4" aria-hidden="true" />
            <span>Custom Date Range:</span>
          </div>
          <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
            From Date
            <input
              type="date"
              value={options.startDate ?? ''}
              max={options.endDate || state.todayDate}
              onChange={(e) => setOptions((prev) => ({ ...prev, startDate: e.target.value }))}
              className="font-mono-num mt-1 block min-h-[42px] rounded-xl border border-black/15 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#101B14]"
            />
          </label>
          <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
            To Date
            <input
              type="date"
              value={options.endDate ?? ''}
              max={state.todayDate}
              onChange={(e) => setOptions((prev) => ({ ...prev, endDate: e.target.value }))}
              className="font-mono-num mt-1 block min-h-[42px] rounded-xl border border-black/15 bg-white px-3 text-sm dark:border-white/15 dark:bg-[#101B14]"
            />
          </label>
        </div>
      )}

      {/* Advanced Filtering Options (Search, Source, Completion) */}
      <div className="no-print mt-4 flex flex-col gap-3 rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 dark:border-white/10 dark:bg-[#15241C] lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#65736A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={options.searchQuery ?? ''}
              onChange={(e) => setOptions((prev) => ({ ...prev, searchQuery: e.target.value }))}
              placeholder="Filter logs by keyword, device, or note..."
              aria-label="Filter wellness logs"
              className="min-h-[40px] w-full rounded-xl border border-black/12 bg-white pl-9 pr-3 text-sm dark:border-white/15 dark:bg-[#101B14]"
            />
          </div>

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
              aria-label="Filter by source"
              className="min-h-[40px] rounded-xl border border-black/12 bg-white px-3 text-xs font-semibold dark:border-white/15 dark:bg-[#101B14]"
            >
              <option value="all">All Sources</option>
              <option value="manual">Manual Logs Only</option>
              <option value="wearable">Wearable Imports Only</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex min-h-[38px] cursor-pointer items-center gap-2 font-semibold text-[#47554D] dark:text-[#C8D5CD]">
            <input
              type="checkbox"
              checked={Boolean(options.onlyCompleted)}
              onChange={() =>
                setOptions((prev) => ({ ...prev, onlyCompleted: !prev.onlyCompleted }))
              }
              className="h-4 w-4 accent-[#059669]"
            />
            <span>Completed / Screen-free only</span>
          </label>

          {hasAdvancedFilter && (
            <button
              type="button"
              onClick={resetAdvancedFilters}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-black/12 bg-white px-2.5 text-xs font-semibold text-[#47554D] hover:bg-black/5 dark:border-white/15 dark:bg-[#101B14] dark:text-[#C8D5CD]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Selective category checkboxes */}
      <div className="no-print mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
        {(
          [
            { key: 'includeHabits', label: 'Daily check-ins' },
            { key: 'includeMove', label: `Move logs (${state.moveLogs.length})` },
            { key: 'includeRest', label: `Rest logs (${state.restLogs.length})` },
            { key: 'includeHydrate', label: 'Hydrate summary' },
            { key: 'includeFocus', label: `Focus sessions (${state.focusSessions.length})` },
            { key: 'includeWearables', label: `Wearable readings (${state.wearableReadings.length})` },
            { key: 'includePrivateJournal', label: `Private Feel journal (${state.feelEntries.length})` },
          ] as const
        ).map((item) => (
          <label
            key={item.key}
            className={`flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border px-3 ${
              item.key === 'includePrivateJournal' && options.includePrivateJournal
                ? 'border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25'
                : 'border-black/8 bg-[#FAFAF6] dark:border-white/10 dark:bg-[#15241C]'
            }`}
          >
            <input
              type="checkbox"
              checked={options[item.key]}
              onChange={() => toggleOpt(item.key)}
              className="h-4 w-4 accent-[#059669]"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {/* Tabular Report Preview */}
      <div className="mt-5 rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 text-xs dark:border-white/10 dark:bg-[#15241C]">
        <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-[#101410] dark:text-[#F2F6F3]">
          <span>
            {state.userName} · {streakDays}-day check-in rhythm ·{' '}
            <span className="font-mono-num">{previewRows.length}</span> entries ({rangeSummary})
          </span>
          <span className="text-[#059669] dark:text-[#D9F56C]">Non-diagnostic consumer summary</span>
        </div>
        <p className="mt-1 text-[#65736A] dark:text-[#A9B8AF]">
          Sources:{' '}
          {state.connectedDevices.length > 0
            ? state.connectedDevices.map((d) => d.name).join(', ')
            : 'Manual browser logs only'}{' '}
          · Prepared {new Date().toLocaleDateString()}
        </p>

        {previewRows.length > 0 ? (
          <div className="mt-3 max-h-48 overflow-auto rounded-xl border border-black/8 bg-white dark:border-white/10 dark:bg-[#101B14]">
            <table className="w-full border-collapse text-left text-[11px]">
              <thead className="border-b border-black/8 text-[#65736A] dark:border-white/10 dark:text-[#9FB0A6]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Date</th>
                  <th className="px-3 py-2 font-semibold">Category</th>
                  <th className="px-3 py-2 font-semibold">Entry</th>
                  <th className="px-3 py-2 font-semibold">Value</th>
                  <th className="px-3 py-2 font-semibold">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/6 dark:divide-white/8">
                {previewRows.slice(0, 10).map((row, idx) => (
                  <tr key={`${row.category}-${row.date}-${idx}`}>
                    <td className="font-mono-num whitespace-nowrap px-3 py-1.5 text-[#65736A] dark:text-[#9FB0A6]">
                      {row.date}
                    </td>
                    <td className="whitespace-nowrap px-3 py-1.5 font-semibold text-[#103B2C] dark:text-[#D9F56C]">
                      {row.category}
                    </td>
                    <td className="px-3 py-1.5 text-[#101410] dark:text-[#F2F6F3]">{row.metric}</td>
                    <td className="font-mono-num whitespace-nowrap px-3 py-1.5 text-[#101410] dark:text-[#F2F6F3]">
                      {row.value} {row.unit}
                    </td>
                    <td className="whitespace-nowrap px-3 py-1.5 text-[#65736A] dark:text-[#9FB0A6]">
                      {row.source}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-[#65736A] dark:text-[#9FB0A6]">
            No entries match this date range and filter combination yet.
          </p>
        )}
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
        <span>
          Consumer habit and wearable summaries are educational only and do not constitute clinical diagnosis.
        </span>
      </p>

      <div className="no-print mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            onExportPdf(options);
            setLastExportNotice(
              `Downloaded filtered PDF report (${previewRows.length} entries · ${rangeSummary}).`
            );
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#103B2C] px-5 text-xs font-semibold text-white transition-transform active:scale-95 dark:bg-[#D9F56C] dark:text-[#101410]"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>Download PDF Report</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onExportCsv(options);
            setLastExportNotice(
              `Downloaded filtered CSV spreadsheet (${previewRows.length} rows · ${rangeSummary}).`
            );
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 bg-white px-4 text-xs font-semibold text-[#101410] transition-transform active:scale-95 dark:border-white/15 dark:bg-[#15241C] dark:text-[#F2F6F3]"
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          <span>Download CSV</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onExportJson();
            setLastExportNotice('Downloaded full JSON backup.');
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 px-4 text-xs font-semibold text-[#101410] transition-transform active:scale-95 dark:border-white/15 dark:text-[#F2F6F3]"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>JSON Backup</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/15 px-4 text-xs font-semibold text-[#47554D] transition-transform active:scale-95 dark:border-white/15 dark:text-[#C8D5CD]"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          <span>Print View</span>
        </button>
      </div>

      {lastExportNotice && (
        <p className="no-print mt-3 text-xs font-medium text-[#059669] dark:text-[#D9F56C]">
          {lastExportNotice}
        </p>
      )}
    </div>
  );
};
