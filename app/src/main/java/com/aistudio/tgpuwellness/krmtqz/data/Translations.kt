package com.aistudio.tgpuwellness.krmtqz.data

data class AppStrings(
    val tabToday: String,
    val tabHabits: String,
    val tabConnect: String,
    val tabFocus: String,
    val tabLearn: String,
    val greetingPrefix: String,
    val nonDiagnosticNotice: String,
    val searchPlaceholder: String,
    val allLabel: String,
    val savedLabel: String,
    val saveLabel: String,
    val markRead: String,
    val readDone: String,
    val aiCoach: String,
    val profileTitle: String,
)

object Translations {
    fun get(lang: Language): AppStrings = when (lang) {
        Language.EN -> AppStrings(
            tabToday = "Today",
            tabHabits = "Habits",
            tabConnect = "Connect",
            tabFocus = "Focus",
            tabLearn = "Learn",
            greetingPrefix = "Assalamualaikum",
            nonDiagnosticNotice = "Educational wellbeing companion only. Private Feel journals stay on your device unless exported.",
            searchPlaceholder = "Search sleep, focus, hydration...",
            allLabel = "All",
            savedLabel = "Saved",
            saveLabel = "Save",
            markRead = "Mark as read",
            readDone = "Read",
            aiCoach = "AI Coach",
            profileTitle = "Profile & Reports",
        )
        Language.MS -> AppStrings(
            tabToday = "Hari Ini",
            tabHabits = "Tabiat",
            tabConnect = "Sambung",
            tabFocus = "Fokus",
            tabLearn = "Belajar",
            greetingPrefix = "Assalamualaikum",
            nonDiagnosticNotice = "Teman kesejahteraan pendidikan sahaja. Jurnal Rasa peribadi kekal pada peranti anda.",
            searchPlaceholder = "Cari tidur, fokus, hidrasi...",
            allLabel = "Semua",
            savedLabel = "Disimpan",
            saveLabel = "Simpan",
            markRead = "Tandakan dibaca",
            readDone = "Dibaca",
            aiCoach = "Jurulatih AI",
            profileTitle = "Profil & Laporan",
        )
        Language.AR -> AppStrings(
            tabToday = "اليوم",
            tabHabits = "العادات",
            tabConnect = "الأجهزة",
            tabFocus = "التركيز",
            tabLearn = "التعلم",
            greetingPrefix = "السلام عليكم",
            nonDiagnosticNotice = "رفيق تثقيفي للرفاهية فقط. تبقى يومياتك الخاصة على جهازك ولا تُشارك تلقائيًا.",
            searchPlaceholder = "ابحث عن النوم، التركيز، الماء...",
            allLabel = "الكل",
            savedLabel = "محفوظ",
            saveLabel = "حفظ",
            markRead = "تحديد كمقروء",
            readDone = "مقروء",
            aiCoach = "المدرب الذكي",
            profileTitle = "الملف والتقارير",
        )
    }
}
