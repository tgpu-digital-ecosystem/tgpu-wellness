package com.aistudio.tgpuwellness.krmtqz.data

object HabitPacks {
    val ALL: List<HabitPackSpec> = listOf(
        HabitPackSpec(
            id = "student-exam-focus",
            name = "Student Exam Focus",
            tagline = "Deep study blocks paired with desk hydration, neck relief, and screen-free sleep prep.",
            audience = "Students & exam weeks",
            suggestedMode = WellnessMode.STUDENT,
            targets = HabitPackTargets(
                waterGoalMl = 2000,
                moveGoalMinutes = 15,
                focusPresetMinutes = 50,
                restBedTarget = "23:00",
                restWakeTarget = "06:30",
            ),
            habits = listOf(
                HabitPackHabit(HabitPillar.FOCUS, "2 x 50 min deep revision blocks (20-20-20 eye breaks)"),
                HabitPackHabit(HabitPillar.HYDRATE, "2,000 ml steady water bottle beside desk"),
                HabitPackHabit(HabitPillar.MOVE, "15 min posture reset & brisk study walk"),
                HabitPackHabit(HabitPillar.REST, "20 min screen-free wind-down before 23:00"),
            ),
        ),
        HabitPackSpec(
            id = "gentle-senior-mobility",
            name = "Gentle Senior Mobility",
            tagline = "Joint-kind seated mobility, small steady water sips, and consistent morning daylight.",
            audience = "Older adults & gentle pace",
            suggestedMode = WellnessMode.SENIOR,
            targets = HabitPackTargets(
                waterGoalMl = 1500,
                moveGoalMinutes = 15,
                focusPresetMinutes = 15,
                restBedTarget = "22:00",
                restWakeTarget = "06:00",
            ),
            habits = listOf(
                HabitPackHabit(HabitPillar.MOVE, "15 min gentle seated mobility & slow walk"),
                HabitPackHabit(HabitPillar.HYDRATE, "1,500 ml small gentle sips through daytime"),
                HabitPackHabit(HabitPillar.REST, "Calm 22:00 bedtime & morning light"),
                HabitPackHabit(HabitPillar.FOCUS, "15 min mindful reading or memory craft"),
            ),
        ),
        HabitPackSpec(
            id = "calm-reset-recovery",
            name = "Calm Reset & Recovery",
            tagline = "Rest-first pacing for busy or overtired weeks with low-pressure single-task blocks.",
            audience = "Recovery & low-energy days",
            suggestedMode = WellnessMode.PERSONAL,
            targets = HabitPackTargets(
                waterGoalMl = 1750,
                moveGoalMinutes = 12,
                focusPresetMinutes = 25,
                restBedTarget = "22:30",
                restWakeTarget = "06:45",
            ),
            habits = listOf(
                HabitPackHabit(HabitPillar.REST, "30 min device-free evening wind-down"),
                HabitPackHabit(HabitPillar.HYDRATE, "1,750 ml caffeine-light steady hydration"),
                HabitPackHabit(HabitPillar.MOVE, "12 min restorative stretch or quiet stroll"),
                HabitPackHabit(HabitPillar.FOCUS, "1 x 25 min single-task block (zero multitasking)"),
            ),
        ),
        HabitPackSpec(
            id = "sakinah-mindful-rhythm",
            name = "Sakinah Mindful Rhythm",
            tagline = "Balanced daily movement, purposeful work intervals, steady water, and tranquil rest.",
            audience = "Reflective & Sakinah mode",
            suggestedMode = WellnessMode.SAKINAH,
            targets = HabitPackTargets(
                waterGoalMl = 1750,
                moveGoalMinutes = 20,
                focusPresetMinutes = 25,
                restBedTarget = "22:45",
                restWakeTarget = "05:45",
            ),
            habits = listOf(
                HabitPackHabit(HabitPillar.MOVE, "20 min morning walk & unhurried stretch"),
                HabitPackHabit(HabitPillar.FOCUS, "2 x 25 min intentional study or work blocks"),
                HabitPackHabit(HabitPillar.HYDRATE, "1,750 ml mindful daytime sips"),
                HabitPackHabit(HabitPillar.REST, "Early wind-down & quiet gratitude reflection"),
            ),
        ),
    )

    fun defaultHabits(): List<DailyHabit> = ALL.first().habits.mapIndexed { idx, spec ->
        DailyHabit(
            id = "${spec.pillar.id}-$idx",
            pillar = spec.pillar,
            goalLabel = spec.goalLabel,
        )
    }
}
