import React, { useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { Sun, Moon, Globe, Download, LogIn, ShieldCheck, WifiOff, X } from 'lucide-react';
import { Language, ThemeMode } from '../types';
import { Translations } from '../data/i18n';
import { isVerifiedAdminUser } from '../firebase';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface DisplayWorkspaceBarProps {
  t: Translations;
  theme: ThemeMode;
  onToggleTheme: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  firebaseUser?: FirebaseUser | null;
  onOpenAccountTab?: () => void;
}

export const DisplayWorkspaceBar: React.FC<DisplayWorkspaceBarProps> = ({
  t,
  theme,
  onToggleTheme,
  language,
  onChangeLanguage,
  firebaseUser,
  onOpenAccountTab,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();
  const [showIOSModal, setShowIOSModal] = useState(false);
  const isAdmin = isVerifiedAdminUser(firebaseUser ?? null);

  return (
    <div className="border-b border-black/6 bg-[#FAFAF6]/75 dark:border-white/8 dark:bg-[#0B140F]/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2 text-xs text-[#65736A] dark:text-[#A9B8AF]">
          <span>{t.tagline}</span>
          {!isOnline && (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300">
              <span aria-hidden="true">·</span>
              <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.controls.offlineBadge}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Language segmented control */}
          <div
            role="group"
            aria-label="Language selector"
            className="inline-flex items-center rounded-xl border border-black/10 bg-white p-0.5 dark:border-white/12 dark:bg-[#101B14]"
          >
            <Globe className="mx-2 h-3.5 w-3.5 text-[#65736A] dark:text-[#9FB0A6]" aria-hidden="true" />
            {(
              [
                { id: 'en', label: 'EN' },
                { id: 'ms', label: 'BM' },
                { id: 'ar', label: 'العربية' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeLanguage(item.id)}
                aria-pressed={language === item.id}
                className={`min-h-[34px] whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                  language === item.id
                    ? 'bg-[#103B2C] text-white dark:bg-[#D9F56C] dark:text-[#101410]'
                    : 'text-[#47554D] hover:text-[#101410] dark:text-[#B6C5BC] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Dark / Light Mode toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={theme === 'dark'}
            className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 bg-white px-3 text-xs font-semibold text-[#101410] transition-colors hover:bg-black/5 dark:border-white/12 dark:bg-[#101B14] dark:text-[#F2F6F3] dark:hover:bg-white/10"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[#F7ED87]" aria-hidden="true" />
                <span>{t.controls.lightMode}</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-[#103B2C]" aria-hidden="true" />
                <span>{t.controls.darkMode}</span>
              </>
            )}
          </button>

          {/* In-app PWA Install prompt */}
          {!isInstalled && isInstallable && (
            <button
              type="button"
              onClick={() => void install()}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#DDF5D8] px-3 text-xs font-semibold text-[#103B2C] transition-colors hover:bg-[#D9F56C] dark:bg-[#1C3A2B] dark:text-[#D9F56C]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.controls.installApp}</span>
            </button>
          )}

          {!isInstalled && !isInstallable && isIOS && (
            <button
              type="button"
              onClick={() => setShowIOSModal(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 bg-white px-3 text-xs font-semibold text-[#103B2C] dark:border-white/12 dark:bg-[#101B14] dark:text-[#D9F56C]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.controls.iosInstall}</span>
            </button>
          )}

          {/* Firebase Account / Admin Link */}
          {firebaseUser ? (
            <button
              type="button"
              onClick={onOpenAccountTab}
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#059669]/30 bg-[#DDF5D8]/50 px-3 text-xs font-semibold text-[#103B2C] transition-colors hover:bg-[#D9F56C]/70 dark:border-[#D9F56C]/30 dark:bg-[#173225] dark:text-[#D9F56C]"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="max-w-[180px] truncate">
                {isAdmin ? 'Admin · moesaffin@gmail.com' : firebaseUser.email}
              </span>
            </button>
          ) : (
            <a
              href="/account.html"
              className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-black/10 bg-white px-3 text-xs font-semibold text-[#47554D] transition-colors hover:text-[#103B2C] dark:border-white/12 dark:bg-[#101B14] dark:text-[#C8D5CD] dark:hover:text-[#D9F56C]"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'ar' ? 'وضع الضيف' : language === 'ms' ? 'Mod tetamu' : 'Guest mode'}</span>
            </a>
          )}
        </div>
      </div>

      {showIOSModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div className="w-full max-w-sm rounded-3xl border border-black/10 bg-white p-6 shadow-xl dark:border-white/15 dark:bg-[#101B14]">
            <div className="flex items-center justify-between">
              <h3 id="ios-install-title" className="text-lg font-bold text-[#101410] dark:text-[#F2F6F3]">
                Install TGPU Wellness
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSModal(false)}
                aria-label="Close modal"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#65736A] hover:bg-black/5 dark:text-[#A9B8AF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-[#47554D] dark:text-[#C8D5CD]">
              <li>1. Tap the Share button in your Safari toolbar.</li>
              <li>2. Scroll down and select Add to Home Screen.</li>
              <li>3. Open Wellness anytime — even offline.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSModal(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#103B2C] text-sm font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
