import { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { DisplayWorkspaceBar } from './components/DisplayWorkspaceBar';
import { HeroSection } from './components/HeroSection';
import { DailyCheckInWidget } from './components/DailyCheckInWidget';
import { PublicSections } from './components/PublicSections';
import { WellnessApp } from './components/WellnessApp';
import { TRANSLATIONS } from './data/i18n';
import { useWellnessState } from './hooks/useWellnessState';
import { AppTab, Language, PillarId, ThemeMode, ViewSurface, WellnessMode } from './types';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('tgpu_wellness_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore
  }
  return 'light';
}

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem('tgpu_wellness_lang');
    if (saved === 'en' || saved === 'ms' || saved === 'ar') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [viewSurface, setViewSurface] = useState<ViewSurface>('website');
  const [appTab, setAppTab] = useState<AppTab>('today');
  const [habitSub, setHabitSub] = useState<'move' | 'rest' | 'hydrate' | 'feel'>('move');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const {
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
    exportAllDataJson,
    exportWellnessCsv,
    exportWellnessPdf,
    clearAllLocalData,
  } = useWellnessState();

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('tgpu_wellness_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language === 'ms' ? 'ms' : language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('tgpu_wellness_lang', language);
    } catch {
      // ignore
    }
  }, [language]);

  const t = TRANSLATIONS[language];

  const handleOpenModule = (pillar: PillarId) => {
    if (pillar === 'focus') {
      setAppTab('focus');
    } else if (pillar === 'learn') {
      setAppTab('learn');
    } else {
      setHabitSub(pillar);
      setAppTab('habits');
    }
    setViewSurface('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenConnect = () => {
    setAppTab('connect');
    setViewSurface('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectMode = (mode: WellnessMode) => {
    setMode(mode);
    setAppTab('today');
    setViewSurface('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#FAFAF6] text-[#101410] transition-colors duration-200 dark:bg-[#0B140F] dark:text-[#F2F6F3]">
      <Navbar t={t} viewSurface={viewSurface} onToggleSurface={setViewSurface} />

      {viewSurface === 'website' ? (
        <>
          <DisplayWorkspaceBar
            t={t}
            theme={theme}
            onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            language={language}
            onChangeLanguage={setLanguage}
            firebaseUser={firebaseUser}
            onOpenAccountTab={() => {
              setAppTab('profile');
              setViewSurface('app');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <main>
            <HeroSection
              t={t}
              state={state}
              onToggleHabit={toggleHabit}
              onAddWater={addWater}
              onOpenApp={() => {
                setAppTab('today');
                setViewSurface('app');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <DailyCheckInWidget
              t={t}
              habits={state.habits}
              streakDays={consecutiveStreakDays}
              onToggleHabit={toggleHabit}
              onTogglePauseHabit={togglePauseHabit}
              onResetDay={resetTodayHabits}
              onOpenModule={handleOpenModule}
            />
            <PublicSections
              t={t}
              language={language}
              state={state}
              onOpenModule={handleOpenModule}
              onOpenConnect={handleOpenConnect}
              onAddWater={addWater}
              onToggleReminder={toggleReminder}
              onSelectMode={handleSelectMode}
              onToggleBookmark={toggleBookmark}
              onMarkArticleRead={markArticleRead}
            />
          </main>
        </>
      ) : (
        <WellnessApp
          t={t}
          language={language}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onChangeLanguage={setLanguage}
          state={state}
          streakDays={consecutiveStreakDays}
          firebaseUser={firebaseUser}
          authReady={authReady}
          initialTab={appTab}
          initialHabitSub={habitSub}
          onExitApp={() => {
            setViewSurface('website');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          actions={{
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
            exportAllDataJson,
            exportWellnessCsv,
            exportWellnessPdf,
            clearAllLocalData,
          }}
        />
      )}
      </div>
    </ErrorBoundary>
  );
}

export default App;
