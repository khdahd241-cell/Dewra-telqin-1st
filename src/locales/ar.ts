export const ar = {
  // ==================== الترحيب ====================
  welcome: (course: string) =>
    `أهلًا بك في ${course}\nاختر من القائمة أدناه.`,
  welcomeRich: (course: string) =>
    `🕌 *${course}* 🕌\n\n` +
    `أهلًا وسهلًا بك! 🌿\n` +
    `هذا البوت يساعدك على:\n` +
    `• 📝 التسجيل في الدورة\n` +
    `• 📅 تسجيل الحضور اليومي\n` +
    `• 🗒 طلب الاستئذان\n` +
    `• 💬 إرسال استفساراتك للإدارة\n` +
    `• 🤲 المساهمة في بناء المقرأة\n\n` +
    `اختر من القائمة أدناه للبدء 👇`,
  welcomeStartBtn: '🚀 ابدأ الآن',
  welcomeHelpBtn: 'ℹ️ المساعدة',
  helpText: (course: string) =>
    `ℹ️ *مساعدة ${course}*\n\n` +
    `الأوامر المتاحة:\n` +
    `/start – القائمة الرئيسية\n` +
    `/lang – تغيير اللغة\n` +
    `/help – هذه المساعدة\n` +
    `/cancel – إلغاء العملية الحالية\n\n` +
    `للتواصل مع الإدارة استخدم زر «💬 السؤال والاستفسار».`,

  // ==================== القوائم ====================
  menu: {
    register: '📝 التسجيل',
    account: '👤 حسابي',
    attendance: '📅 الحضور والغياب',
    excuse: '🗒 الاستئذان',
    support: '💬 السؤال والاستفسار',
    donate: '🤲 التبرع لبناء المقرأة',
    changeLang: '🌐 تغيير اللغة',
  },
  adminMenu: {
    students: '👥 إدارة الطلاب',
    registrations: '📥 طلبات التسجيل',
    excuses: '🗒 طلبات الاستئذان',
    attendance: '📅 الحضور والغياب',
    stats: '📊 الإحصائيات',
    broadcast: '📣 الرسائل الجماعية',
    support: '💬 الاستفسارات',
    donate: '🤲 التبرع',
    changeLang: '🌐 تغيير اللغة',
  },

  // ==================== الأخطاء ====================
  errors: {
    generic: 'حدث خطأ غير متوقع. حاول مرة أخرى أو تواصل مع الإدارة.',
    unauthorized: 'غير مصرح',
    notFound: 'غير موجود',
    noAccount: 'لا يوجد حساب مسجل. اختر التسجيل أولًا.',
    notActivated: 'الحضور متاح بعد قبول التسجيل وتفعيل الحساب.',
    onlyActive: 'هذه الخدمة متاحة للطلاب المفعلين فقط.',
    registerFirst: 'يرجى التسجيل أولًا حتى نتمكن من ربط رسالتك بحسابك.',
    invalidAge: 'أدخل عمرًا صحيحًا بين 5 و100.',
    invalidDate: 'أدخل التاريخ بصيغة صحيحة YYYY-MM-DD (مثال: 2025-01-15):',
    pickAtLeastOne: 'اختر فترة واحدة على الأقل',
    sendFailed: 'تعذر إرسال الطلب. حاول لاحقًا.',
    sessionExpired: 'انتهت جلسة الإرسال',
    cancelled: 'تم إلغاء العملية الحالية.',
  },

  // ==================== التسجيل ====================
  register: {
    alreadyExists: (details: string) =>
      `لديك طلب أو حساب مسجل بالفعل.\n${details}`,
    start: 'مرحبًا بك في استمارة التسجيل.\nاكتب اسمك الكامل:',
    askAge: 'اكتب العمر بالأرقام:',
    askGender: 'اختر الجنس:',
    male: 'ذكر',
    female: 'أنثى',
    askCity: 'اكتب المدينة:',
    askSchool: 'اكتب اسم المدرسة أو المقرأة السابقة:',
    askLevel: 'اختر مقدار الحفظ:',
    levelOver10: 'أكثر من 10 أجزاء',
    levelOver20: 'أكثر من 20 جزءًا',
    levelCompleted: 'ختم القرآن',
    askTeacher: 'اكتب اسم المدرس السابق:',
    askYear: 'اكتب سنة الحفظ:',
    askTimes: 'اختر الأوقات المناسبة (يمكن اختيار أكثر من وقت):',
    timesDone: 'تم اختيار الأوقات ✓',
    times: {
      afterFajr: 'بعد الفجر',
      afterDuha: 'بعد الصبوح',
      duha: 'الضحى',
      afterAsr: 'بعد العصر',
      afterMaghrib: 'بعد المغرب',
      afterIsha: 'بعد العشاء',
    },
    review: (d: any) =>
      `راجع بياناتك:\n` +
      `الاسم: ${d.full_name}\n` +
      `العمر: ${d.age}\n` +
      `الجنس: ${d.gender === 'male' ? 'ذكر' : 'أنثى'}\n` +
      `المدينة: ${d.city}\n` +
      `المدرسة السابقة: ${d.previous_school}\n` +
      `مقدار الحفظ: ${d.memorization_level}\n` +
      `المدرس السابق: ${d.previous_teacher}\n` +
      `سنة الحفظ: ${d.memorization_year}\n` +
      `الأوقات: ${d.preferred_times.join('، ')}`,
    confirmBtn: 'تأكيد وإرسال الطلب',
    cancelBtn: 'إلغاء التسجيل',
    submitted:
      '✅ تم إرسال طلب التسجيل إلى الإدارة. سنبلغك عند قبول الطلب أو رفضه.',
    cancelled: 'تم إلغاء التسجيل.',
    approved: (course: string) =>
      `🎉 مبارك! تم قبول تسجيلك وتفعيل حسابك في ${course}.`,
    rejected: (reason: string) =>
      `نعتذر، لم يتم قبول طلب تسجيلك.\nالسبب: ${reason}`,
    newRequest: '📥 طلب تسجيل جديد',
    approveBtn: 'قبول الطلب',
    rejectBtn: 'رفض الطلب',
    askRejectReason: 'اكتب سبب رفض طلب التسجيل:',
    rejectSent: 'تم إرسال سبب الرفض للطالب.',
    duplicate: 'تعذر إرسال الطلب. ربما لديك طلب سابق.',
  },

  // ==================== الحساب ====================
  account: {
    details: (s: any) =>
      `👤 بيانات الطالب\n` +
      `الاسم: ${s.full_name}\n` +
      `الكود: ${s.student_code || '—'}\n` +
      `الجنس: ${s.gender === 'male' ? 'ذكر' : 'أنثى'}\n` +
      `العمر: ${s.age}\n` +
      `المدينة: ${s.city}\n` +
      `المدرسة السابقة: ${s.previous_school}\n` +
      `مقدار الحفظ: ${s.memorization_level}\n` +
      `المدرس السابق: ${s.previous_teacher}\n` +
      `سنة الحفظ: ${s.memorization_year}\n` +
      `الأوقات: ${(s.preferred_times || []).join('، ')}\n` +
      `الحالة: ${s.status}`,
  },

  // ==================== الحضور ====================
  attendance: {
    already: (day: string, date: string) =>
      `✅ تم تسجيل حضورك اليوم (${day} ${date}). بارك الله فيك.`,
    prompt: (day: string, date: string) =>
      `📅 سجل حضورك اليوم\n${day} – ${date}`,
    presentBtn: 'حاضر / ተገኝቻለሁ',
    recorded: 'تم تسجيل حضورك',
    confirmed: (day: string, date: string) =>
      `✅ تم تسجيل حضورك لهذا اليوم\n${day} – ${date}\nبارك الله فيك.`,
    notActivated: 'حسابك غير مفعل',
    reportHeader: (day: string, date: string, present: number, absent: number) =>
      `📅 تقرير ${day} ${date}\n\n✅ الحاضرون: ${present}\n❌ الغائبون: ${absent}`,
    presentList: 'الحاضرون اليوم:',
    absentList: 'الغائبون اليوم:',
  },

  // ==================== الاستئذان ====================
  excuse: {
    askDate: 'اكتب تاريخ الاستئذان بصيغة YYYY-MM-DD:',
    askPeriod: 'اكتب الفترة (مثل: بعد الفجر أو بعد العصر):',
    askReason: 'اكتب سبب الاستئذان:',
    sent: 'تم إرسال طلب الاستئذان إلى الإدارة.',
    newRequest: '🗒 طلب استئذان',
    approveBtn: 'قبول الاستئذان',
    rejectBtn: 'رفض الاستئذان',
    approved: 'تم قبول طلب الاستئذان.',
    rejected: (reason: string) =>
      `تم رفض طلب الاستئذان.\nالسبب: ${reason}`,
    askRejectReason: 'اكتب سبب رفض الاستئذان:',
    rejectSent: 'تم رفض الاستئذان وإبلاغ الطالب.',
  },

  // ==================== الاستفسارات ====================
  support: {
    prompt: 'اكتب رسالتك أو استفسارك، وسيصل إلى إدارة المقرأة:',
    sent: 'وصل استفسارك إلى الإدارة، وسيتم الرد عليك قريبًا.',
    newMessage: (name: string, code: string, text: string) =>
      `💬 استفسار من ${name} (${code})\n${text}`,
    replyBtn: 'الرد على الطالب',
    askReply: 'اكتب ردك على الطالب:',
    replyPrefix: '📩 رد إدارة المقرأة:\n',
    replySent: 'تم إرسال الرد.',
    noMessages: 'لا توجد استفسارات.',
  },

  // ==================== التبرع ====================
  donate: {
    student: (account: string, name: string, role: string) =>
      `🤲 ساهم في بناء مقرأة الإمام الجزري، لتكون منارة لخدمة القرآن الكريم وطلابه.\n\n` +
      `الحساب البنكي: ${account}\n` +
      `اسم صاحب الحساب: ${name}\n` +
      `الصفة: ${role}\n\n` +
      `نسأل الله أن يجعل مساهمتكم في ميزان حسناتكم.`,
    admin: (account: string, name: string) =>
      `حساب التبرع: ${account}\n${name} – مدير المقرأة`,
  },

  // ==================== المشرف ====================
  admin: {
    students: {
      chooseGender: 'اختر قائمة الطلاب:',
      males: 'الذكور',
      females: 'الإناث',
      noStudents: 'لا يوجد طلاب',
      viewProfile: 'عرض الملف',
      activate: 'تفعيل',
      freeze: 'تجميد',
      unfreeze: 'إلغاء التجميد',
      message: 'رسالة للطالب',
      delete: 'حذف الحساب',
      confirmDelete: 'تأكيد الحذف',
      cancelDelete: 'إلغاء',
      deleted: 'تم حذف الحساب منطقيًا مع الاحتفاظ بالسجلات الإدارية.',
      frozenMsg: 'تم تجميد حسابك مؤقتًا. يرجى التواصل مع الإدارة.',
      unfrozenMsg: 'تم إعادة تفعيل حسابك.',
      freezeDone: 'تم التجميد',
      unfreezeDone: 'تم التفعيل',
      deleteDone: 'تم حذف الحساب',
      cancelDone: 'تم الإلغاء',
    },
    registrations: {
      none: 'لا توجد طلبات تسجيل معلقة.',
      approve: 'قبول',
      reject: 'رفض',
    },
    excuses: {
      none: 'لا توجد طلبات استئذان معلقة.',
      approve: 'قبول',
      reject: 'رفض',
    },
    stats: {
      header: '📊 إحصائيات الدورة',
      males: 'الذكور',
      females: 'الإناث',
      active: 'الإجمالي النشط',
      pending: 'طلبات معلقة',
      presentToday: 'الحاضرون اليوم',
      neverAbsent: 'لم يسجل عليهم غياب',
      leaderboard: '🏅 ترتيب الحضور:',
      neverAbsentList: 'الطلاب الذين لم يتغيبوا:',
      noneYet: 'لا يوجد بعد.',
      dayUnit: 'يوم',
    },
    broadcast: {
      chooseAudience: 'اختر جمهور الرسالة:',
      all: 'كل الطلاب',
      male: 'الذكور',
      female: 'الإناث',
      single: 'طالب محدد',
      noActive: 'لا يوجد طلاب مفعلون',
      pickStudent: 'اختيار هذا الطالب',
      askSingleMessage: 'اكتب الرسالة التي تريد إرسالها لهذا الطالب:',
      askMessage: 'اكتب نص الرسالة التي تريد إرسالها:',
      preview: (text: string) => `معاينة الرسالة:\n\n${text}`,
      newPreview: (text: string) => `المعاينة الجديدة:\n\n${text}`,
      confirm: 'تأكيد الإرسال',
      edit: 'تعديل الرسالة',
      cancel: 'إلغاء',
      askEdit: 'اكتب نص الرسالة المعدل:',
      cancelled: 'تم إلغاء الإرسال.',
      sending: 'اكتمل الإرسال',
      result: (sent: number, failed: number) =>
        `تم الإرسال.\nنجح: ${sent}\nتعذر: ${failed}`,
    },
  },

  // ==================== اللغة ====================
  language: {
    choose: 'اختر اللغة:',
    arabic: '🇸🇦 العربية',
    amharic: '🇪🇹 አማርኛ',
    changed: 'تم تغيير اللغة إلى العربية.',
  },

  // ==================== أيام الأسبوع ====================
  days: {
    sunday: 'الأحد',
    monday: 'الاثنين',
    tuesday: 'الثلاثاء',
    wednesday: 'الأربعاء',
    thursday: 'الخميس',
    friday: 'الجمعة',
    saturday: 'السبت',
  },
};
