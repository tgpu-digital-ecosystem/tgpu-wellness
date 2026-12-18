import { useCallback, useEffect, useMemo, useState } from 'react';
import { HABIT_PACKS } from '../data/habitPacks';
import {
  AssignmentTask,
  ConnectedDeviceRecord,
  DailyHabitItem,
  FeelJournalEntry,
  HealthcareConsentState,
  MoveEntry,
  NotificationPillarSchedule,
  PillarId,
  RestEntry,
  SyncConflictPolicy,
  SyncConflictRecord,
  SyncLogEntry,
  WearableReading,
  WellnessMode,
  WellnessState,
} from '../types';

const STORAGE_KEY = 'tgpu_wellness_v2_state';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOffsetIso(daysBack: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysBack);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function computeConsecutiveDays(dates: string[], todayIso: string): number {
  const unique = new Set(dates);
  if (unique.size === 0) return 0;

  let count = 0;
  // Count backwards starting from today if present, otherwise from yesterday
  let cursorOffset = unique.has(todayIso) ? 0 : 1;
  while (cursorOffset < 365) {
    const iso = getOffsetIso(cursorOffset);
    if (unique.has(iso)) {
      count += 1;
      cursorOffset += 1;
    } else {
      break;
    }
  }
  return count;
}

export type RecurringScheduleOption = 'none' | 'daily' | 'weekly' | 'biweekly' | 'monthly';

export interface PillarChartExportSelection {
  weeklyRhythmStepsSleep: boolean;
  hydration7DayArea: boolean;
  restSleepStages: boolean;
}

export interface JournalExportSelection {
  includeMood: boolean;
  includeGratitude: boolean;
  includeReflections: boolean;
}

export interface ReportExportOptions {
  range: '7d' | '30d' | 'all' | 'custom';
  startDate?: string;
  endDate?: string;
  sourceFilter?: 'all' | 'manual' | 'wearable';
  searchQuery?: string;
  onlyCompleted?: boolean;
  includeHabits: boolean;
  includeMove: boolean;
  includeRest: boolean;
  includeHydrate: boolean;
  includeFocus: boolean;
  includeWearables: boolean;
  includePrivateJournal: boolean;
  pillarCharts?: PillarChartExportSelection;
  journalInclusions?: JournalExportSelection;
  recurringSchedule?: RecurringScheduleOption;
}

export interface WellnessReportRow {
  category: string;
  date: string;
  metric: string;
  value: string;
  unit: string;
  source: string;
  notes: string;
}

export function buildWellnessReportRows(
  state: WellnessState,
  options: ReportExportOptions
): WellnessReportRow[] {
  let startBound =
    options.range === '7d'
      ? getOffsetIso(7)
      : options.range === '30d'
      ? getOffsetIso(30)
      : '0000-00-00';
  let endBound = '9999-12-31';

  if (options.range === 'custom') {
    const rawStart = options.startDate?.trim() || '0000-00-00';
    const rawEnd = options.endDate?.trim() || '9999-12-31';
    if (rawStart <= rawEnd) {
      startBound = rawStart;
      endBound = rawEnd;
    } else {
      startBound = rawEnd;
      endBound = rawStart;
    }
  }

  const inRange = (dateStr: string) => {
    const day = dateStr.slice(0, 10);
    return day >= startBound && day <= endBound;
  };
  const rows: WellnessReportRow[] = [];

  if (options.includeHabits && inRange(state.todayDate)) {
    for (const h of state.habits) {
      rows.push({
        category: 'DailyHabit',
        date: state.todayDate,
        metric: h.title,
        value: h.paused ? 'Paused' : h.completed ? 'Completed' : 'Pending',
        unit: 'routine',
        source: 'Local Check-In',
        notes: h.goalLabel,
      });
    }
  }

  if (options.includeMove) {
    for (const m of state.moveLogs.filter((l) => inRange(l.date))) {
      rows.push({
        category: 'Move',
        date: m.date,
        metric: m.label,
        value: String(m.minutes),
        unit: 'minutes',
        source: m.source ?? 'Manual entry',
        notes: m.type,
      });
    }
  }

  if (options.includeRest) {
    for (const r of state.restLogs.filter((l) => inRange(l.date))) {
      const stagesNote = r.sleepStages
        ? `Deep ${r.sleepStages.deepMinutes}m, REM ${r.sleepStages.remMinutes}m, Light ${r.sleepStages.lightMinutes}m`
        : '';
      const combinedNotes = [stagesNote, r.qualityNote].filter(Boolean).join(' | ');
      rows.push({
        category: 'Rest',
        date: r.date,
        metric: `${r.bedTime} -> ${r.wakeTime}`,
        value: r.screenFreeWindDown ? 'Screen-free' : 'Standard',
        unit: 'sleep-window',
        source: r.source ?? 'Manual entry',
        notes: combinedNotes,
      });
    }
  }

  if (options.includeHydrate) {
    const historyDates = Object.keys(state.waterHistory || {})
      .filter((d) => inRange(d) && d !== state.todayDate)
      .sort((a, b) => b.localeCompare(a));

    if (inRange(state.todayDate)) {
      rows.push({
        category: 'Hydrate',
        date: state.todayDate,
        metric: 'Water intake',
        value: state.fluidRestrictionMode ? 'Fluid Restriction' : String(state.waterMl),
        unit: state.fluidRestrictionMode ? 'paused' : 'ml',
        source: 'Manual entry',
        notes: `Goal: ${state.waterGoalMl} ml`,
      });
    }

    for (const d of historyDates) {
      const val = Number(state.waterHistory[d] ?? 0);
      if (val > 0) {
        rows.push({
          category: 'Hydrate',
          date: d,
          metric: 'Water intake',
          value: String(val),
          unit: 'ml',
          source: 'Daily log',
          notes: `Goal: ${state.waterGoalMl} ml`,
        });
      }
    }
  }

  if (options.includeFocus) {
    for (const f of state.focusSessions.filter((s) => inRange(s.date))) {
      rows.push({
        category: 'Focus',
        date: f.date,
        metric: f.label,
        value: String(f.minutes),
        unit: 'minutes',
        source: 'Pomodoro Timer',
        notes: '',
      });
    }
  }

  if (options.includeWearables) {
    for (const w of state.wearableReadings.filter((r) => inRange(r.recordedAt))) {
      rows.push({
        category: 'Wearable (Non-Diagnostic)',
        date: w.recordedAt.slice(0, 10),
        metric: w.metric,
        value: String(w.value),
        unit: w.unit,
        source: w.deviceName,
        notes: `Imported ${w.importedAt.slice(0, 10)}`,
      });
    }
  }

  if (options.includePrivateJournal) {
    const jMood = options.journalInclusions?.includeMood ?? true;
    const jGrat = options.journalInclusions?.includeGratitude ?? true;
    const jRefl = options.journalInclusions?.includeReflections ?? true;
    for (const j of state.feelEntries.filter((f) => inRange(f.createdAt))) {
      rows.push({
        category: 'PrivateFeelJournal',
        date: j.createdAt.slice(0, 10),
        metric: jMood ? j.mood : 'Mood withheld',
        value: jGrat ? j.gratitude : '(Gratitude excluded)',
        unit: 'self-reflection',
        source: 'Local Device Only',
        notes: jRefl ? j.reflection : '(Reflection excluded)',
      });
    }
  }

  if (options.pillarCharts?.weeklyRhythmStepsSleep) {
    for (let offset = 6; offset >= 0; offset--) {
      const iso = getOffsetIso(offset);
      if (!inRange(iso)) continue;
      const stepReading = state.wearableReadings
        .filter((r) => r.metric === 'steps' && r.recordedAt.slice(0, 10) === iso)
        .reduce((max, r) => Math.max(max, r.value), 0);
      const sleepReading = state.wearableReadings.find(
        (r) => r.metric === 'sleep_minutes' && r.recordedAt.slice(0, 10) === iso
      );
      const restLog = state.restLogs.find((r) => r.date === iso);
      const checkIns = state.weeklyBalance[6 - offset] ?? 0;
      const sleepNote = sleepReading
        ? `${(sleepReading.value / 60).toFixed(1)}h wearable sleep`
        : restLog
        ? `${restLog.bedTime}->${restLog.wakeTime} logged`
        : 'No sleep logged';
      rows.push({
        category: 'Chart:WeeklyRhythm',
        date: iso,
        metric: 'Weekly Rhythm (Check-Ins & Steps)',
        value: `${checkIns}/4 habits${stepReading > 0 ? ` | ${stepReading} steps` : ''}`,
        unit: 'trend',
        source: stepReading > 0 || sleepReading ? 'Manual + Wearable' : 'Daily log',
        notes: sleepNote,
      });
    }
  }

  if (options.pillarCharts?.hydration7DayArea) {
    for (let offset = 6; offset >= 0; offset--) {
      const iso = getOffsetIso(offset);
      if (!inRange(iso)) continue;
      const ml = iso === state.todayDate ? state.waterMl : Number(state.waterHistory?.[iso] ?? 0);
      const pct = state.waterGoalMl > 0 ? Math.round((ml / state.waterGoalMl) * 100) : 0;
      rows.push({
        category: 'Chart:Hydration7Day',
        date: iso,
        metric: '7-Day Hydration Trend',
        value: String(ml),
        unit: 'ml',
        source: 'Daily log',
        notes: `${pct}% of ${state.waterGoalMl} ml target`,
      });
    }
  }

  if (options.pillarCharts?.restSleepStages) {
    for (let offset = 6; offset >= 0; offset--) {
      const iso = getOffsetIso(offset);
      if (!inRange(iso)) continue;
      const restLog = state.restLogs.find((r) => r.date === iso);
      const wearableSleep = state.wearableReadings.find(
        (r) => r.metric === 'sleep_minutes' && r.recordedAt.slice(0, 10) === iso
      );
      if (!restLog && !wearableSleep) continue;
      const stages = restLog?.sleepStages
        ? `Deep ${restLog.sleepStages.deepMinutes}m, REM ${restLog.sleepStages.remMinutes}m, Light ${restLog.sleepStages.lightMinutes}m`
        : 'Unstaged sleep window';
      const val = restLog
        ? `${restLog.bedTime} -> ${restLog.wakeTime}`
        : `${((wearableSleep?.value ?? 0) / 60).toFixed(1)} hrs`;
      rows.push({
        category: 'Chart:SleepStages',
        date: iso,
        metric: '7-Day Sleep & Stage Breakdown',
        value: val,
        unit: 'sleep-chart',
        source: restLog ? restLog.source ?? 'Manual entry' : wearableSleep?.deviceName ?? 'Wearable',
        notes: stages,
      });
    }
  }

  const q = (options.searchQuery ?? '').trim().toLowerCase();
  const srcFilter = options.sourceFilter ?? 'all';
  const onlyDone = Boolean(options.onlyCompleted);

  return rows.filter((row) => {
    if (onlyDone) {
      if (row.category === 'DailyHabit' && row.value !== 'Completed') return false;
      if (row.category === 'Rest' && row.value !== 'Screen-free') return false;
    }
    if (srcFilter === 'manual') {
      const isManual =
        row.source === 'Manual entry' ||
        row.source === 'Local Check-In' ||
        row.source === 'Daily log' ||
        row.source === 'Pomodoro Timer' ||
        row.source === 'Local Device Only' ||
        row.source === 'Manual + Wearable';
      if (!isManual) return false;
    } else if (srcFilter === 'wearable') {
      const isManualOnly =
        row.source === 'Manual entry' ||
        row.source === 'Local Check-In' ||
        row.source === 'Daily log' ||
        row.source === 'Pomodoro Timer' ||
        row.source === 'Local Device Only';
      if (isManualOnly) return false;
    }
    if (q) {
      const haystack = `${row.category} ${row.metric} ${row.value} ${row.unit} ${row.source} ${row.notes}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

function buildAsciiBar(ratio: number, width = 12): string {
  const clamped = Math.max(0, Math.min(1, ratio));
  const filled = Math.round(clamped * width);
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}]`;
}

function sanitizePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapPdfLines(rawLines: string[], maxChars = 88): string[] {
  const out: string[] = [];
  for (const raw of rawLines) {
    const clean = sanitizePdfText(raw);
    if (clean.length <= maxChars) {
      out.push(clean);
      continue;
    }
    let remaining = clean;
    while (remaining.length > maxChars) {
      let splitIdx = remaining.lastIndexOf(' ', maxChars);
      if (splitIdx < 24) splitIdx = maxChars;
      out.push(remaining.slice(0, splitIdx));
      remaining = `  ${remaining.slice(splitIdx).trimStart()}`;
    }
    if (remaining.trim()) out.push(remaining);
  }
  return out;
}

function generateSimplePdfBytes(lines: string[]): Uint8Array {
  const wrappedLines = wrapPdfLines(lines, 88);
  const maxLinesPerPage = 44;
  const pages: string[][] = [];
  for (let i = 0; i < wrappedLines.length; i += maxLinesPerPage) {
    pages.push(wrappedLines.slice(i, i + maxLinesPerPage));
  }
  if (pages.length === 0) pages.push(['TGPU Wellness Log Report']);

  const encoder = new TextEncoder();
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  const pageObjNums: number[] = [];
  const nextObjStart = 4;

  pages.forEach((_, idx) => {
    pageObjNums.push(nextObjStart + idx * 2);
  });

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n'
  );

  pages.forEach((pageLines, idx) => {
    const pageNum = nextObjStart + idx * 2;
    const contentNum = pageNum + 1;
    const streamCommands: string[] = ['BT', '/F1 10 Tf', '48 756 Td', '15 TL'];
    pageLines.forEach((line, lineIdx) => {
      if (lineIdx === 0) {
        streamCommands.push(`(${line}) Tj`);
      } else {
        streamCommands.push(`T* (${line}) Tj`);
      }
    });
    streamCommands.push('ET');
    const streamStr = streamCommands.join('\n');
    const streamBytesLen = encoder.encode(streamStr).length;

    objects.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentNum} 0 obj\n<< /Length ${streamBytesLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }
  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return encoder.encode(pdf);
}

export function createDefaultState(): WellnessState {
  const today = getTodayIso();
  return {
    userName: 'Student',
    mode: 'student',
    selectedPriorities: ['move', 'rest', 'hydrate', 'focus'],
    todayDate: today,
    checkInDates: [getOffsetIso(2), getOffsetIso(1)],
    habits: [
      {
        id: 'move',
        title: 'Move',
        goalLabel: '15 min gentle stretch or walk',
        completed: false,
        paused: false,
        reminderEnabled: true,
      },
      {
        id: 'rest',
        title: 'Rest',
        goalLabel: '15 min screen-free wind-down',
        completed: false,
        paused: false,
        reminderEnabled: true,
      },
      {
        id: 'hydrate',
        title: 'Hydrate',
        goalLabel: '1,750 ml steady sips today',
        completed: false,
        paused: false,
        reminderEnabled: true,
      },
      {
        id: 'focus',
        title: 'Focus',
        goalLabel: '2 x 25 min calm study blocks',
        completed: false,
        paused: false,
        reminderEnabled: true,
      },
    ],
    weeklyBalance: [2, 3, 2, 4, 3, 3, 0],
    waterMl: 750,
    waterGoalMl: 1750,
    waterContainerMl: 250,
    waterUnit: 'ml',
    waterHistory: { [today]: 750 },
    fluidRestrictionMode: false,
    moveGoalMinutes: 20,
    moveLogs: [
      {
        id: 'seed-move-1',
        date: today,
        type: 'stretch',
        label: 'Morning shoulder & neck release',
        minutes: 8,
        source: 'Manual entry',
      },
    ],
    restBedTarget: '23:00',
    restWakeTarget: '06:30',
    restLogs: [],
    focusPresetMinutes: 25,
    focusSessions: [],
    assignments: [
      {
        id: 'task-1',
        title: 'Review lecture summary notes',
        course: 'Core Module',
        dueLabel: 'Today · 25m block',
        completed: false,
      },
      {
        id: 'task-2',
        title: 'Outline weekly reading reflections',
        course: 'Seminar',
        dueLabel: 'Thu · 50m block',
        completed: false,
      },
    ],
    feelEntries: [],
    bookmarkedArticleIds: ['evening-winddown-students'],
    readArticleIds: [],
    sakinahCompletedIds: [],
    reminders: {
      hydrate: true,
      focusBreak: true,
      bedtimeWindDown: true,
    },
    notificationSchedules: {
      move: {
        enabled: true,
        timeOfDay: '11:00',
        intervalMinutes: 120,
        label: 'Time for a 5-minute stretch or gentle walk',
      },
      rest: {
        enabled: true,
        timeOfDay: '22:30',
        intervalMinutes: 1440,
        label: 'Screen-free wind-down starts in 30 minutes',
      },
      hydrate: {
        enabled: true,
        timeOfDay: '09:30',
        intervalMinutes: 90,
        label: 'Take a calm sip of water (250 ml)',
      },
    },
    connectedDevices: [],
    wearableReadings: [],
    syncLogs: [],
    syncConflictPolicy: 'prefer-primary',
    syncConflicts: [],
    healthcareConsent: {
      linkedAccountEmail: null,
      consentGranted: false,
      consentGrantedAt: null,
      shareMoveSummary: true,
      shareRestSummary: true,
      shareHydrateSummary: false,
      shareWearableObservations: false,
    },
    activeHabitPackId: null,
    audioEnabled: true,
    chimeVolume: 0.8,
  };
}

function loadState(): WellnessState {
  const fallback = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<WellnessState>;
    const today = getTodayIso();
    const merged: WellnessState = {
      ...fallback,
      ...parsed,
      habits: Array.isArray(parsed.habits) && parsed.habits.length === 4 ? parsed.habits : fallback.habits,
      checkInDates: Array.isArray(parsed.checkInDates) ? parsed.checkInDates : fallback.checkInDates,
      reminders: { ...fallback.reminders, ...(parsed.reminders ?? {}) },
      notificationSchedules: {
        move: { ...fallback.notificationSchedules.move, ...(parsed.notificationSchedules?.move ?? {}) },
        rest: { ...fallback.notificationSchedules.rest, ...(parsed.notificationSchedules?.rest ?? {}) },
        hydrate: {
          ...fallback.notificationSchedules.hydrate,
          ...(parsed.notificationSchedules?.hydrate ?? {}),
        },
      },
      connectedDevices: Array.isArray(parsed.connectedDevices) ? parsed.connectedDevices : [],
      wearableReadings: Array.isArray(parsed.wearableReadings) ? parsed.wearableReadings : [],
      syncLogs: Array.isArray(parsed.syncLogs) ? parsed.syncLogs : [],
      syncConflictPolicy: parsed.syncConflictPolicy ?? fallback.syncConflictPolicy,
      syncConflicts: Array.isArray(parsed.syncConflicts) ? parsed.syncConflicts : [],
      waterHistory:
        parsed.waterHistory && typeof parsed.waterHistory === 'object'
          ? parsed.waterHistory
          : { [today]: typeof parsed.waterMl === 'number' ? parsed.waterMl : fallback.waterMl },
      healthcareConsent: {
        ...fallback.healthcareConsent,
        ...(parsed.healthcareConsent ?? {}),
      },
    };
    if (merged.todayDate !== today) {
      merged.waterHistory = {
        ...merged.waterHistory,
        [merged.todayDate]: merged.waterMl,
        [today]: 0,
      };
      merged.todayDate = today;
      merged.habits = merged.habits.map((h) => ({ ...h, completed: false }));
      merged.waterMl = 0;
      const completedYesterday = merged.weeklyBalance[6] ?? 0;
      merged.weeklyBalance = [...merged.weeklyBalance.slice(1), completedYesterday];
      merged.weeklyBalance[6] = 0;
    }
    return merged;
  } catch {
    return fallback;
  }
}

function csvEscape(val: string | number | boolean): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function useWellnessState() {
  const [state, setState] = useState<WellnessState>(loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const consecutiveStreakDays = useMemo(
    () => computeConsecutiveDays(state.checkInDates, state.todayDate),
    [state.checkInDates, state.todayDate]
  );

  const syncWeeklyAndStreak = (habits: DailyHabitItem[], prev: WellnessState) => {
    const completedCount = habits.filter((h) => !h.paused && h.completed).length;
    const nextBalance = [...prev.weeklyBalance];
    nextBalance[6] = completedCount;

    const datesSet = new Set(prev.checkInDates);
    if (completedCount > 0) {
      datesSet.add(prev.todayDate);
    } else {
      datesSet.delete(prev.todayDate);
    }
    return {
      weeklyBalance: nextBalance,
      checkInDates: Array.from(datesSet).sort(),
    };
  };

  const toggleHabit = useCallback((id: DailyHabitItem['id']) => {
    setState((prev) => {
      const nextHabits = prev.habits.map((h) =>
        h.id === id ? { ...h, completed: !h.completed, paused: false } : h
      );
      return {
        ...prev,
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
  }, []);

  const togglePauseHabit = useCallback((id: DailyHabitItem['id']) => {
    setState((prev) => {
      const nextHabits = prev.habits.map((h) =>
        h.id === id ? { ...h, paused: !h.paused } : h
      );
      return {
        ...prev,
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
  }, []);

  const reorderHabit = useCallback((id: DailyHabitItem['id'], direction: 'up' | 'down') => {
    setState((prev) => {
      const idx = prev.habits.findIndex((h) => h.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.habits.length) return prev;
      const copy = [...prev.habits];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return { ...prev, habits: copy };
    });
  }, []);

  const resetTodayHabits = useCallback(() => {
    setState((prev) => {
      const nextHabits = prev.habits.map((h) => ({ ...h, completed: false }));
      return {
        ...prev,
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
  }, []);

  const applyHabitPack = useCallback((packId: string) => {
    const pack = HABIT_PACKS.find((p) => p.id === packId);
    if (!pack) return null;
    setState((prev) => {
      const existingById = new Map(prev.habits.map((h) => [h.id, h]));
      const nextHabits: DailyHabitItem[] = pack.habits.map((ph) => {
        const existing = existingById.get(ph.id);
        return {
          id: ph.id,
          title:
            existing?.title ??
            ph.id.charAt(0).toUpperCase() + ph.id.slice(1),
          goalLabel: ph.goalLabel,
          completed: existing?.completed ?? false,
          paused: false,
          reminderEnabled: existing?.reminderEnabled ?? true,
        };
      });
      return {
        ...prev,
        mode: pack.suggestedMode,
        activeHabitPackId: pack.id,
        waterGoalMl: pack.targets.waterGoalMl,
        moveGoalMinutes: pack.targets.moveGoalMinutes,
        focusPresetMinutes: pack.targets.focusPresetMinutes,
        restBedTarget: pack.targets.restBedTarget,
        restWakeTarget: pack.targets.restWakeTarget,
        fluidRestrictionMode: false,
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
    return pack;
  }, []);

  const addWater = useCallback((deltaMl: number) => {
    setState((prev) => {
      const nextMl = Math.max(0, prev.waterMl + deltaMl);
      const reachedGoal = !prev.fluidRestrictionMode && nextMl >= prev.waterGoalMl;
      const nextHabits = reachedGoal
        ? prev.habits.map((h) => (h.id === 'hydrate' ? { ...h, completed: true } : h))
        : prev.habits;
      return {
        ...prev,
        waterMl: nextMl,
        waterHistory: {
          ...prev.waterHistory,
          [prev.todayDate]: nextMl,
        },
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
  }, []);

  const setWaterGoal = useCallback((waterGoalMl: number) => {
    setState((prev) => ({ ...prev, waterGoalMl: Math.max(250, Math.min(4000, waterGoalMl)) }));
  }, []);

  const setWaterContainer = useCallback((waterContainerMl: number) => {
    setState((prev) => ({ ...prev, waterContainerMl: Math.max(100, Math.min(1000, waterContainerMl)) }));
  }, []);

  const toggleWaterUnit = useCallback(() => {
    setState((prev) => ({ ...prev, waterUnit: prev.waterUnit === 'ml' ? 'cups' : 'ml' }));
  }, []);

  const toggleFluidRestriction = useCallback(() => {
    setState((prev) => ({
      ...prev,
      fluidRestrictionMode: !prev.fluidRestrictionMode,
      habits: prev.habits.map((h) =>
        h.id === 'hydrate' ? { ...h, paused: !prev.fluidRestrictionMode } : h
      ),
    }));
  }, []);

  const addMoveLog = useCallback((type: MoveEntry['type'], label: string, minutes: number, source = 'Manual entry') => {
    const entry: MoveEntry = {
      id: `mv-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      date: getTodayIso(),
      type,
      label: label.trim() || 'Gentle movement',
      minutes: Math.max(1, Math.min(240, minutes)),
      source,
    };
    setState((prev) => {
      const logs = [entry, ...prev.moveLogs];
      const todayMinutes = logs
        .filter((l) => l.date === prev.todayDate)
        .reduce((sum, l) => sum + l.minutes, 0);
      const nextHabits =
        todayMinutes >= prev.moveGoalMinutes
          ? prev.habits.map((h) => (h.id === 'move' ? { ...h, completed: true } : h))
          : prev.habits;
      return {
        ...prev,
        moveLogs: logs.slice(0, 60),
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
  }, []);

  const setMoveGoalMinutes = useCallback((moveGoalMinutes: number) => {
    setState((prev) => ({ ...prev, moveGoalMinutes: Math.max(5, Math.min(120, moveGoalMinutes)) }));
  }, []);

  const addRestLog = useCallback(
    (
      bedTime: string,
      wakeTime: string,
      screenFreeWindDown: boolean,
      qualityNote: string,
      source = 'Manual entry',
      sleepStages?: RestEntry['sleepStages']
    ) => {
      const entry: RestEntry = {
        id: `rst-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
        date: getTodayIso(),
        bedTime,
        wakeTime,
        screenFreeWindDown,
        qualityNote: qualityNote.trim(),
        source,
        ...(sleepStages ? { sleepStages } : {}),
      };
      setState((prev) => {
        const nextHabits = prev.habits.map((h) => (h.id === 'rest' ? { ...h, completed: true } : h));
        return {
          ...prev,
          restLogs: [entry, ...prev.restLogs].slice(0, 40),
          habits: nextHabits,
          ...syncWeeklyAndStreak(nextHabits, prev),
        };
      });
    },
    []
  );

  const setRestTargets = useCallback((restBedTarget: string, restWakeTarget: string) => {
    setState((prev) => ({ ...prev, restBedTarget, restWakeTarget }));
  }, []);

  const addFocusSession = useCallback((minutes: number, label: string) => {
    const entry = {
      id: `foc-${Date.now()}`,
      date: getTodayIso(),
      minutes,
      label: label.trim() || 'Study focus block',
    };
    setState((prev) => {
      const nextHabits = prev.habits.map((h) => (h.id === 'focus' ? { ...h, completed: true } : h));
      return {
        ...prev,
        focusSessions: [entry, ...prev.focusSessions].slice(0, 40),
        habits: nextHabits,
        ...syncWeeklyAndStreak(nextHabits, prev),
      };
    });
  }, []);

  const setFocusPresetMinutes = useCallback((focusPresetMinutes: number) => {
    setState((prev) => ({ ...prev, focusPresetMinutes }));
  }, []);

  const addAssignment = useCallback((title: string, course: string, dueLabel: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const item: AssignmentTask = {
      id: `task-${Date.now()}`,
      title: trimmed,
      course: course.trim() || 'General',
      dueLabel: dueLabel.trim() || 'This week',
      completed: false,
    };
    setState((prev) => ({ ...prev, assignments: [item, ...prev.assignments] }));
  }, []);

  const toggleAssignment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) => (a.id === id ? { ...a, completed: !a.completed } : a)),
    }));
  }, []);

  const deleteAssignment = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.filter((a) => a.id !== id),
    }));
  }, []);

  const addFeelEntry = useCallback(
    (mood: FeelJournalEntry['mood'], gratitude: string, reflection: string) => {
      const entry: FeelJournalEntry = {
        id: `feel-${Date.now()}`,
        createdAt: new Date().toISOString(),
        mood,
        gratitude: gratitude.trim(),
        reflection: reflection.trim(),
      };
      setState((prev) => ({
        ...prev,
        feelEntries: [entry, ...prev.feelEntries].slice(0, 60),
      }));
    },
    []
  );

  const deleteFeelEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      feelEntries: prev.feelEntries.filter((f) => f.id !== id),
    }));
  }, []);

  const toggleBookmark = useCallback((articleId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedArticleIds.includes(articleId);
      return {
        ...prev,
        bookmarkedArticleIds: exists
          ? prev.bookmarkedArticleIds.filter((x) => x !== articleId)
          : [...prev.bookmarkedArticleIds, articleId],
      };
    });
  }, []);

  const markArticleRead = useCallback((articleId: string) => {
    setState((prev) => ({
      ...prev,
      readArticleIds: prev.readArticleIds.includes(articleId)
        ? prev.readArticleIds
        : [...prev.readArticleIds, articleId],
    }));
  }, []);

  const toggleSakinahComplete = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.sakinahCompletedIds.includes(id);
      return {
        ...prev,
        sakinahCompletedIds: exists
          ? prev.sakinahCompletedIds.filter((x) => x !== id)
          : [...prev.sakinahCompletedIds, id],
      };
    });
  }, []);

  const setMode = useCallback((mode: WellnessMode) => {
    setState((prev) => ({ ...prev, mode }));
  }, []);

  const setUserName = useCallback((userName: string) => {
    setState((prev) => ({ ...prev, userName: userName.trim() || 'Friend' }));
  }, []);

  const togglePriority = useCallback((pillar: PillarId) => {
    setState((prev) => {
      const exists = prev.selectedPriorities.includes(pillar);
      return {
        ...prev,
        selectedPriorities: exists
          ? prev.selectedPriorities.filter((p) => p !== pillar)
          : [...prev.selectedPriorities, pillar],
      };
    });
  }, []);

  const toggleReminder = useCallback((key: keyof WellnessState['reminders']) => {
    setState((prev) => ({
      ...prev,
      reminders: { ...prev.reminders, [key]: !prev.reminders[key] },
    }));
  }, []);

  // === WELLNESS CONNECT: Devices, Readings, Deduplication & Consent ===
  const registerConnectedDevice = useCallback((device: ConnectedDeviceRecord) => {
    setState((prev) => {
      const exists = prev.connectedDevices.some((d) => d.id === device.id);
      const makePrimary = prev.connectedDevices.length === 0 ? true : device.isPrimary;
      const updatedDevices = exists
        ? prev.connectedDevices.map((d) => (d.id === device.id ? { ...device, isPrimary: makePrimary } : d))
        : [
            ...prev.connectedDevices.map((d) => (makePrimary ? { ...d, isPrimary: false } : d)),
            { ...device, isPrimary: makePrimary },
          ];
      const log: SyncLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        deviceName: device.name,
        action: exists ? 'synced' : 'connected',
        detail: exists ? 'Updated device sync timestamp' : `Connected via ${device.transport}`,
      };
      return {
        ...prev,
        connectedDevices: updatedDevices,
        syncLogs: [log, ...prev.syncLogs].slice(0, 50),
      };
    });
  }, []);

  const addWearableReadings = useCallback((incoming: WearableReading[]) => {
    if (incoming.length === 0) return { added: 0, deduplicated: 0 };
    let addedCount = 0;
    let dupCount = 0;

    setState((prev) => {
      const seenKeys = new Set(
        prev.wearableReadings.map((r) => `${r.deviceId}|${r.metric}|${r.recordedAt}`)
      );
      const primaryDeviceId = prev.connectedDevices.find((d) => d.isPrimary)?.id;
      const fresh: WearableReading[] = [];
      const newConflicts: SyncConflictRecord[] = [];
      const conflictNotes: string[] = [];
      let nextReadings = [...prev.wearableReadings];

      for (const r of incoming) {
        const key = `${r.deviceId}|${r.metric}|${r.recordedAt}`;
        if (seenKeys.has(key)) {
          dupCount += 1;
          continue;
        }

        const day = r.recordedAt.slice(0, 10);
        const overlapping =
          r.metric !== 'battery_percent'
            ? nextReadings.find(
                (ex) =>
                  ex.metric === r.metric &&
                  ex.recordedAt.slice(0, 10) === day &&
                  ex.deviceId !== r.deviceId &&
                  ex.value !== r.value
              )
            : undefined;

        if (overlapping) {
          const policy = prev.syncConflictPolicy;
          const nowIso = new Date().toISOString();
          if (policy === 'manual-review') {
            newConflicts.push({
              id: `conf-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
              detectedAt: nowIso,
              metric: r.metric,
              day,
              existingSource: overlapping.deviceName,
              existingValue: overlapping.value,
              existingUnit: overlapping.unit,
              existingRecordedAt: overlapping.recordedAt,
              incomingDeviceId: r.deviceId,
              incomingSource: r.deviceName,
              incomingValue: r.value,
              incomingUnit: r.unit,
              incomingRecordedAt: r.recordedAt,
              status: 'unresolved',
            });
            conflictNotes.push(`${r.metric} (${day}) queued for manual review`);
            seenKeys.add(key);
            continue;
          } else if (policy === 'prefer-primary') {
            const incomingIsPrimary = primaryDeviceId === r.deviceId;
            const existingIsPrimary = primaryDeviceId === overlapping.deviceId;
            if (existingIsPrimary && !incomingIsPrimary) {
              newConflicts.push({
                id: `conf-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
                detectedAt: nowIso,
                metric: r.metric,
                day,
                existingSource: overlapping.deviceName,
                existingValue: overlapping.value,
                existingUnit: overlapping.unit,
                existingRecordedAt: overlapping.recordedAt,
                incomingDeviceId: r.deviceId,
                incomingSource: r.deviceName,
                incomingValue: r.value,
                incomingUnit: r.unit,
                incomingRecordedAt: r.recordedAt,
                status: 'resolved',
                resolution: 'kept-existing',
                resolvedAt: nowIso,
              });
              conflictNotes.push(`Kept primary device (${overlapping.deviceName}) for ${r.metric}`);
              dupCount += 1;
              continue;
            } else {
              nextReadings = nextReadings.filter((x) => x.id !== overlapping.id);
              newConflicts.push({
                id: `conf-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
                detectedAt: nowIso,
                metric: r.metric,
                day,
                existingSource: overlapping.deviceName,
                existingValue: overlapping.value,
                existingUnit: overlapping.unit,
                existingRecordedAt: overlapping.recordedAt,
                incomingDeviceId: r.deviceId,
                incomingSource: r.deviceName,
                incomingValue: r.value,
                incomingUnit: r.unit,
                incomingRecordedAt: r.recordedAt,
                status: 'resolved',
                resolution: 'accepted-incoming',
                resolvedAt: nowIso,
              });
              conflictNotes.push(`Updated with incoming ${r.deviceName} for ${r.metric}`);
            }
          } else {
            // keep-latest
            const useIncoming =
              Date.parse(r.recordedAt) >= Date.parse(overlapping.recordedAt);
            if (!useIncoming) {
              newConflicts.push({
                id: `conf-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
                detectedAt: nowIso,
                metric: r.metric,
                day,
                existingSource: overlapping.deviceName,
                existingValue: overlapping.value,
                existingUnit: overlapping.unit,
                existingRecordedAt: overlapping.recordedAt,
                incomingDeviceId: r.deviceId,
                incomingSource: r.deviceName,
                incomingValue: r.value,
                incomingUnit: r.unit,
                incomingRecordedAt: r.recordedAt,
                status: 'resolved',
                resolution: 'kept-existing',
                resolvedAt: nowIso,
              });
              conflictNotes.push(`Kept newer timestamp (${overlapping.deviceName})`);
              dupCount += 1;
              continue;
            } else {
              nextReadings = nextReadings.filter((x) => x.id !== overlapping.id);
              conflictNotes.push(`Replaced older reading with latest timestamp (${r.deviceName})`);
            }
          }
        }

        seenKeys.add(key);
        fresh.push(r);
      }
      addedCount = fresh.length;

      const updatedDevices = prev.connectedDevices.map((d) => {
        const batt = fresh.find((f) => f.deviceId === d.id && f.metric === 'battery_percent');
        const hasDeviceReading = fresh.some((f) => f.deviceId === d.id);
        return hasDeviceReading
          ? {
              ...d,
              lastSyncAt: new Date().toISOString(),
              batteryPercent: batt ? batt.value : d.batteryPercent,
            }
          : d;
      });

      const deviceName = fresh[0]?.deviceName ?? incoming[0].deviceName;
      const log: SyncLogEntry = {
        id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
        deviceName,
        action:
          newConflicts.length > 0 && addedCount === 0
            ? 'resolved'
            : dupCount > 0 && addedCount === 0
            ? 'deduplicated'
            : 'imported',
        detail: `${addedCount} measurement(s) added${dupCount > 0 ? `, ${dupCount} skipped` : ''}`,
        ...(conflictNotes.length > 0 ? { conflictNote: conflictNotes.join(' · ') } : {}),
      };

      return {
        ...prev,
        connectedDevices: updatedDevices,
        wearableReadings: [...fresh, ...nextReadings].slice(0, 200),
        syncConflicts: [...newConflicts, ...prev.syncConflicts].slice(0, 40),
        syncLogs: [log, ...prev.syncLogs].slice(0, 60),
      };
    });

    return { added: addedCount, deduplicated: dupCount };
  }, []);

  const setSyncConflictPolicy = useCallback((policy: SyncConflictPolicy) => {
    setState((prev) => {
      const log: SyncLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        deviceName: 'Wellness Connect Policy',
        action: 'synced',
        detail: `Conflict strategy set to ${policy}`,
      };
      return {
        ...prev,
        syncConflictPolicy: policy,
        syncLogs: [log, ...prev.syncLogs].slice(0, 60),
      };
    });
  }, []);

  const resolveSyncConflict = useCallback(
    (conflictId: string, decision: 'kept-existing' | 'accepted-incoming' | 'kept-both') => {
      setState((prev) => {
        const target = prev.syncConflicts.find((c) => c.id === conflictId);
        if (!target) return prev;
        const nowIso = new Date().toISOString();
        let nextReadings = [...prev.wearableReadings];

        const incomingEntry: WearableReading = {
          id: `res-${Date.now()}`,
          deviceId: target.incomingDeviceId,
          deviceName: target.incomingSource,
          metric: target.metric,
          value: target.incomingValue,
          unit: target.incomingUnit,
          recordedAt: target.incomingRecordedAt,
          importedAt: nowIso,
        };

        if (decision === 'accepted-incoming') {
          nextReadings = nextReadings.filter(
            (r) =>
              !(
                r.metric === target.metric &&
                r.recordedAt.slice(0, 10) === target.day &&
                r.deviceName === target.existingSource
              )
          );
          nextReadings.unshift(incomingEntry);
        } else if (decision === 'kept-both') {
          const exists = nextReadings.some(
            (r) =>
              r.deviceId === incomingEntry.deviceId &&
              r.metric === incomingEntry.metric &&
              r.recordedAt === incomingEntry.recordedAt
          );
          if (!exists) nextReadings.unshift(incomingEntry);
        }

        const log: SyncLogEntry = {
          id: `log-${Date.now()}-res`,
          timestamp: nowIso,
          deviceName: target.incomingSource,
          action: 'resolved',
          detail: `Resolved ${target.metric} (${target.day}) conflict: ${decision}`,
        };

        return {
          ...prev,
          wearableReadings: nextReadings.slice(0, 200),
          syncConflicts: prev.syncConflicts.map((c) =>
            c.id === conflictId
              ? { ...c, status: 'resolved', resolution: decision, resolvedAt: nowIso }
              : c
          ),
          syncLogs: [log, ...prev.syncLogs].slice(0, 60),
        };
      });
    },
    []
  );

  const scanWearableConflicts = useCallback(() => {
    setState((prev) => {
      const byDayMetric = new Map<string, WearableReading[]>();
      for (const r of prev.wearableReadings) {
        if (r.metric === 'battery_percent') continue;
        const key = `${r.metric}|${r.recordedAt.slice(0, 10)}`;
        const arr = byDayMetric.get(key) ?? [];
        arr.push(r);
        byDayMetric.set(key, arr);
      }

      const detected: SyncConflictRecord[] = [];
      const nowIso = new Date().toISOString();

      byDayMetric.forEach((arr) => {
        if (arr.length < 2) return;
        const first = arr[0];
        const diff = arr.find((x) => x.deviceId !== first.deviceId || x.value !== first.value);
        if (!diff) return;
        const alreadyTracked = prev.syncConflicts.some(
          (c) =>
            c.metric === first.metric &&
            c.day === first.recordedAt.slice(0, 10) &&
            c.status === 'unresolved'
        );
        if (!alreadyTracked) {
          detected.push({
            id: `conf-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
            detectedAt: nowIso,
            metric: first.metric,
            day: first.recordedAt.slice(0, 10),
            existingSource: first.deviceName,
            existingValue: first.value,
            existingUnit: first.unit,
            existingRecordedAt: first.recordedAt,
            incomingDeviceId: diff.deviceId,
            incomingSource: diff.deviceName,
            incomingValue: diff.value,
            incomingUnit: diff.unit,
            incomingRecordedAt: diff.recordedAt,
            status: 'unresolved',
          });
        }
      });

      const log: SyncLogEntry = {
        id: `log-${Date.now()}-scan`,
        timestamp: nowIso,
        deviceName: 'Sync Auditor',
        action: 'synced',
        detail:
          detected.length > 0
            ? `Found ${detected.length} overlapping measurement conflict(s)`
            : 'Scanned all local readings — zero overlapping conflicts',
      };

      return {
        ...prev,
        syncConflicts: [...detected, ...prev.syncConflicts].slice(0, 40),
        syncLogs: [log, ...prev.syncLogs].slice(0, 60),
      };
    });
  }, []);

  const clearSyncLogs = useCallback(() => {
    setState((prev) => ({
      ...prev,
      syncLogs: [],
    }));
  }, []);

  const updateDevicePermissions = useCallback(
    (deviceId: string, permissions: ConnectedDeviceRecord['permissions']) => {
      setState((prev) => {
        const target = prev.connectedDevices.find((d) => d.id === deviceId);
        const log: SyncLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          deviceName: target?.name ?? 'Wearable device',
          action: 'synced',
          detail: `Permissions updated (Move: ${permissions.stepsAndMovement ? 'On' : 'Off'}, Sleep: ${permissions.sleep ? 'On' : 'Off'}, HR: ${permissions.heartRate ? 'On' : 'Off'})`,
        };
        return {
          ...prev,
          connectedDevices: prev.connectedDevices.map((d) =>
            d.id === deviceId ? { ...d, permissions } : d
          ),
          syncLogs: [log, ...prev.syncLogs].slice(0, 50),
        };
      });
    },
    []
  );

  const setPrimaryDevice = useCallback((deviceId: string) => {
    setState((prev) => ({
      ...prev,
      connectedDevices: prev.connectedDevices.map((d) => ({
        ...d,
        isPrimary: d.id === deviceId,
      })),
    }));
  }, []);

  const disconnectDevice = useCallback((deviceId: string) => {
    setState((prev) => {
      const target = prev.connectedDevices.find((d) => d.id === deviceId);
      const remaining = prev.connectedDevices.filter((d) => d.id !== deviceId);
      if (remaining.length > 0 && !remaining.some((d) => d.isPrimary)) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      const log: SyncLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        deviceName: target?.name ?? 'Device',
        action: 'disconnected',
        detail: 'Disconnected device and cleared active link',
      };
      return {
        ...prev,
        connectedDevices: remaining,
        syncLogs: [log, ...prev.syncLogs].slice(0, 50),
      };
    });
  }, []);

  const deleteWearableReadings = useCallback((deviceId?: string) => {
    setState((prev) => {
      const target = deviceId
        ? prev.connectedDevices.find((d) => d.id === deviceId)?.name ?? 'Selected device'
        : 'All devices';
      const log: SyncLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        deviceName: target,
        action: 'deleted',
        detail: deviceId ? 'Deleted imported wearable measurements for device' : 'Deleted all imported wearable measurements',
      };
      return {
        ...prev,
        wearableReadings: deviceId
          ? prev.wearableReadings.filter((r) => r.deviceId !== deviceId)
          : [],
        syncLogs: [log, ...prev.syncLogs].slice(0, 50),
      };
    });
  }, []);

  const updateHealthcareConsent = useCallback((patch: Partial<HealthcareConsentState>) => {
    setState((prev) => ({
      ...prev,
      healthcareConsent: {
        ...prev.healthcareConsent,
        ...patch,
      },
    }));
  }, []);

  const revokeHealthcareConsent = useCallback(() => {
    setState((prev) => {
      const log: SyncLogEntry = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        deviceName: 'Healthcare OS Bridge',
        action: 'revoked',
        detail: 'User revoked Healthcare OS sharing consent',
      };
      return {
        ...prev,
        healthcareConsent: {
          ...prev.healthcareConsent,
          consentGranted: false,
          consentGrantedAt: null,
          shareWearableObservations: false,
        },
        syncLogs: [log, ...prev.syncLogs].slice(0, 50),
      };
    });
  }, []);

  const exportAllDataJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tgpu-wellness-backup-${getTodayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [state]);

  const exportWellnessCsv = useCallback(
    (options: ReportExportOptions) => {
      const reportRows = buildWellnessReportRows(state, options);
      const rows: string[][] = [
        [
          'Category',
          'DateOrTimestamp',
          'MetricOrTitle',
          'Value',
          'UnitOrStatus',
          'SourceDevice',
          'Notes',
        ],
        ...reportRows.map((r) => [
          r.category,
          r.date,
          r.metric,
          r.value,
          r.unit,
          r.source,
          r.notes,
        ]),
      ];

      const csvContent = rows.map((r) => r.map(csvEscape).join(',')).join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix =
        options.range === 'custom'
          ? `${options.startDate || 'start'}_to_${options.endDate || getTodayIso()}`
          : getTodayIso();
      a.download = `tgpu-wellness-report-${suffix}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },
    [state]
  );

  const exportWellnessPdf = useCallback(
    (options: ReportExportOptions) => {
      const reportRows = buildWellnessReportRows(state, options);
      const rangeLabel =
        options.range === 'custom'
          ? `${options.startDate || 'Start'} to ${options.endDate || getTodayIso()}`
          : options.range === '7d'
          ? 'Last 7 days'
          : options.range === '30d'
          ? 'Last 30 days'
          : 'All recorded history';
      const selectedCharts = [
        options.pillarCharts?.weeklyRhythmStepsSleep ? 'Weekly Rhythm' : null,
        options.pillarCharts?.hydration7DayArea ? 'Hydration 7D' : null,
        options.pillarCharts?.restSleepStages ? 'Sleep Stages 7D' : null,
      ].filter(Boolean) as string[];
      const filterNotes = [
        options.sourceFilter && options.sourceFilter !== 'all'
          ? `Source=${options.sourceFilter}`
          : null,
        options.onlyCompleted ? 'CompletedOnly=Yes' : null,
        options.searchQuery?.trim() ? `Query="${options.searchQuery.trim()}"` : null,
        selectedCharts.length > 0 ? `Charts=${selectedCharts.join('+')}` : null,
      ]
        .filter(Boolean)
        .join(', ');

      const chartLines: string[] = [];
      if (options.pillarCharts?.weeklyRhythmStepsSleep) {
        chartLines.push('');
        chartLines.push('PILLAR CHART 1: WEEKLY RHYTHM (CHECK-INS & WEARABLE STEPS)');
        for (let offset = 6; offset >= 0; offset--) {
          const iso = getOffsetIso(offset);
          const checkIns = state.weeklyBalance[6 - offset] ?? 0;
          const steps = state.wearableReadings
            .filter((r) => r.metric === 'steps' && r.recordedAt.slice(0, 10) === iso)
            .reduce((max, r) => Math.max(max, r.value), 0);
          chartLines.push(
            `  ${iso}  ${buildAsciiBar(checkIns / 4, 8)} ${checkIns}/4 habits${
              steps > 0 ? `  |  ${steps} steps` : ''
            }`
          );
        }
      }
      if (options.pillarCharts?.hydration7DayArea) {
        chartLines.push('');
        chartLines.push(`PILLAR CHART 2: 7-DAY HYDRATION INTAKE (TARGET ${state.waterGoalMl} ML)`);
        for (let offset = 6; offset >= 0; offset--) {
          const iso = getOffsetIso(offset);
          const ml = iso === state.todayDate ? state.waterMl : Number(state.waterHistory?.[iso] ?? 0);
          chartLines.push(
            `  ${iso}  ${buildAsciiBar(state.waterGoalMl > 0 ? ml / state.waterGoalMl : 0, 12)} ${ml} ml`
          );
        }
      }
      if (options.pillarCharts?.restSleepStages) {
        chartLines.push('');
        chartLines.push('PILLAR CHART 3: 7-DAY SLEEP DURATION & STAGE BREAKDOWN');
        let anyRest = false;
        for (let offset = 6; offset >= 0; offset--) {
          const iso = getOffsetIso(offset);
          const r = state.restLogs.find((x) => x.date === iso);
          const w = state.wearableReadings.find(
            (x) => x.metric === 'sleep_minutes' && x.recordedAt.slice(0, 10) === iso
          );
          if (!r && !w) continue;
          anyRest = true;
          const stageTxt = r?.sleepStages
            ? ` (Deep ${r.sleepStages.deepMinutes}m, REM ${r.sleepStages.remMinutes}m, Light ${r.sleepStages.lightMinutes}m)`
            : '';
          chartLines.push(
            `  ${iso}  ${r ? `${r.bedTime}->${r.wakeTime}` : `${((w?.value ?? 0) / 60).toFixed(1)}h wearable`}${stageTxt}`
          );
        }
        if (!anyRest) {
          chartLines.push('  No sleep windows or wearable sleep readings logged in the last 7 days.');
        }
      }

      const logRowsOnly = reportRows.filter((r) => !r.category.startsWith('Chart:'));
      const lines: string[] = [
        'TGPU WELLNESS - PERSONAL WELLBEING LOG REPORT (NON-DIAGNOSTIC)',
        `Profile: ${state.userName}   |   Check-in Rhythm: ${consecutiveStreakDays} consecutive day(s)`,
        `Date Range: ${rangeLabel}   |   Generated: ${getTodayIso()}${
          filterNotes ? `   |   Options: ${filterNotes}` : ''
        }`,
        `Note: Educational consumer wellbeing summary; not clinical diagnosis.`,
        '--------------------------------------------------------------------------------',
        ...chartLines,
        ...(chartLines.length > 0
          ? ['', 'DETAILED LOG ENTRIES', '--------------------------------------------------------------------------------']
          : []),
        ...logRowsOnly.map(
          (r) =>
            `[${r.date}] ${r.category}: ${r.metric} = ${r.value} ${r.unit} (${r.source})${
              r.notes ? ` - ${r.notes}` : ''
            }`
        ),
      ];
      if (logRowsOnly.length === 0 && chartLines.length === 0) {
        lines.push('No wellness log entries matched your selected categories and date range.');
      }

      const bytes = generateSimplePdfBytes(lines);
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix =
        options.range === 'custom'
          ? `${options.startDate || 'start'}_to_${options.endDate || getTodayIso()}`
          : getTodayIso();
      a.download = `tgpu-wellness-report-${suffix}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    },
    [state, consecutiveStreakDays]
  );

  const updateNotificationSchedule = useCallback(
    (pillar: 'move' | 'rest' | 'hydrate', patch: Partial<NotificationPillarSchedule>) => {
      setState((prev) => ({
        ...prev,
        reminders:
          pillar === 'hydrate' && typeof patch.enabled === 'boolean'
            ? { ...prev.reminders, hydrate: patch.enabled }
            : pillar === 'rest' && typeof patch.enabled === 'boolean'
            ? { ...prev.reminders, bedtimeWindDown: patch.enabled }
            : prev.reminders,
        notificationSchedules: {
          ...prev.notificationSchedules,
          [pillar]: {
            ...prev.notificationSchedules[pillar],
            ...patch,
          },
        },
      }));
    },
    []
  );

  const clearAllLocalData = useCallback(() => {
    const fresh = createDefaultState();
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const toggleAudio = useCallback(() => {
    setState((prev) => ({ ...prev, audioEnabled: !prev.audioEnabled }));
  }, []);

  const setChimeVolume = useCallback((chimeVolume: number) => {
    setState((prev) => ({ ...prev, chimeVolume: Math.max(0, Math.min(1, chimeVolume)) }));
  }, []);

  return {
    state,
    consecutiveStreakDays,
    toggleHabit,
    togglePauseHabit,
    reorderHabit,
    resetTodayHabits,
    applyHabitPack,
    addWater,
    setWaterGoal,
    setWaterContainer,
    toggleWaterUnit,
    toggleFluidRestriction,
    addMoveLog,
    setMoveGoalMinutes,
    addRestLog,
    setRestTargets,
    addFocusSession,
    setFocusPresetMinutes,
    addAssignment,
    toggleAssignment,
    deleteAssignment,
    addFeelEntry,
    deleteFeelEntry,
    toggleBookmark,
    markArticleRead,
    toggleSakinahComplete,
    setMode,
    setUserName,
    togglePriority,
    toggleReminder,
    updateNotificationSchedule,
    registerConnectedDevice,
    addWearableReadings,
    setSyncConflictPolicy,
    resolveSyncConflict,
    scanWearableConflicts,
    clearSyncLogs,
    updateDevicePermissions,
    setPrimaryDevice,
    disconnectDevice,
    deleteWearableReadings,
    updateHealthcareConsent,
    revokeHealthcareConsent,
    toggleAudio,
    setChimeVolume,
    exportAllDataJson,
    exportWellnessCsv,
    exportWellnessPdf,
    clearAllLocalData,
  };
}
