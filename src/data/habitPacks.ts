import { HabitPackSpec } from '../types';

export const HABIT_PACKS: HabitPackSpec[] = [
  {
    id: 'student-exam-focus',
    name: 'Student Exam Focus',
    tagline: 'Deep study blocks paired with desk hydration, neck relief, and screen-free sleep prep.',
    audience: 'Students & exam weeks',
    suggestedMode: 'student',
    targets: {
      waterGoalMl: 2000,
      moveGoalMinutes: 15,
      focusPresetMinutes: 50,
      restBedTarget: '23:00',
      restWakeTarget: '06:30',
    },
    habits: [
      { id: 'focus', goalLabel: '2 x 50 min deep revision blocks (20-20-20 eye breaks)' },
      { id: 'hydrate', goalLabel: '2,000 ml steady water bottle beside desk' },
      { id: 'move', goalLabel: '15 min posture reset & brisk study walk' },
      { id: 'rest', goalLabel: '20 min screen-free wind-down before 23:00' },
    ],
  },
  {
    id: 'gentle-senior-mobility',
    name: 'Gentle Senior Mobility',
    tagline: 'Joint-kind seated mobility, small steady water sips, and consistent morning daylight.',
    audience: 'Older adults & gentle pace',
    suggestedMode: 'senior',
    targets: {
      waterGoalMl: 1500,
      moveGoalMinutes: 15,
      focusPresetMinutes: 15,
      restBedTarget: '22:00',
      restWakeTarget: '06:00',
    },
    habits: [
      { id: 'move', goalLabel: '15 min gentle seated mobility & slow walk' },
      { id: 'hydrate', goalLabel: '1,500 ml small gentle sips through daytime' },
      { id: 'rest', goalLabel: 'Calm 22:00 bedtime & morning light' },
      { id: 'focus', goalLabel: '15 min mindful reading or memory craft' },
    ],
  },
  {
    id: 'calm-reset-recovery',
    name: 'Calm Reset & Recovery',
    tagline: 'Rest-first pacing for busy or overtired weeks with low-pressure single-task blocks.',
    audience: 'Recovery & low-energy days',
    suggestedMode: 'personal',
    targets: {
      waterGoalMl: 1750,
      moveGoalMinutes: 12,
      focusPresetMinutes: 25,
      restBedTarget: '22:30',
      restWakeTarget: '06:45',
    },
    habits: [
      { id: 'rest', goalLabel: '30 min device-free evening wind-down' },
      { id: 'hydrate', goalLabel: '1,750 ml caffeine-light steady hydration' },
      { id: 'move', goalLabel: '12 min restorative stretch or quiet stroll' },
      { id: 'focus', goalLabel: '1 x 25 min single-task block (zero multitasking)' },
    ],
  },
  {
    id: 'sakinah-mindful-rhythm',
    name: 'Sakinah Mindful Rhythm',
    tagline: 'Balanced daily movement, purposeful work intervals, steady water, and tranquil rest.',
    audience: 'Reflective & Sakinah mode',
    suggestedMode: 'sakinah',
    targets: {
      waterGoalMl: 1750,
      moveGoalMinutes: 20,
      focusPresetMinutes: 25,
      restBedTarget: '22:45',
      restWakeTarget: '05:45',
    },
    habits: [
      { id: 'move', goalLabel: '20 min morning walk & unhurried stretch' },
      { id: 'focus', goalLabel: '2 x 25 min intentional study or work blocks' },
      { id: 'hydrate', goalLabel: '1,750 ml mindful daytime sips' },
      { id: 'rest', goalLabel: 'Early wind-down & quiet gratitude reflection' },
    ],
  },
];
