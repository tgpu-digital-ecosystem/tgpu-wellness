export type Language = 'en' | 'ms' | 'ar';
export type ThemeMode = 'light' | 'dark';
export type WellnessMode = 'personal' | 'student' | 'family' | 'sakinah' | 'senior' | 'campus';
export type PillarId = 'move' | 'rest' | 'hydrate' | 'focus' | 'feel' | 'learn';
export type AppTab = 'today' | 'habits' | 'connect' | 'focus' | 'learn' | 'profile';
export type ViewSurface = 'website' | 'app';

export interface DailyHabitItem {
  id: 'move' | 'rest' | 'hydrate' | 'focus';
  title: string;
  goalLabel: string;
  completed: boolean;
  paused: boolean;
  reminderEnabled: boolean;
}

export interface MoveEntry {
  id: string;
  date: string;
  type: 'stretch' | 'walk' | 'seated' | 'light-cardio';
  label: string;
  minutes: number;
  source?: string;
}

export interface RestEntry {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  screenFreeWindDown: boolean;
  qualityNote: string;
  source?: string;
  sleepStages?: {
    deepMinutes: number;
    remMinutes: number;
    lightMinutes: number;
  };
}

export interface FocusSessionEntry {
  id: string;
  date: string;
  minutes: number;
  label: string;
}

export interface AssignmentTask {
  id: string;
  title: string;
  course: string;
  dueLabel: string;
  completed: boolean;
}

export interface FeelJournalEntry {
  id: string;
  createdAt: string;
  mood: 'calm' | 'focused' | 'tired' | 'overwhelmed' | 'grateful';
  gratitude: string;
  reflection: string;
}

export type CompatibilityStatus =
  | 'Technically feasible'
  | 'Requires native application'
  | 'Requires manufacturer approval'
  | 'Requires paid access'
  | 'Unsupported';

export interface WearablePlatformSpec {
  id: string;
  name: string;
  ecosystem: string;
  status: CompatibilityStatus;
  bridgeMethod: string;
  supportedMetrics: string[];
  notes: string;
}

export interface ConnectedDeviceRecord {
  id: string;
  name: string;
  platformId: string;
  transport: 'web-bluetooth' | 'file-import';
  connectedAt: string;
  lastSyncAt: string;
  batteryPercent: number | null;
  isPrimary: boolean;
  permissions: {
    stepsAndMovement: boolean;
    sleep: boolean;
    heartRate: boolean;
  };
}

export interface WearableReading {
  id: string;
  deviceId: string;
  deviceName: string;
  metric: 'heart_rate_bpm' | 'steps' | 'sleep_minutes' | 'battery_percent' | 'spo2_percent';
  value: number;
  unit: string;
  recordedAt: string;
  importedAt: string;
}

export type SyncConflictPolicy = 'prefer-primary' | 'keep-latest' | 'manual-review';

export interface SyncConflictRecord {
  id: string;
  detectedAt: string;
  metric: WearableReading['metric'];
  day: string;
  existingSource: string;
  existingValue: number;
  existingUnit: string;
  existingRecordedAt: string;
  incomingDeviceId: string;
  incomingSource: string;
  incomingValue: number;
  incomingUnit: string;
  incomingRecordedAt: string;
  status: 'unresolved' | 'resolved';
  resolution?: 'kept-existing' | 'accepted-incoming' | 'kept-both';
  resolvedAt?: string;
}

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  deviceName: string;
  action:
    | 'connected'
    | 'synced'
    | 'imported'
    | 'deduplicated'
    | 'resolved'
    | 'disconnected'
    | 'revoked'
    | 'deleted';
  detail: string;
  conflictNote?: string;
}

export interface HealthcareConsentState {
  linkedAccountEmail: string | null;
  consentGranted: boolean;
  consentGrantedAt: string | null;
  shareMoveSummary: boolean;
  shareRestSummary: boolean;
  shareHydrateSummary: boolean;
  shareWearableObservations: boolean;
}

export interface NotificationPillarSchedule {
  enabled: boolean;
  timeOfDay: string;
  intervalMinutes: number;
  label: string;
}

export interface WellnessState {
  userName: string;
  mode: WellnessMode;
  selectedPriorities: PillarId[];
  todayDate: string;
  checkInDates: string[];
  habits: DailyHabitItem[];
  weeklyBalance: number[];
  waterMl: number;
  waterGoalMl: number;
  waterContainerMl: number;
  waterUnit: 'ml' | 'cups';
  waterHistory: Record<string, number>;
  fluidRestrictionMode: boolean;
  moveGoalMinutes: number;
  moveLogs: MoveEntry[];
  restBedTarget: string;
  restWakeTarget: string;
  restLogs: RestEntry[];
  focusPresetMinutes: number;
  focusSessions: FocusSessionEntry[];
  assignments: AssignmentTask[];
  feelEntries: FeelJournalEntry[];
  bookmarkedArticleIds: string[];
  readArticleIds: string[];
  sakinahCompletedIds: string[];
  reminders: {
    hydrate: boolean;
    focusBreak: boolean;
    bedtimeWindDown: boolean;
  };
  notificationSchedules: {
    move: NotificationPillarSchedule;
    rest: NotificationPillarSchedule;
    hydrate: NotificationPillarSchedule;
  };
  connectedDevices: ConnectedDeviceRecord[];
  wearableReadings: WearableReading[];
  syncLogs: SyncLogEntry[];
  syncConflictPolicy: SyncConflictPolicy;
  syncConflicts: SyncConflictRecord[];
  healthcareConsent: HealthcareConsentState;
  activeHabitPackId?: string | null;
  audioEnabled: boolean;
  chimeVolume: number;
}

export interface HabitPackSpec {
  id: string;
  name: string;
  tagline: string;
  audience: string;
  suggestedMode: WellnessMode;
  targets: {
    waterGoalMl: number;
    moveGoalMinutes: number;
    focusPresetMinutes: number;
    restBedTarget: string;
    restWakeTarget: string;
  };
  habits: Array<{
    id: DailyHabitItem['id'];
    goalLabel: string;
  }>;
}

export interface WellnessArticle {
  id: string;
  category:
    | 'Healthy routines'
    | 'Study habits'
    | 'Sleep hygiene'
    | 'Hydration'
    | 'Gentle movement'
    | 'Digital wellbeing'
    | 'Family routines'
    | 'Emotional awareness'
    | 'Islamic wellbeing'
    | 'Healthy ageing';
  title: Record<Language, string>;
  summary: Record<Language, string>;
  body: Record<Language, string[]>;
  readMinutes: number;
  author: string;
  reviewedDate: string;
  sourceName: string;
  sourceUrl: string;
  featured?: boolean;
}

export interface FaqItem {
  id: string;
  category: 'routines' | 'privacy' | 'safety' | 'access';
  question: Record<Language, string>;
  answer: Record<Language, string>;
}

export interface SakinahItem {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  meaning: Record<Language, string>;
  source: string;
}
