import React from 'react';
import { Check, Layers, ArrowRight } from 'lucide-react';
import { HABIT_PACKS } from '../data/habitPacks';

interface HabitPackSelectorProps {
  activePackId?: string | null;
  onApplyPack: (packId: string) => void;
  appliedBanner?: string | null;
}

export const HabitPackSelector: React.FC<HabitPackSelectorProps> = ({
  activePackId,
  onApplyPack,
  appliedBanner,
}) => {
  return (
    <section
      aria-label="Preset habit packs"
      className="rounded-3xl border border-black/8 bg-white p-6 dark:border-white/10 dark:bg-[#101B14]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/8 pb-4 dark:border-white/10">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
            <Layers className="h-4.5 w-4.5 text-[#059669] dark:text-[#D9F56C]" aria-hidden="true" />
            <span>Preset Habit Packs</span>
          </h2>
          <p className="mt-0.5 text-xs text-[#65736A] dark:text-[#A9B8AF]">
            Instantly apply a curated daily routine order, focus interval, water target, and gentle movement goal.
          </p>
        </div>
        {appliedBanner && (
          <p
            role="status"
            className="text-xs font-semibold text-[#059669] dark:text-[#D9F56C]"
          >
            {appliedBanner}
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {HABIT_PACKS.map((pack) => {
          const isActive = activePackId === pack.id;
          return (
            <div
              key={pack.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors ${
                isActive
                  ? 'border-[#059669]/45 bg-[#DDF5D8]/40 dark:border-[#D9F56C]/45 dark:bg-[#173225]'
                  : 'border-black/10 bg-[#FAFAF6] dark:border-white/10 dark:bg-[#15241C]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#059669] dark:text-[#D9F56C]">
                    {pack.audience}
                  </p>
                  <span className="font-mono-num text-[11px] text-[#65736A] dark:text-[#9FB0A6]">
                    {pack.targets.focusPresetMinutes}m focus · {pack.targets.waterGoalMl} ml ·{' '}
                    {pack.targets.moveGoalMinutes}m move
                  </span>
                </div>

                <h3 className="mt-1 text-base font-bold text-[#101410] dark:text-[#F2F6F3]">
                  {pack.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#47554D] dark:text-[#B6C5BC]">
                  {pack.tagline}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-black/6 pt-3 dark:border-white/8">
                <p className="truncate text-[11px] text-[#65736A] dark:text-[#9FB0A6]">
                  Order:{' '}
                  {pack.habits
                    .map((h) => h.id.charAt(0).toUpperCase() + h.id.slice(1))
                    .join(' → ')}
                </p>
                <button
                  type="button"
                  onClick={() => onApplyPack(pack.id)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-transform active:scale-95 ${
                    isActive
                      ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                      : 'border border-black/15 bg-white text-[#103B2C] hover:bg-black/5 dark:border-white/15 dark:bg-[#101B14] dark:text-[#D9F56C]'
                  }`}
                >
                  {isActive ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Applied</span>
                    </>
                  ) : (
                    <>
                      <span>Apply Pack</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
