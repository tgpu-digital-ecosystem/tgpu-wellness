package com.aistudio.tgpuwellness.krmtqz.data

object SeedContent {
    val ARTICLES: List<WellnessArticle> = listOf(
        WellnessArticle(
            id = "evening-winddown-students",
            category = "Sleep hygiene",
            featured = true,
            title = LocalizedText(
                en = "The 15-minute evening wind-down for university students",
                ms = "Rutin tenangkan diri 15 minit sebelum tidur untuk pelajar universiti",
                ar = "روتين الهدوء المسائي لمدة ١٥ دقيقة لطلاب الجامعات",
            ),
            summary = LocalizedText(
                en = "How dimming bright screens, writing tomorrow's top two study tasks, and keeping a steady wake anchor improve morning clarity without rigid sleep rules.",
                ms = "Bagaimana meredupkan skrin, mencatat dua tugasan esok dan mengekalkan waktu bangun yang konsisten membantu kesegaran pagi tanpa tekanan.",
                ar = "كيف يساعد خفض سطوع الشاشات وتدوين أهم مهمتين للغد وثبات وقت الاستيقاظ على صفاء الصباح دون قيود صارمة.",
            ),
            body = LocalizedBody(
                en = listOf(
                    "Late-night assignment deadlines and bright laptop screens often push university students into irregular sleep schedules. Rather than aiming for perfection, focus on a consistent 15-minute buffer before bed.",
                    "Step 1 (5 minutes): Write down tomorrow's top two academic priorities on paper or inside your Focus planner so your mind does not rehearse unfinished tasks while resting.",
                    "Step 2 (5 minutes): Switch to night/dark display mode, set your phone across the room, and dim overhead lighting.",
                    "Step 3 (5 minutes): Practise slow 4-6 breathing (inhale for 4 seconds, exhale gently for 6 seconds) or read a calm passage before closing your eyes.",
                    "Note: Persistent sleep difficulties should be discussed with a qualified healthcare professional or your university health centre.",
                ),
                ms = listOf(
                    "Tarikh akhir tugasan lewat malam dan cahaya skrin komputer riba sering mengganggu jadual tidur pelajar universiti. Daripada mengejar kesempurnaan, bina ruang tenang 15 minit sebelum tidur.",
                    "Langkah 1 (5 minit): Catatkan dua keutamaan belajar untuk esok di atas kertas atau dalam perancang Fokus supaya fikiran tidak terus memikirkan tugasan tertangguh.",
                    "Langkah 2 (5 minit): Aktifkan mod gelap, jauhkan telefon daripada bantal, dan malapkan lampu utama bilik.",
                    "Langkah 3 (5 minit): Lakukan pernafasan perlahan 4-6 (tarik nafas 4 saat, hembus perlahan 6 saat) atau bacaan ringkas yang menenangkan.",
                    "Nota: Masalah tidur yang berpanjangan wajar dirujuk kepada pegawai perubatan bertauliah atau pusat kesihatan universiti.",
                ),
                ar = listOf(
                    "غالبًا ما تدفع مواعيد التسليم المتأخرة وإضاءة الشاشات طلاب الجامعات إلى اضطراب أوقات النوم. بدلًا من السعي للكمال، خصص ١٥ دقيقة هادئة قبل النوم.",
                    "الخطوة الأولى (٥ دقائق): دوّن أهم مهمتين دراسيتين ليوم غد حتى لا يستمر ذهنك في مراجعة المهام أثناء الراحة.",
                    "الخطوة الثانية (٥ دقائق): فعّل الوضع الداكن، وأبعد الهاتف عن السرير، وخفف إضاءة الغرفة.",
                    "الخطوة الثالثة (٥ دقائق): مارس تنفسًا هادئًا (شهيق ٤ ثوانٍ وزفير ٦ ثوانٍ) أو قراءة هادئة قبل النوم.",
                    "ملاحظة: في حال استمرار صعوبات النوم، يُنصح باستشارة طبيب مختص أو العيادة الجامعية.",
                ),
            ),
            readMinutes = 4,
            author = "TGPU Editorial Wellbeing Team",
            reviewedDate = "December 2026",
            sourceName = "Sleep Foundation & MOH Malaysia",
            sourceUrl = "https://www.infosihat.gov.my/",
        ),
        WellnessArticle(
            id = "pomodoro-screen-breaks",
            category = "Study habits",
            title = LocalizedText(
                en = "Why 25-minute study blocks beat marathon cramming",
                ms = "Mengapa sesi belajar 25 minit lebih berkesan berbanding ulang kaji tanpa henti",
                ar = "لماذا تتفوق جلسات الدراسة ذات ٢٥ دقيقة على المذاكرة الطويلة المتواصلة",
            ),
            summary = LocalizedText(
                en = "Pairing focused study intervals with 5-minute physical eye and neck resets preserves attention during exam weeks.",
                ms = "Menggabungkan sesi fokus ringkas dengan rehat mata dan leher selama 5 minit membantu mengekalkan tumpuan semasa minggu peperiksaan.",
                ar = "الجمع بين فترات التركيز القصيرة واستراحات العين والرقبة لمدة ٥ دقائق يحافظ على الانتباه خلال أسابيع الامتحانات.",
            ),
            body = LocalizedBody(
                en = listOf(
                    "Long unbroken study marathons increase mental fatigue and eye strain without improving retention. Short 25-minute focus blocks give your brain a clear start and finish.",
                    "During each 5-minute break, follow the 20-20-20 rule: look at something 20 feet away for 20 seconds, stand up, roll your shoulders, and take a sip of water.",
                    "Use the Focus timer in TGPU Wellness to track study blocks calmly without distracting notifications.",
                ),
                ms = listOf(
                    "Sesi ulang kaji panjang tanpa henti meningkatkan keletihan mental dan ketegangan mata. Blok fokus 25 minit memberi otak sempadan permulaan dan penamat yang jelas.",
                    "Semasa rehat 5 minit, amalkan peraturan 20-20-20: pandang objek sejauh 20 kaki selama 20 saat, berdiri, regangkan bahu dan minum sedikit air.",
                    "Gunakan pemasa Fokus dalam TGPU Wellness untuk menjejak sesi belajar dengan tenang tanpa gangguan.",
                ),
                ar = listOf(
                    "تزيد جلسات المذاكرة الطويلة دون توقف من الإجهاد الذهني وإجهاد العين. تمنح فترات التركيز لمدة ٢٥ دقيقة دماغك بداية ونهاية واضحتين.",
                    "خلال استراحة الدقائق الخمس، انظر إلى نقطة بعيدة لمدة ٢٠ ثانية، قف وحرك كتفيك، واشرب رشفة ماء.",
                    "استخدم مؤقت التركيز داخل تطبيق TGPU Wellness لتنظيم جلسات المذاكرة بهدوء.",
                ),
            ),
            readMinutes = 3,
            author = "TGPU Academic Wellbeing Desk",
            reviewedDate = "December 2026",
            sourceName = "American Academy of Ophthalmology (20-20-20)",
            sourceUrl = "https://www.aao.org/",
        ),
        WellnessArticle(
            id = "hydration-tropical-campus",
            category = "Hydration",
            title = LocalizedText(
                en = "Practical hydration habits for warm tropical campuses",
                ms = "Tabiat hidrasi praktikal di kampus beriklim tropika",
                ar = "عادات شرب الماء العملية في الأجواء الجامعية الدافئة",
            ),
            summary = LocalizedText(
                en = "Simple cues—like keeping a refillable bottle by your laptop and adjusting gently for weather or fasting—without rigid one-size-fits-all targets.",
                ms = "Langkah mudah seperti meletakkan botol air di sisi meja belajar dan menyesuaikan pengambilan mengikut cuaca atau puasa tanpa sasaran paksaan.",
                ar = "إشارات بسيطة مثل إبقاء زجاجة ماء قرب مكتب الدراسة وتعديل الهدف حسب الطقس أو الصيام دون قواعد جامدة.",
            ),
            body = LocalizedBody(
                en = listOf(
                    "Walking between lecture halls in Malaysia's humid climate increases fluid loss even before midday. Keeping a reusable bottle in sight makes sipping effortless.",
                    "There is no single fixed water prescription for everyone. Individual needs vary with body size, activity, climate, and medical conditions.",
                    "If you have kidney, heart, or other medical fluid restrictions, enable Fluid Restriction Mode in TGPU Wellness Profile to turn off hydration targets and reminders.",
                ),
                ms = listOf(
                    "Berjalan di antara dewan kuliah dalam cuaca lembap Malaysia meningkatkan kehilangan cecair badan. Menyimpan botol air di tempat mudah dilihat menjadikan tabiat minum lebih semula jadi.",
                    "Tiada satu sukatan air mutlak untuk semua orang. Keperluan bergantung kepada aktiviti, cuaca dan keadaan kesihatan individu.",
                    "Jika anda mempunyai sekatan cecair atas nasihat doktor, aktifkan Mod Sekatan Cecair dalam Profil TGPU Wellness untuk mematikan sasaran dan peringatan hidrasi.",
                ),
                ar = listOf(
                    "يزيد المشي بين القاعات الدراسية في المناخ الحار الرطب من فقدان السوائل. وجود زجاجة ماء أمامك يجعل الشرب عادة تلقائية.",
                    "لا توجد كمية ماء واحدة مفروضة على الجميع، فالحاجة تختلف باختلاف النشاط والطقس والحالة الصحية.",
                    "إذا كانت لديك توصية طبية بتحديد السوائل، يمكنك تفعيل خيار تقييد السوائل في الملف الشخصي لإيقاف الأهداف والتنبيهات.",
                ),
            ),
            readMinutes = 3,
            author = "TGPU Editorial Wellbeing Team",
            reviewedDate = "December 2026",
            sourceName = "World Health Organization & MOH Malaysia",
            sourceUrl = "https://www.who.int/",
        ),
        WellnessArticle(
            id = "gentle-seated-movement",
            category = "Gentle movement",
            title = LocalizedText(
                en = "Five-minute neck, back, and seated mobility resets",
                ms = "Senaman regangan leher, belakang dan duduk selama lima minit",
                ar = "تمارين إطالة لطيفة للرقبة والظهر أثناء الجلوس خلال ٥ دقائق",
            ),
            summary = LocalizedText(
                en = "Accessible movement ideas designed for desk-bound students, office workers, and older adults who prefer low-impact routines.",
                ms = "Pilihan pergerakan mudah untuk pelajar di meja belajar, pekerja pejabat dan warga emas yang memilih rutin berimpak rendah.",
                ar = "حركات سهلة ومتاحة للطلاب والموظفين وكبار السن الذين يفضلون التمارين الخفيفة.",
            ),
            body = LocalizedBody(
                en = listOf(
                    "Movement does not require gym gear or intense workouts. Breaking up prolonged sitting every hour supports circulation and posture comfort.",
                    "Try three seated movements: slow shoulder circles (5 forward, 5 back), gentle seated spinal twist to each side, and ankle pumps while seated.",
                    "Stop immediately if any movement causes pain or dizziness, and choose seated options whenever you feel tired.",
                ),
                ms = listOf(
                    "Pergerakan harian tidak memerlukan peralatan gim atau senaman berat. Bangun atau meregang setiap jam membantu keselesaan postur dan peredaran darah.",
                    "Cuba tiga pergerakan duduk: pusingan bahu perlahan, pusingan badan ringan ke kiri dan kanan di kerusi, serta pergerakan buku lali.",
                    "Hentikan segera jika terasa sakit atau pening, dan pilih rutin duduk apabila badan terasa letih.",
                ),
                ar = listOf(
                    "لا تتطلب الحركة اليومية معدات رياضية أو مجهودًا شاقًا. كسر الجلوس الطويل كل ساعة يدعم الراحة والنشاط.",
                    "جرب ثلاث حركات أثناء الجلوس: تدوير الكتفين ببطء، التفاف الجذع اللطيف على الكرسي، وتحريك الكاحلين.",
                    "توقف فورًا إذا شعرت بأي ألم أو دوار، واختر الحركات الجالسة متى احتجت للراحة.",
                ),
            ),
            readMinutes = 3,
            author = "TGPU Movement & Accessibility Team",
            reviewedDate = "December 2026",
            sourceName = "WHO Physical Activity Guidelines",
            sourceUrl = "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
        ),
        WellnessArticle(
            id = "family-wellbeing-without-pressure",
            category = "Family routines",
            title = LocalizedText(
                en = "Building supportive family routines without surveillance",
                ms = "Membina rutin keluarga yang menyokong tanpa pengawasan berlebihan",
                ar = "بناء روتين عائلي داعم دون مراقبة ضاغطة",
            ),
            summary = LocalizedText(
                en = "Why shared evening walks, screen-free dinners, and respect for personal journal privacy strengthen family trust.",
                ms = "Mengapa berjalan petang bersama, makan malam tanpa skrin dan menghormati privasi jurnal peribadi mengukuhkan kepercayaan keluarga.",
                ar = "لماذا يعزز المشي العائلي المسائي والوجبات دون شاشات واحترام خصوصية اليوميات الثقة داخل الأسرة.",
            ),
            body = LocalizedBody(
                en = listOf(
                    "Healthy family routines work best through shared invitation rather than strict monitoring. A 15-minute evening walk or preparing dinner together builds connection naturally.",
                    "In TGPU Wellness, private emotional reflections and personal journals remain strictly private to each individual by default—never disclosed automatically to parents or schools.",
                    "We exclude calorie counting, weight-loss goals, and competitive rankings so children and teenagers develop a calm, healthy relationship with everyday habits.",
                ),
                ms = listOf(
                    "Rutin keluarga yang sihat berkembang melalui ajakan bersama dan bukannya pemantauan ketat. Berjalan petang selama 15 minit atau makan malam tanpa skrin membina hubungan secara semula jadi.",
                    "Dalam TGPU Wellness, refleksi emosi dan jurnal peribadi kekal sulit bagi setiap individu secara lalai — tidak pernah didedahkan secara automatik kepada ibu bapa atau sekolah.",
                    "Kami tidak menyertakan kiraan kalori, sasaran turun berat badan atau kedudukan persaingan supaya kanak-kanak dan remaja membina hubungan yang tenang dengan tabiat harian.",
                ),
                ar = listOf(
                    "تنجح العادات الأسرية من خلال المشاركة الطوعية لا المراقبة الصارمة. المشي المسائي أو تناول العشاء دون هواتف يبني التقارب بشكل طبيعي.",
                    "في TGPU Wellness، تبقى المذكرات العاطفية خاصة بالفرد افتراضيًا ولا تُكشف تلقائيًا للوالدين أو المؤسسات.",
                    "نستبعد تمامًا عدّ السعرات وأهداف إنقاص الوزن والمنافسة العامة لحماية سلامة اليافعين.",
                ),
            ),
            readMinutes = 4,
            author = "TGPU Family & Safeguarding Advisory",
            reviewedDate = "December 2026",
            sourceName = "Malaysia PDPA & Youth Safety Principles",
            sourceUrl = "https://www.pdp.gov.my/",
        ),
        WellnessArticle(
            id = "sakinah-gratitude-balance",
            category = "Islamic wellbeing",
            title = LocalizedText(
                en = "Sakinah perspective: Gratitude, rest, and steady daily balance",
                ms = "Perspektif Sakinah: Kesyukuran, rehat dan keseimbangan harian",
                ar = "منظور السكينة: الامتنان والراحة والتوازن اليومي المعتدل",
            ),
            summary = LocalizedText(
                en = "An optional spiritual lens exploring remembrance, gentle moderation (wasatiyyah), and caring for the body as an amanah alongside medical care when needed.",
                ms = "Pilihan kerohanian yang menekankan zikir kesyukuran, kesederhanaan (wasatiyyah) dan penjagaan tubuh sebagai amanah di samping rawatan perubatan apabila diperlukan.",
                ar = "مسار اختياري يستكشف الذكر والامتنان والوسطية ورعاية الجسد كأمانة، مع التأكيد على استشارة المختصين عند الحاجة.",
            ),
            body = LocalizedBody(
                en = listOf(
                    "In Islamic tradition, caring for sleep, nutrition, movement, and inner calm reflects balance and stewardship of the body (amanah).",
                    "Short moments of morning and evening remembrance (adhkar) and conscious gratitude can anchor busy study days without adding overwhelm.",
                    "Spiritual reflection complements — and never replaces — professional medical or psychological care when someone is unwell or in distress.",
                ),
                ms = listOf(
                    "Dalam tradisi Islam, menjaga tidur, pemakanan, pergerakan dan ketenangan hati mencerminkan keseimbangan serta tanggungjawab terhadap amanah tubuh badan.",
                    "Detik singkat zikir pagi dan petang serta rasa syukur membantu menenangkan hari belajar yang sibuk tanpa menambah beban.",
                    "Amalan kerohanian melengkapkan — dan tidak sekali-kali menggantikan — rawatan perubatan atau sokongan kesihatan mental profesional apabila diperlukan.",
                ),
                ar = listOf(
                    "في التراث الإسلامي، تُعد العناية بالنوم والغذاء والحركة والسكينة القلبية جزءًا من التوازن والوسطية ورعاية الأمانة.",
                    "تساعد لحظات الأذكار الصباحية والمسائية والامتنان الواعي على إرساء الطمأنينة في أيام الدراسة المزدحمة.",
                    "الممارسات الروحية مكملة للرعاية الصحية وليست بديلًا عن استشارة الأطباء أو المختصين عند الحاجة.",
                ),
            ),
            readMinutes = 4,
            author = "TGPU Sakinah Content Review",
            reviewedDate = "December 2026",
            sourceName = "Verified Adhkar (Hisn al-Muslim)",
            sourceUrl = "https://sunnah.com/hisn",
        ),
    )

    val FAQS: List<FaqItem> = listOf(
        FaqItem(
            id = "faq-student-routines",
            category = "routines",
            question = LocalizedText(
                en = "How does TGPU Wellness support university students without adding stress?",
                ms = "Bagaimanakah TGPU Wellness menyokong pelajar universiti tanpa menambah tekanan?",
                ar = "كيف يدعم TGPU Wellness طلاب الجامعات دون زيادة التوتر؟",
            ),
            answer = LocalizedText(
                en = "TGPU Wellness replaces rigid streaks and guilt-inducing alerts with flexible daily check-ins across Move, Rest, Hydrate, Focus, Feel, and Learn. Students can use the built-in 25-minute Pomodoro timer, track assignments, and pause any routine during intense exam weeks.",
                ms = "TGPU Wellness menggantikan tekanan rentetan harian dengan semakan fleksibel merangkumi Gerak, Rehat, Hidrat, Fokus, Rasa dan Belajar.",
                ar = "يستبدل TGPU Wellness السلاسل الضاغطة بمتابعة يومية مرنة عبر الركائز الست مع مؤقت بومودورو ومخطط المهام.",
            ),
        ),
        FaqItem(
            id = "faq-privacy-local",
            category = "privacy",
            question = LocalizedText(
                en = "Where are my daily habit check-ins and private emotional journals stored?",
                ms = "Di manakah semakan tabiat harian dan jurnal emosi peribadi saya disimpan?",
                ar = "أين تُحفظ بيانات متابعة العادات ويومياتي الخاصة؟",
            ),
            answer = LocalizedText(
                en = "All habit check-ins, focus sessions, hydration logs, and Feel journal reflections are stored locally on your device by default. Cloud sync is optional behind Google Sign-In and never includes private Feel journal text.",
                ms = "Semua semakan tabiat dan jurnal Rasa disimpan secara tempatan pada peranti anda secara lalai. Segerakan awan adalah pilihan dan tidak menyertakan teks jurnal peribadi.",
                ar = "تُحفظ جميع التسجيلات واليوميات محليًا على جهازك افتراضيًا. المزامنة السحابية اختيارية ولا تشمل نصوص اليوميات الخاصة.",
            ),
        ),
        FaqItem(
            id = "faq-non-diagnostic",
            category = "safety",
            question = LocalizedText(
                en = "Is TGPU Wellness a medical, diagnostic, or weight-loss application?",
                ms = "Adakah TGPU Wellness aplikasi perubatan, diagnosis atau penurunan berat badan?",
                ar = "هل TGPU Wellness تطبيق طبي أو تشخيصي أو لإنقاص الوزن؟",
            ),
            answer = LocalizedText(
                en = "No. It is strictly an education-first general wellbeing companion. It intentionally excludes calorie counting, BMI targets, and weight-loss goals to stay safe for students and families.",
                ms = "Tidak. Ia ialah teman kesejahteraan pendidikan umum sahaja dan sengaja mengecualikan kiraan kalori, sasaran BMI dan matlamat turun berat badan.",
                ar = "لا. هو رفيق تثقيفي عام فقط، ويستبعد تمامًا حساب السعرات ومؤشر كتلة الجسم وأهداف إنقاص الوزن.",
            ),
        ),
        FaqItem(
            id = "faq-campus-privacy",
            category = "privacy",
            question = LocalizedText(
                en = "If a university sponsors Campus Wellness, can administrators read student journals?",
                ms = "Jika universiti menaja Campus Wellness, bolehkah pentadbir membaca jurnal pelajar?",
                ar = "إذا رعت الجامعة وضع الحرم الجامعي، هل يمكن للإدارة قراءة يوميات الطلاب؟",
            ),
            answer = LocalizedText(
                en = "Never. Institutional sponsors can never access individual student journals, mood check-ins, or personal habit logs.",
                ms = "Tidak sekali-kali. Penaja institusi tidak boleh mengakses jurnal pelajar atau rekod tabiat individu.",
                ar = "أبدًا. لا يمكن لأي جهة مؤسسية الاطلاع على يوميات الطلاب أو سجلاتهم الفردية.",
            ),
        ),
        FaqItem(
            id = "faq-offline-pwa",
            category = "access",
            question = LocalizedText(
                en = "Does TGPU Wellness work offline on Android?",
                ms = "Adakah TGPU Wellness berfungsi luar talian di Android?",
                ar = "هل يعمل TGPU Wellness دون إنترنت على أندرويد؟",
            ),
            answer = LocalizedText(
                en = "Yes. All local routines, timers, journal entries, hydration tracking, and wellness articles are stored on-device and work seamlessly offline.",
                ms = "Ya. Semua rutin tempatan, pemasa, jurnal dan artikel disimpan pada peranti dan berfungsi tanpa internet.",
                ar = "نعم. جميع الروتينات والمؤقتات واليوميات والمقالات تعمل محليًا دون اتصال بالإنترنت.",
            ),
        ),
        FaqItem(
            id = "faq-free-pricing",
            category = "access",
            question = LocalizedText(
                en = "What is free today and are the RM4.90–RM19.90 plans live?",
                ms = "Apakah yang percuma hari ini dan adakah pelan RM4.90–RM19.90 sudah aktif?",
                ar = "ما المجاني حاليًا وهل الخطط المدفوعة مفعّلة؟",
            ),
            answer = LocalizedText(
                en = "All six core modules plus local habit tracking are free right now. The Student Plus (RM4.90/mo), Personal Plus (RM9.90/mo), and Family Plus (RM19.90/mo) tiers are proposed validation prices only — no billing is active.",
                ms = "Kesemua enam teras utama adalah percuma sekarang. Harga RM4.90–RM19.90 hanyalah cadangan pengesahan tanpa kutipan bayaran.",
                ar = "جميع الركائز الست مجانية حاليًا. الأسعار المعروضة مقترحات فقط دون أي عمليات دفع مفعلة.",
            ),
        ),
        FaqItem(
            id = "faq-fluid-restriction",
            category = "safety",
            question = LocalizedText(
                en = "What if I have a medical fluid restriction or specific health condition?",
                ms = "Bagaimana jika saya mempunyai sekatan cecair perubatan?",
                ar = "ماذا لو كانت لدي توصية طبية بتحديد السوائل؟",
            ),
            answer = LocalizedText(
                en = "Enable Fluid Restriction Mode in the Hydrate tab or Profile settings to pause daily water targets and hydration reminders while keeping every other pillar active.",
                ms = "Aktifkan Mod Sekatan Cecair dalam tab Hidrat atau Profil untuk menjeda sasaran dan peringatan air.",
                ar = "فعّل وضع تقييد السوائل في تبويب الماء أو الملف الشخصي لإيقاف الأهداف والتنبيهات.",
            ),
        ),
        FaqItem(
            id = "faq-family-minors",
            category = "safety",
            question = LocalizedText(
                en = "How does Family Wellness protect children and youth?",
                ms = "Bagaimanakah Mod Keluarga melindungi kanak-kanak dan remaja?",
                ar = "كيف يحمي وضع العائلة الأطفال واليافعين؟",
            ),
            answer = LocalizedText(
                en = "Family Wellness focuses on positive shared household habits with zero targeted ads, zero calorie or body-shape goals, and strictly private emotional reflections.",
                ms = "Mod Keluarga memberi tumpuan kepada tabiat positif bersama tanpa iklan bersasar atau matlamat kalori.",
                ar = "يركز وضع العائلة على العادات الإيجابية المشتركة دون إعلانات أو أهداف وزن مع الحفاظ على خصوصية المشاعر.",
            ),
        ),
    )

    val SAKINAH_ITEMS: List<SakinahItem> = listOf(
        SakinahItem(
            id = "dhikr-gratitude",
            title = "Gratitude & Praise (Alhamdulillah)",
            arabic = "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
            transliteration = "Alhamdulillahi Rabbil ‘Alamin",
            meaning = LocalizedText(
                en = "All praise belongs to Allah, Lord of all worlds — a gentle anchor for gratitude after study or rest.",
                ms = "Segala puji bagi Allah, Tuhan sekalian alam — pengingat kesyukuran selepas belajar atau berehat.",
                ar = "الحمد لله رب العالمين — ذكر بسيط لترسيخ الامتنان في بداية اليوم ونهايته.",
            ),
            source = "Surah Al-Fatihah 1:2",
        ),
        SakinahItem(
            id = "dua-knowledge",
            title = "Beneficial Knowledge Before Study",
            arabic = "رَبِّ زِدْنِي عِلْمًا",
            transliteration = "Rabbi zidni ‘ilma",
            meaning = LocalizedText(
                en = "My Lord, increase me in knowledge — ideal before starting a Focus study session.",
                ms = "Ya Tuhanku, tambahkanlah kepadaku ilmu pengetahuan — sesuai sebelum memulakan sesi Fokus belajar.",
                ar = "رب زدني علمًا — دعاء موجز قبل بدء جلسة المذاكرة والتركيز.",
            ),
            source = "Surah Taha 20:114",
        ),
        SakinahItem(
            id = "dua-ease",
            title = "Calmness & Ease in Tasks",
            arabic = "رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي",
            transliteration = "Rabbishrah li sadri wa yassir li amri",
            meaning = LocalizedText(
                en = "My Lord, expand for me my chest and ease for me my task.",
                ms = "Ya Tuhanku, lapangkanlah dadaku dan mudahkanlah bagiku urusanku.",
                ar = "رب اشرح لي صدري ويسر لي أمري — دعاء للطمأنينة وتيسير المهام.",
            ),
            source = "Surah Taha 20:25–26",
        ),
        SakinahItem(
            id = "dua-wellbeing",
            title = "Morning & Evening Wellbeing",
            arabic = "اللَّهُمَّ عَافِنِي فِي بَدَنِي",
            transliteration = "Allahumma ‘afini fi badani",
            meaning = LocalizedText(
                en = "O Allah, grant wellbeing in my body — paired with practical care, rest, and medical advice when needed.",
                ms = "Ya Allah, sihatkanlah tubuh badanku — diiringi penjagaan diri, rehat dan rawatan apabila perlu.",
                ar = "اللهم عافني في بدني — دعاء للعافية مقترن بالأخذ بالأسباب والعناية الصحية.",
            ),
            source = "Sunan Abi Dawud 5090",
        ),
    )

    val SUPPORT_DIRECTORY: List<SupportResource> = listOf(
        SupportResource(
            name = "Befrienders Kuala Lumpur (24/7)",
            contact = "03-7627 2929",
            phoneDial = "0376272929",
            note = "Free, confidential emotional support in Malaysia (English, BM, Mandarin, Tamil).",
        ),
        SupportResource(
            name = "Talian HEAL 15555 (MOH Malaysia)",
            contact = "15555 (8am – 12am)",
            phoneDial = "15555",
            note = "Ministry of Health Malaysia psychosocial & mental health support helpline.",
        ),
        SupportResource(
            name = "Talian Kasih 15999 (KPWKM)",
            contact = "15999 / WhatsApp 019-261 5999",
            phoneDial = "15999",
            note = "24-hour family, youth, and community welfare helpline in Malaysia.",
        ),
        SupportResource(
            name = "Campus Counselling & Health Services",
            contact = "Student Affairs / Campus Clinic",
            phoneDial = null,
            note = "University students (including prospective pilot campus IIUM) should reach official campus counselling or medical centres.",
        ),
    )
}
