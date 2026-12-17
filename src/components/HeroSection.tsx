import React from 'react';
import { ArrowUpRight, Bell, Check, Droplets } from 'lucide-react';
import heroStudentImg from '../assets/images/hero_student_calm_1797540153210.jpg';
import heroWalkImg from '../assets/images/hero_outdoor_walk_1797540149230.jpg';
import hydrateImg from '../assets/images/bento_hydrate_mindful_1797540151421.jpg';
import { Translations } from '../data/i18n';
import { DailyHabitItem, WellnessState } from '../types';

interface HeroSectionProps {
  t: Translations;
  state: WellnessState;
  onToggleHabit: (id: DailyHabitItem['id']) => void;
  onAddWater: (ml: number) => void;
  onOpenApp: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  t,
  state,
  onToggleHabit,
  onAddWater,
  onOpenApp,
}) => {
  const activeHabits = state.habits.filter((h) => !h.paused);
  const completedCount = activeHabits.filter((h) => h.completed).length;
  const pct = activeHabits.length > 0 ? Math.round((completedCount / activeHabits.length) * 100) : 0;
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

  return (
    <section
      id="top"
      aria-labelledby="hero-headline"
      className="relative overflow-hidden border-b border-black/6 pb-16 pt-8 dark:border-white/8 lg:pb-24 lg:pt-12"
    >
      <div className="luminous-lime-mint pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Three-panel editorial & interactive device composition inspired by Peridot references */}
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-6 md:grid-cols-12">
          {/* Left natural student lifestyle card + gentle reminder preview */}
          <div className="relative hidden md:col-span-4 md:block">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-black/8 bg-[#DDF5D8] dark:border-white/10 dark:bg-[#14231B]">
              <img
                src={heroStudentImg}
                alt="University student gently stretching by a sunlit window"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>

            <div className="mt-3 rounded-2xl border border-black/8 bg-white/95 p-3.5 shadow-sm backdrop-blur-sm dark:border-white/12 dark:bg-[#101B14]/95">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#103B2C] text-[#D9F56C]">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {t.hero.reminderCardTitle}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#65736A] dark:text-[#A9B8AF]">
                    {t.hero.reminderCardBody}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Center live interactive smartphone dashboard preview */}
          <div className="md:col-span-4">
            <div className="mx-auto max-w-[330px] rounded-[2.25rem] border-[6px] border-[#101410] bg-[#FAFAF6] p-4 shadow-xl dark:border-[#24382C] dark:bg-[#101B14]">
              <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-black/15 dark:bg-white/15" aria-hidden="true" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#65736A] dark:text-[#9FB0A6]">{t.hero.phoneGreeting}</p>
                  <p className="text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {state.userName}
                  </p>
                </div>
                <span className="font-mono-num rounded-xl bg-[#DDF5D8] px-2.5 py-1 text-xs font-semibold text-[#103B2C] dark:bg-[#1A3828] dark:text-[#D9F56C]">
                  {pct}%
                </span>
              </div>

              {/* Interactive live summary inside phone */}
              <div className="mt-3 rounded-2xl bg-[#101B14] p-3.5 text-white dark:bg-[#0B140F]">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#B6C5BC]">{t.hero.phoneSub}</span>
                  <span className="font-mono-num text-xs font-semibold text-[#D9F56C]">
                    {completedCount}/{activeHabits.length}
                  </span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {state.habits.map((habit) => (
                    <button
                      key={habit.id}
                      type="button"
                      disabled={habit.paused}
                      onClick={() => onToggleHabit(habit.id)}
                      className="flex min-h-[38px] w-full items-center justify-between rounded-xl bg-white/8 px-3 py-1.5 text-left text-xs transition-colors hover:bg-white/14 disabled:opacity-50"
                    >
                      <span className="font-medium text-white">{habit.title}</span>
                      <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-full ${
                          habit.completed && !habit.paused
                            ? 'bg-[#D9F56C] text-[#101410]'
                            : 'border border-white/30 text-transparent'
                        }`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick water tap inside phone */}
              <div className="mt-3 flex items-center justify-between rounded-2xl border border-black/8 bg-white p-3 dark:border-white/10 dark:bg-[#15241C]">
                <div className="flex items-center gap-2">
                  <Droplets className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold text-[#101410] dark:text-[#F2F6F3]">Hydrate</p>
                    <p className="font-mono-num text-xs text-[#65736A] dark:text-[#9FB0A6]">
                      {state.fluidRestrictionMode
                        ? 'Medical pause'
                        : `${state.waterMl} / ${state.waterGoalMl} ml`}
                    </p>
                  </div>
                </div>
                {!state.fluidRestrictionMode && (
                  <button
                    type="button"
                    onClick={() => onAddWater(state.waterContainerMl)}
                    className="min-h-[36px] rounded-xl bg-[#D9F56C] px-3 text-xs font-bold text-[#101410] transition-transform active:scale-95"
                  >
                    +{state.waterContainerMl}ml
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right outdoor walk photo + live weekly progress card */}
          <div className="relative hidden md:col-span-4 md:block">
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-black/8 bg-[#DDF5D8] dark:border-white/10 dark:bg-[#14231B]">
              <img
                src={heroWalkImg}
                alt="Young adult walking outdoors on a sunlit tropical path"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            </div>

            <div className="mt-3 rounded-2xl border border-white/10 bg-[#101B14] p-4 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-[#A9B8AF]">{t.hero.weeklyCardLabel}</p>
                  <p className="text-xs font-medium text-[#D9F56C]">{t.hero.weeklyCardSub}</p>
                </div>
                <span className="font-mono-num text-sm font-bold text-white">
                  {state.weeklyBalance.reduce((a, b) => a + b, 0)} check-ins
                </span>
              </div>
              <div className="mt-3 grid grid-cols-7 items-end gap-1.5" aria-hidden="true">
                {state.weeklyBalance.map((val, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div className="flex h-10 w-full items-end rounded-md bg-white/10 p-0.5">
                      <div
                        className={`w-full rounded-sm transition-all ${
                          idx === 6 ? 'bg-[#D9F56C]' : 'bg-[#059669]'
                        }`}
                        style={{ height: `${Math.max(18, (val / 4) * 100)}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-[10px] text-[#A9B8AF]">{days[idx]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Oversized Editorial Hero Copy */}
        <div className="mx-auto mt-12 max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
            {t.hero.eyebrow}
          </p>

          <h1
            id="hero-headline"
            className="mt-3 text-balance text-4xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-5xl lg:text-6xl"
          >
            {t.hero.headline.split(',')[0]},{' '}
            <span className="inline-flex items-center align-middle">
              <img
                src={hydrateImg}
                alt=""
                aria-hidden="true"
                className="mx-1.5 inline-block h-10 w-16 rounded-full border border-black/10 object-cover sm:h-12 sm:w-20"
              />
            </span>{' '}
            {t.hero.headline.split(',')[1] ?? ''}
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#47554D] dark:text-[#B6C5BC] sm:text-lg">
            {t.hero.subcopy}
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onOpenApp}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#103B2C] px-7 py-3 text-sm font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#0B2B20] dark:bg-[#D9F56C] dark:text-[#101410] dark:hover:bg-[#E7FA9B] sm:w-auto"
            >
              <span>{t.hero.primaryCta}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#daily-checkin"
              className="inline-flex min-h-[48px] w-full items-center justify-center whitespace-nowrap rounded-full border border-black/15 bg-white px-7 py-3 text-sm font-semibold text-[#101410] transition-colors hover:bg-black/5 dark:border-white/15 dark:bg-[#101B14] dark:text-[#F2F6F3] dark:hover:bg-white/8 sm:w-auto"
            >
              {t.hero.secondaryCta}
            </a>
          </div>

          {/* Unboxed metadata trust line with typographic separators */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-medium text-[#65736A] dark:text-[#A9B8AF]">
            {t.hero.trustItems.map((item, idx) => (
              <React.Fragment key={item}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{item}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
