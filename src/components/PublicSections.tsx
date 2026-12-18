import React, { useState } from 'react';
import {
  Activity,
  Moon,
  Droplets,
  Brain,
  HeartHandshake,
  BookOpen,
  ArrowUpRight,
  ChevronDown,
  Search,
  Bookmark,
  CheckCircle2,
  X,
  ExternalLink,
  ShieldCheck,
  Watch,
  Bluetooth,
  Smartphone,
  FileSpreadsheet,
} from 'lucide-react';
import restImg from '../assets/images/bento_rest_morning_1797540152313.jpg';
import hydrateImg from '../assets/images/bento_hydrate_mindful_1797540151421.jpg';
import familyImg from '../assets/images/library_family_wellness_1797540153632.jpg';
import studentImg from '../assets/images/hero_student_calm_1797540153210.jpg';
import { FAQ_ITEMS, WELLNESS_ARTICLES } from '../data/content';
import { WEARABLE_COMPATIBILITY_MATRIX } from '../data/wearables';
import { Translations } from '../data/i18n';
import {
  FaqItem,
  Language,
  PillarId,
  WellnessArticle,
  WellnessMode,
  WellnessState,
} from '../types';
import { DeviceSyncBadge } from './DeviceSyncBadge';

interface PublicSectionsProps {
  t: Translations;
  language: Language;
  state: WellnessState;
  onOpenModule: (pillar: PillarId) => void;
  onOpenConnect: () => void;
  onAddWater: (ml: number) => void;
  onToggleReminder: (key: keyof WellnessState['reminders']) => void;
  onSelectMode: (mode: WellnessMode) => void;
  onToggleBookmark: (id: string) => void;
  onMarkArticleRead: (id: string) => void;
}

export const PublicSections: React.FC<PublicSectionsProps> = ({
  t,
  language,
  state,
  onOpenModule,
  onOpenConnect,
  onAddWater,
  onToggleReminder,
  onSelectMode,
  onToggleBookmark,
  onMarkArticleRead,
}) => {
  const [libraryCategory, setLibraryCategory] = useState<string>('All');
  const [libraryQuery, setLibraryQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<WellnessArticle | null>(null);
  const [faqCategory, setFaqCategory] = useState<'all' | FaqItem['category']>('all');
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);

  const categories = [
    'All',
    'Sleep hygiene',
    'Study habits',
    'Hydration',
    'Gentle movement',
    'Family routines',
    'Islamic wellbeing',
  ];

  const filteredArticles = WELLNESS_ARTICLES.filter((article) => {
    const matchesCat = libraryCategory === 'All' || article.category === libraryCategory;
    const q = libraryQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      article.title[language].toLowerCase().includes(q) ||
      article.summary[language].toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const featuredArticle =
    filteredArticles.find((a) => a.featured) ?? filteredArticles[0] ?? null;
  const gridArticles = filteredArticles.filter((a) => a.id !== featuredArticle?.id);

  const filteredFaqs = FAQ_ITEMS.filter(
    (item) => faqCategory === 'all' || item.category === faqCategory
  );

  const modesData: {
    id: WellnessMode;
    title: string;
    status: 'available' | 'preview';
    desc: string;
  }[] = [
    {
      id: 'personal',
      title: 'Personal Wellness',
      status: 'available',
      desc: 'Your everyday calm dashboard across Move, Rest, Hydrate, Focus, Feel, and Learn.',
    },
    {
      id: 'student',
      title: 'Student Wellness',
      status: 'available',
      desc: 'Built for university students: Pomodoro blocks, assignment planner, exam wind-down, and support directory.',
    },
    {
      id: 'sakinah',
      title: 'Sakinah Wellness',
      status: 'available',
      desc: 'Optional Islamic reflection mode with verified daily adhkar, Arabic harakat, and gratitude prompts.',
    },
    {
      id: 'senior',
      title: 'Senior Wellness',
      status: 'available',
      desc: 'Accessibility-first layout with larger typography, gentle seated routines, and 56px+ controls.',
    },
    {
      id: 'family',
      title: 'Family Wellness',
      status: 'preview',
      desc: 'Shared household routines without calorie targets or emotional surveillance. Minor accounts remain gated.',
    },
    {
      id: 'campus',
      title: 'Campus Wellness OS',
      status: 'preview',
      desc: 'Privacy-preserving university sponsorship model with cohort-level anonymous insights (IIUM prospective pilot).',
    },
  ];

  const pricingTiers = [
    {
      name: 'Wellness Basic',
      price: 'RM0',
      period: 'forever',
      desc: 'Complete 6-pillar local-first routines, BLE & export import, and data portability.',
      features: [
        'All 6 interactive wellness pillars',
        'Local Web Bluetooth & JSON wearable import',
        'CSV, printable PDF & JSON wellness reports',
        'English, Bahasa Melayu & Arabic RTL',
        'Privacy, consent & deletion always free',
      ],
      variant: 'light' as const,
      cta: 'Start Free Now',
      action: () => onOpenModule('move'),
    },
    {
      name: 'Wellness Plus',
      price: 'RM9.90',
      period: '/month (proposed)',
      popular: true,
      desc: 'Proposed personal upgrade for multi-device encrypted sync and cloud wearable bridges.',
      features: [
        'Everything in Wellness Basic',
        'Optional encrypted cross-device sync',
        'Automated OAuth wearable sync when live',
        'Extended 12-month routine trend archive',
        'Zero advertising or health data resale',
      ],
      variant: 'dark' as const,
      cta: 'Explore Personal Mode',
      action: () => onOpenModule('move'),
    },
    {
      name: 'Family Plus',
      price: 'RM19.90',
      period: '/month (proposed)',
      desc: 'Proposed shared household routines for up to 5 profiles with private journals.',
      features: [
        'Up to 5 family household profiles',
        'Shared Move, Rest & Hydrate encouragement',
        'Private Feel journals strictly isolated',
        'Senior accessibility mode included',
        'Guardian consent & audit controls',
      ],
      variant: 'lime' as const,
      cta: 'Preview Family Mode',
      action: () => onSelectMode('family'),
    },
    {
      name: 'Institutional Wellness',
      price: 'Pilot',
      period: 'campus / school',
      desc: 'Proposed campus & school sponsorship with anonymised cohort-level insights.',
      features: [
        'Sponsored Student Plus access for cohorts',
        'Optional FHIR R4 Healthcare Connect bridge',
        'No individual student journals exposed',
        'Explicit user-revocable data sharing',
        'Dedicated safeguarding governance',
      ],
      variant: 'light' as const,
      cta: 'Inspect Wellness Connect',
      action: onOpenConnect,
    },
  ];

  return (
    <>
      {/* 1. Six Wellness Pillars Asymmetric Bento Grid */}
      <section
        id="pillars"
        aria-labelledby="pillars-title"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24"
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
              06 · {t.pillars.kicker}
            </p>
            <h2
              id="pillars-title"
              className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl"
            >
              {t.pillars.title}
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#65736A] dark:text-[#A9B8AF]">
            {t.pillars.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-6">
          {/* MOVE — Wide Col-Span-4 gradient Bento card */}
          <div className="promo-lime-card flex flex-col justify-between rounded-3xl border border-black/8 p-7 dark:border-white/10 md:col-span-4">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-sm">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#103B2C] dark:text-[#D9F56C]">
                  <Activity className="h-4 w-4" aria-hidden="true" />
                  MOVE
                </span>
                <h3 className="mt-2 text-2xl font-bold text-[#101410] dark:text-white">
                  Movement that adapts to your energy
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2D3B32] dark:text-[#C8D5CD]">
                  Log gentle desk stretches, campus walks, or seated mobility minutes without step-tracking pressure.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenModule('move')}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#103B2C] px-5 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5 dark:bg-[#D9F56C] dark:text-[#101410]"
                >
                  <span>Open Move Tracker</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="w-full max-w-[230px] rounded-2xl border border-black/10 bg-white/90 p-4 dark:border-white/15 dark:bg-[#101B14]/90">
                <p className="text-xs font-semibold text-[#65736A] dark:text-[#9FB0A6]">
                  Today’s movement log
                </p>
                <p className="font-mono-num mt-1 text-2xl font-extrabold text-[#103B2C] dark:text-[#D9F56C]">
                  {state.moveLogs
                    .filter((l) => l.date === state.todayDate)
                    .reduce((s, l) => s + l.minutes, 0)}{' '}
                  <span className="text-xs font-medium text-[#65736A] dark:text-[#A9B8AF]">
                    / {state.moveGoalMinutes} min
                  </span>
                </p>
                <div className="mt-3 space-y-1.5 text-xs text-[#2D3B32] dark:text-[#D9E5DD]">
                  <div className="flex items-center justify-between">
                    <span>Desk shoulder stretch</span>
                    <span className="font-mono-num">5m</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Seated mobility</span>
                    <span className="font-mono-num">8m</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* REST — Col-Span-2 photo Bento card */}
          <button
            type="button"
            onClick={() => onOpenModule('rest')}
            className="group relative flex min-h-[270px] flex-col justify-end overflow-hidden rounded-3xl border border-black/8 text-left dark:border-white/10 md:col-span-2"
          >
            <img
              src={restImg}
              alt="Peaceful morning bedroom with soft linen bedding"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
            <div className="relative p-6 text-white">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D9F56C]">
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                REST
              </span>
              <h3 className="mt-1 text-xl font-bold">Sleep &amp; Wind-Down</h3>
              <p className="mt-1 text-xs text-white/85">
                Log sleep times, run a 4-6 breathing timer, and wind down screen-free.
              </p>
            </div>
          </button>

          {/* HYDRATE — Col-Span-2 dark forest card with live quick-log */}
          <div className="flex flex-col justify-between rounded-3xl bg-[#101B14] p-6 text-white md:col-span-2">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D9F56C]">
                  <Droplets className="h-4 w-4" aria-hidden="true" />
                  HYDRATE
                </span>
                <button
                  type="button"
                  onClick={() => onOpenModule('hydrate')}
                  aria-label="Open Hydrate module"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
              <p className="font-mono-num mt-4 text-3xl font-extrabold text-[#D9F56C]">
                {state.fluidRestrictionMode ? 'Paused' : `${state.waterMl} ml`}
              </p>
              <p className="mt-1 text-xs text-[#B6C5BC]">
                {state.fluidRestrictionMode
                  ? 'Medical fluid restriction mode active.'
                  : `Target: ${state.waterGoalMl} ml · ${Math.min(
                      100,
                      Math.round((state.waterMl / Math.max(1, state.waterGoalMl)) * 100)
                    )}%`}
              </p>

              {!state.fluidRestrictionMode && (
                <div
                  className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/15"
                  role="progressbar"
                  aria-valuenow={state.waterMl}
                  aria-valuemin={0}
                  aria-valuemax={state.waterGoalMl}
                  aria-label="Hydration goal progress"
                >
                  <div
                    className="hydrate-spring-fill h-full w-full origin-left rounded-full bg-gradient-to-r from-[#059669] to-[#D9F56C]"
                    style={{
                      transform: `scaleX(${Math.min(
                        1,
                        Math.max(0.03, state.waterMl / Math.max(1, state.waterGoalMl))
                      )})`,
                    }}
                  />
                </div>
              )}
            </div>

            <div className="mt-5 space-y-2">
              {!state.fluidRestrictionMode && (
                <div className="grid grid-cols-2 gap-1.5">
                  {([250, 330, 500, 750] as const).map((ml) => (
                    <button
                      key={ml}
                      type="button"
                      onClick={() => onAddWater(ml)}
                      className="font-mono-num min-h-[38px] rounded-xl bg-[#D9F56C] px-2 text-xs font-bold text-[#101410] transition-transform active:scale-95"
                    >
                      +{ml}ml
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => onOpenModule('hydrate')}
                className="min-h-[40px] w-full rounded-xl border border-white/20 px-4 text-xs font-semibold text-white hover:bg-white/10"
              >
                7-Day Trend &amp; Settings
              </button>
            </div>
          </div>

          {/* FOCUS — Col-Span-2 card with working gentle reminder toggles */}
          <div className="flex flex-col justify-between rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14] md:col-span-2">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#059669] dark:text-[#D9F56C]">
                  <Brain className="h-4 w-4" aria-hidden="true" />
                  FOCUS
                </span>
                <button
                  type="button"
                  onClick={() => onOpenModule('focus')}
                  aria-label="Open Focus timer"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full border border-black/10 text-[#101410] hover:bg-black/5 dark:border-white/15 dark:text-white"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-3 text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                Study blocks &amp; gentle cues
              </h3>
              <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                Pomodoro study timer, assignment list, and optional break nudges.
              </p>
            </div>

            <div className="mt-4 space-y-2">
              {(
                [
                  { key: 'focusBreak', label: 'Screen-break cue' },
                  { key: 'hydrate', label: 'Hydration nudge' },
                ] as const
              ).map((item) => {
                const on = state.reminders[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => onToggleReminder(item.key)}
                    className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-black/8 bg-[#FAFAF6] px-3.5 text-xs font-semibold text-[#101410] dark:border-white/10 dark:bg-[#15241C] dark:text-[#F2F6F3]"
                  >
                    <span>{item.label}</span>
                    <span
                      className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                        on ? 'bg-[#059669]' : 'bg-black/20 dark:bg-white/20'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white transition-transform ${
                          on ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* FEEL & LEARN — Col-Span-2 card */}
          <div className="flex flex-col justify-between rounded-3xl border border-black/8 bg-[#DDF5D8]/50 p-6 dark:border-white/10 dark:bg-[#15271E] md:col-span-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#103B2C] dark:text-[#D9F56C]">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                FEEL &amp; LEARN
              </span>
              <h3 className="mt-3 text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                Private reflection &amp; curated guides
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#47554D] dark:text-[#B6C5BC]">
                Write gratitude notes that stay 100% on your device, and explore evidence-informed student guides.
              </p>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => onOpenModule('feel')}
                className="min-h-[44px] flex-1 rounded-xl bg-[#103B2C] px-3 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
              >
                Open Feel Journal
              </button>
              <button
                type="button"
                onClick={() => onOpenModule('learn')}
                className="min-h-[44px] flex-1 rounded-xl border border-black/15 bg-white px-3 text-xs font-semibold text-[#101410] dark:border-white/15 dark:bg-[#101B14] dark:text-white"
              >
                Learn Library
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 1B. Wellness Connect — Smartwatches, Wearables & Healthcare OS Bridge */}
      <section
        id="wellness-connect"
        aria-labelledby="wellness-connect-title"
        className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24"
      >
        <div className="grid grid-cols-1 items-center gap-8 rounded-[2rem] border border-black/8 bg-white p-7 dark:border-white/10 dark:bg-[#101B14] lg:grid-cols-12 lg:p-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
              WELLNESS CONNECT · YOUR WELLBEING, BEAUTIFULLY CONNECTED.
            </p>
            <h2
              id="wellness-connect-title"
              className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl"
            >
              Your favourite devices. One connected wellness experience.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
              Pair standard Bluetooth Low Energy heart-rate monitors directly in supported browsers, or import verified step and sleep exports from mobile health platforms—with transparent compatibility status and zero fabricated metrics.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 dark:border-white/10 dark:bg-[#15241C]">
                <Bluetooth className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                <p className="mt-2 text-xs font-bold text-[#101410] dark:text-[#F2F6F3]">
                  Live Web BLE
                </p>
                <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                  GATT Heart Rate (0x180D) &amp; Battery (0x180F) in Chrome/Edge.
                </p>
              </div>
              <div className="rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 dark:border-white/10 dark:bg-[#15241C]">
                <Smartphone className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                <p className="mt-2 text-xs font-bold text-[#101410] dark:text-[#F2F6F3]">
                  Native Bridges
                </p>
                <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                  Honest roadmap for Apple HealthKit, Android Health Connect, Samsung &amp; Honor.
                </p>
              </div>
              <div className="rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 dark:border-white/10 dark:bg-[#15241C]">
                <FileSpreadsheet className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                <p className="mt-2 text-xs font-bold text-[#101410] dark:text-[#F2F6F3]">
                  Verified Imports
                </p>
                <p className="mt-1 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                  Import authentic JSON exports and export FHIR R4 bundles by explicit consent.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenConnect}
                className="inline-flex min-h-[46px] max-w-full min-w-0 items-center gap-2 rounded-full bg-[#103B2C] px-4 py-2 text-start text-xs sm:px-6 font-semibold text-white transition-transform hover:-translate-y-0.5 dark:bg-[#D9F56C] dark:text-[#101410]"
              >
                <Watch className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 [overflow-wrap:anywhere]">Open Wellness Connect</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <span className="text-xs text-[#65736A] dark:text-[#A9B8AF]">
                {WEARABLE_COMPATIBILITY_MATRIX.length} ecosystems audited · Privacy &amp; consent always free
              </span>
            </div>
          </div>

          {/* Right visual card: Smartwatch SVG + live honest connection state */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#101B14] p-6 text-white">
              <div className="flex items-center justify-between text-xs text-[#A9B8AF]">
                <span>Connected Wearable Hub</span>
                <span className="font-mono-num text-[#D9F56C]">
                  {state.connectedDevices.length} linked
                </span>
              </div>

              <div className="mt-5 flex flex-col items-start gap-3 min-[400px]:flex-row min-[400px]:items-center min-[400px]:gap-5">
                {/* Clean geometric smartwatch illustration */}
                <svg
                  viewBox="0 0 120 156"
                  className="h-36 w-28 shrink-0"
                  aria-label="Smartwatch illustration showing Wellness Connect sync architecture"
                >
                  <rect x="34" y="4" width="52" height="24" rx="8" fill="#1D3327" />
                  <rect x="34" y="128" width="52" height="24" rx="8" fill="#1D3327" />
                  <rect
                    x="14"
                    y="24"
                    width="92"
                    height="108"
                    rx="24"
                    fill="#0B140F"
                    stroke="#D9F56C"
                    strokeWidth="2.5"
                  />
                  <rect x="106" y="56" width="6" height="22" rx="3" fill="#D9F56C" />
                  <circle
                    cx="60"
                    cy="70"
                    r="24"
                    fill="none"
                    stroke="#2A4436"
                    strokeWidth="5"
                  />
                  <circle
                    cx="60"
                    cy="70"
                    r="24"
                    fill="none"
                    stroke="#D9F56C"
                    strokeWidth="5"
                    strokeDasharray="112 151"
                    strokeLinecap="round"
                    transform="rotate(-90 60 70)"
                  />
                  <text
                    x="60"
                    y="68"
                    textAnchor="middle"
                    fill="#F2F6F3"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="sans-serif"
                  >
                    SYNC
                  </text>
                  <text
                    x="60"
                    y="82"
                    textAnchor="middle"
                    fill="#D9F56C"
                    fontSize="8.5"
                    fontWeight="600"
                    fontFamily="sans-serif"
                  >
                    BLE · JSON
                  </text>
                  <text
                    x="60"
                    y="114"
                    textAnchor="middle"
                    fill="#9FB0A6"
                    fontSize="7.5"
                    fontFamily="sans-serif"
                  >
                    CONSENT FIRST
                  </text>
                </svg>

                <div className="min-w-0 space-y-2.5 break-words text-xs">
                  <p className="font-bold text-[#F2F6F3]">
                    {state.connectedDevices.length > 0
                      ? `${state.connectedDevices[0].name}`
                      : 'No wearable readings fabricated'}
                  </p>
                  {state.connectedDevices.length > 0 && (
                    <DeviceSyncBadge
                      device={
                        state.connectedDevices.find((d) => d.isPrimary) ?? state.connectedDevices[0]
                      }
                      darkSurface
                    />
                  )}
                  <p className="leading-relaxed text-[#B6C5BC]">
                    {state.wearableReadings.length > 0
                      ? `${state.wearableReadings.length} readings in this guest session.`
                      : 'Only real measurements from Bluetooth pairing or validated JSON imports appear in Move & Rest.'}
                  </p>
                  <p className="text-[11px] text-[#D9F56C]">
                    Wearable → Personal Wellness → Explicit Consent → Healthcare OS
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. How It Works (Sticky Left + 3 Stacked Visual Cards) */}
      <section className="border-y border-black/6 bg-white py-16 dark:border-white/8 dark:bg-[#0E1812] lg:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:self-start lg:sticky lg:top-24">
            <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
              {t.howItWorks.kicker}
            </p>
            <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl">
              {t.howItWorks.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
              {t.howItWorks.subtitle}
            </p>
            <button
              type="button"
              onClick={() => onOpenModule('move')}
              className="mt-6 inline-flex max-w-full min-h-[46px] items-center gap-2 text-start break-words rounded-full bg-[#103B2C] px-6 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              <span className="min-w-0">{t.howItWorks.cta}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <div className="grid grid-cols-1 items-center gap-5 rounded-3xl border border-black/8 bg-[#FAFAF6] p-6 dark:border-white/10 dark:bg-[#14231B] sm:grid-cols-2">
              <div>
                <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#101410] text-xs font-bold text-white dark:bg-[#D9F56C] dark:text-[#101410]">
                  {t.howItWorks.steps[0].num}
                </span>
                <h3 className="mt-4 text-xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                  {t.howItWorks.steps[0].title}
                </h3>
                <p className="mt-2 text-sm text-[#65736A] dark:text-[#A9B8AF]">
                  {t.howItWorks.steps[0].body}
                </p>
              </div>
              <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                <img
                  src={studentImg}
                  alt="Student choosing calm daily priorities"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            <div className="promo-lime-card rounded-3xl border border-black/8 p-6 dark:border-white/10">
              <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#103B2C] text-xs font-bold text-white">
                {t.howItWorks.steps[1].num}
              </span>
              <h3 className="mt-4 text-xl font-bold text-[#101410] dark:text-white">
                {t.howItWorks.steps[1].title}
              </h3>
              <p className="mt-2 max-w-lg text-sm text-[#2D3B32] dark:text-[#D9E5DD]">
                {t.howItWorks.steps[1].body}
              </p>
            </div>

            <div className="rounded-3xl bg-[#101B14] p-6 text-white">
              <span className="font-mono-num inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#D9F56C] text-xs font-bold text-[#101410]">
                {t.howItWorks.steps[2].num}
              </span>
              <h3 className="mt-4 text-xl font-bold">{t.howItWorks.steps[2].title}</h3>
              <p className="mt-2 max-w-lg text-sm text-[#B6C5BC]">
                {t.howItWorks.steps[2].body}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Personalised Wellness Modes */}
      <section id="modes" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
            {t.modes.kicker}
          </p>
          <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl">
            {t.modes.title}
          </h2>
          <p className="mt-2 text-sm text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
            {t.modes.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modesData.map((mode) => {
            const isActive = state.mode === mode.id;
            return (
              <div
                key={mode.id}
                className={`flex flex-col justify-between rounded-3xl border p-6 transition-colors ${
                  isActive
                    ? 'border-[#059669] bg-[#DDF5D8]/45 dark:border-[#D9F56C] dark:bg-[#173225]'
                    : 'border-black/8 bg-white dark:border-white/10 dark:bg-[#101B14]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        mode.status === 'available'
                          ? 'text-[#059669] dark:text-[#D9F56C]'
                          : 'text-[#65736A] dark:text-[#A9B8AF]'
                      }`}
                    >
                      {mode.status === 'available' ? t.modes.availableLabel : t.modes.previewLabel}
                    </span>
                    {isActive && (
                      <span className="font-semibold text-[#103B2C] dark:text-[#D9F56C]">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {mode.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#65736A] dark:text-[#A9B8AF]">
                    {mode.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-black/12 bg-[#FAFAF6] px-4 text-xs font-semibold text-[#101410] transition-colors hover:bg-[#103B2C] hover:text-white dark:border-white/15 dark:bg-[#15241C] dark:text-[#F2F6F3] dark:hover:bg-[#D9F56C] dark:hover:text-[#101410]"
                >
                  <span>{t.modes.activateBtn}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Proposed Pricing Section */}
      <section
        id="pricing"
        className="border-y border-black/6 bg-white py-16 dark:border-white/8 dark:bg-[#0E1812] lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
                {t.pricing.kicker}
              </p>
              <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl">
                {t.pricing.title}
              </h2>
              <p className="mt-2 text-sm text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
                {t.pricing.subtitle}
              </p>
            </div>
            <p className="max-w-xs text-xs font-medium text-[#65736A] dark:text-[#A9B8AF]">
              {t.pricing.notice}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pricingTiers.map((tier) => {
              const cardStyles =
                tier.variant === 'dark'
                  ? 'bg-[#101B14] text-white border-white/10'
                  : tier.variant === 'lime'
                  ? 'promo-lime-card text-[#101410] dark:text-white border-black/10 dark:border-white/10'
                  : 'bg-[#FAFAF6] text-[#101410] border-black/8 dark:bg-[#14231B] dark:text-[#F2F6F3] dark:border-white/10';

              return (
                <div
                  key={tier.name}
                  className={`flex flex-col justify-between rounded-3xl border p-6 ${cardStyles}`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span>{tier.name}</span>
                      {tier.popular && <span className="text-[#D9F56C]">Most popular</span>}
                    </div>
                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="font-mono-num text-3xl font-extrabold">{tier.price}</span>
                      <span className="text-xs opacity-75">{tier.period}</span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed opacity-85">{tier.desc}</p>

                    <ul className="mt-5 space-y-2.5 text-xs">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              tier.variant === 'dark' ? 'text-[#D9F56C]' : 'text-[#059669] dark:text-[#D9F56C]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={tier.action}
                    className={`mt-6 min-h-[44px] w-full rounded-full px-4 text-xs font-semibold transition-transform hover:-translate-y-0.5 ${
                      tier.variant === 'dark'
                        ? 'bg-[#D9F56C] text-[#101410]'
                        : 'bg-[#103B2C] text-white dark:bg-white dark:text-[#101410]'
                    }`}
                  >
                    {tier.cta}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-black/8 bg-[#FAFAF6] px-5 py-4 text-xs text-[#47554D] dark:border-white/10 dark:bg-[#14231B] dark:text-[#B6C5BC] sm:flex-row sm:items-center">
            <p>
              <strong className="text-[#101410] dark:text-[#F2F6F3]">Healthcare Connect:</strong>{' '}
              Optional clinical data sharing via FHIR R4 when explicitly authorised by the user. Privacy controls, consent withdrawal, and data deletion are never behind a paywall.
            </p>
            <button
              type="button"
              onClick={onOpenConnect}
              className="shrink-0 font-semibold text-[#059669] hover:underline dark:text-[#D9F56C]"
            >
              Review Consent Bridge →
            </button>
          </div>

          <p className="mt-4 text-center text-xs text-[#65736A] dark:text-[#A9B8AF]">
            {t.pricing.institutionalNote}
          </p>
        </div>
      </section>

      {/* 5. Wellness Library (Editorial Blog & Learning Centre) */}
      <section id="library" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
              {t.library.kicker}
            </p>
            <h2 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl">
              {t.library.title}
            </h2>
            <p className="mt-2 text-sm text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
              {t.library.subtitle}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65736A]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={libraryQuery}
              onChange={(e) => setLibraryQuery(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              aria-label={t.library.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-black/12 bg-white pl-10 pr-4 text-base text-[#101410] placeholder:text-[#65736A] dark:border-white/15 dark:bg-[#101B14] dark:text-[#F2F6F3]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Article categories">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={libraryCategory === cat}
              onClick={() => setLibraryCategory(cat)}
              className={`min-h-[40px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                libraryCategory === cat
                  ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                  : 'bg-black/5 text-[#47554D] hover:bg-black/10 dark:bg-white/8 dark:text-[#C8D5CD] dark:hover:bg-white/15'
              }`}
            >
              {cat === 'All' ? t.library.allCategories : cat}
            </button>
          ))}
        </div>

        {featuredArticle ? (
          <div className="mt-8 space-y-6">
            {/* Featured editorial card */}
            <article className="grid grid-cols-1 overflow-hidden rounded-3xl border border-black/8 bg-white dark:border-white/10 dark:bg-[#101B14] lg:grid-cols-12">
              <div className="aspect-[16/9] lg:col-span-7 lg:aspect-auto">
                <img
                  src={familyImg}
                  alt="Malaysian multi-generational family walking together in a green botanical garden"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex flex-col justify-between p-6 lg:col-span-5 lg:p-8">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                    <span className="font-semibold text-[#059669] dark:text-[#D9F56C]">
                      {featuredArticle.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{featuredArticle.readMinutes} min read</span>
                    <span aria-hidden="true">·</span>
                    <span>Reviewed {featuredArticle.reviewedDate}</span>
                  </div>
                  <h3 className="mt-3 text-2xl font-bold text-[#101410] dark:text-[#F2F6F3]">
                    {featuredArticle.title[language]}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#65736A] dark:text-[#A9B8AF]">
                    {featuredArticle.summary[language]}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-3">
                  <span className="text-xs text-[#65736A] dark:text-[#9FB0A6]">
                    {featuredArticle.sourceName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveArticle(featuredArticle)}
                    className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[#103B2C] px-5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
                  >
                    <span>{t.library.readArticle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            {/* Secondary article grid */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {gridArticles.map((article) => {
                  const isSaved = state.bookmarkedArticleIds.includes(article.id);
                  return (
                    <article
                      key={article.id}
                      className="flex flex-col justify-between rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                            <span className="font-semibold text-[#059669] dark:text-[#D9F56C]">
                              {article.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{article.readMinutes} min</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onToggleBookmark(article.id)}
                            aria-label={isSaved ? t.library.bookmarked : t.library.bookmark}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#65736A] hover:bg-black/5 dark:text-[#A9B8AF]"
                          >
                            <Bookmark
                              className={`h-4 w-4 ${
                                isSaved ? 'fill-[#059669] text-[#059669] dark:fill-[#D9F56C] dark:text-[#D9F56C]' : ''
                              }`}
                            />
                          </button>
                        </div>

                        <h3 className="mt-3 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
                          {article.title[language]}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#65736A] dark:text-[#A9B8AF]">
                          {article.summary[language]}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-black/6 pt-4 text-xs dark:border-white/8">
                        <span className="text-[#65736A] dark:text-[#9FB0A6]">
                          {article.reviewedDate}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveArticle(article)}
                          className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-[#103B2C] hover:underline dark:text-[#D9F56C]"
                        >
                          <span>{t.library.readArticle}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-black/8 bg-white p-10 text-center dark:border-white/10 dark:bg-[#101B14]">
            <BookOpen className="mx-auto h-8 w-8 text-[#65736A]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#65736A] dark:text-[#A9B8AF]">{t.library.emptySearch}</p>
          </div>
        )}
      </section>

      {/* 6. Dedicated FAQ Accordion Section */}
      <section
        id="faq"
        aria-labelledby="faq-title"
        className="border-t border-black/6 bg-white py-16 dark:border-white/8 dark:bg-[#0E1812] lg:py-24"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-wide text-[#059669] dark:text-[#D9F56C]">
              {t.faq.kicker}
            </p>
            <h2
              id="faq-title"
              className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-[#F2F6F3] sm:text-4xl"
            >
              {t.faq.title}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-[#65736A] dark:text-[#A9B8AF] sm:text-base">
              {t.faq.subtitle}
            </p>
          </div>

          {/* FAQ topic filter tabs */}
          <div
            className="mt-8 flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="FAQ categories"
          >
            {(
              [
                { id: 'all', label: t.faq.all },
                { id: 'routines', label: t.faq.routines },
                { id: 'privacy', label: t.faq.privacy },
                { id: 'safety', label: t.faq.safety },
                { id: 'access', label: t.faq.access },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={faqCategory === tab.id}
                onClick={() => setFaqCategory(tab.id)}
                className={`min-h-[40px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors ${
                  faqCategory === tab.id
                    ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                    : 'bg-black/5 text-[#47554D] hover:bg-black/10 dark:bg-white/8 dark:text-[#C8D5CD]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Accessible FAQ Accordion */}
          <div className="mt-8 divide-y divide-black/10 rounded-3xl border border-black/8 bg-[#FAFAF6] px-6 dark:divide-white/10 dark:border-white/10 dark:bg-[#101B14]">
            {filteredFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id} className="py-2">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left text-base font-bold text-[#101410] dark:text-[#F2F6F3]"
                    >
                      <span>{item.question[language]}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#65736A] transition-transform duration-200 dark:text-[#D9F56C] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${item.id}`}
                      className="pb-5 text-sm leading-relaxed text-[#47554D] dark:text-[#B6C5BC]"
                    >
                      {item.answer[language]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Final Organic Lime-to-Mint Promotional Banner */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="promo-lime-card grid grid-cols-1 items-center gap-8 rounded-[2rem] border border-black/8 p-8 dark:border-white/10 md:grid-cols-12 md:p-12">
          <div className="md:col-span-7">
            <h2 className="text-balance text-3xl font-extrabold tracking-tight text-[#101410] dark:text-white sm:text-5xl">
              {t.finalCta.headline}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#2D3B32] dark:text-[#C8D5CD] sm:text-base">
              {t.finalCta.body}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => onOpenModule('move')}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#103B2C] px-7 text-sm font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
              >
                <span>{t.finalCta.button}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href="#faq"
                className="inline-flex min-h-[48px] items-center justify-center whitespace-nowrap rounded-full border border-black/15 bg-white/80 px-6 text-sm font-semibold text-[#101410] dark:border-white/20 dark:bg-white/10 dark:text-white"
              >
                {t.finalCta.secondary}
              </a>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-black/10">
              <img
                src={hydrateImg}
                alt="Study desk with water, fresh lime, and open wellness journal"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Deep Forest-Green Footer */}
      <footer className="bg-[#103B2C] pt-14 pb-10 text-white dark:bg-[#07130D]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 border-b border-white/12 pb-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="text-lg font-bold tracking-tight">TGPU Wellness</p>
              <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#C8D5CD]">
                {t.footer.disclaimer}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 text-xs md:col-span-7 sm:grid-cols-3">
              <div>
                <p className="font-semibold text-[#D9F56C]">Platform</p>
                <ul className="mt-3 space-y-2 text-[#D9E5DD]">
                  <li><a href="#pillars" className="hover:underline">Six Pillars</a></li>
                  <li><a href="#wellness-connect" className="hover:underline">Wellness Connect</a></li>
                  <li><a href="#daily-checkin" className="hover:underline">Daily Check-In</a></li>
                  <li><a href="#library" className="hover:underline">Wellness Library</a></li>
                  <li><a href="#faq" className="hover:underline">Privacy &amp; Safety FAQ</a></li>
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#D9F56C]">Accounts &amp; Legacy</p>
                <ul className="mt-3 space-y-2 text-[#D9E5DD]">
                  <li><a href="/account.html" className="hover:underline">Sign In</a></li>
                  <li><a href="/sign-up.html" className="hover:underline">Create Account</a></li>
                  <li><a href="/v1/" className="hover:underline">Wellness v1 Archive</a></li>
                  <li><a href="/kunyit-hitam/" className="hover:underline">TGPU Naturals</a></li>
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#D9F56C]">{t.footer.ecosystemLabel}</p>
                <ul className="mt-3 space-y-2 text-[#D9E5DD]">
                  <li><a href="https://tgpu.my/" target="_blank" rel="noopener noreferrer" className="hover:underline">tgpu.my</a></li>
                  <li><a href="https://tgpu.tech/" target="_blank" rel="noopener noreferrer" className="hover:underline">tgpu.tech</a></li>
                  <li><a href="mailto:wellness@tgpu.my" className="hover:underline">wellness@tgpu.my</a></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <p className="text-4xl font-extrabold tracking-tighter text-[#D9F56C]/90 sm:text-6xl">
              {t.footer.wordmark}
            </p>
            <p className="text-xs text-[#A9B8AF]">
              © {new Date().getFullYear()} TGPU Digital Ecosystem · Student &amp; Family Wellbeing
            </p>
          </div>
        </div>
      </footer>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-title"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-black/10 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#101B14] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
                <span className="font-semibold text-[#059669] dark:text-[#D9F56C]">
                  {activeArticle.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.readMinutes} min read</span>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.author}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#65736A] hover:bg-black/5 dark:text-[#A9B8AF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3
              id="reader-title"
              className="mt-3 text-2xl font-extrabold text-[#101410] dark:text-[#F2F6F3]"
            >
              {activeArticle.title[language]}
            </h3>

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#2A352E] dark:text-[#C8D5CD] sm:text-base">
              {activeArticle.body[language].map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-black/8 bg-[#FAFAF6] p-4 text-xs text-[#65736A] dark:border-white/10 dark:bg-[#15241C] dark:text-[#A9B8AF]">
              <div className="flex items-center gap-2 font-semibold text-[#101410] dark:text-[#F2F6F3]">
                <ShieldCheck className="h-4 w-4 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
                <span>Educational reference · Reviewed {activeArticle.reviewedDate}</span>
              </div>
              <a
                href={activeArticle.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-[#059669] hover:underline dark:text-[#D9F56C]"
              >
                <span>Source: {activeArticle.sourceName}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onToggleBookmark(activeArticle.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-black/12 px-4 text-xs font-semibold text-[#101410] dark:border-white/15 dark:text-[#F2F6F3]"
              >
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                <span>
                  {state.bookmarkedArticleIds.includes(activeArticle.id)
                    ? t.library.bookmarked
                    : t.library.bookmark}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onMarkArticleRead(activeArticle.id);
                  setActiveArticle(null);
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#103B2C] px-5 text-xs font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {state.readArticleIds.includes(activeArticle.id)
                    ? t.library.completedRead
                    : t.library.markRead}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
