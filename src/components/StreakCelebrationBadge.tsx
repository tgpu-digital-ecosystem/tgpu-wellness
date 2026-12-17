import React, { useEffect, useRef, useState } from 'react';
import { Flame, Sparkles } from 'lucide-react';

interface StreakCelebrationBadgeProps {
  streakDays: number;
  compact?: boolean;
}

const STREAK_MILESTONES = [1, 3, 5, 7, 14, 21, 30, 45, 60, 90, 100, 180, 365];

function isMilestoneDay(days: number): boolean {
  if (days <= 0) return false;
  return STREAK_MILESTONES.includes(days) || days % 7 === 0;
}

function getNextMilestone(days: number): number {
  const found = STREAK_MILESTONES.find((m) => m > days);
  if (found) return found;
  return Math.ceil((days + 1) / 30) * 30;
}

const CONFETTI_VECTORS = [
  { tx: '-34px', ty: '-36px', rot: '-145deg', delay: '0ms', size: 'h-2 w-2 rounded-xs', color: '#059669' },
  { tx: '36px', ty: '-34px', rot: '130deg', delay: '30ms', size: 'h-2 w-1.5 rounded-xs', color: '#D9F56C' },
  { tx: '-46px', ty: '4px', rot: '-170deg', delay: '50ms', size: 'h-2 w-2 rounded-full', color: '#C5A059' },
  { tx: '46px', ty: '8px', rot: '165deg', delay: '20ms', size: 'h-1.5 w-2.5 rounded-xs', color: '#059669' },
  { tx: '-18px', ty: '-48px', rot: '-95deg', delay: '40ms', size: 'h-2 w-2 rounded-full', color: '#D9F56C' },
  { tx: '20px', ty: '-46px', rot: '105deg', delay: '10ms', size: 'h-2 w-2 rounded-xs', color: '#C5A059' },
  { tx: '-26px', ty: '30px', rot: '-75deg', delay: '60ms', size: 'h-1.5 w-2.5 rounded-xs', color: '#059669' },
  { tx: '26px', ty: '30px', rot: '88deg', delay: '35ms', size: 'h-2 w-2 rounded-full', color: '#D9F56C' },
  { tx: '0px', ty: '-52px', rot: '60deg', delay: '25ms', size: 'h-2 w-1.5 rounded-xs', color: '#059669' },
  { tx: '-44px', ty: '-20px', rot: '-110deg', delay: '70ms', size: 'h-1.5 w-1.5 rounded-full', color: '#D9F56C' },
  { tx: '44px', ty: '-18px', rot: '125deg', delay: '45ms', size: 'h-1.5 w-2 rounded-xs', color: '#C5A059' },
  { tx: '-10px', ty: '36px', rot: '-50deg', delay: '55ms', size: 'h-2 w-2 rounded-xs', color: '#D9F56C' },
  { tx: '12px', ty: '36px', rot: '70deg', delay: '15ms', size: 'h-1.5 w-1.5 rounded-full', color: '#C5A059' },
  { tx: '30px', ty: '-24px', rot: '140deg', delay: '65ms', size: 'h-1.5 w-1.5 rounded-xs', color: '#059669' },
  { tx: '-28px', ty: '18px', rot: '-135deg', delay: '80ms', size: 'h-2 w-2 rotate-45', color: '#C5A059' },
  { tx: '32px', ty: '18px', rot: '155deg', delay: '90ms', size: 'h-2 w-2 rotate-45', color: '#103B2C' },
  { tx: '-8px', ty: '-40px', rot: '-65deg', delay: '100ms', size: 'h-1.5 w-2 rounded-xs', color: '#103B2C' },
  { tx: '10px', ty: '-38px', rot: '75deg', delay: '110ms', size: 'h-2 w-2 rounded-full', color: '#059669' },
];

export const StreakCelebrationBadge: React.FC<StreakCelebrationBadgeProps> = ({
  streakDays,
  compact = false,
}) => {
  const prevRef = useRef<number>(streakDays);
  const [celebrationState, setCelebrationState] = useState<{
    active: boolean;
    isMilestone: boolean;
    burstKey: number;
  }>({ active: false, isMilestone: false, burstKey: 0 });

  useEffect(() => {
    if (streakDays > prevRef.current) {
      const milestone = isMilestoneDay(streakDays);
      setCelebrationState((prev) => ({
        active: true,
        isMilestone: milestone,
        burstKey: prev.burstKey + 1,
      }));
      const timer = window.setTimeout(() => {
        setCelebrationState((prev) => ({ ...prev, active: false }));
      }, 1900);
      prevRef.current = streakDays;
      return () => window.clearTimeout(timer);
    }
    prevRef.current = streakDays;
  }, [streakDays]);

  const nextMilestone = getNextMilestone(streakDays);

  return (
    <div className="relative z-20 inline-flex">
      {celebrationState.active && (
        <>
          <span
            key={`halo1-${celebrationState.burstKey}`}
            aria-hidden="true"
            className="animate-streak-halo pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#059669] dark:border-[#D9F56C]"
          />
          <span
            key={`halo2-${celebrationState.burstKey}`}
            aria-hidden="true"
            className="animate-streak-halo-delay pointer-events-none absolute inset-0 rounded-2xl border border-[#C5A059]"
          />
          <span
            key={`burst-${celebrationState.burstKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-visible"
          >
            {CONFETTI_VECTORS.map((p, idx) => (
              <span
                key={idx}
                className={`animate-confetti-dot absolute ${p.size}`}
                style={
                  {
                    backgroundColor: p.color,
                    '--tx': p.tx,
                    '--ty': p.ty,
                    '--rot': p.rot,
                    '--delay': p.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </span>
        </>
      )}

      <div
        key={celebrationState.active ? `pop-${celebrationState.burstKey}` : 'steady'}
        className={`relative inline-flex items-center gap-2.5 rounded-2xl border px-3.5 py-2 transition-colors ${
          celebrationState.active
            ? 'animate-streak-pulse border-[#059669] bg-[#DDF5D8] dark:border-[#D9F56C] dark:bg-[#193A2A]'
            : 'border-[#059669]/25 bg-white/90 dark:border-[#D9F56C]/30 dark:bg-[#101B14]/90'
        }`}
        aria-live="polite"
        aria-label={`${streakDays} consecutive check-in days`}
      >
        <span
          className={`inline-flex h-7 w-7 items-center justify-center rounded-xl transition-transform ${
            celebrationState.active
              ? 'animate-milestone-icon bg-[#103B2C] text-[#D9F56C] dark:bg-[#D9F56C] dark:text-[#101410]'
              : 'bg-[#DDF5D8] text-[#059669] dark:bg-[#173325] dark:text-[#D9F56C]'
          }`}
        >
          {celebrationState.active && celebrationState.isMilestone ? (
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Flame className="h-4 w-4" aria-hidden="true" />
          )}
        </span>

        <div className="leading-tight">
          <p className="font-mono-num text-xs font-bold text-[#103B2C] dark:text-[#D9F56C]">
            {streakDays} {streakDays === 1 ? 'day' : 'days'} {compact ? '' : 'streak'}
          </p>
          <p className="text-[11px] text-[#65736A] dark:text-[#A9B8AF]">
            {celebrationState.active
              ? celebrationState.isMilestone
                ? `${streakDays}-Day Milestone!`
                : 'Streak extended!'
              : compact
              ? `Next milestone · ${nextMilestone}d`
              : `Next milestone · ${nextMilestone} days`}
          </p>
        </div>
      </div>
    </div>
  );
};
