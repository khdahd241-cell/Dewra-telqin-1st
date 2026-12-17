export const am = {
  // ==================== እንኳን ደህና መጡ ====================
  welcome: (course: string) =>
    `እንኳን ወደ ${course} በደህና መጡ\nከታች ካለው ምናሌ ይምረጡ።`,
  welcomeRich: (course: string) =>
    `🕌 *${course}* 🕌\n\n` +
    `እንኳን በደህና መጡ! 🌿\n` +
    `ይህ ቦት የሚረዳዎት:\n` +
    `• 📝 በኮርሱ ለመመዝገብ\n` +
    `• 📅 የዕለት ተዕለት ተገኝነት ለመመዝገብ\n` +
    `• 🗒 ፈቃድ ለመጠየቅ\n` +
    `• 💬 ጥያቄዎን ለአስተዳደር ለመላክ\n` +
    `• 🤲 ለመስጊድ ሕንፃ ለማዋጣት\n\n` +
    `ለመጀመር ከታች ካለው ምናሌ ይምረጡ 👇`,
  welcomeStartBtn: '🚀 አሁን ጀምር',
  welcomeHelpBtn: 'ℹ️ እርዳታ',
  helpText: (course: string) =>
    `ℹ️ *የ${course} እርዳታ*\n\n` +
    `ያሉ ትዕዛዞች:\n` +
    `/start – ዋና ምናሌ\n` +
    `/lang – ቋንቋ ቀይር\n` +
    `/help – ይህ እርዳታ\n` +
    `/cancel – የአሁኑን ሂደት ሰርዝ\n\n` +
    `አስተዳደሩን ለማግኘት «💬 ጥያቄ እና ማብራሪያ» የሚለውን ይጠቀሙ።`,

  // ==================== ምናሌዎች ====================
  menu: {
    register: '📝 ምዝገባ',
    account: '👤 መለዬ',
    attendance: '📅 ተገኝነት እና አለመገኘት',
    excuse: '🗒 ፈቃድ መጠየቅ',
    support: '💬 ጥያቄ እና ማብራሪያ',
    donate: '🤲 ለመስጊድ ሕንፃ ልገሳ',
    changeLang: '🌐 ቋንቋ ቀይር',
  },
  adminMenu: {
    students: '👥 ተማሪዎችን አስተዳድር',
    registrations: '📥 የምዝገባ ጥያቄዎች',
    excuses: '🗒 የፈቃድ ጥያቄዎች',
    attendance: '📅 ተገኝነት እና አለመገኘት',
    stats: '📊 ስታቲስቲክስ',
    broadcast: '📣 የጅምላ መልእክቶች',
    support: '💬 ጥያቄዎች',
    donate: '🤲 ልገሳ',
    changeLang: '🌐 ቋንቋ ቀይር',
  },

  // ==================== ስህተቶች ====================
  errors: {
    generic: 'ያልተጠበቀ ስህተት ተከስቷል። እንደገና ይሞክሩ ወይም አስተዳደሩን ያግኙ።',
    unauthorized: 'ፈቃድ የለዎትም',
    notFound: 'አልተገኘም',
    noAccount: 'የተመዘገበ መለያ የለም። መጀመሪያ ይመዝገቡ።',
    notActivated:
      'ምዝገባዎ ከተረጋገጠ እና መለያዎ ከነቃ በኋላ ተገኝነት ይገኛል።',
    onlyActive: 'ይህ አገልግሎት ለነቁ ተማሪዎች ብቻ ነው።',
    registerFirst:
      'እባክዎ መልእክትዎን ከመለያዎ ጋር ለማገናኘት መጀመሪያ ይመዝገቡ።',
    invalidAge: 'ከ5 እስከ 100 የሆነ ትክክለኛ ዕድሜ ያስገቡ።',
    invalidDate:
      'ቀኑን በትክክለኛ ቅርጸት YYYY-MM-DD ያስገቡ (ምሳሌ፦ 2025-01-15)፦',
    pickAtLeastOne: 'ቢያንስ አንድ ጊዜ ይምረጡ',
    sendFailed: 'ጥያቄውን መላክ አልተቻለም። ቆይተው ይሞክሩ።',
    sessionExpired: 'የመላኪያ ክፍለ ጊዜው አልቋል',
    cancelled: 'የአሁኑ ሂደት ተሰርዟል።',
  },

  // ==================== ምዝገባ ====================
  register: {
    alreadyExists: (details: string) =>
      `አስቀድመው ምዝገባ ወይም መለያ አለዎት።\n${details}`,
    start: 'ወደ ምዝገባ ቅጽ እንኳን በደህና መጡ።\nሙሉ ስምዎን ይጻፉ፦',
    askAge: 'ዕድሜዎን በቁጥር ይጻፉ፦',
    askGender: 'ጾታ ይምረጡ፦',
    male: 'ወንድ',
    female: 'ሴት',
    askCity: 'ከተማ ይጻፉ፦',
    askSchool: 'የቀድሞ ትምህርት ቤት ወይም መስጊድ ስም ይጻፉ፦',
    askLevel: 'የቃል ትውስታ መጠን ይምረጡ፦',
    levelOver10: 'ከ10 ጁዙ በላይ',
    levelOver20: 'ከ20 ጁዙ በላይ',
    levelCompleted: 'ቁርአንን ጨርሷል',
    askTeacher: 'የቀድሞ አስተማሪ ስም ይጻፉ፦',
    askYear: 'የቃል ትውስታ ዓመት ይጻፉ፦',
    askTimes:
      'ተስማሚ ጊዜዎችን ይምረጡ (ከአንድ በላይ መምረጥ ይችላሉ)፦',
    timesDone: 'ጊዜዎች ተመርጠዋል ✓',
    times: {
      afterFajr: 'ከፈጅር በኋላ',
      afterDuha: 'ከጠዋት በኋላ',
      duha: 'ጠዋት',
      afterAsr: 'ከአስር በኋላ',
      afterMaghrib: 'ከመግሪብ በኋላ',
      afterIsha: 'ከኢሻ በኋላ',
    },
    review: (d: any) =>
      `መረጃዎን ይመልከቱ፦\n` +
      `ስም: ${d.full_name}\n` +
      `ዕድሜ: ${d.age}\n` +
      `ጾታ: ${d.gender === 'male' ? 'ወንድ' : 'ሴት'}\n` +
      `ከተማ: ${d.city}\n` +
      `የቀድሞ ትምህርት ቤት: ${d.previous_school}\n` +
      `የቃል ትውስታ መጠን: ${d.memorization_level}\n` +
      `የቀድሞ አስተማሪ: ${d.previous_teacher}\n` +
      `የቃል ትውስታ ዓመት: ${d.memorization_year}\n` +
      `ጊዜዎች: ${d.preferred_times.join('፣ ')}`,
    confirmBtn: 'አረጋግጥ እና ላክ',
    cancelBtn: 'ምዝገባ ሰርዝ',
    submitted:
      '✅ የምዝገባ ጥያቄዎ ወደ አስተዳደር ተልኳል። ጥያቄዎ ሲቀበል ወይም ሲቀነስ እናሳውቅዎታለን።',
    cancelled: 'ምዝገባ ተሰርዟል።',
    approved: (course: string) =>
      `🎉 እንኳን ደስ አለዎት! ምዝገባዎ ተቀብሎ መለያዎ በ${course} ነቅቷል።`,
    rejected: (reason: string) =>
      `ይቅርታ፣ የምዝገባ ጥያቄዎ አልተቀበለም።\nምክንያት: ${reason}`,
    newRequest: '📥 አዲስ የምዝገባ ጥያቄ',
    approveBtn: 'ጥያቄ ተቀበል',
    rejectBtn: 'ጥያቄ ቀንስ',
    askRejectReason: 'የመቀነስ ምክንያት ይጻፉ፦',
    rejectSent: 'የመቀነስ ምክንያት ወደ ተማሪው ተልኳል።',
    duplicate:
      'ጥያቄውን መላክ አልተቻለም። ምናልባት ቀድሞ ጥያቄ አለዎት።',
  },

  // ==================== መለዬ ====================
  account: {
    details: (s: any) =>
      `👤 የተማሪ መረጃ\n` +
      `ስም: ${s.full_name}\n` +
      `ኮድ: ${s.student_code || '—'}\n` +
      `ጾታ: ${s.gender === 'male' ? 'ወንድ' : 'ሴት'}\n` +
      `ዕድሜ: ${s.age}\n` +
      `ከተማ: ${s.city}\n` +
      `የቀድሞ ትምህርት ቤት: ${s.previous_school}\n` +
      `የቃል ትውስታ መጠን: ${s.memorization_level}\n` +
      `የቀድሞ አስተማሪ: ${s.previous_teacher}\n` +
      `የቃል ትውስታ ዓመት: ${s.memorization_year}\n` +
      `ጊዜዎች: ${(s.preferred_times || []).join('፣ ')}\n` +
      `ሁኔታ: ${s.status}`,
  },

  // ==================== ተገኝነት ====================
  attendance: {
    already: (day: string, date: string) =>
      `✅ የዛሬ ተገኝነትዎ ተመዝግቧል (${day} ${date})። አላህ ይባርክዎ።`,
    prompt: (day: string, date: string) =>
      `📅 የዛሬ ተገኝነትዎን ይመዝግቡ\n${day} – ${date}`,
    presentBtn: 'ተገኝቻለሁ / حاضر',
    recorded: 'ተገኝነትዎ ተመዝግቧል',
    confirmed: (day: string, date: string) =>
      `✅ የዛሬ ተገኝነትዎ ተመዝግቧል\n${day} – ${date}\nአላህ ይባርክዎ።`,
    notActivated: 'መለያዎ አልነቃም',
    reportHeader: (day: string, date: string, present: number, absent: number) =>
      `📅 ሪፖርት ${day} ${date}\n\n✅ የተገኙ: ${present}\n❌ ያልተገኙ: ${absent}`,
    presentList: 'ዛሬ የተገኙ:',
    absentList: 'ዛሬ ያልተገኙ:',
  },

  // ==================== ፈቃድ ====================
  excuse: {
    askDate: 'የፈቃድ ቀን በ YYYY-MM-DD ቅርጸት ይጻፉ፦',
    askPeriod:
      'ጊዜውን ይጻፉ (ለምሳሌ፦ ከፈጅር በኋላ ወይም ከአስር በኋላ)፦',
    askReason: 'የፈቃድ ምክንያት ይጻፉ፦',
    sent: 'የፈቃድ ጥያቄዎ ወደ አስተዳደር ተልኳል።',
    newRequest: '🗒 የፈቃድ ጥያቄ',
    approveBtn: 'ፈቃድ ተቀበል',
    rejectBtn: 'ፈቃድ ቀንስ',
    approved: 'የፈቃድ ጥያቄዎ ተቀብሏል።',
    rejected: (reason: string) =>
      `የፈቃድ ጥያቄዎ አልተቀበለም።\nምክንያት: ${reason}`,
    askRejectReason: 'የመቀነስ ምክንያት ይጻፉ፦',
    rejectSent: 'ፈቃዱ ተቀንሶ ተማሪው ተጠንቅቋል።',
  },

  // ==================== ጥያቄዎች ====================
  support: {
    prompt: 'መልእክትዎን ወይም ጥያቄዎን ይጻፉ፣ ወደ መስጊድ አስተዳደር ይደርሳል፦',
    sent: 'ጥያቄዎ ወደ አስተዳደር ደርሷል፣ በቅርቡ መልስ ይሰጥዎታል።',
    newMessage: (name: string, code: string, text: string) =>
      `💬 ከ${name} (${code}) ጥያቄ\n${text}`,
    replyBtn: 'ለተማሪው መልስ ስጥ',
    askReply: 'ለተማሪው መልስዎን ይጻፉ፦',
    replyPrefix: '📩 ከመስጊድ አስተዳደር መልስ፦\n',
    replySent: 'መልሱ ተልኳል።',
    noMessages: 'ጥያቄዎች የሉም።',
  },

  // ==================== ልገሳ ====================
  donate: {
    student: (account: string, name: string, role: string) =>
      `🤲 ለኢማም አልጀዘሪ መስጊድ ሕንፃ ያውጡ፣ ለቁርአን አገልግሎትና ለተማሪዎቹ ብርሃን ይሁን።\n\n` +
      `የባንክ ሂሳብ: ${account}\n` +
      `የሂሳብ ባለቤት: ${name}\n` +
      `ሚና: ${role}\n\n` +
      `አላህ ልገሳችሁን በመልካም ሥራችሁ ሚዛን ያድርገው።`,
    admin: (account: string, name: string) =>
      `የልገሳ ሂሳብ: ${account}\n${name} – የመስጊድ ዳይሬክተር`,
  },

  // ==================== አስተዳደር ====================
  admin: {
    students: {
      chooseGender: 'የተማሪዎች ዝርዝር ይምረጡ፦',
      males: 'ወንዶች',
      females: 'ሴቶች',
      noStudents: 'ተማሪዎች የሉም',
      viewProfile: 'መገለጫ ተመልከት',
      activate: 'አንቃ',
      freeze: 'አቀዝቅዝ',
      unfreeze: 'ከቀዝቃዛ አንሳ',
      message: 'ለተማሪ መልእክት',
      delete: 'መለያ ሰርዝ',
      confirmDelete: 'ሰርዝ አረጋግጥ',
      cancelDelete: 'ሰርዝ',
      deleted:
        'መለያው በአስተዳደር መዝገብ ተጠብቆ ምክንያታዊ ተሰርዟል።',
      frozenMsg: 'መለያዎ ለጊዜው ቀዝቅዟል። እባክዎ አስተዳደሩን ያግኙ።',
      unfrozenMsg: 'መለያዎ እንደገና ነቅቷል።',
      freezeDone: 'ቀዝቅዟል',
      unfreezeDone: 'ነቅቷል',
      deleteDone: 'መለያው ተሰርዟል',
      cancelDone: 'ተሰርዟል',
    },
    registrations: {
      none: 'በመጠባበቅ ላይ የምዝገባ ጥያቄዎች የሉም።',
      approve: 'ተቀበል',
      reject: 'ቀንስ',
    },
    excuses: {
      none: 'በመጠባበቅ ላይ የፈቃድ ጥያቄዎች የሉም።',
      approve: 'ተቀበል',
      reject: 'ቀንስ',
    },
    stats: {
      header: '📊 የኮርስ ስታቲስቲክስ',
      males: 'ወንዶች',
      females: 'ሴቶች',
      active: 'ጠቅላላ ንቁ',
      pending: 'በመጠባበቅ ላይ ጥያቄዎች',
      presentToday: 'ዛሬ የተገኙ',
      neverAbsent: 'አለመገኘት ያልተመዘገበባቸው',
      leaderboard: '🏅 የተገኝነት ደረጃ:',
      neverAbsentList: 'አለመገኘት ያልተመዘገበባቸው ተማሪዎች:',
      noneYet: 'እስካሁን የለም።',
      dayUnit: 'ቀን',
    },
    broadcast: {
      chooseAudience: 'የመልእክቱን ተቀባዮች ይምረጡ፦',
      all: 'ሁሉም ተማሪዎች',
      male: 'ወንዶች',
      female: 'ሴቶች',
      single: 'የተወሰነ ተማሪ',
      noActive: 'ንቁ ተማሪዎች የሉም',
      pickStudent: 'ይህን ተማሪ ምረጥ',
      askSingleMessage:
        'ለዚህ ተማሪ መላክ የሚፈልጉትን መልእክት ይጻፉ፦',
      askMessage: 'መላክ የሚፈልጉትን የመልእክት ጽሑፍ ይጻፉ፦',
      preview: (text: string) => `የመልእክት ቅድመ እይታ:\n\n${text}`,
      newPreview: (text: string) => `አዲስ ቅድመ እይታ:\n\n${text}`,
      confirm: 'ላክ አረጋግጥ',
      edit: 'መልእክት አስተካክል',
      cancel: 'ሰርዝ',
      askEdit: 'የተስተካከለውን መልእክት ጽሑፍ ይጻፉ፦',
      cancelled: 'መላኪያው ተሰርዟል።',
      sending: 'መላኪያው ተጠናቋል',
      result: (sent: number, failed: number) =>
        `ተልኳል።\nተሳክቷል: ${sent}\nአልተሳካም: ${failed}`,
    },
  },

  // ==================== ቋንቋ ====================
  language: {
    choose: 'ቋንቋ ይምረጡ፦',
    arabic: '🇸🇦 العربية',
    amharic: '🇪🇹 አማርኛ',
    changed: 'ቋንቋ ወደ አማርኛ ተቀይሯል።',
  },

  // ==================== የሳምንት ቀናት ====================
  days: {
    sunday: 'እሁድ',
    monday: 'ሰኞ',
    tuesday: 'ማክሰኞ',
    wednesday: 'ረቡዕ',
    thursday: 'ሐሙስ',
    friday: 'አርብ',
    saturday: 'ቅዳሜ',
  },
};
