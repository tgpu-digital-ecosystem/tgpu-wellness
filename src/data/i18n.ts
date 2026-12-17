import { Language } from '../types';

export interface Translations {
  brandName: string;
  tagline: string;
  nav: {
    pillars: string;
    modes: string;
    pricing: string;
    library: string;
    faq: string;
    openApp: string;
    overview: string;
  };
  controls: {
    lightMode: string;
    darkMode: string;
    signIn: string;
    installApp: string;
    iosInstall: string;
    offlineBadge: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subcopy: string;
    primaryCta: string;
    secondaryCta: string;
    trustItems: string[];
    phoneGreeting: string;
    phoneSub: string;
    reminderCardTitle: string;
    reminderCardBody: string;
    weeklyCardLabel: string;
    weeklyCardSub: string;
  };
  quickCheckIn: {
    kicker: string;
    title: string;
    subtitle: string;
    privacyNote: string;
    progressLabel: string;
    openFullDashboard: string;
    resetDay: string;
    completedBadge: string;
    pausedBadge: string;
  };
  pillars: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  howItWorks: {
    kicker: string;
    title: string;
    subtitle: string;
    cta: string;
    steps: { num: string; title: string; body: string }[];
  };
  modes: {
    kicker: string;
    title: string;
    subtitle: string;
    availableLabel: string;
    previewLabel: string;
    activateBtn: string;
  };
  pricing: {
    kicker: string;
    title: string;
    subtitle: string;
    notice: string;
    institutionalNote: string;
  };
  library: {
    kicker: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    readArticle: string;
    bookmarked: string;
    bookmark: string;
    markRead: string;
    completedRead: string;
    emptySearch: string;
  };
  faq: {
    kicker: string;
    title: string;
    subtitle: string;
    all: string;
    routines: string;
    privacy: string;
    safety: string;
    access: string;
  };
  finalCta: {
    headline: string;
    body: string;
    button: string;
    secondary: string;
  };
  footer: {
    wordmark: string;
    disclaimer: string;
    ecosystemLabel: string;
  };
  app: {
    tabs: {
      today: string;
      habits: string;
      focus: string;
      learn: string;
      profile: string;
    };
    backToSite: string;
    greetingPrefix: string;
    nonDiagnosticNotice: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'TGPU Wellness',
    tagline: 'Healthy habits. Meaningful living.',
    nav: {
      pillars: 'Pillars',
      modes: 'Modes',
      pricing: 'Pricing',
      library: 'Library',
      faq: 'FAQ',
      openApp: 'Open Wellness App',
      overview: 'Public Overview',
    },
    controls: {
      lightMode: 'Light',
      darkMode: 'Dark',
      signIn: 'Sign In',
      installApp: 'Install App',
      iosInstall: 'Install on iOS',
      offlineBadge: 'Offline Mode — Local routines remain available',
    },
    hero: {
      eyebrow: 'TGPU Digital Ecosystem · Student & Family Wellbeing',
      headline: 'Every day, a little more balanced.',
      subcopy:
        'One thoughtful space to build healthier routines, find focus, rest better and care for your wellbeing — without medical claims, calorie pressure, or surveillance.',
      primaryCta: 'Start Your Wellness Journey',
      secondaryCta: 'Explore Daily Check-In',
      trustItems: [
        'Local-first privacy',
        'Youth & student safe',
        'Non-diagnostic education',
        'Offline-ready PWA',
      ],
      phoneGreeting: 'Good day',
      phoneSub: 'Personal routine check-in',
      reminderCardTitle: 'Gentle reminder',
      reminderCardBody: 'Time for a 3-minute desk stretch and a glass of water.',
      weeklyCardLabel: 'This week',
      weeklyCardSub: 'Daily check-ins saved locally',
    },
    quickCheckIn: {
      kicker: 'Interactive Daily Check-In',
      title: 'Move, Rest, Hydrate, and Focus — saved privately on your device.',
      subtitle:
        'Students and families can check off daily goals below with zero login required. Nothing is shared or scored punitively.',
      privacyNote: 'Guest entries last only while this page stays open. Pause or adjust any habit anytime.',
      progressLabel: 'habits checked in today',
      openFullDashboard: 'Open Full 6-Pillar Dashboard',
      resetDay: 'Reset today',
      completedBadge: 'Completed',
      pausedBadge: 'Paused',
    },
    pillars: {
      kicker: 'Six Connected Pillars',
      title: 'Everything a calm, consistent day needs.',
      subtitle:
        'Planned, tracked, and explained in one place. Tap any pillar to open its working interactive module.',
    },
    howItWorks: {
      kicker: 'How It Works',
      title: 'Three calm steps to a routine you actually keep.',
      subtitle:
        'No rigid streaks or guilt-inducing alerts. Just practical habits tailored to your study, family, or personal rhythm.',
      cta: 'Open Personal Dashboard',
      steps: [
        {
          num: '01',
          title: 'Choose what matters to you.',
          body: 'Select the routines that fit your week — Move, Rest, Hydrate, Focus, Feel, or Learn — and pause anything you do not need.',
        },
        {
          num: '02',
          title: 'Build your personalised daily routine.',
          body: 'Log water in one tap, run a quiet Pomodoro study timer, stretch between lectures, or log bedtime wind-down goals.',
        },
        {
          num: '03',
          title: 'Reflect on your progress.',
          body: 'Review calm weekly trends and private reflections stored on your own device, with full export and deletion control.',
        },
      ],
    },
    modes: {
      kicker: 'Personalised Modes',
      title: 'Designed for Malaysian students, families, and communities.',
      subtitle:
        'Switch modes inside the app to tailor typography, study tools, cultural reflections, and accessibility.',
      availableLabel: 'Available now',
      previewLabel: 'Pilot / Preview mode',
      activateBtn: 'Try this mode',
    },
    pricing: {
      kicker: 'Transparent Validation Pricing',
      title: 'Simple, accessible tiers.',
      subtitle:
        'Free core routines for everyone, with proposed affordable upgrades to keep the platform sustainable without selling user data.',
      notice:
        'Proposed validation pricing only — not live billing terms. No payment collection is active during the pilot phase.',
      institutionalNote:
        'Institutional access: Campus Wellness (proposed RM2/student/month) & Corporate Wellness (custom quotation) with strict privacy isolation.',
    },
    library: {
      kicker: 'Wellness Library',
      title: 'Practical, evidence-informed guides.',
      subtitle:
        'Short, readable articles reviewed with source citations — written for students, parents, and elders without diagnostic claims.',
      searchPlaceholder: 'Search routines, sleep, study focus, hydration...',
      allCategories: 'All',
      readArticle: 'Read guide',
      bookmarked: 'Saved',
      bookmark: 'Save',
      markRead: 'Mark as read',
      completedRead: 'Read',
      emptySearch: 'No articles matched your search. Try another keyword or clear the category filter.',
    },
    faq: {
      kicker: 'Frequently Asked Questions',
      title: 'Clarity on routines, privacy, and safety.',
      subtitle:
        'Direct answers about how TGPU Wellness protects student journals, avoids harmful metrics, and works offline.',
      all: 'All Topics',
      routines: 'Student Routines',
      privacy: 'Privacy & Data',
      safety: 'Youth Safety',
      access: 'Access & Offline',
    },
    finalCta: {
      headline: 'Make a little time for yourself.',
      body: 'Start building gentle, sustainable daily habits in less than a minute — privately on your phone, tablet, or desktop.',
      button: 'Launch TGPU Wellness App',
      secondary: 'Read Safety & Privacy FAQ',
    },
    footer: {
      wordmark: 'WELLNESS',
      disclaimer:
        'TGPU Wellness provides general educational wellbeing guidance only. It is not a medical device and does not diagnose, treat, cure, or prevent any condition.',
      ecosystemLabel: 'TGPU Digital Ecosystem',
    },
    app: {
      tabs: {
        today: 'Today',
        habits: 'Habits',
        focus: 'Focus',
        learn: 'Learn',
        profile: 'Profile',
      },
      backToSite: 'Overview',
      greetingPrefix: 'Assalamualaikum & welcome',
      nonDiagnosticNotice:
        'Educational wellbeing companion only. Private entries stay in your browser unless you choose to export them.',
    },
  },
  ms: {
    brandName: 'TGPU Wellness',
    tagline: 'Tabiat sihat. Hidup bermakna.',
    nav: {
      pillars: 'Teras',
      modes: 'Mod',
      pricing: 'Pelan',
      library: 'Pustaka',
      faq: 'Soalan Lazim',
      openApp: 'Buka Aplikasi',
      overview: 'Laman Utama',
    },
    controls: {
      lightMode: 'Cerah',
      darkMode: 'Gelap',
      signIn: 'Log Masuk',
      installApp: 'Pasang Aplikasi',
      iosInstall: 'Pasang di iOS',
      offlineBadge: 'Mod Luar Talian — Rutin tempatan masih boleh digunakan',
    },
    hero: {
      eyebrow: 'Ekosistem Digital TGPU · Kesejahteraan Pelajar & Keluarga',
      headline: 'Setiap hari, sedikit lebih seimbang.',
      subcopy:
        'Satu ruang tenang untuk membina rutin harian yang lebih sihat, menumpukan perhatian, berehat dengan lebih baik dan menjaga kesejahteraan diri — tanpa tuntutan perubatan atau tekanan kalori.',
      primaryCta: 'Mulakan Perjalanan Anda',
      secondaryCta: 'Semak Rutin Harian',
      trustItems: [
        'Privasi di peranti dahulu',
        'Selamat untuk pelajar & belia',
        'Pendidikan, bukan diagnosis',
        'PWA sedia luar talian',
      ],
      phoneGreeting: 'Selamat sejahtera',
      phoneSub: 'Semakan rutin peribadi',
      reminderCardTitle: 'Peringatan lembut',
      reminderCardBody: 'Masa untuk regangan 3 minit dan segelas air kosong.',
      weeklyCardLabel: 'Minggu ini',
      weeklyCardSub: 'Semakan harian disimpan secara tempatan',
    },
    quickCheckIn: {
      kicker: 'Semakan Tabiat Harian Interaktif',
      title: 'Gerak, Rehat, Hidrat, dan Fokus — disimpan secara peribadi pada peranti anda.',
      subtitle:
        'Pelajar dan keluarga boleh menanda matlamat harian di bawah tanpa perlu log masuk. Tiada data dikongsi atau dihukum jika terlepas hari.',
      privacyNote: 'Rekod tetamu hanya tersedia selagi halaman ini terbuka. Anda boleh menjeda atau mengubah tabiat pada bila-bila masa.',
      progressLabel: 'tabiat diselesaikan hari ini',
      openFullDashboard: 'Buka Papan Pemuka 6 Teras',
      resetDay: 'Tetap semula hari ini',
      completedBadge: 'Selesai',
      pausedBadge: 'Dijeda',
    },
    pillars: {
      kicker: 'Enam Teras Bersepadu',
      title: 'Semua yang diperlukan untuk hari yang tenang dan konsisten.',
      subtitle:
        'Dirancang, direkod dan dijelaskan di satu tempat. Tekan mana-mana teras untuk membuka modul interaktifnya.',
    },
    howItWorks: {
      kicker: 'Cara Ia Berfungsi',
      title: 'Tiga langkah tenang menuju rutin yang mudah dikekalkan.',
      subtitle:
        'Tiada rentetan ketat atau peringatan yang menimbulkan rasa bersalah. Hanya tabiat praktikal mengikut rentak pengajian dan keluarga.',
      cta: 'Buka Papan Pemuka',
      steps: [
        {
          num: '01',
          title: 'Pilih perkara yang penting buat anda.',
          body: 'Pilih rutin yang sesuai — Gerak, Rehat, Hidrat, Fokus, Rasa, atau Belajar — dan jedakan mana-mana yang tidak diperlukan.',
        },
        {
          num: '02',
          title: 'Bina rutin harian mengikut keselesaan sendiri.',
          body: 'Rekod air dengan satu sentuhan, guna pemasa belajar Pomodoro, lakukan regangan ringkas, atau catat rutin sebelum tidur.',
        },
        {
          num: '03',
          title: 'Refleksi perkembangan anda.',
          body: 'Lihat trend mingguan yang tenang dan jurnal peribadi pada peranti sendiri, dengan kawalan penuh untuk eksport atau padam.',
        },
      ],
    },
    modes: {
      kicker: 'Mod Diperibadikan',
      title: 'Direka untuk pelajar Malaysia, keluarga, dan komuniti.',
      subtitle:
        'Tukar mod dalam aplikasi untuk menyesuaikan saiz tulisan, alat belajar, refleksi Sakinah, dan kebolehcapaian.',
      availableLabel: 'Tersedia kini',
      previewLabel: 'Mod Rintis / Pratonton',
      activateBtn: 'Cuba mod ini',
    },
    pricing: {
      kicker: 'Cadangan Pelan Telus',
      title: 'Pelan mudah dan mampu milik.',
      subtitle:
        'Rutin asas percuma untuk semua, dengan cadangan naik taraf mampu milik supaya platform kekal lestari tanpa menjual data pengguna.',
      notice:
        'Cadangan harga pengesahan sahaja — bukan terma bil langsung. Tiada kutipan bayaran diaktifkan semasa fasa rintis.',
      institutionalNote:
        'Akses institusi: Campus Wellness (cadangan RM2/pelajar/bulan) & Corporate Wellness (sebut harga khas) dengan pengasingan privasi ketat.',
    },
    library: {
      kicker: 'Pustaka Kesejahteraan',
      title: 'Panduan praktikal berteraskan bukti.',
      subtitle:
        'Artikel ringkas dengan rujukan sumber yang disemak — ditulis untuk pelajar, ibu bapa dan warga emas tanpa dakwaan perubatan.',
      searchPlaceholder: 'Cari rutin, tidur, fokus belajar, hidrasi...',
      allCategories: 'Semua',
      readArticle: 'Baca panduan',
      bookmarked: 'Disimpan',
      bookmark: 'Simpan',
      markRead: 'Tandakan dibaca',
      completedRead: 'Dibaca',
      emptySearch: 'Tiada artikel sepadan. Cuba kata kunci lain atau kosongkan penapis kategori.',
    },
    faq: {
      kicker: 'Soalan Lazim',
      title: 'Penjelasan tentang rutin, privasi, dan keselamatan.',
      subtitle:
        'Jawapan terus mengenai bagaimana TGPU Wellness melindungi jurnal pelajar, mengelak metrik berbahaya, dan berfungsi luar talian.',
      all: 'Semua Topik',
      routines: 'Rutin Pelajar',
      privacy: 'Privasi & Data',
      safety: 'Keselamatan Belia',
      access: 'Akses & Luar Talian',
    },
    finalCta: {
      headline: 'Luangkan sedikit masa untuk diri anda.',
      body: 'Mulakan tabiat harian yang lembut dan berkekalan dalam kurang seminit — secara peribadi di telefon, tablet atau komputer.',
      button: 'Buka Aplikasi TGPU Wellness',
      secondary: 'Baca Soalan Lazim Privasi',
    },
    footer: {
      wordmark: 'WELLNESS',
      disclaimer:
        'TGPU Wellness menyediakan maklumat kesejahteraan pendidikan umum sahaja. Ia bukan peranti perubatan dan tidak mendiagnosis atau merawat penyakit.',
      ecosystemLabel: 'Ekosistem Digital TGPU',
    },
    app: {
      tabs: {
        today: 'Hari Ini',
        habits: 'Tabiat',
        focus: 'Fokus',
        learn: 'Belajar',
        profile: 'Profil',
      },
      backToSite: 'Utama',
      greetingPrefix: 'Assalamualaikum & selamat datang',
      nonDiagnosticNotice:
        'Teman kesejahteraan pendidikan sahaja. Catatan peribadi kekal dalam pelayar anda melainkan anda mengeksportnya.',
    },
  },
  ar: {
    brandName: 'TGPU Wellness',
    tagline: 'عادات صحية. حياة هادفة.',
    nav: {
      pillars: 'الركائز',
      modes: 'الأوضاع',
      pricing: 'الخطط',
      library: 'المكتبة',
      faq: 'الأسئلة الشائعة',
      openApp: 'افتح التطبيق',
      overview: 'الرئيسية',
    },
    controls: {
      lightMode: 'فاتح',
      darkMode: 'داكن',
      signIn: 'تسجيل الدخول',
      installApp: 'تثبيت التطبيق',
      iosInstall: 'التثبيت على iOS',
      offlineBadge: 'الوضع غير المتصل — روتينك المحلي متاح دائمًا',
    },
    hero: {
      eyebrow: 'منظومة TGPU الرقمية · رفاهية الطلاب والعائلات',
      headline: 'كل يوم، أكثر توازنًا بقليل.',
      subcopy:
        'مساحة هادئة لبناء عادات يومية صحية، وتعزيز التركيز الدراسي، وتحسين جودة الراحة — دون تشخيص طبي أو ضغط حساب السعرات.',
      primaryCta: 'ابدأ رحلتك اليومية',
      secondaryCta: 'سجل عاداتك اليوم',
      trustItems: [
        'الخصوصية المحلية أولًا',
        'آمن للطلاب والشباب',
        'تثقيفي غير تشخيصي',
        'تطبيق ويب يعمل دون إنترنت',
      ],
      phoneGreeting: 'أهلًا بك',
      phoneSub: 'متابعة الروتين الشخصي',
      reminderCardTitle: 'تذكير لطيف',
      reminderCardBody: 'وقت مناسب لإطالة سريعة لمدة ٣ دقائق وشرب كوب ماء.',
      weeklyCardLabel: 'هذا الأسبوع',
      weeklyCardSub: 'تسجيلات يومية محفوظة محليًا',
    },
    quickCheckIn: {
      kicker: 'متابعة العادات اليومية التفاعلية',
      title: 'الحركة، الراحة، الماء، والتركيز — محفوظة بخصوصية على جهازك.',
      subtitle:
        'يمكن للطلاب والعائلات تسجيل أهدافهم اليومية أدناه دون الحاجة لتسجيل الدخول أو مشاركة أي بيانات.',
      privacyNote: 'تبقى إدخالات الضيف ما دامت هذه الصفحة مفتوحة. يمكنك إيقاف أي عادة أو تعديلها في أي وقت.',
      progressLabel: 'عادات مكتملة اليوم',
      openFullDashboard: 'افتح لوحة التحكم الكاملة',
      resetDay: 'إعادة ضبط اليوم',
      completedBadge: 'مكتمل',
      pausedBadge: 'متوقف مؤقتًا',
    },
    pillars: {
      kicker: 'ست ركائز مترابطة',
      title: 'كل ما يحتاجه يوم هادئ ومتوازن.',
      subtitle: 'مخططة وموثقة ومشروحة في مكان واحد. اضغط على أي ركيزة لفتح أداتها التفاعلية.',
    },
    howItWorks: {
      kicker: 'كيف يعمل',
      title: 'ثلاث خطوات هادئة لروتين تستمر عليه.',
      subtitle: 'لا سلاسل عقابية ولا تنبيهات مرهقة. فقط عادات عملية تناسب دراستك وحياتك الأسرية.',
      cta: 'افتح لوحة التحكم',
      steps: [
        {
          num: '01',
          title: 'اختر ما يهمك.',
          body: 'حدد الركائز التي تناسب أسبوعك — الحركة، الراحة، الماء، التركيز، المشاعر، أو التعلم — وأوقف ما لا تحتاجه.',
        },
        {
          num: '02',
          title: 'ابنِ روتينك اليومي المخصص.',
          body: 'سجل شرب الماء بلمسة واحدة، شغّل مؤقت بومودورو للدراسة، أو خصص وقتًا للهدوء قبل النوم.',
        },
        {
          num: '03',
          title: 'تأمل في تقدمك.',
          body: 'راجع ملخص الأسبوع وخواطرك الخاصة المحفوظة على جهازك، مع تحكم كامل في التصدير والحذف.',
        },
      ],
    },
    modes: {
      kicker: 'أوضاع مخصصة',
      title: 'مصمم لطلاب الجامعات والعائلات والمجتمعات.',
      subtitle: 'بدّل الأوضاع داخل التطبيق لتخصيص الخطوط وأدوات الدراسة ووضع السكينة وسهولة الوصول.',
      availableLabel: 'متاح الآن',
      previewLabel: 'وضع تجريبي / معاينة',
      activateBtn: 'جرب هذا الوضع',
    },
    pricing: {
      kicker: 'تسعير تجريبي شفاف',
      title: 'خطط بسيطة وميسورة.',
      subtitle: 'الروتين الأساسي مجاني للجميع، مع خطط مقترحة ميسورة لضمان الاستدامة دون بيع بيانات المستخدمين.',
      notice: 'أسعار مقترحة للتحقق التجاري فقط — لا توجد مدفوعات مفعلة خلال المرحلة التجريبية.',
      institutionalNote:
        'الوصول المؤسسي: وضع الحرم الجامعي (مقترح ٢ رينغيت/طالب/شهر) ورفاهية الشركات (عرض مخصص) مع عزل كامل للخصوصية.',
    },
    library: {
      kicker: 'مكتبة العافية',
      title: 'أدلة عملية موثوقة المصادر.',
      subtitle: 'مقالات قصيرة مراجعة بمصادر موثقة — مكتوبة للطلاب والآباء وكبار السن دون ادعاءات طبية.',
      searchPlaceholder: 'ابحث عن النوم، التركيز الدراسي، الماء...',
      allCategories: 'الكل',
      readArticle: 'اقرأ الدليل',
      bookmarked: 'محفوظ',
      bookmark: 'حفظ',
      markRead: 'تحديد كمقروء',
      completedRead: 'مقروء',
      emptySearch: 'لم تطابق أي مقالة بحثك. جرب كلمة أخرى أو امسح عامل التصفية.',
    },
    faq: {
      kicker: 'الأسئلة الشائعة',
      title: 'وضوح حول الروتين والخصوصية والأمان.',
      subtitle: 'إجابات مباشرة حول حماية يوميات الطلاب، وتجنب المقاييس الضارة، والعمل دون اتصال.',
      all: 'جميع المواضيع',
      routines: 'روتين الطلاب',
      privacy: 'الخصوصية والبيانات',
      safety: 'أمان الشباب',
      access: 'الوصول والعمل دون إنترنت',
    },
    finalCta: {
      headline: 'خصص قليلًا من الوقت لنفسك.',
      body: 'ابدأ ببناء عادات يومية هادئة ومستدامة في أقل من دقيقة — بخصوصية تامة على هاتفك أو جهازك اللوحي.',
      button: 'افتح تطبيق TGPU Wellness',
      secondary: 'اقرأ أسئلة الخصوصية والأمان',
    },
    footer: {
      wordmark: 'WELLNESS',
      disclaimer:
        'يقدم TGPU Wellness معلومات تثقيفية عامة للرفاهية فقط، وليس جهازًا طبيًا ولا يقدم تشخيصًا أو علاجًا.',
      ecosystemLabel: 'منظومة TGPU الرقمية',
    },
    app: {
      tabs: {
        today: 'اليوم',
        habits: 'العادات',
        focus: 'التركيز',
        learn: 'التعلم',
        profile: 'الملف',
      },
      backToSite: 'الرئيسية',
      greetingPrefix: 'السلام عليكم ومرحبًا',
      nonDiagnosticNotice:
        'رفيق تثقيفي للرفاهية اليومية فقط. تبقى ملاحظاتك الخاصة في متصفحك ما لم تختر تصديرها.',
    },
  },
};
