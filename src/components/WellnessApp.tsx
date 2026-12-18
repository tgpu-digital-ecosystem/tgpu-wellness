import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  CheckSquare,
  Timer,
  BookOpen,
  User,
  Activity,
  Moon,
  Droplets,
  HeartHandshake,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Pause,
  Play,
  RotateCcw,
  Plus,
  Trash2,
  ShieldCheck,
  PhoneCall,
  Sparkles,
  Check,
  Bookmark,
  Sun,
  Watch,
  FileDown,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { SAKINAH_RESOURCES, SUPPORT_DIRECTORY, WELLNESS_ARTICLES } from '../data/content';
import { Translations } from '../data/i18n';
import { ReportExportOptions } from '../hooks/useWellnessState';
import {
  AppTab,
  ConnectedDeviceRecord,
  DailyHabitItem,
  FeelJournalEntry,
  HabitPackSpec,
  HealthcareConsentState,
  Language,
  MoveEntry,
  NotificationPillarSchedule,
  PillarId,
  RestEntry,
  SyncConflictPolicy,
  ThemeMode,
  WearableReading,
  WellnessArticle,
  WellnessMode,
  WellnessState,
} from '../types';
import { WellnessConnectPanel } from './WellnessConnectPanel';
import { WellnessReportPanel } from './WellnessReportPanel';
import { ReportCustomizationModal } from './ReportCustomizationModal';
import { HabitPackSelector } from './HabitPackSelector';
import { StreakCelebrationBadge } from './StreakCelebrationBadge';
import { WeeklyRhythmChart } from './WeeklyRhythmChart';
import { NotificationRemindersCard } from './NotificationRemindersCard';
import { FirebaseAccountCard } from './FirebaseAccountCard';
import { HydrationAreaChart } from './HydrationAreaChart';
import { RestSleepChart } from './RestSleepChart';
import { AIWellnessAssistantDrawer } from './AIWellnessAssistantDrawer';

interface WellnessAppProps {
  t: Translations;
  language: Language;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: Language) => void;
  state: WellnessState;
  streakDays: number;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  initialTab?: AppTab;
  initialHabitSub?: 'move' | 'rest' | 'hydrate' | 'feel';
  onExitApp: () => void;
  actions: {
    toggleHabit: (id: DailyHabitItem['id']) => void;
    togglePauseHabit: (id: DailyHabitItem['id']) => void;
    reorderHabit: (id: DailyHabitItem['id'], dir: 'up' | 'down') => void;
    resetTodayHabits: () => void;
    applyHabitPack: (packId: string) => HabitPackSpec | null;
    addWater: (ml: number) => void;
    setWaterGoal: (ml: number) => void;
    setWaterContainer: (ml: number) => void;
    toggleWaterUnit: () => void;
    toggleFluidRestriction: () => void;
    addMoveLog: (type: MoveEntry['type'], label: string, minutes: number, source?: string) => void;
    setMoveGoalMinutes: (min: number) => void;
    addRestLog: (
      bed: string,
      wake: string,
      screenFree: boolean,
      note: string,
      source?: string,
      sleepStages?: RestEntry['sleepStages']
    ) => void;
    setRestTargets: (bed: string, wake: string) => void;
    addFocusSession: (minutes: number, label: string) => void;
    setFocusPresetMinutes: (min: number) => void;
    addAssignment: (title: string, course: string, due: string) => void;
    toggleAssignment: (id: string) => void;
    deleteAssignment: (id: string) => void;
    addFeelEntry: (mood: FeelJournalEntry['mood'], gratitude: string, reflection: string) => void;
    deleteFeelEntry: (id: string) => void;
    toggleBookmark: (id: string) => void;
    markArticleRead: (id: string) => void;
    toggleSakinahComplete: (id: string) => void;
    setMode: (mode: WellnessMode) => void;
    setUserName: (name: string) => void;
    toggleReminder: (key: keyof WellnessState['reminders']) => void;
    updateNotificationSchedule: (
      pillar: 'move' | 'rest' | 'hydrate',
      patch: Partial<NotificationPillarSchedule>
    ) => void;
    registerConnectedDevice: (device: ConnectedDeviceRecord) => void;
    addWearableReadings: (readings: WearableReading[]) => { added: number; deduplicated: number };
    setSyncConflictPolicy: (policy: SyncConflictPolicy) => void;
    resolveSyncConflict: (
      conflictId: string,
      decision: 'kept-existing' | 'accepted-incoming' | 'kept-both'
    ) => void;
    scanWearableConflicts: () => void;
    clearSyncLogs: () => void;
    updateDevicePermissions: (id: string, permissions: ConnectedDeviceRecord['permissions']) => void;
    setPrimaryDevice: (id: string) => void;
    disconnectDevice: (id: string) => void;
    deleteWearableReadings: (deviceId?: string) => void;
    updateHealthcareConsent: (patch: Partial<HealthcareConsentState>) => void;
    revokeHealthcareConsent: () => void;
    exportAllDataJson: () => void;
    exportWellnessCsv: (options: ReportExportOptions) => void;
    exportWellnessPdf: (options: ReportExportOptions) => void;
    clearAllLocalData: () => void;
  };
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.9);
  } catch {
    // Ignore audio context restrictions
  }
}

export const WellnessApp: React.FC<WellnessAppProps> = ({
  t,
  language,
  theme,
  onToggleTheme,
  onChangeLanguage,
  state,
  streakDays,
  firebaseUser,
  authReady,
  initialTab = 'today',
  initialHabitSub = 'move',
  onExitApp,
  actions,
}) => {
  const [activeTab, setActiveTab] = useState<AppTab>(initialTab);
  const [habitSub, setHabitSub] = useState<'move' | 'rest' | 'hydrate' | 'feel'>(initialHabitSub);
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const [poppedIds, setPoppedIds] = useState<DailyHabitItem['id'][]>([]);
  const prevDoneHabitsRef = useRef<Set<DailyHabitItem['id']>>(
    new Set(state.habits.filter((h) => h.completed && !h.paused).map((h) => h.id))
  );

  useEffect(() => {
    const nowDone = new Set(state.habits.filter((h) => h.completed && !h.paused).map((h) => h.id));
    const newlyChecked: DailyHabitItem['id'][] = [];
    nowDone.forEach((id) => {
      if (!prevDoneHabitsRef.current.has(id)) {
        newlyChecked.push(id);
      }
    });
    prevDoneHabitsRef.current = nowDone;
    if (newlyChecked.length > 0) {
      setPoppedIds((prev) => Array.from(new Set([...prev, ...newlyChecked])));
      const timer = window.setTimeout(() => {
        setPoppedIds((curr) => curr.filter((id) => !newlyChecked.includes(id)));
      }, 300);
      return () => window.clearTimeout(timer);
    }
  }, [state.habits]);

  const [moveType, setMoveType] = useState<MoveEntry['type']>('stretch');
  const [moveLabel, setMoveLabel] = useState('Gentle neck & shoulder stretch');
  const [moveMinutes, setMoveMinutes] = useState(10);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [packBanner, setPackBanner] = useState<string | null>(null);

  const [bedInput, setBedInput] = useState(state.restBedTarget);
  const [wakeInput, setWakeInput] = useState(state.restWakeTarget);
  const [screenFree, setScreenFree] = useState(true);
  const [restNote, setRestNote] = useState('');
  const [includeStages, setIncludeStages] = useState(false);
  const [deepMinutesInput, setDeepMinutesInput] = useState(95);
  const [remMinutesInput, setRemMinutesInput] = useState(110);
  const [lightMinutesInput, setLightMinutesInput] = useState(245);
  const bedInputRef = useRef<HTMLInputElement | null>(null);
  const [breathActive, setBreathActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'Inhale (4s)' | 'Exhale (6s)'>('Inhale (4s)');
  const [breathSec, setBreathSec] = useState(4);

  const [secondsLeft, setSecondsLeft] = useState(state.focusPresetMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [focusLabel, setFocusLabel] = useState('Study focus block');
  const timerStartRef = useRef<number | null>(null);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCourse, setTaskCourse] = useState('');
  const [taskDue, setTaskDue] = useState('This week');

  const [feelMood, setFeelMood] = useState<FeelJournalEntry['mood']>('calm');
  const [feelGratitude, setFeelGratitude] = useState('');
  const [feelReflection, setFeelReflection] = useState('');

  const [selectedArticle, setSelectedArticle] = useState<WellnessArticle | null>(null);

  const [nameDraft, setNameDraft] = useState(state.userName);
  const [confirmReset, setConfirmReset] = useState(false);

  const isSenior = state.mode === 'senior';

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setHabitSub(initialHabitSub);
  }, [initialHabitSub]);

  useEffect(() => {
    if (!breathActive) return;
    const id = window.setInterval(() => {
      setBreathSec((prev) => {
        if (prev > 1) return prev - 1;
        setBreathPhase((p) => (p === 'Inhale (4s)' ? 'Exhale (6s)' : 'Inhale (4s)'));
        return breathPhase === 'Inhale (4s)' ? 6 : 4;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [breathActive, breathPhase]);

  useEffect(() => {
    if (!timerRunning) {
      timerStartRef.current = null;
      return;
    }
    const targetEnd = Date.now() + secondsLeft * 1000;
    const id = window.setInterval(() => {
      const remaining = Math.max(0, Math.round((targetEnd - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setTimerRunning(false);
        playGentleChime();
        actions.addFocusSession(state.focusPresetMinutes, focusLabel);
        setSecondsLeft(state.focusPresetMinutes * 60);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const handleToggleHabitWithPop = (id: DailyHabitItem['id']) => {
    setPoppedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    actions.toggleHabit(id);
    window.setTimeout(() => {
      setPoppedIds((c) => c.filter((x) => x !== id));
    }, 300);
  };

  const selectFocusPreset = (mins: number) => {
    setTimerRunning(false);
    actions.setFocusPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formatClock = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const activeHabits = state.habits.filter((h) => !h.paused);
  const completedToday = activeHabits.filter((h) => h.completed).length;
  const todayMoveMinutes = state.moveLogs
    .filter((m) => m.date === state.todayDate)
    .reduce((sum, m) => sum + m.minutes, 0);

  const latestWearableSteps = state.wearableReadings.find((r) => r.metric === 'steps');
  const latestWearableSleep = state.wearableReadings.find((r) => r.metric === 'sleep_minutes');

  const openPillar = (p: PillarId) => {
    if (p === 'focus') {
      setActiveTab('focus');
    } else if (p === 'learn') {
      setActiveTab('learn');
    } else {
      setHabitSub(p);
      setActiveTab('habits');
    }
  };

  const modeLabels: Record<WellnessMode, string> = {
    personal: 'Personal Wellness',
    student: 'Student Wellness',
    family: 'Family Wellness (Preview)',
    sakinah: 'Sakinah Wellness',
    senior: 'Senior Accessibility Mode',
    campus: 'Campus Wellness OS (Preview)',
  };

  return (
    <div
      className={`min-h-screen bg-[#FAFAF6] pb-24 dark:bg-[#0B140F] md:pb-12 ${
        isSenior ? 'text-lg' : ''
      }`}
    >
      {/* Compact App Workspace Header */}
      <div className="no-print border-b border-black/8 bg-white dark:border-white/10 dark:bg-[#101B14]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitApp}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-black/10 px-3 text-xs font-semibold text-[#101410] hover:bg-black/5 dark:border-white/15 dark:text-[#F2F6F3] dark:hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.app.backToSite}</span>
            </button>
            <div>
              <p className="text-xs text-[#65736A] dark:text-[#9FB0A6]">{modeLabels[state.mode]}</p>
              <p className="text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                {t.app.greetingPrefix}, {state.userName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop Tab Switcher */}
            <nav
              className="hidden items-center gap-1 rounded-xl bg-black/5 p-1 dark:bg-white/8 md:flex"
              aria-label="App workspace tabs"
            >
              {(
                [
                  { id: 'today', label: t.app.tabs.today },
                  { id: 'habits', label: t.app.tabs.habits },
                  { id: 'connect', label: 'Connect' },
                  { id: 'focus', label: t.app.tabs.focus },
                  { id: 'learn', label: t.app.tabs.learn },
                  { id: 'profile', label: t.app.tabs.profile },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[38px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                      : 'text-[#47554D] hover:text-[#101410] dark:text-[#C8D5CD] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              aria-label="Profile and Reports"
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold md:hidden ${
                activeTab === 'profile'
                  ? 'border-[#103B2C] bg-[#103B2C] text-white dark:border-[#D9F56C] dark:bg-[#D9F56C] dark:text-[#101410]'
                  : 'border-black/10 text-[#101410] dark:border-white/15 dark:text-[#F2F6F3]'
              }`}
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{t.app.tabs.profile}</span>
            </button>

            <button
              type="button"
              onClick={() => setAiAssistantOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#059669]/40 bg-[#059669]/10 px-3 text-xs font-bold text-[#059669] hover:bg-[#059669]/20 dark:border-[#D9F56C]/40 dark:bg-[#D9F56C]/10 dark:text-[#D9F56C]"
            >
              <Sparkles className="h-4 w-4" />
              <span>AI Coach</span>
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-black/10 text-[#101410] dark:border-white/15 dark:text-[#F2F6F3]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#F7ED87]" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* ================= TODAY TAB ================= */}
        {activeTab === 'today' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="promo-lime-card rounded-3xl border border-black/8 p-6 dark:border-white/10 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-[#103B2C] dark:text-[#D9F56C]">
                    Today · {state.todayDate}
                  </p>

                  {/* Celebratory Consecutive Check-In Streak Counter Badge */}
                  <StreakCelebrationBadge streakDays={streakDays} />
                </div>

                <h1 className="mt-3 text-2xl font-extrabold text-[#101410] dark:text-white sm:text-3xl">
                  {completedToday} of {activeHabits.length} daily habits checked in
                </h1>
                <p className="mt-2 text-sm text-[#2D3B32] dark:text-[#C8D5CD]">
                  Reorder, pause, or complete routines at your own pace. Missed days are never penalised.
                </p>

                {/* Quick Actions */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {!state.fluidRestrictionMode && (
                    <button
                      type="button"
                      onClick={() => actions.addWater(state.waterContainerMl)}
                      className={`inline-flex items-center gap-1.5 rounded-xl bg-[#103B2C] px-4 font-semibold text-white transition-transform active:scale-95 dark:bg-[#D9F56C] dark:text-[#101410] ${
                        isSenior ? 'min-h-[56px] text-sm' : 'min-h-[44px] text-xs'
                      }`}
                    >
                      <Droplets className="h-4 w-4" aria-hidden="true" />
                      <span>+{state.waterContainerMl} ml Water</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => actions.addMoveLog('stretch', 'Quick 5m desk stretch', 5)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white/85 px-4 font-semibold text-[#101410] transition-transform active:scale-95 dark:border-white/20 dark:bg-white/10 dark:text-white ${
                      isSenior ? 'min-h-[56px] text-sm' : 'min-h-[44px] text-xs'
                    }`}
                  >
                    <Activity className="h-4 w-4" aria-hidden="true" />
                    <span>+5m Stretch</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('connect')}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white/85 px-4 font-semibold text-[#101410] transition-transform active:scale-95 dark:border-white/20 dark:bg-white/10 dark:text-white ${
                      isSenior ? 'min-h-[56px] text-sm' : 'min-h-[44px] text-xs'
                    }`}
                  >
                    <Watch className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {state.connectedDevices.length > 0
                        ? `${state.connectedDevices.length} Device Connected`
                        : 'Wellness Connect'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-black/15 bg-white/85 px-4 font-semibold text-[#101410] transition-transform active:scale-95 dark:border-white/20 dark:bg-white/10 dark:text-white ${
                      isSenior ? 'min-h-[56px] text-sm' : 'min-h-[44px] text-xs'
                    }`}
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>Export Logs (PDF / CSV)</span>
                  </button>
                </div>
              </div>

              {/* Interactive Recharts Weekly Rhythm Trends (Steps vs. Sleep Duration) */}
              <WeeklyRhythmChart
                state={state}
                todayMoveMinutes={todayMoveMinutes}
                onOpenConnect={() => setActiveTab('connect')}
                onOpenRest={() => openPillar('rest')}
              />
            </div>

            {/* Instant Preset Habit Packs Selector */}
            <HabitPackSelector
              activePackId={state.activeHabitPackId}
              appliedBanner={packBanner}
              onApplyPack={(packId) => {
                const applied = actions.applyHabitPack(packId);
                if (applied) {
                  if (!timerRunning) {
                    setSecondsLeft(applied.targets.focusPresetMinutes * 60);
                  }
                  setPackBanner(`Applied "${applied.name}" pack to today's routine.`);
                  window.setTimeout(() => setPackBanner(null), 4000);
                }
              }}
            />

            {/* Today's Routine List with Smooth Scaling Animation */}
            <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-4 dark:border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
                    Today’s Routine
                  </h2>
                  {exportFeedback && (
                    <p
                      role="status"
                      className="mt-1 text-xs font-medium text-[#059669] dark:text-[#D9F56C]"
                    >
                      {exportFeedback}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      actions.exportWellnessPdf({
                        range: '30d',
                        includeHabits: true,
                        includeMove: true,
                        includeRest: true,
                        includeHydrate: true,
                        includeFocus: true,
                        includeWearables: true,
                        includePrivateJournal: false,
                      });
                      setExportFeedback('Exported 30-day PDF wellness report.');
                      window.setTimeout(() => setExportFeedback(null), 3500);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 px-3 text-xs font-semibold text-[#103B2C] hover:bg-black/5 dark:border-white/15 dark:text-[#D9F56C] dark:hover:bg-white/5"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      actions.exportWellnessCsv({
                        range: '30d',
                        includeHabits: true,
                        includeMove: true,
                        includeRest: true,
                        includeHydrate: true,
                        includeFocus: true,
                        includeWearables: true,
                        includePrivateJournal: false,
                      });
                      setExportFeedback('Exported 30-day CSV wellness log.');
                      window.setTimeout(() => setExportFeedback(null), 3500);
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 px-3 text-xs font-semibold text-[#103B2C] hover:bg-black/5 dark:border-white/15 dark:text-[#D9F56C] dark:hover:bg-white/5"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportModalOpen(true)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#103B2C] px-3.5 text-xs font-semibold text-white transition-transform active:scale-95 dark:bg-[#D9F56C] dark:text-[#101410]"
                  >
                    <span>Custom Export</span>
                  </button>
                  <button
                    type="button"
                    onClick={actions.resetTodayHabits}
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 px-3 text-xs font-semibold text-[#47554D] dark:border-white/15 dark:text-[#C8D5CD]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Today</span>
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {state.habits.map((habit, index) => {
                  const isPopping = poppedIds.includes(habit.id);
                  return (
                    <div
                      key={habit.id}
                      className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all duration-200 sm:flex-row sm:items-center ${
                        isPopping ? 'animate-habit-pop' : ''
                      } ${
                        habit.paused
                          ? 'border-black/8 bg-[#F4F5F1] opacity-65 dark:border-white/10 dark:bg-[#0D1611]'
                          : habit.completed
                          ? 'border-[#059669]/35 bg-[#DDF5D8]/45 dark:border-[#D9F56C]/35 dark:bg-[#173225]'
                          : 'border-black/10 bg-[#FAFAF6] dark:border-white/10 dark:bg-[#15241C]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={habit.paused}
                          onClick={() => handleToggleHabitWithPop(habit.id)}
                          aria-label={`Toggle ${habit.title}`}
                          className={`inline-flex shrink-0 items-center justify-center rounded-xl border transition-all duration-150 active:scale-90 ${
                            isSenior ? 'h-12 w-12' : 'h-10 w-10'
                          } ${
                            habit.completed && !habit.paused
                              ? 'scale-105 border-[#103B2C] bg-[#103B2C] text-white dark:border-[#D9F56C] dark:bg-[#D9F56C] dark:text-[#101410]'
                              : 'border-black/20 bg-white text-transparent dark:border-white/25 dark:bg-[#101B14]'
                          }`}
                        >
                          <Check
                            className={`h-4 w-4 ${isPopping ? 'animate-check-pop' : ''}`}
                            aria-hidden="true"
                          />
                        </button>

                        <div>
                          <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">
                            {habit.title} {habit.paused ? '· Paused' : ''}
                          </p>
                          <p className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                            {habit.goalLabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => actions.reorderHabit(habit.id, 'up')}
                          disabled={index === 0}
                          aria-label={`Move ${habit.title} up`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] disabled:opacity-30 dark:border-white/15 dark:text-[#A9B8AF]"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => actions.reorderHabit(habit.id, 'down')}
                          disabled={index === state.habits.length - 1}
                          aria-label={`Move ${habit.title} down`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] disabled:opacity-30 dark:border-white/15 dark:text-[#A9B8AF]"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => actions.togglePauseHabit(habit.id)}
                          aria-label={habit.paused ? `Resume ${habit.title}` : `Pause ${habit.title}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-black/10 text-[#65736A] dark:border-white/15 dark:text-[#A9B8AF]"
                        >
                          {habit.paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openPillar(habit.id)}
                          className="min-h-[40px] rounded-lg bg-[#103B2C] px-3.5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {state.mode === 'sakinah' && (
              <div className="rounded-3xl border border-[#C5A059]/40 bg-white p-6 dark:bg-[#101B14]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#96742E] dark:text-[#F7ED87]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>Sakinah Reflection · Optional Islamic Wellbeing</span>
                </div>
                <p
                  className="mt-3 text-right text-2xl leading-loose text-[#103B2C] dark:text-[#D9F56C]"
                  dir="rtl"
                >
                  {SAKINAH_RESOURCES[0].arabic}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#101410] dark:text-[#F2F6F3]">
                  {SAKINAH_RESOURCES[0].transliteration}
                </p>
                <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                  {SAKINAH_RESOURCES[0].meaning[language]} · {SAKINAH_RESOURCES[0].source}
                </p>
              </div>
            )}

            {/* Customizable Browser Notification Reminders (Move, Rest, Hydrate) */}
            <NotificationRemindersCard
              schedules={state.notificationSchedules}
              onUpdateSchedule={actions.updateNotificationSchedule}
            />

            <p className="flex items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
              <span>{t.app.nonDiagnosticNotice}</span>
            </p>
          </div>
        )}

        {/* ================= HABITS TAB (MOVE, REST, HYDRATE, FEEL) ================= */}
        {activeTab === 'habits' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Core wellness modules">
              {(
                [
                  { id: 'move', label: 'Move', icon: Activity },
                  { id: 'rest', label: 'Rest', icon: Moon },
                  { id: 'hydrate', label: 'Hydrate', icon: Droplets },
                  { id: 'feel', label: 'Feel (Private)', icon: HeartHandshake },
                ] as const
              ).map((sub) => {
                const Icon = sub.icon;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="tab"
                    aria-selected={habitSub === sub.id}
                    onClick={() => setHabitSub(sub.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 font-semibold transition-colors ${
                      isSenior ? 'min-h-[54px] text-sm' : 'min-h-[44px] text-xs'
                    } ${
                      habitSub === sub.id
                        ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                        : 'border border-black/10 bg-white text-[#47554D] dark:border-white/15 dark:bg-[#101B14] dark:text-[#C8D5CD]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {habitSub === 'move' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-7">
                  <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                    Manual Movement &amp; Gentle Mobility
                  </h2>
                  <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                    Log stretching, walking, or seated mobility. Wearable step imports appear below when authorised in Wellness Connect.
                  </p>

                  {latestWearableSteps && (
                    <div className="mt-4 rounded-2xl border border-[#059669]/25 bg-[#DDF5D8]/40 p-3.5 text-xs dark:bg-[#173225]">
                      <p className="font-bold text-[#103B2C] dark:text-[#D9F56C]">
                        Connected wearable steps: {latestWearableSteps.value.toLocaleString()} steps
                      </p>
                      <p className="text-[#47554D] dark:text-[#B6C5BC]">
                        Source: {latestWearableSteps.deviceName} · {new Date(latestWearableSteps.recordedAt).toLocaleString()}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      { type: 'stretch' as const, label: '5m Desk Neck & Shoulder Stretch', min: 5 },
                      { type: 'seated' as const, label: '10m Accessible Seated Mobility', min: 10 },
                      { type: 'walk' as const, label: '15m Evening Campus Walk', min: 15 },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => actions.addMoveLog(preset.type, preset.label, preset.min)}
                        className="min-h-[42px] rounded-xl bg-[#DDF5D8] px-3.5 text-xs font-semibold text-[#103B2C] hover:bg-[#D9F56C] dark:bg-[#1A3828] dark:text-[#D9F56C]"
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      actions.addMoveLog(moveType, moveLabel, moveMinutes);
                    }}
                    className="mt-6 grid grid-cols-1 gap-3 border-t border-black/8 pt-5 dark:border-white/10 sm:grid-cols-3"
                  >
                    <select
                      value={moveType}
                      onChange={(e) => setMoveType(e.target.value as MoveEntry['type'])}
                      aria-label="Movement type"
                      className="min-h-[44px] rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C]"
                    >
                      <option value="stretch">Gentle Stretch</option>
                      <option value="walk">Walking</option>
                      <option value="seated">Seated Mobility</option>
                      <option value="light-cardio">Light Activity</option>
                    </select>
                    <input
                      type="text"
                      value={moveLabel}
                      onChange={(e) => setMoveLabel(e.target.value)}
                      placeholder="Activity description"
                      aria-label="Activity description"
                      className="min-h-[44px] rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C]"
                    />
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={1}
                        max={240}
                        value={moveMinutes}
                        onChange={(e) => setMoveMinutes(Number(e.target.value) || 5)}
                        aria-label="Minutes"
                        className="font-mono-num min-h-[44px] w-20 rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C]"
                      />
                      <button
                        type="submit"
                        className="min-h-[44px] flex-1 rounded-xl bg-[#103B2C] px-4 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                      >
                        Log
                      </button>
                    </div>
                  </form>
                </div>

                <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
                      Activity History
                    </h3>
                    <label className="flex items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                      <span>Goal (min):</span>
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={state.moveGoalMinutes}
                        onChange={(e) => actions.setMoveGoalMinutes(Number(e.target.value) || 20)}
                        className="font-mono-num w-16 rounded-lg border border-black/15 bg-[#FAFAF6] px-2 py-1 text-sm dark:border-white/15 dark:bg-[#15241C]"
                      />
                    </label>
                  </div>
                  <p className="font-mono-num mt-2 text-2xl font-extrabold text-[#059669] dark:text-[#D9F56C]">
                    {todayMoveMinutes} / {state.moveGoalMinutes} min today
                  </p>
                  <ul className="mt-4 space-y-2.5 text-xs">
                    {state.moveLogs.slice(0, 6).map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-xl bg-[#FAFAF6] px-3.5 py-2.5 dark:bg-[#15241C]"
                      >
                        <div>
                          <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">{item.label}</p>
                          <p className="text-[#65736A] dark:text-[#9FB0A6]">
                            {item.source ?? 'Manual entry'} · {item.date}
                          </p>
                        </div>
                        <span className="font-mono-num font-bold text-[#103B2C] dark:text-[#D9F56C]">
                          {item.minutes}m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {habitSub === 'rest' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-7">
                  <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                    Rest &amp; Sleep Routine Journal
                  </h2>
                  <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                    Track sleep/wake consistency and screen-free wind-down habits. Does not diagnose sleep disorders.
                  </p>

                  {latestWearableSleep && (
                    <div className="mt-4 rounded-2xl border border-[#059669]/25 bg-[#DDF5D8]/40 p-3.5 text-xs dark:bg-[#173225]">
                      <p className="font-bold text-[#103B2C] dark:text-[#D9F56C]">
                        Imported wearable sleep: {(latestWearableSleep.value / 60).toFixed(1)} hrs
                      </p>
                      <p className="text-[#47554D] dark:text-[#B6C5BC]">
                        Source: {latestWearableSleep.deviceName} · {new Date(latestWearableSleep.recordedAt).toLocaleString()}
                      </p>
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      actions.setRestTargets(bedInput, wakeInput);
                      const stagesPayload = includeStages
                        ? {
                            deepMinutes: Math.max(0, deepMinutesInput),
                            remMinutes: Math.max(0, remMinutesInput),
                            lightMinutes: Math.max(0, lightMinutesInput),
                          }
                        : undefined;
                      actions.addRestLog(
                        bedInput,
                        wakeInput,
                        screenFree,
                        restNote,
                        'Manual entry',
                        stagesPayload
                      );
                      setRestNote('');
                    }}
                    className="mt-5 space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                        Bedtime
                        <input
                          ref={bedInputRef}
                          type="time"
                          value={bedInput}
                          onChange={(e) => setBedInput(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C]"
                        />
                      </label>
                      <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                        Wake time
                        <input
                          type="time"
                          value={wakeInput}
                          onChange={(e) => setWakeInput(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C]"
                        />
                      </label>
                    </div>

                    <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-[#101410] dark:text-[#F2F6F3]">
                      <input
                        type="checkbox"
                        checked={screenFree}
                        onChange={(e) => setScreenFree(e.target.checked)}
                        className="h-5 w-5 accent-[#059669]"
                      />
                      <span>Completed 15-minute screen-free wind-down</span>
                    </label>

                    <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                      <input
                        type="checkbox"
                        checked={includeStages}
                        onChange={(e) => setIncludeStages(e.target.checked)}
                        className="h-4 w-4 accent-[#059669]"
                      />
                      <span>Include optional sleep stage minutes (Deep, REM, Light)</span>
                    </label>

                    {includeStages && (
                      <div className="grid grid-cols-3 gap-2.5 rounded-2xl border border-black/8 bg-[#FAFAF6] p-3.5 dark:border-white/10 dark:bg-[#15241C]">
                        <label className="block text-[11px] font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                          Deep (min)
                          <input
                            type="number"
                            min={0}
                            max={600}
                            value={deepMinutesInput}
                            onChange={(e) => setDeepMinutesInput(Number(e.target.value) || 0)}
                            className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-black/15 bg-white px-2.5 text-sm dark:border-white/15 dark:bg-[#101B14]"
                          />
                        </label>
                        <label className="block text-[11px] font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                          REM (min)
                          <input
                            type="number"
                            min={0}
                            max={600}
                            value={remMinutesInput}
                            onChange={(e) => setRemMinutesInput(Number(e.target.value) || 0)}
                            className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-black/15 bg-white px-2.5 text-sm dark:border-white/15 dark:bg-[#101B14]"
                          />
                        </label>
                        <label className="block text-[11px] font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                          Light (min)
                          <input
                            type="number"
                            min={0}
                            max={720}
                            value={lightMinutesInput}
                            onChange={(e) => setLightMinutesInput(Number(e.target.value) || 0)}
                            className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-black/15 bg-white px-2.5 text-sm dark:border-white/15 dark:bg-[#101B14]"
                          />
                        </label>
                      </div>
                    )}

                    <input
                      type="text"
                      value={restNote}
                      onChange={(e) => setRestNote(e.target.value)}
                      placeholder="Optional note (e.g., felt rested, late study)"
                      className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAFAF6] px-3.5 text-base dark:border-white/15 dark:bg-[#15241C]"
                    />

                    <button
                      type="submit"
                      className="min-h-[46px] rounded-xl bg-[#103B2C] px-6 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                    >
                      Save Rest Log
                    </button>
                  </form>

                  {state.restLogs.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-black/8 pt-4 text-xs dark:border-white/10">
                      {state.restLogs.slice(0, 4).map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAFAF6] px-3.5 py-2.5 dark:bg-[#15241C]"
                        >
                          <div>
                            <p className="font-mono-num font-semibold text-[#101410] dark:text-[#F2F6F3]">
                              {item.bedTime} → {item.wakeTime} · {item.date}
                            </p>
                            <p className="text-[#65736A] dark:text-[#9FB0A6]">
                              {item.screenFreeWindDown ? 'Screen-free wind-down' : 'Standard wind-down'}
                              {item.qualityNote ? ` · ${item.qualityNote}` : ''}
                            </p>
                          </div>
                          {item.sleepStages && (
                            <span className="font-mono-num text-[11px] font-semibold text-[#059669] dark:text-[#D9F56C]">
                              D {item.sleepStages.deepMinutes}m · R {item.sleepStages.remMinutes}m · L{' '}
                              {item.sleepStages.lightMinutes}m
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="flex flex-col justify-between rounded-3xl bg-[#101B14] p-6 text-white lg:col-span-5">
                  <div>
                    <p className="text-xs font-semibold text-[#D9F56C]">Evening Relaxation Timer</p>
                    <h3 className="mt-1 text-xl font-bold">Calm 4–6 Breathing</h3>
                    <p className="mt-1 text-xs text-[#B6C5BC]">
                      Slow 4-second inhale followed by a gentle 6-second exhale.
                    </p>
                  </div>

                  <div className="my-6 rounded-2xl bg-white/8 p-6 text-center">
                    <p className="text-xs uppercase tracking-wider text-[#D9F56C]">
                      {breathActive ? breathPhase : 'Ready when you are'}
                    </p>
                    <p className="font-mono-num mt-2 text-4xl font-extrabold">
                      {breathActive ? `${breathSec}s` : '4 : 6'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setBreathActive((b) => !b);
                      setBreathPhase('Inhale (4s)');
                      setBreathSec(4);
                    }}
                    className="min-h-[46px] w-full rounded-xl bg-[#D9F56C] text-xs font-bold text-[#101410]"
                  >
                    {breathActive ? 'Pause Breathing Guide' : 'Start Relaxation Breathing'}
                  </button>
                </div>

                {/* Interactive Recharts 7-day Sleep Duration & Stage Breakdown Bar Chart */}
                <RestSleepChart
                  state={state}
                  onFocusLogForm={() => bedInputRef.current?.focus()}
                />
              </div>
            )}

            {habitSub === 'hydrate' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-7">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                        Personal Hydration Log
                      </h2>
                      <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                        Flexible hydration tracking without rigid medical prescriptions.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={actions.toggleWaterUnit}
                      className="min-h-[40px] rounded-xl border border-black/12 px-3 text-xs font-semibold dark:border-white/15"
                    >
                      Unit: {state.waterUnit}
                    </button>
                  </div>

                  {state.fluidRestrictionMode ? (
                    <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-50 p-5 text-sm text-amber-950 dark:bg-amber-950/30 dark:text-amber-200">
                      <p className="font-bold">Medical Fluid Restriction Mode is Active</p>
                      <p className="mt-1 text-xs">
                        Daily hydration goals and reminders are disabled so you can follow your clinician’s personalised fluid guidance safely.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="mt-6 flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono-num text-4xl font-extrabold text-[#103B2C] dark:text-[#D9F56C]">
                            {state.waterUnit === 'cups'
                              ? `${(state.waterMl / 250).toFixed(1)} cups`
                              : `${state.waterMl} ml`}
                          </span>
                          <span className="font-mono-num text-sm text-[#65736A] dark:text-[#A9B8AF]">
                            /{' '}
                            {state.waterUnit === 'cups'
                              ? `${(state.waterGoalMl / 250).toFixed(1)} cups`
                              : `${state.waterGoalMl} ml`}
                          </span>
                        </div>
                        <span className="font-mono-num text-xs font-bold text-[#059669] dark:text-[#D9F56C]">
                          {Math.min(100, Math.round((state.waterMl / Math.max(1, state.waterGoalMl)) * 100))}%
                        </span>
                      </div>

                      {/* Smooth spring-animated hydration progress bar */}
                      <div
                        className="mt-3 h-3.5 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10"
                        role="progressbar"
                        aria-valuenow={state.waterMl}
                        aria-valuemin={0}
                        aria-valuemax={state.waterGoalMl}
                        aria-label="Daily hydration goal progress"
                      >
                        <div
                          className="hydrate-spring-fill h-full w-full origin-left rounded-full bg-gradient-to-r from-[#059669] to-[#D9F56C]"
                          style={{
                            transform: `scaleX(${Math.min(
                              1,
                              Math.max(0.02, state.waterMl / Math.max(1, state.waterGoalMl))
                            )})`,
                          }}
                        />
                      </div>

                      {/* Quick-add preset buttons (+250ml, +330ml, +500ml, +750ml) */}
                      <div className="mt-5">
                        <p className="mb-2 text-[11px] font-semibold text-[#65736A] dark:text-[#9FB0A6]">
                          Quick-add water presets
                        </p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {([250, 330, 500, 750] as const).map((presetMl) => (
                            <button
                              key={presetMl}
                              type="button"
                              onClick={() => actions.addWater(presetMl)}
                              className="font-mono-num min-h-[46px] rounded-xl bg-[#103B2C] px-3 text-xs font-bold text-white transition-transform active:scale-95 dark:bg-[#D9F56C] dark:text-[#101410]"
                            >
                              +{presetMl}ml
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {![250, 330, 500, 750].includes(state.waterContainerMl) && (
                          <button
                            type="button"
                            onClick={() => actions.addWater(state.waterContainerMl)}
                            className="min-h-[42px] rounded-xl border border-black/15 px-4 text-xs font-semibold text-[#103B2C] transition-transform active:scale-95 dark:border-white/15 dark:text-[#D9F56C]"
                          >
                            +{state.waterContainerMl}ml (My Container)
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => actions.addWater(-250)}
                          className="min-h-[42px] rounded-xl border border-black/15 px-4 text-xs font-semibold text-[#65736A] dark:border-white/15"
                        >
                          -250ml
                        </button>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-4 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-5">
                  <h3 className="text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
                    Container &amp; Safety Preferences
                  </h3>
                  <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                    Daily target (ml)
                    <input
                      type="number"
                      min={250}
                      max={4000}
                      step={250}
                      disabled={state.fluidRestrictionMode}
                      value={state.waterGoalMl}
                      onChange={(e) => actions.setWaterGoal(Number(e.target.value) || 1750)}
                      className="font-mono-num mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base disabled:opacity-50 dark:border-white/15 dark:bg-[#15241C]"
                    />
                  </label>
                  <label className="block text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                    Default cup/bottle size (ml)
                    <input
                      type="number"
                      min={100}
                      max={1000}
                      step={50}
                      value={state.waterContainerMl}
                      onChange={(e) => actions.setWaterContainer(Number(e.target.value) || 250)}
                      className="font-mono-num mt-1.5 min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C]"
                    />
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 pt-2 text-xs text-[#47554D] dark:text-[#C8D5CD]">
                    <input
                      type="checkbox"
                      checked={state.fluidRestrictionMode}
                      onChange={actions.toggleFluidRestriction}
                      className="mt-0.5 h-4 w-4 accent-[#059669]"
                    />
                    <span>
                      Enable <strong>Medical Fluid Restriction Mode</strong> (disables hydration goals and reminders)
                    </span>
                  </label>
                </div>

                {/* Interactive Recharts 7-day Hydration Intake Area Chart */}
                <HydrationAreaChart state={state} />
              </div>
            )}

            {habitSub === 'feel' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                      Private Reflection &amp; Gratitude
                    </h2>
                    <span className="text-xs font-semibold text-[#059669] dark:text-[#D9F56C]">
                      Local-only · Never shared
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                    Optional emotional reflection — never inferred from wearable readings and never shared automatically.
                  </p>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!feelGratitude.trim() && !feelReflection.trim()) return;
                      actions.addFeelEntry(feelMood, feelGratitude, feelReflection);
                      setFeelGratitude('');
                      setFeelReflection('');
                    }}
                    className="mt-5 space-y-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                        How does today feel? (Optional)
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(['calm', 'focused', 'tired', 'overwhelmed', 'grateful'] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setFeelMood(m)}
                            className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold capitalize ${
                              feelMood === m
                                ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                                : 'border border-black/12 bg-[#FAFAF6] text-[#47554D] dark:border-white/15 dark:bg-[#15241C] dark:text-[#C8D5CD]'
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <input
                      type="text"
                      value={feelGratitude}
                      onChange={(e) => setFeelGratitude(e.target.value)}
                      placeholder="One small thing you are grateful for today..."
                      className="min-h-[44px] w-full rounded-xl border border-black/15 bg-[#FAFAF6] px-3.5 text-base dark:border-white/15 dark:bg-[#15241C]"
                    />

                    <textarea
                      rows={3}
                      value={feelReflection}
                      onChange={(e) => setFeelReflection(e.target.value)}
                      placeholder="Private reflection note (stays on this device)..."
                      className="w-full rounded-xl border border-black/15 bg-[#FAFAF6] p-3.5 text-base dark:border-white/15 dark:bg-[#15241C]"
                    />

                    <button
                      type="submit"
                      className="min-h-[46px] rounded-xl bg-[#103B2C] px-6 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                    >
                      Save Private Entry
                    </button>
                  </form>

                  {state.feelEntries.length > 0 && (
                    <div className="mt-6 space-y-3 border-t border-black/8 pt-5 dark:border-white/10">
                      {state.feelEntries.map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-2xl bg-[#FAFAF6] p-4 text-xs dark:bg-[#15241C]"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold capitalize text-[#103B2C] dark:text-[#D9F56C]">
                              {entry.mood} · {new Date(entry.createdAt).toLocaleDateString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => actions.deleteFeelEntry(entry.id)}
                              aria-label="Delete journal entry"
                              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#65736A] hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {entry.gratitude && (
                            <p className="mt-1.5 font-medium text-[#101410] dark:text-[#F2F6F3]">
                              Gratitude: {entry.gratitude}
                            </p>
                          )}
                          {entry.reflection && (
                            <p className="mt-1 text-[#47554D] dark:text-[#C8D5CD]">{entry.reflection}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                    <PhoneCall className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                    <span>Verified Support Resources</span>
                  </div>
                  <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                    If you ever feel overwhelmed or in distress, reach out to a qualified professional or support line:
                  </p>
                  <ul className="mt-4 space-y-3">
                    {SUPPORT_DIRECTORY.map((item) => (
                      <li
                        key={item.name}
                        className="rounded-2xl bg-[#FAFAF6] p-3.5 text-xs dark:bg-[#15241C]"
                      >
                        <p className="font-bold text-[#101410] dark:text-[#F2F6F3]">{item.name}</p>
                        <p className="font-mono-num mt-0.5 font-semibold text-[#059669] dark:text-[#D9F56C]">
                          {item.contact}
                        </p>
                        <p className="mt-1 text-[#65736A] dark:text-[#A9B8AF]">{item.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= WELLNESS CONNECT TAB ================= */}
        {activeTab === 'connect' && (
          <WellnessConnectPanel
            devices={state.connectedDevices}
            readings={state.wearableReadings}
            syncLogs={state.syncLogs}
            conflictPolicy={state.syncConflictPolicy}
            syncConflicts={state.syncConflicts}
            healthcareConsent={state.healthcareConsent}
            userName={state.userName}
            onRegisterDevice={actions.registerConnectedDevice}
            onAddReadings={actions.addWearableReadings}
            onChangeConflictPolicy={actions.setSyncConflictPolicy}
            onResolveConflict={actions.resolveSyncConflict}
            onScanConflicts={actions.scanWearableConflicts}
            onClearLogs={actions.clearSyncLogs}
            onUpdatePermissions={actions.updateDevicePermissions}
            onSetPrimaryDevice={actions.setPrimaryDevice}
            onDisconnectDevice={actions.disconnectDevice}
            onDeleteReadings={actions.deleteWearableReadings}
            onImportToMove={actions.addMoveLog}
            onImportToRest={actions.addRestLog}
            onUpdateHealthcareConsent={actions.updateHealthcareConsent}
            onRevokeHealthcareConsent={actions.revokeHealthcareConsent}
          />
        )}

        {/* ================= FOCUS TAB ================= */}
        {activeTab === 'focus' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-3xl bg-[#101B14] p-7 text-white lg:col-span-6">
              <p className="text-xs font-semibold text-[#D9F56C]">Study Focus &amp; Screen Break Timer</p>
              <h2 className="mt-1 text-2xl font-bold">Calm Pomodoro Session</h2>

              <div className="mt-4 flex flex-wrap gap-2">
                {[15, 25, 50, 5].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => selectFocusPreset(mins)}
                    className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold ${
                      state.focusPresetMinutes === mins
                        ? 'bg-[#D9F56C] text-[#101410]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {mins === 5 ? '5m Break' : `${mins}m Focus`}
                  </button>
                ))}
              </div>

              <div className="my-7 rounded-3xl bg-white/8 p-8 text-center">
                <p className="font-mono-num text-6xl font-extrabold tracking-tight text-[#D9F56C]">
                  {formatClock(secondsLeft)}
                </p>
                <input
                  type="text"
                  value={focusLabel}
                  onChange={(e) => setFocusLabel(e.target.value)}
                  aria-label="Session label"
                  className="mt-4 w-full max-w-xs rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-center text-sm text-white placeholder:text-white/50"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="min-h-[48px] flex-1 rounded-xl bg-[#D9F56C] text-sm font-bold text-[#101410]"
                >
                  {timerRunning ? 'Pause Timer' : 'Start Focus Block'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(state.focusPresetMinutes * 60);
                  }}
                  className="min-h-[48px] rounded-xl border border-white/20 px-5 text-xs font-semibold text-white"
                >
                  Reset
                </button>
              </div>
              <p className="mt-3 text-xs text-[#A9B8AF]">
                Completing a timer automatically checks in today’s Focus habit and plays a soft chime. Remember the 20-20-20 eye break during rest intervals.
              </p>
            </div>

            <div className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-6">
              <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                Assignment &amp; Exam Prep Planner
              </h2>
              <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                Organise coursework calmly — stored locally on your device.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  actions.addAssignment(taskTitle, taskCourse, taskDue);
                  setTaskTitle('');
                  setTaskCourse('');
                }}
                className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Assignment or topic..."
                  className="min-h-[44px] rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C] sm:col-span-5"
                />
                <input
                  type="text"
                  value={taskCourse}
                  onChange={(e) => setTaskCourse(e.target.value)}
                  placeholder="Course"
                  className="min-h-[44px] rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C] sm:col-span-3"
                />
                <input
                  type="text"
                  value={taskDue}
                  onChange={(e) => setTaskDue(e.target.value)}
                  placeholder="Due"
                  className="min-h-[44px] rounded-xl border border-black/15 bg-[#FAFAF6] px-3 text-base dark:border-white/15 dark:bg-[#15241C] sm:col-span-2"
                />
                <button
                  type="submit"
                  aria-label="Add assignment"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410] sm:col-span-2"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>

              <ul className="mt-5 space-y-2.5">
                {state.assignments.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAFAF6] px-4 py-3 text-sm dark:bg-[#15241C]"
                  >
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => actions.toggleAssignment(task.id)}
                        className="h-5 w-5 accent-[#059669]"
                      />
                      <div>
                        <p
                          className={`font-semibold ${
                            task.completed
                              ? 'text-[#65736A] line-through'
                              : 'text-[#101410] dark:text-[#F2F6F3]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-[#65736A] dark:text-[#9FB0A6]">
                          {task.course} · {task.dueLabel}
                        </p>
                      </div>
                    </label>
                    <button
                      type="button"
                      onClick={() => actions.deleteAssignment(task.id)}
                      aria-label={`Remove ${task.title}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#65736A] hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* ================= LEARN TAB ================= */}
        {activeTab === 'learn' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-3 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                  Educational Library &amp; Reading Progress
                </h2>
                <p className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                  {state.readArticleIds.length} of {WELLNESS_ARTICLES.length} guides completed ·{' '}
                  {state.bookmarkedArticleIds.length} saved
                </p>
              </div>
              <button
                type="button"
                onClick={() => actions.setMode(state.mode === 'sakinah' ? 'student' : 'sakinah')}
                className="min-h-[42px] rounded-xl border border-[#C5A059]/40 px-4 text-xs font-semibold text-[#96742E] dark:text-[#F7ED87]"
              >
                {state.mode === 'sakinah' ? 'Hide Sakinah Adhkar' : 'Show Optional Sakinah Adhkar'}
              </button>
            </div>

            {state.mode === 'sakinah' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {SAKINAH_RESOURCES.map((item) => {
                  const done = state.sakinahCompletedIds.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      className="rounded-3xl border border-[#C5A059]/35 bg-white p-6 dark:bg-[#101B14]"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#96742E] dark:text-[#F7ED87]">
                          {item.source}
                        </span>
                        <button
                          type="button"
                          onClick={() => actions.toggleSakinahComplete(item.id)}
                          className={`min-h-[34px] rounded-lg px-3 font-semibold ${
                            done
                              ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                              : 'bg-black/5 text-[#47554D] dark:bg-white/10 dark:text-[#C8D5CD]'
                          }`}
                        >
                          {done ? 'Reflected' : 'Reflect'}
                        </button>
                      </div>
                      <p
                        className="mt-3 text-right text-2xl leading-loose text-[#103B2C] dark:text-[#D9F56C]"
                        dir="rtl"
                      >
                        {item.arabic}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#101410] dark:text-[#F2F6F3]">
                        {item.transliteration}
                      </p>
                      <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                        {item.meaning[language]}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {WELLNESS_ARTICLES.map((art) => {
                const isRead = state.readArticleIds.includes(art.id);
                const isSaved = state.bookmarkedArticleIds.includes(art.id);
                return (
                  <article
                    key={art.id}
                    className="flex flex-col justify-between rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#65736A] dark:text-[#A9B8AF]">
                        <span className="font-semibold text-[#059669] dark:text-[#D9F56C]">
                          {art.category} · {art.readMinutes} min
                        </span>
                        <button
                          type="button"
                          onClick={() => actions.toggleBookmark(art.id)}
                          aria-label="Bookmark guide"
                          className="p-1"
                        >
                          <Bookmark
                            className={`h-4 w-4 ${
                              isSaved
                                ? 'fill-[#059669] text-[#059669] dark:fill-[#D9F56C] dark:text-[#D9F56C]'
                                : ''
                            }`}
                          />
                        </button>
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
                        {art.title[language]}
                      </h3>
                      <p className="mt-2 text-sm text-[#65736A] dark:text-[#A9B8AF]">
                        {art.summary[language]}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between pt-3">
                      <span className="text-xs text-[#65736A] dark:text-[#9FB0A6]">
                        {isRead ? 'Completed' : art.sourceName}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(art)}
                        className="min-h-[40px] rounded-xl bg-[#103B2C] px-4 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                      >
                        Read
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {selectedArticle && (
              <div className="rounded-3xl border border-[#059669]/35 bg-white p-6 dark:bg-[#101B14]">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {selectedArticle.title[language]}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    className="min-h-[38px] rounded-lg px-3 text-xs font-semibold text-[#65736A]"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#2A352E] dark:text-[#C8D5CD]">
                  {selectedArticle.body[language].map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    actions.markArticleRead(selectedArticle.id);
                    setSelectedArticle(null);
                  }}
                  className="mt-5 min-h-[44px] rounded-xl bg-[#103B2C] px-5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                >
                  Mark as Read
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= PROFILE & REPORTS TAB ================= */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <FirebaseAccountCard
              firebaseUser={firebaseUser}
              authReady={authReady}
              state={state}
              streakDays={streakDays}
            />

            <WellnessReportPanel
              state={state}
              streakDays={streakDays}
              onExportCsv={actions.exportWellnessCsv}
              onExportPdf={actions.exportWellnessPdf}
              onExportJson={actions.exportAllDataJson}
              onOpenCustomModal={() => setReportModalOpen(true)}
            />

            <div className="no-print grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-6 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-6">
                <div>
                  <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                    Personalise Experience &amp; Mode
                  </h2>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      actions.setUserName(nameDraft);
                    }}
                    className="mt-4 flex gap-2"
                  >
                    <input
                      type="text"
                      value={nameDraft}
                      onChange={(e) => setNameDraft(e.target.value)}
                      aria-label="Display name"
                      className="min-h-[44px] flex-1 rounded-xl border border-black/15 bg-[#FAFAF6] px-3.5 text-base dark:border-white/15 dark:bg-[#15241C]"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] rounded-xl bg-[#103B2C] px-4 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                    >
                      Save Name
                    </button>
                  </form>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#47554D] dark:text-[#C8D5CD]">
                    Active Wellness Mode
                  </p>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(Object.keys(modeLabels) as WellnessMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => actions.setMode(m)}
                        className={`min-h-[44px] rounded-xl px-3.5 text-left text-xs font-semibold ${
                          state.mode === m
                            ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                            : 'border border-black/10 bg-[#FAFAF6] text-[#101410] dark:border-white/15 dark:bg-[#15241C] dark:text-[#F2F6F3]'
                        }`}
                      >
                        {modeLabels[m]}
                      </button>
                    ))}
                  </div>
                </div>

                {state.mode === 'campus' && (
                  <div className="rounded-2xl border border-[#059669]/30 bg-[#DDF5D8]/40 p-4 text-xs dark:bg-[#173225]">
                    <p className="font-bold text-[#103B2C] dark:text-[#D9F56C]">
                      Campus Wellness OS Privacy Architecture
                    </p>
                    <p className="mt-1 text-[#2A352E] dark:text-[#C8D5CD]">
                      Prospective university pilot model (e.g., IIUM — not endorsed or adopted). Cohort analytics strictly suppress groups under 10 users, and administrators never see private Feel journals.
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {(['en', 'ms', 'ar'] as const).map((langCode) => (
                    <button
                      key={langCode}
                      type="button"
                      onClick={() => onChangeLanguage(langCode)}
                      className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold ${
                        language === langCode
                          ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                          : 'border border-black/12 dark:border-white/15'
                      }`}
                    >
                      {langCode === 'en' ? 'English' : langCode === 'ms' ? 'Bahasa Melayu' : 'العربية (RTL)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-5 rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] lg:col-span-6">
                <h2 className="text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                  Privacy Controls &amp; Account Deletion
                </h2>
                <p className="text-xs leading-relaxed text-[#65736A] dark:text-[#A9B8AF]">
                  Essential privacy, consent withdrawal, and local data deletion are always free and never gated behind a subscription.
                </p>

                <div className="flex flex-wrap gap-3">
                  {!confirmReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-red-500/30 px-4 text-xs font-semibold text-red-700 dark:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      <span>Delete All Local Data</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          actions.clearAllLocalData();
                          setConfirmReset(false);
                        }}
                        className="min-h-[44px] rounded-xl bg-red-600 px-4 text-xs font-semibold text-white"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="min-h-[44px] rounded-xl border border-black/15 px-3 text-xs font-semibold dark:border-white/15"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="border-t border-black/8 pt-4 dark:border-white/10">
                  <p className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                    Have an existing TGPU Wellness account?
                  </p>
                  <a
                    href="/account.html"
                    className="mt-2 inline-flex min-h-[42px] items-center rounded-xl border border-black/15 px-4 text-xs font-semibold text-[#103B2C] dark:border-white/15 dark:text-[#D9F56C]"
                  >
                    Go to Account Sign In →
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Bar (5 balanced destinations <= 15% viewport height) */}
      <nav
        aria-label="Mobile app navigation"
        className="no-print pb-safe fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-black/10 bg-white/95 backdrop-blur-md dark:border-white/12 dark:bg-[#101B14]/95 md:hidden"
      >
        {(
          [
            { id: 'today', label: t.app.tabs.today, icon: LayoutDashboard },
            { id: 'habits', label: t.app.tabs.habits, icon: CheckSquare },
            { id: 'connect', label: 'Connect', icon: Watch },
            { id: 'focus', label: t.app.tabs.focus, icon: Timer },
            { id: 'learn', label: t.app.tabs.learn, icon: BookOpen },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                active
                  ? 'text-[#103B2C] dark:text-[#D9F56C]'
                  : 'text-[#65736A] dark:text-[#9FB0A6]'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Dedicated PDF / CSV Report Customization Modal */}
      <ReportCustomizationModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        state={state}
        streakDays={streakDays}
        onExportPdf={(opts) => {
          actions.exportWellnessPdf(opts);
          setExportFeedback('Exported customized PDF report with selected date range, charts & journal options.');
          window.setTimeout(() => setExportFeedback(null), 4000);
        }}
        onExportCsv={(opts) => {
          actions.exportWellnessCsv(opts);
          setExportFeedback('Exported customized CSV log with selected date range, charts & journal options.');
          window.setTimeout(() => setExportFeedback(null), 4000);
        }}
      />

      {/* AI Wellness Assistant Drawer */}
      <AIWellnessAssistantDrawer
        open={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
        state={state}
        streakDays={streakDays}
      />
    </div>
  );
};
