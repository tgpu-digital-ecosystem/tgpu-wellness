import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { DisplayWorkspaceBar } from './components/DisplayWorkspaceBar';
import { HeroSection } from './components/HeroSection';
import { DailyCheckInWidget } from './components/DailyCheckInWidget';
import { PublicSections } from './components/PublicSections';
import { TRANSLATIONS } from './data/i18n';
import { useWellnessState } from './hooks/useWellnessState';
import type { Language, ThemeMode } from './types';

function getPreference(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

const openAccount = () => window.location.assign('/account.html');
const showTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
const modeNote = {
  en: 'Sample check-in. Changes on this page are not saved to your account.',
  ms: 'Contoh daftar masuk. Perubahan di halaman ini tidak disimpan ke akaun anda.',
  ar: 'هذا تسجيل تجريبي. لا تُحفَظ تغييرات هذه الصفحة في حسابك.',
};

export default function Homepage() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = getPreference('tgpu_wellness_theme');
    return saved === 'dark' || saved === 'light' ? saved
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [language, setLanguage] = useState<Language>(() => {
    const saved = getPreference('tgpu_wellness_lang');
    return saved === 'ar' || saved === 'ms' ? saved : 'en';
  });
  const demo = useWellnessState();
  const t = TRANSLATIONS[language];
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    root.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('tgpu_wellness_theme', theme);
      localStorage.setItem('tgpu_wellness_lang', language);
    } catch { /* Optional display preferences only. */ }
  }, [language, theme]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAFAF6] text-[#101410] transition-colors duration-200 dark:bg-[#0B140F] dark:text-[#F2F6F3]">
        <Navbar t={t} viewSurface="website" onToggleSurface={surface => surface === 'app' ? openAccount() : showTop()} />
        <DisplayWorkspaceBar t={t} theme={theme} onToggleTheme={() => setTheme(v => v === 'dark' ? 'light' : 'dark')}
          language={language} onChangeLanguage={setLanguage} />
        <main>
          <HeroSection t={t} state={demo.state} onToggleHabit={demo.toggleHabit} onAddWater={demo.addWater} onOpenApp={openAccount} />
          <p className="mx-auto max-w-6xl px-4 py-2 text-xs sm:px-6">{modeNote[language]}</p>
          <DailyCheckInWidget t={t} habits={demo.state.habits} streakDays={demo.consecutiveStreakDays}
            onToggleHabit={demo.toggleHabit} onTogglePauseHabit={demo.togglePauseHabit}
            onResetDay={demo.resetTodayHabits} onOpenModule={openAccount} />
          <PublicSections t={t} language={language} state={demo.state} onOpenModule={openAccount} onOpenConnect={openAccount}
            onAddWater={demo.addWater} onToggleReminder={demo.toggleReminder} onSelectMode={openAccount}
            onToggleBookmark={demo.toggleBookmark} onMarkArticleRead={demo.markArticleRead} />
        </main>
      </div>
    </ErrorBoundary>
  );
}
