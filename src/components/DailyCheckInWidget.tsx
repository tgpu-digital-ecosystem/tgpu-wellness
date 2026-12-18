import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Moon,
  Droplets,
  Brain,
  Check,
  Pause,
  Play,
  RotateCcw,
  ArrowUpRight,
  Lock,
} from 'lucide-react';
import { DailyHabitItem, PillarId } from '../types';
import { Translations } from '../data/i18n';
import { StreakCelebrationBadge } from './StreakCelebrationBadge';

interface DailyCheckInWidgetProps {
  t: Translations;
  habits: DailyHabitItem[];
  streakDays: number;
  onToggleHabit: (id: DailyHabitItem['id']) => void;
  onTogglePauseHabit: (id: DailyHabitItem['id']) => void;
  onResetDay: () => void;
  onOpenModule: (pillar: PillarId) => void;
}

const HABIT_META: Record<
  DailyHabitItem['id'],
  { icon: React.ComponentType<{ className?: string }>; accentClass: string; subtitle: string }
> = {
  move: {
    icon: Activity,
    accentClass: 'text-[#059669] dark:text-[#D9F56C]',
    subtitle: 'Stretch or gentle walk',
  },
  rest: {
    icon: Moon,
    accentClass: 'text-[#103B2C] dark:text-[#F7ED87]',
    subtitle: 'Screen-free wind-down',
  },
  hydrate: {
    icon: Droplets,
    accentClass: 'text-[#059669] dark:text-[#93E6C3]',
    subtitle: 'Steady daily sips',
  },
  focus: {
    icon: Brain,
    accentClass: 'text-[#103B2C] dark:text-[#D9F56C]',
    subtitle: 'Calm study block',
  },
};

export const DailyCheckInWidget: React.FC<DailyCheckInWidgetProps> = ({
  t,
  habits,
  streakDays,
  onToggleHabit,
  onTogglePauseHabit,
  onResetDay,
  onOpenModule,
}) => {
  const [poppedIds, setPoppedIds] = useState<DailyHabitItem['id'][]>([]);
  const prevCompletedRef = useRef<Set<DailyHabitItem['id']>>(
    new Set(habits.filter((h) => h.completed && !h.paused).map((h) => h.id))
  );

  useEffect(() => {
    const nowDone = new Set(habits.filter((h) => h.completed && !h.paused).map((h) => h.id));
    const newlyChecked: DailyHabitItem['id'][] = [];
    nowDone.forEach((id) => {
      if (!prevCompletedRef.current.has(id)) {
        newlyChecked.push(id);
      }
    });
    prevCompletedRef.current = nowDone;
    if (newlyChecked.length > 0) {
      setPoppedIds((prev) => Array.from(new Set([...prev, ...newlyChecked])));
      const timer = window.setTimeout(() => {
        setPoppedIds((curr) => curr.filter((id) => !newlyChecked.includes(id)));
      }, 300);
      return () => window.clearTimeout(timer);
    }
  }, [habits]);

  const activeHabits = habits.filter((h) => !h.paused);
  const completedCount = activeHabits.filter((h) => h.completed).length;
  const totalActive = activeHabits.length;
  const progressPct = totalActive > 0 ? Math.round((completedCount / totalActive) * 100) : 0;

  const handleToggle = (id: DailyHabitItem['id']) => {
    setPoppedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    onToggleHabit(id);
    window.setTimeout(() => {
      setPoppedIds((curr) => curr.filter((x) => x !== id));
    }, 300);
  };

  return (
    <section
      id="daily-checkin"
      aria-labelledby="checkin-title"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="rounded-3xl border border-black/8 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-[#101B14] sm:p-10">
        <div className="flex flex-col justify-between gap-6 border-b border-black/8 pb-6 dark:border-white/10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
              {t.quickCheckIn.kicker}
            </p>
            <h2
              id="checkin-title"
              className="mt-2 text-balance text-2xl font-bold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-3xl"
            >
              {t.quickCheckIn.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
              {t.quickCheckIn.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 lg:shrink-0">
            {/* Consecutive check-in celebration badge */}
            <StreakCelebrationBadge streakDays={streakDays} compact />

            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0">
                <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-black/8 dark:text-white/10"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={125.66}
                    strokeDashoffset={125.66 - (125.66 * progressPct) / 100}
                    className="text-[#059669] transition-all duration-300 dark:text-[#D9F56C]"
                  />
                </svg>
                <span className="font-mono-num absolute inset-0 flex items-center justify-center text-xs font-semibold text-[#101410] dark:text-[#F2F6F3]">
                  {completedCount}/{totalActive}
                </span>
              </div>
              <div className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                <p className="font-semibold text-[#101410] dark:text-[#F2F6F3]">
                  {completedCount} of {totalActive}
                </p>
                <p>{t.quickCheckIn.progressLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onResetDay}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 px-3.5 py-2 text-xs font-semibold text-[#47554D] transition-colors hover:bg-black/5 dark:border-white/15 dark:text-[#C8D5CD] dark:hover:bg-white/5"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.quickCheckIn.resetDay}</span>
            </button>
          </div>
        </div>

        {/* 4 interactive local check-in cards with smooth scaling check-off animation */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {habits.map((habit) => {
            const meta = HABIT_META[habit.id];
            const Icon = meta.icon;
            const isChecked = habit.completed && !habit.paused;
            const isPopping = poppedIds.includes(habit.id);

            return (
              <div
                key={habit.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition-all duration-200 ${
                  isPopping ? 'animate-habit-pop' : ''
                } ${
                  habit.paused
                    ? 'border-black/8 bg-[#F4F5F1] opacity-70 dark:border-white/10 dark:bg-[#0D1611]'
                    : isChecked
                    ? 'border-[#059669]/40 bg-[#DDF5D8]/55 dark:border-[#D9F56C]/40 dark:bg-[#173325]'
                    : 'border-black/10 bg-[#FAFAF6] hover:border-black/20 dark:border-white/10 dark:bg-[#14231B] dark:hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white shadow-xs transition-transform duration-200 dark:bg-[#101B14] ${
                          isChecked ? 'scale-105' : ''
                        } ${meta.accentClass}`}
                      >
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
                          {habit.title}
                        </h3>
                        <p className="text-xs text-[#65736A] dark:text-[#9FB0A6]">{meta.subtitle}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onTogglePauseHabit(habit.id)}
                      title={habit.paused ? 'Resume habit' : 'Pause habit'}
                      aria-label={habit.paused ? `Resume ${habit.title}` : `Pause ${habit.title}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#65736A] hover:bg-black/5 dark:text-[#A9B8AF] dark:hover:bg-white/10"
                    >
                      {habit.paused ? (
                        <Play className="h-3.5 w-3.5" />
                      ) : (
                        <Pause className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>

                  <p className="mt-4 text-sm font-medium text-[#2A352E] dark:text-[#D9E5DD]">
                    {habit.goalLabel}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 pt-3">
                  <button
                    type="button"
                    disabled={habit.paused}
                    onClick={() => handleToggle(habit.id)}
                    aria-pressed={isChecked}
                    className={`inline-flex min-h-[44px] min-w-0 flex-1 basis-full items-center justify-center gap-2 rounded-xl px-3 text-center [overflow-wrap:anywhere] sm:basis-auto sm:px-4 py-2 text-xs font-semibold transition-all duration-150 active:scale-95 disabled:cursor-not-allowed ${
                      habit.paused
                        ? 'bg-black/10 text-[#65736A] dark:bg-white/10 dark:text-[#8E9E95]'
                        : isChecked
                        ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                        : 'border border-black/15 bg-white text-[#101410] hover:bg-[#103B2C] hover:text-white dark:border-white/15 dark:bg-[#101B14] dark:text-[#F2F6F3] dark:hover:bg-[#D9F56C] dark:hover:text-[#101410]'
                    }`}
                  >
                    <Check
                      className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                        isPopping ? 'animate-check-pop' : isChecked ? 'scale-110' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {habit.paused
                        ? t.quickCheckIn.pausedBadge
                        : isChecked
                        ? t.quickCheckIn.completedBadge
                        : `Check in ${habit.title}`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenModule(habit.id)}
                    aria-label={`Open ${habit.title} module`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/10 text-[#47554D] transition-colors hover:bg-black/5 dark:border-white/15 dark:text-[#C8D5CD] dark:hover:bg-white/5"
                  >
                    <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-black/8 pt-5 dark:border-white/10 sm:flex-row sm:items-center">
          <p className="flex items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            <Lock className="h-3.5 w-3.5 shrink-0 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            <span>{t.quickCheckIn.privacyNote}</span>
          </p>

          <button
            type="button"
            onClick={() => onOpenModule('move')}
            className="inline-flex min-h-[44px] max-w-full min-w-0 items-center gap-2 rounded-xl bg-[#103B2C] px-5 text-start [overflow-wrap:anywhere] py-2.5 text-xs font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5 dark:bg-[#D9F56C] dark:text-[#101410]"
          >
            <span>{t.quickCheckIn.openFullDashboard}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
