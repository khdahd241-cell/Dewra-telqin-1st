import 'dotenv/config';
import http from 'http';
import { Telegraf, Markup, Context, session } from 'telegraf';
import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { t, dayNameFor, type Lang } from './i18n';
import { setupCron } from './cron';
import {
  exportStudentsCsv,
  exportAttendanceCsv,
  exportExcusesCsv,
  exportStatsCsv,
} from './csv';

// ==================== حماية شاملة من الانهيار ====================

process.on('unhandledRejection', (reason, promise) => {
  console.error('[FATAL] Unhandled Rejection:', reason);
  console.error('[FATAL] Promise:', promise);
});

process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught Exception:', err);
  console.error('[FATAL] Stack:', err.stack);
});

// ==================== الإعدادات ====================

const token = process.env.BOT_TOKEN;
const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!token || !supabaseUrl || !serviceKey)
  throw new Error('Missing BOT_TOKEN / SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');

const bot = new Telegraf(token);
const db = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime: { transport: WebSocket as any },
});

const admins = new Set(
  (process.env.ADMIN_IDS || '').split(',').map(x => x.trim()).filter(Boolean)
);
const tz = process.env.TIME_ZONE || 'Africa/Addis_Ababa';
const courseTitle =
  process.env.COURSE_TITLE || 'دورة الإمام الجزري للتلقين - الدفعة الأولى';

// ==================== الأنواع ====================

type Flow =
  | { kind: 'register'; step: number; data: Record<string, any> }
  | { kind: 'excuse'; step: number; data: Record<string, any> }
  | { kind: 'support' }
  | {
      kind: 'broadcast';
      audience: 'all' | 'male' | 'female' | 'single';
      targetId?: string;
    }
  | {
      kind: 'broadcast_confirm';
      audience: 'all' | 'male' | 'female' | 'single';
      targetId?: string;
      message: string;
    }
  | { kind: 'admin_reply'; studentId: string; telegramId: number }
  | { kind: 'reject_registration'; studentId: string }
  | { kind: 'reject_excuse'; excuseId: string }
  | { kind: 'export_attendance_range' }
  | { kind: 'donate_receipt' };

interface SessionData {
  flow?: Flow;
  lang?: Lang;
}

interface BotContext extends Context {
  session: SessionData;
}

const asBot = (ctx: Context): BotContext => ctx as unknown as BotContext;

bot.use(session({ defaultSession: () => ({ lang: 'ar' }) }));

// ==================== المساعدات العامة ====================

const c = (ctx: Context) => ctx.from?.id;
const isAdmin = (ctx: Context) => !!c(ctx) && admins.has(String(c(ctx)));

function langOf(ctx: BotContext): Lang {
  return ctx.session.lang || 'ar';
}

const todayStr = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

const todayDayName = (lang: Lang) => dayNameFor(lang, new Date(), tz);

// ==================== القوائم ====================

function mainMenu(lang: Lang) {
  const L = t(lang);
  return Markup.keyboard([
    [L.menu.register, L.menu.account],
    [L.menu.attendance, L.menu.excuse],
    [L.menu.support, L.menu.donate],
    [L.menu.changeLang],
  ]).resize();
}

function adminMenu(lang: Lang) {
  const L = t(lang);
  return Markup.keyboard([
    [L.adminMenu.students, L.adminMenu.registrations],
    [L.adminMenu.excuses, L.adminMenu.attendance],
    [L.adminMenu.stats, L.adminMenu.broadcast],
    [L.adminMenu.support, L.adminMenu.donate],
    [L.adminMenu.export, L.adminMenu.changeLang],
  ]).resize();
}

function backKeyboard(lang: Lang, callback: string = 'back_home') {
  const L = t(lang);
  return Markup.inlineKeyboard([
    [Markup.button.callback(L.buttons.backToMenu, callback)],
  ]);
}

function matchAnyMenuLabel(text: string): string | null {
  const arMap: Record<string, string> = {
    '📝 التسجيل': 'register',
    '👤 حسابي': 'account',
    '📅 الحضور والغياب': 'attendance',
    '🗒 الاستئذان': 'excuse',
    '💬 السؤال والاستفسار': 'support',
    '🤲 التبرع لبناء المقرأة': 'donate',
    '🌐 تغيير اللغة': 'changeLang',
  };
  const amMap: Record<string, string> = {
    '📝 ምዝገባ': 'register',
    '👤 መለዬ': 'account',
    '📅 ተገኝነት እና አለመገኘት': 'attendance',
    '🗒 ፈቃድ መጠየቅ': 'excuse',
    '💬 ጥያቄ እና ማብራሪያ': 'support',
    '🤲 ለመስጊድ ሕንፃ ልገሳ': 'donate',
    '🌐 ቋንቋ ቀይር': 'changeLang',
  };
  const adminArMap: Record<string, string> = {
    '👥 إدارة الطلاب': 'adm_students',
    '📥 طلبات التسجيل': 'adm_registrations',
    '🗒 طلبات الاستئذان': 'adm_excuses',
    '📊 الإحصائيات': 'adm_stats',
    '📣 الرسائل الجماعية': 'adm_broadcast',
    '💬 الاستفسارات': 'adm_support',
    '🤲 التبرع': 'adm_donate',
    '📤 تصدير CSV': 'adm_export',
  };
  const adminAmMap: Record<string, string> = {
    '👥 ተማሪዎችን አስተዳድር': 'adm_students',
    '📥 የምዝገባ ጥያቄዎች': 'adm_registrations',
    '🗒 የፈቃድ ጥያቄዎች': 'adm_excuses',
    '📊 ስታቲስቲክስ': 'adm_stats',
    '📣 የጅምላ መልእክቶች': 'adm_broadcast',
    '💬 ጥያቄዎች': 'adm_support',
    '🤲 ልገሳ': 'adm_donate',
    '📤 CSV አውጣ': 'adm_export',
  };
  return (
    arMap[text] || amMap[text] || adminArMap[text] || adminAmMap[text] || null
  );
}

// ==================== العمليات المشتركة ====================

async function getStudent(telegramId: number) {
  try {
    const { data, error } = await db
      .from('students')
      .select('*')
      .eq('telegram_id', telegramId)
      .neq('status', 'deleted')
      .maybeSingle();
    if (error) {
      console.error('[getStudent] DB error:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('[getStudent] Exception:', err);
    return null;
  }
}

async function adminLog(
  adminId: number,
  action: string,
  studentId?: string,
  details: any = {}
) {
  try {
    await db.from('admin_logs').insert({
      admin_telegram_id: adminId,
      action,
      student_id: studentId || null,
      details,
    });
  } catch (err) {
    console.error('[adminLog] error:', err);
  }
}

function studentDetails(s: any, lang: Lang) {
  const L = t(lang);
  return L.account.details(s);
}

// ==================== رسالة الترحيب ====================

async function sendHome(ctx: BotContext) {
  ctx.session.flow = undefined;
  const lang = langOf(ctx);
  const L = t(lang);
  const menu = isAdmin(ctx) ? adminMenu(lang) : mainMenu(lang);

  await ctx.replyWithMarkdown(
    L.welcomeRich(courseTitle),
    Markup.inlineKeyboard([
      [Markup.button.callback(L.welcomeStartBtn, 'welcome_start')],
      [Markup.button.callback(L.welcomeHelpBtn, 'welcome_help')],
    ])
  );

  await ctx.reply(isAdmin(ctx) ? '👑 قائمة المشرف:' : '👇 القائمة:', menu);
}

// ==================== لوحات المفاتيح ====================

function genderKeyboard(lang: Lang) {
  const L = t(lang);
  return Markup.inlineKeyboard([
    [
      Markup.button.callback(L.register.male, 'reg_gender_male'),
      Markup.button.callback(L.register.female, 'reg_gender_female'),
    ],
  ]);
}

function levelKeyboard(lang: Lang) {
  const L = t(lang);
  return Markup.inlineKeyboard([
    [Markup.button.callback(L.register.levelOver10, 'reg_level_over_10')],
    [Markup.button.callback(L.register.levelOver20, 'reg_level_over_20')],
    [Markup.button.callback(L.register.levelCompleted, 'reg_level_completed')],
  ]);
}

const TIME_KEYS = [
  'afterFajr',
  'afterDuha',
  'duha',
  'afterAsr',
  'afterMaghrib',
  'afterIsha',
] as const;

function timeKeyboard(lang: Lang, selected: string[] = []) {
  const L = t(lang);
  return Markup.inlineKeyboard([
    ...TIME_KEYS.map((key, i) => [
      Markup.button.callback(
        `${selected.includes(key) ? '☑' : '▫'} ${L.register.times[key]}`,
        `reg_time_${i}`
      ),
    ]),
    [Markup.button.callback(L.register.timesDone, 'reg_times_done')],
  ]);
}

// ==================== الأوامر الأساسية ====================

bot.start(async ctx => sendHome(asBot(ctx)));

bot.command('help', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  await ctx.replyWithMarkdown(t(lang).helpText(courseTitle));
});

bot.command('lang', async ctx => {
  const bc = asBot(ctx);
  const L = t(langOf(bc));
  await ctx.reply(
    L.language.choose,
    Markup.inlineKeyboard([
      [
        Markup.button.callback(t('ar').language.arabic, 'lang_ar'),
        Markup.button.callback(t('ar').language.amharic, 'lang_am'),
      ],
      [Markup.button.callback(L.buttons.back, 'back_home')],
    ])
  );
});

bot.command('cancel', async ctx => {
  const bc = asBot(ctx);
  bc.session.flow = undefined;
  const lang = langOf(bc);
  await ctx.reply(
    t(lang).errors.cancelled,
    isAdmin(ctx) ? adminMenu(lang) : mainMenu(lang)
  );
});

// ==================== أزرار رسالة الترحيب ====================

bot.action('welcome_start', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup(undefined).catch(() => {});
  await ctx.reply(
    '👇 اختر من القائمة:',
    isAdmin(ctx) ? adminMenu(lang) : mainMenu(lang)
  );
});

bot.action('welcome_help', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  await ctx.answerCbQuery();
  await ctx.replyWithMarkdown(t(lang).helpText(courseTitle));
});

// ==================== زر الرجوع ====================

bot.action('back_home', async ctx => {
  const bc = asBot(ctx);
  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup(undefined).catch(() => {});
  await sendHome(bc);
});

bot.action('cancel_flow', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  bc.session.flow = undefined;
  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup(undefined).catch(() => {});
  await ctx.reply(t(lang).errors.cancelled);
  await sendHome(bc);
});

// ==================== تبديل اللغة ====================

bot.action(/^lang_(ar|am)$/, async ctx => {
  const bc = asBot(ctx);
  const lang = ctx.match[1] as Lang;
  bc.session.lang = lang;
  const L = t(lang);
  await ctx.answerCbQuery();
  await ctx.editMessageText(L.language.changed).catch(() => {});
  await sendHome(bc);
});

// ==================== أزرار التبرع ====================

bot.action('donate_now', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const L = t(lang);
  await ctx.answerCbQuery();
  await ctx.replyWithMarkdown(
    L.donate.donateAccounts(),
    Markup.inlineKeyboard([
      [Markup.button.callback(L.donate.sendReceiptBtn, 'donate_send_receipt')],
      [Markup.button.callback(L.buttons.back, 'back_home')],
    ])
  );
});

bot.action('donate_contact', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  await ctx.answerCbQuery();
  await ctx.reply(
    lang === 'am'
      ? '📞 ዳይሬክተር: አቡ ዘይድ ኻሊድ አህመድ አልወልዲ\n📱 0990161372'
      : '📞 المدير: أبو زيد خالد أحمد الولدي\n📱 0990161372'
  );
});

bot.action('donate_send_receipt', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const L = t(lang);
  await ctx.answerCbQuery();
  bc.session.flow = { kind: 'donate_receipt' };
  await ctx.reply(L.donate.receiptPrompt, backKeyboard(lang, 'cancel_flow'));
});

// ==================== معالج موحد لأزرار القائمة ====================

bot.hears(/.*/, async (ctx, next) => {
  const text = ctx.message?.text;
  if (!text) return next();

  const action = matchAnyMenuLabel(text);
  if (!action) return next();

  const bc = asBot(ctx);
  const lang = langOf(bc);
  const L = t(lang);

  switch (action) {
    case 'changeLang': {
      await ctx.reply(
        L.language.choose,
        Markup.inlineKeyboard([
          [
            Markup.button.callback(t('ar').language.arabic, 'lang_ar'),
            Markup.button.callback(t('ar').language.amharic, 'lang_am'),
          ],
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }

    case 'register': {
      const existing = await getStudent(ctx.from!.id);
      if (existing)
        return ctx.reply(
          L.register.alreadyExists(studentDetails(existing, lang)),
          mainMenu(lang)
        );
      bc.session.flow = { kind: 'register', step: 0, data: {} };
      await ctx.reply(L.register.start, backKeyboard(lang, 'cancel_flow'));
      return;
    }

    case 'account': {
      const s = await getStudent(ctx.from!.id);
      if (!s) return ctx.reply(L.errors.noAccount, mainMenu(lang));
      await ctx.reply(
        studentDetails(s, lang),
        Markup.inlineKeyboard([
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }

    case 'attendance': {
      if (isAdmin(ctx)) return showAttendanceReport(bc);
      const s = await getStudent(ctx.from!.id);
      if (!s || s.status !== 'active')
        return ctx.reply(L.errors.notActivated, mainMenu(lang));

      const { data } = await db
        .from('attendance')
        .select('id')
        .eq('student_id', s.id)
        .eq('attendance_date', todayStr())
        .maybeSingle();

      if (data)
        return ctx.reply(
          L.attendance.already(todayDayName(lang), todayStr()),
          mainMenu(lang)
        );

      await ctx.reply(
        L.attendance.prompt(todayDayName(lang), todayStr()),
        Markup.inlineKeyboard([
          [Markup.button.callback(L.attendance.presentBtn, 'attendance_present')],
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }

    case 'excuse': {
      const s = await getStudent(ctx.from!.id);
      if (!s || s.status !== 'active')
        return ctx.reply(L.errors.onlyActive, mainMenu(lang));
      bc.session.flow = { kind: 'excuse', step: 0, data: {} };
      await ctx.reply(L.excuse.askDate, backKeyboard(lang, 'cancel_flow'));
      return;
    }

    case 'support': {
      const s = await getStudent(ctx.from!.id);
      if (!s) return ctx.reply(L.errors.registerFirst, mainMenu(lang));
      bc.session.flow = { kind: 'support' };
      await ctx.reply(L.support.prompt, backKeyboard(lang, 'cancel_flow'));
      return;
    }

    case 'donate': {
      await ctx.replyWithMarkdown(
        L.donate.student(),
        Markup.inlineKeyboard([
          [Markup.button.callback(L.donate.donateNowBtn, 'donate_now')],
          [Markup.button.callback(L.donate.contactAdminBtn, 'donate_contact')],
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }

    case 'adm_registrations': {
      if (!isAdmin(ctx)) return;
      const { data } = await db
        .from('students')
        .select('*')
        .eq('status', 'pending')
        .order('created_at');
      if (!data?.length)
        return ctx.reply(
          L.admin.registrations.none,
          backKeyboard(lang, 'back_home')
        );
      for (const s of data)
        await ctx.reply(
          `${L.register.newRequest}\n${studentDetails(s, lang)}`,
          Markup.inlineKeyboard([
            [
              Markup.button.callback(
                L.admin.registrations.approve,
                `student_approve_${s.id}`
              ),
              Markup.button.callback(
                L.admin.registrations.reject,
                `student_reject_${s.id}`
              ),
            ],
          ])
        );
      return;
    }

    case 'adm_excuses': {
      if (!isAdmin(ctx)) return;
      const { data } = await db
        .from('excuses')
        .select('*, students(full_name,student_code)')
        .eq('status', 'pending')
        .order('created_at');
      if (!data?.length)
        return ctx.reply(
          L.admin.excuses.none,
          backKeyboard(lang, 'back_home')
        );
      for (const e of data)
        await ctx.reply(
          `${L.excuse.newRequest}\n` +
            `${(e as any).students.full_name} – ${
              (e as any).students.student_code || '—'
            }\n` +
            `${e.excuse_date}\n${e.session_period}\n${e.reason}`,
          Markup.inlineKeyboard([
            [
              Markup.button.callback(
                L.admin.excuses.approve,
                `excuse_approve_${e.id}`
              ),
              Markup.button.callback(
                L.admin.excuses.reject,
                `excuse_reject_${e.id}`
              ),
            ],
          ])
        );
      return;
    }

    case 'adm_stats': {
      if (!isAdmin(ctx)) return;
      const { data: students } = await db
        .from('students')
        .select('id,gender,status,full_name,student_code')
        .neq('status', 'deleted');
      const { data: att } = await db
        .from('attendance')
        .select('student_id,attendance_date,status');

      const active = (students || []).filter((s: any) => s.status === 'active');
      const males = active.filter((s: any) => s.gender === 'male').length;
      const females = active.filter((s: any) => s.gender === 'female').length;
      const todayRows = (att || []).filter(
        (a: any) => a.attendance_date === todayStr() && a.status === 'present'
      );
      const neverAbsent = active.filter(
        (s: any) =>
          !(att || []).some(
            (a: any) => a.student_id === s.id && a.status === 'absent'
          )
      );
      const counts = active
        .map((s: any) => ({
          s,
          count: (att || []).filter(
            (a: any) => a.student_id === s.id && a.status === 'present'
          ).length,
        }))
        .sort((a: any, b: any) => b.count - a.count);

      const S = L.admin.stats;
      let out =
        `${S.header}\n` +
        `${S.males}: ${males}\n` +
        `${S.females}: ${females}\n` +
        `${S.active}: ${active.length}\n` +
        `${S.pending}: ${
          (students || []).filter((s: any) => s.status === 'pending').length
        }\n` +
        `${S.presentToday}: ${todayRows.length}\n` +
        `${S.neverAbsent}: ${neverAbsent.length}\n\n` +
        `${S.leaderboard}\n`;
      out += counts
        .slice(0, 30)
        .map(
          (x: any, i: number) =>
            `${i + 1}. ${x.s.full_name} (${x.s.student_code || '—'}): ${
              x.count
            } ${S.dayUnit}`
        )
        .join('\n');
      await ctx.reply(out);
      await ctx.reply(
        `${S.neverAbsentList}\n` +
          (neverAbsent
            .map((s: any) => `${s.student_code || '—'} – ${s.full_name}`)
            .join('\n') || S.noneYet),
        backKeyboard(lang, 'back_home')
      );
      return;
    }

    case 'adm_students': {
      if (!isAdmin(ctx)) return;
      const A = L.admin.students;
      await ctx.reply(
        A.chooseGender,
        Markup.inlineKeyboard([
          [Markup.button.callback(A.males, 'admin_students_male')],
          [Markup.button.callback(A.females, 'admin_students_female')],
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }

    case 'adm_broadcast': {
      if (!isAdmin(ctx)) return;
      const B = L.admin.broadcast;
      await ctx.reply(
        B.chooseAudience,
        Markup.inlineKeyboard([
          [Markup.button.callback(B.all, 'broadcast_all')],
          [
            Markup.button.callback(B.male, 'broadcast_male'),
            Markup.button.callback(B.female, 'broadcast_female'),
          ],
          [Markup.button.callback(B.single, 'broadcast_single')],
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }

    case 'adm_support': {
      if (!isAdmin(ctx)) return;
      const { data } = await db
        .from('support_messages')
        .select('*, students(full_name,student_code)')
        .eq('direction', 'student_to_admin')
        .order('created_at', { ascending: false })
        .limit(30);
      if (!data?.length)
        return ctx.reply(
          L.support.noMessages,
          backKeyboard(lang, 'back_home')
        );
      for (const m of data) {
        const tgId = await getTelegramId(m.student_id);
        await ctx.reply(
          L.support.newMessage(
            (m as any).students?.full_name || '—',
            (m as any).students?.student_code || '—',
            m.message_text
          ),
          Markup.inlineKeyboard([
            [
              Markup.button.callback(
                L.support.replyBtn,
                `support_reply_${m.student_id}_${tgId}`
              ),
            ],
          ])
        );
      }
      return;
    }

    case 'adm_donate': {
      if (isAdmin(ctx)) await ctx.replyWithMarkdown(L.donate.admin());
      return;
    }

    case 'adm_export': {
      if (!isAdmin(ctx)) return;
      const E = L.admin.export;
      await ctx.reply(
        E.choose,
        Markup.inlineKeyboard([
          [Markup.button.callback(E.students, 'export_students')],
          [Markup.button.callback(E.attendance, 'export_attendance')],
          [Markup.button.callback(E.excuses, 'export_excuses')],
          [Markup.button.callback(E.stats, 'export_stats')],
          [Markup.button.callback(L.buttons.back, 'back_home')],
        ])
      );
      return;
    }
  }
});

// ==================== تقرير الحضور ====================

async function showAttendanceReport(ctx: BotContext) {
  const lang = langOf(ctx);
  const L = t(lang);

  const { data: present } = await db
    .from('attendance')
    .select('students(full_name,student_code)')
    .eq('attendance_date', todayStr())
    .eq('status', 'present');
  const { data: active } = await db
    .from('students')
    .select('id,full_name,student_code')
    .eq('status', 'active');

  const presentCodes = new Set(
    (present || []).map((x: any) => x.students?.student_code)
  );
  const absent = (active || []).filter(
    (s: any) => !presentCodes.has(s.student_code)
  );

  await ctx.reply(
    L.attendance.reportHeader(
      todayDayName(lang),
      todayStr(),
      (present || []).length,
      absent.length
    )
  );
  await ctx.reply(L.attendance.presentList);
  for (const x of present || [])
    await ctx.reply(
      `${(x as any).students?.student_code || '—'} – ${
        (x as any).students?.full_name
      }`
    );
  await ctx.reply(L.attendance.absentList);
  for (const x of absent)
    await ctx.reply(`${x.student_code || '—'} – ${x.full_name}`);
  await ctx.reply('—', backKeyboard(lang, 'back_home'));
}

// ==================== تسجيل الحضور ====================

bot.action('attendance_present', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const L = t(lang);

  const s = await getStudent(ctx.from!.id);
  if (!s || s.status !== 'active')
    return ctx.answerCbQuery(L.attendance.notActivated);

  const { error } = await db.from('attendance').insert({
    student_id: s.id,
    attendance_date: todayStr(),
    status: 'present',
  });

  if (error && (error as any).code !== '23505') {
    console.error(error);
    return ctx.answerCbQuery(L.errors.sendFailed);
  }

  await ctx.answerCbQuery(L.attendance.recorded);
  await ctx.editMessageText(
    L.attendance.confirmed(todayDayName(lang), todayStr())
  );
});

// ==================== تسجيل Callbacks ====================

bot.action(/^reg_gender_(male|female)$/, async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f || f.kind !== 'register') return ctx.answerCbQuery();
  const lang = langOf(bc);
  f.data.gender = ctx.match[1];
  f.step = 2;
  await ctx.answerCbQuery();
  await ctx.editMessageText(t(lang).register.askCity);
});

bot.action(/^reg_level_(over_10|over_20|completed)$/, async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f || f.kind !== 'register') return ctx.answerCbQuery();
  const lang = langOf(bc);
  f.data.memorization_level = ctx.match[1];
  f.step = 6;
  await ctx.answerCbQuery();
  await ctx.editMessageText(t(lang).register.askTeacher);
});

bot.action(/^reg_time_(\d+)$/, async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f || f.kind !== 'register') return ctx.answerCbQuery();
  const lang = langOf(bc);
  const idx = Number(ctx.match[1]);
  const key = TIME_KEYS[idx];
  if (key) f.data.preferred_times = f.data.preferred_times || [];
  if (key)
    f.data.preferred_times = f.data.preferred_times.includes(key)
      ? f.data.preferred_times.filter((x: string) => x !== key)
      : [...f.data.preferred_times, key];
  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup(
    timeKeyboard(lang, f.data.preferred_times || []).reply_markup
  );
});

bot.action('reg_times_done', async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f || f.kind !== 'register') return ctx.answerCbQuery();
  const lang = langOf(bc);
  const L = t(lang);

  if (!(f.data.preferred_times || []).length)
    return ctx.answerCbQuery(L.errors.pickAtLeastOne, { show_alert: true });

  const d = { ...f.data };
  d.preferred_times = d.preferred_times.map(
    (k: string) => L.register.times[k as keyof typeof L.register.times] || k
  );
  const summary = L.register.review(d);

  await ctx.answerCbQuery();
  await ctx.editMessageText(
    summary,
    Markup.inlineKeyboard([
      [Markup.button.callback(L.register.confirmBtn, 'reg_submit')],
      [Markup.button.callback(L.register.cancelBtn, 'reg_cancel')],
    ])
  );
});

bot.action('reg_submit', async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f || f.kind !== 'register') return ctx.answerCbQuery();
  const lang = langOf(bc);
  const L = t(lang);
  const d = f.data;

  const { data, error } = await db
    .from('students')
    .insert({
      telegram_id: ctx.from!.id,
      telegram_username: ctx.from!.username || null,
      full_name: d.full_name,
      age: Number(d.age),
      gender: d.gender,
      city: d.city,
      previous_school: d.previous_school,
      memorization_level: d.memorization_level,
      previous_teacher: d.previous_teacher,
      memorization_year: d.memorization_year,
      preferred_times: d.preferred_times,
      language: lang,
      status: 'pending',
    })
    .select()
    .single();

  if (error) {
    console.error(error);
    return ctx.answerCbQuery(L.register.duplicate, { show_alert: true });
  }

  bc.session.flow = undefined;
  await ctx.answerCbQuery();
  await ctx.editMessageText(L.register.submitted);

  for (const id of admins) {
    await bot.telegram
      .sendMessage(
        Number(id),
        `${L.register.newRequest}\n${studentDetails(data, lang)}`,
        Markup.inlineKeyboard([
          [
            Markup.button.callback(
              L.register.approveBtn,
              `student_approve_${data.id}`
            ),
            Markup.button.callback(
              L.register.rejectBtn,
              `student_reject_${data.id}`
            ),
          ],
        ])
      )
      .catch(console.error);
  }
});

bot.action('reg_cancel', async ctx => {
  const bc = asBot(ctx);
  bc.session.flow = undefined;
  const lang = langOf(bc);
  await ctx.answerCbQuery();
  await ctx.editMessageText(t(lang).register.cancelled);
});

// ==================== قبول / رفض التسجيل ====================

bot.action(/^student_approve_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const id = ctx.match[1];

  const { data, error } = await db
    .from('students')
    .update({
      status: 'active',
      approved_at: new Date().toISOString(),
      approved_by: ctx.from!.id,
    })
    .eq('id', id)
    .select()
    .single();
  if (error) return ctx.answerCbQuery(t('ar').errors.sendFailed);

  await adminLog(ctx.from!.id, 'approve_student', id);

  const studentLang: Lang = data.language || 'ar';
  await bot.telegram
    .sendMessage(
      Number(data.telegram_id),
      t(studentLang).register.approved(courseTitle)
    )
    .catch(console.error);

  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup(undefined).catch(() => {});
});

bot.action(/^student_reject_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  bc.session.flow = { kind: 'reject_registration', studentId: ctx.match[1] };
  await ctx.answerCbQuery();
  await ctx.reply(t(lang).register.askRejectReason);
});

// ==================== معالج النصوص الموحد ====================

bot.on('text', async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f) return;

  const lang = langOf(bc);
  const L = t(lang);
  const text = ctx.message.text.trim();

  if (f.kind === 'donate_receipt') {
    await handleReceipt(bc, ctx, text);
    return;
  }

  if (f.kind === 'export_attendance_range') {
    const E = L.admin.export;
    const input = text.trim();
    let fromDate: string | undefined;
    let toDate: string | undefined;

    if (input && input !== 'الكل' && input !== 'ሁሉም') {
      const parts = input.split(/[\s\-–]+/).filter(Boolean);
      if (parts.length >= 2) {
        fromDate = parts[0];
        toDate = parts[1];
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(parts[0])) {
        fromDate = parts[0];
      }
    }

    bc.session.flow = undefined;
    try {
      const { filename, buffer } = await exportAttendanceCsv(fromDate, toDate);
      await ctx.replyWithDocument(
        { source: buffer, filename },
        { caption: E.caption(filename) }
      );
    } catch (err) {
      console.error(err);
      await ctx.reply(E.failed);
    }
    return;
  }

  if (f.kind === 'register') {
    const d = f.data;
    if (f.step === 0) {
      d.full_name = text;
      f.step = 1;
      return ctx.reply(L.register.askAge);
    }
    if (f.step === 1) {
      const n = Number(text);
      if (!Number.isInteger(n) || n < 5 || n > 100)
        return ctx.reply(L.errors.invalidAge);
      d.age = n;
      f.step = 2;
      return ctx.reply(L.register.askGender, genderKeyboard(lang));
    }
    if (f.step === 2) {
      d.city = text;
      f.step = 3;
      return ctx.reply(L.register.askSchool);
    }
    if (f.step === 3) {
      d.previous_school = text;
      f.step = 4;
      return ctx.reply(L.register.askLevel, levelKeyboard(lang));
    }
    if (f.step === 6) {
      d.previous_teacher = text;
      f.step = 7;
      return ctx.reply(L.register.askYear);
    }
    if (f.step === 7) {
      d.memorization_year = text;
      f.step = 8;
      return ctx.reply(L.register.askTimes, timeKeyboard(lang));
    }
  }

  if (f.kind === 'excuse') {
    if (f.step === 0) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(text))
        return ctx.reply(L.errors.invalidDate);
      f.data.excuse_date = text;
      f.step = 1;
      return ctx.reply(L.excuse.askPeriod);
    }
    if (f.step === 1) {
      f.data.session_period = text;
      f.step = 2;
      return ctx.reply(L.excuse.askReason);
    }
    if (f.step === 2) {
      f.data.reason = text;
      const s = await getStudent(ctx.from!.id);
      if (!s) return ctx.reply(L.errors.noAccount);
      const { data, error } = await db
        .from('excuses')
        .insert({
          student_id: s.id,
          excuse_date: f.data.excuse_date,
          session_period: f.data.session_period,
          reason: text,
        })
        .select()
        .single();
      if (error) return ctx.reply(L.errors.sendFailed);
      bc.session.flow = undefined;
      await ctx.reply(L.excuse.sent);

      for (const id of admins) {
        await bot.telegram
          .sendMessage(
            Number(id),
            `${L.excuse.newRequest}\n` +
              `${s.full_name}\n${data.excuse_date}\n${data.session_period}\n${data.reason}`,
            Markup.inlineKeyboard([
              [
                Markup.button.callback(
                  L.excuse.approveBtn,
                  `excuse_approve_${data.id}`
                ),
                Markup.button.callback(
                  L.excuse.rejectBtn,
                  `excuse_reject_${data.id}`
                ),
              ],
            ])
          )
          .catch(console.error);
      }
      return;
    }
  }

  if (f.kind === 'support') {
    const s = await getStudent(ctx.from!.id);
    if (!s) return ctx.reply(L.errors.noAccount);
    await db.from('support_messages').insert({
      student_id: s.id,
      direction: 'student_to_admin',
      message_text: text,
      telegram_message_id: ctx.message.message_id,
    });
    bc.session.flow = undefined;
    await ctx.reply(L.support.sent);
    for (const id of admins) {
      await bot.telegram
        .sendMessage(
          Number(id),
          L.support.newMessage(s.full_name, s.student_code || '—', text),
          Markup.inlineKeyboard([
            [
              Markup.button.callback(
                L.support.replyBtn,
                `support_reply_${s.id}_${ctx.from!.id}`
              ),
            ],
          ])
        )
        .catch(console.error);
    }
    return;
  }

  if (f.kind === 'reject_registration') {
    const { data } = await db
      .from('students')
      .update({ status: 'rejected' })
      .eq('id', f.studentId)
      .select()
      .single();
    if (data) {
      const studentLang: Lang = data.language || 'ar';
      await bot.telegram
        .sendMessage(
          Number(data.telegram_id),
          t(studentLang).register.rejected(text)
        )
        .catch(console.error);
    }
    await adminLog(ctx.from!.id, 'reject_student', f.studentId, {
      reason: text,
    });
    bc.session.flow = undefined;
    return ctx.reply(L.register.rejectSent);
  }

  if (f.kind === 'reject_excuse') {
    const { data } = await db
      .from('excuses')
      .update({
        status: 'rejected',
        admin_reason: text,
        reviewed_at: new Date().toISOString(),
        reviewed_by: ctx.from!.id,
      })
      .eq('id', f.excuseId)
      .select('*, students(telegram_id,full_name,language)')
      .single();
    if (data) {
      const studentLang: Lang = (data as any).students.language || 'ar';
      await bot.telegram
        .sendMessage(
          Number((data as any).students.telegram_id),
          t(studentLang).excuse.rejected(text)
        )
        .catch(console.error);
    }
    await adminLog(ctx.from!.id, 'reject_excuse', undefined, {
      excuseId: f.excuseId,
      reason: text,
    });
    bc.session.flow = undefined;
    return ctx.reply(L.excuse.rejectSent);
  }

  if (f.kind === 'admin_reply') {
    await db.from('support_messages').insert({
      student_id: f.studentId,
      direction: 'admin_to_student',
      message_text: text,
    });
    await bot.telegram
      .sendMessage(f.telegramId, `${L.support.replyPrefix}${text}`)
      .catch(console.error);
    bc.session.flow = undefined;
    return ctx.reply(L.support.replySent);
  }

  if (f.kind === 'broadcast') {
    bc.session.flow = {
      kind: 'broadcast_confirm',
      audience: f.audience,
      targetId: f.targetId,
      message: text,
    };
    return ctx.reply(
      L.admin.broadcast.preview(text),
      Markup.inlineKeyboard([
        [Markup.button.callback(L.admin.broadcast.confirm, 'broadcast_send')],
        [Markup.button.callback(L.admin.broadcast.edit, 'broadcast_edit')],
        [Markup.button.callback(L.admin.broadcast.cancel, 'broadcast_cancel')],
      ])
    );
  }

  if (f.kind === 'broadcast_confirm') {
    f.message = text;
    return ctx.reply(
      L.admin.broadcast.newPreview(text),
      Markup.inlineKeyboard([
        [Markup.button.callback(L.admin.broadcast.confirm, 'broadcast_send')],
        [Markup.button.callback(L.admin.broadcast.edit, 'broadcast_edit')],
        [Markup.button.callback(L.admin.broadcast.cancel, 'broadcast_cancel')],
      ])
    );
  }
});

// ==================== استقبال إيصال التبرع (صورة) ====================

bot.on('photo', async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  if (!f || f.kind !== 'donate_receipt') return;

  const photo = ctx.message.photo[ctx.message.photo.length - 1];
  const caption = ctx.message.caption || '';

  await handleReceipt(bc, ctx, caption, photo.file_id);
});

// ==================== دالة معالجة الإيصال ====================

async function handleReceipt(
  bc: BotContext,
  ctx: Context,
  text: string,
  photoFileId?: string
) {
  const lang = langOf(bc);
  const L = t(lang);

  bc.session.flow = undefined;
  await ctx.replyWithMarkdown(L.donate.receiptThanks());

  const senderName = ctx.from
    ? `${ctx.from.first_name || ''} ${ctx.from.last_name || ''}`.trim() ||
      ctx.from.username ||
      String(ctx.from.id)
    : '—';
  const senderUsername = ctx.from?.username ? `@${ctx.from.username}` : '—';

  for (const id of admins) {
    try {
      const adminMsg =
        `${L.donate.newReceipt}\n\n` +
        `👤 من: ${senderName}\n` +
        `🔗 ${senderUsername}\n` +
        `🆔 ${ctx.from?.id}\n\n` +
        `📝 ملاحظة: ${text || '—'}`;

      if (photoFileId) {
        await bot.telegram.sendPhoto(Number(id), photoFileId, {
          caption: adminMsg,
        });
      } else {
        await bot.telegram.sendMessage(Number(id), adminMsg);
      }
    } catch (err) {
      console.error('[receipt] notify admin error:', err);
    }
  }
}

// ==================== الاستئذان ====================

bot.action(/^excuse_approve_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const { data, error } = await db
    .from('excuses')
    .update({
      status: 'approved',
      reviewed_at: new Date().toISOString(),
      reviewed_by: ctx.from!.id,
    })
    .eq('id', ctx.match[1])
    .select('*, students(telegram_id,full_name,language)')
    .single();
  if (error) return ctx.answerCbQuery(t('ar').errors.sendFailed);

  const studentLang: Lang = (data as any).students.language || 'ar';
  await bot.telegram
    .sendMessage(
      Number((data as any).students.telegram_id),
      t(studentLang).excuse.approved
    )
    .catch(console.error);

  await adminLog(ctx.from!.id, 'approve_excuse', undefined, {
    excuseId: ctx.match[1],
  });
  await ctx.answerCbQuery();
  await ctx.editMessageReplyMarkup(undefined).catch(() => {});
});

bot.action(/^excuse_reject_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  bc.session.flow = { kind: 'reject_excuse', excuseId: ctx.match[1] };
  await ctx.answerCbQuery();
  await ctx.reply(t(lang).excuse.askRejectReason);
});

bot.action(/^support_reply_([^_]+)_(\d+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  bc.session.flow = {
    kind: 'admin_reply',
    studentId: ctx.match[1],
    telegramId: Number(ctx.match[2]),
  };
  await ctx.answerCbQuery();
  await ctx.reply(t(lang).support.askReply);
});

// ==================== إدارة الطلاب ====================

bot.action(/^admin_students_(male|female)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const A = t(lang).admin.students;
  const { data } = await db
    .from('students')
    .select('*')
    .eq('gender', ctx.match[1])
    .neq('status', 'deleted')
    .order('full_name');
  if (!data?.length) return ctx.answerCbQuery(A.noStudents);
  for (const s of data)
    await ctx.reply(
      `${s.full_name} – ${s.student_code || '—'} – ${s.status}`,
      Markup.inlineKeyboard([
        [Markup.button.callback(A.viewProfile, `admin_student_${s.id}`)],
      ])
    );
  await ctx.answerCbQuery();
});

bot.action(/^admin_student_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const A = t(lang).admin.students;
  const { data: s } = await db
    .from('students')
    .select('*')
    .eq('id', ctx.match[1])
    .single();
  if (!s) return ctx.answerCbQuery(t(lang).errors.notFound);

  await ctx.answerCbQuery();
  await ctx.reply(
    studentDetails(s, lang),
    Markup.inlineKeyboard([
      [
        Markup.button.callback(A.activate, `student_approve_${s.id}`),
        Markup.button.callback(A.freeze, `student_freeze_${s.id}`),
      ],
      [Markup.button.callback(A.unfreeze, `student_unfreeze_${s.id}`)],
      [
        Markup.button.callback(
          A.message,
          `support_reply_${s.id}_${s.telegram_id}`
        ),
      ],
      [Markup.button.callback(A.delete, `student_delete_${s.id}`)],
      [Markup.button.callback(t(lang).buttons.back, 'back_home')],
    ])
  );
});

bot.action(/^student_freeze_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const A = t(lang).admin.students;
  const { data } = await db
    .from('students')
    .update({ status: 'frozen' })
    .eq('id', ctx.match[1])
    .select()
    .single();
  if (data) {
    const sl: Lang = data.language || 'ar';
    await bot.telegram
      .sendMessage(Number(data.telegram_id), t(sl).admin.students.frozenMsg)
      .catch(console.error);
    await adminLog(ctx.from!.id, 'freeze_student', data.id);
  }
  await ctx.answerCbQuery(A.freezeDone);
});

bot.action(/^student_unfreeze_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const A = t(lang).admin.students;
  const { data } = await db
    .from('students')
    .update({ status: 'active' })
    .eq('id', ctx.match[1])
    .select()
    .single();
  if (data) {
    const sl: Lang = data.language || 'ar';
    await bot.telegram
      .sendMessage(Number(data.telegram_id), t(sl).admin.students.unfrozenMsg)
      .catch(console.error);
    await adminLog(ctx.from!.id, 'unfreeze_student', data.id);
  }
  await ctx.answerCbQuery(A.unfreezeDone);
});

bot.action(/^student_delete_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const A = t(lang).admin.students;
  await ctx.editMessageReplyMarkup(
    Markup.inlineKeyboard([
      [
        Markup.button.callback(
          A.confirmDelete,
          'confirm_delete_' + ctx.match[1]
        ),
        Markup.button.callback(A.cancelDelete, 'cancel_delete'),
      ],
    ]).reply_markup
  );
  await ctx.answerCbQuery();
});

bot.action(/^confirm_delete_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const A = t(lang).admin.students;
  const { data } = await db
    .from('students')
    .update({ status: 'deleted' })
    .eq('id', ctx.match[1])
    .select()
    .single();
  if (data) await adminLog(ctx.from!.id, 'soft_delete_student', data.id);
  await ctx.answerCbQuery(A.deleteDone);
  await ctx.editMessageText(A.deleted).catch(() => {});
});

bot.action('cancel_delete', async ctx => {
  const bc = asBot(ctx);
  const lang = langOf(bc);
  await ctx.answerCbQuery(t(lang).admin.students.cancelDone);
  await ctx.editMessageReplyMarkup(undefined).catch(() => {});
});

// ==================== الرسائل الجماعية ====================

bot.action('broadcast_single', async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const B = t(lang).admin.broadcast;
  const { data } = await db
    .from('students')
    .select('id,full_name,student_code')
    .eq('status', 'active')
    .order('full_name');
  if (!data?.length) return ctx.answerCbQuery(B.noActive);
  for (const s of data)
    await ctx.reply(
      `${s.student_code || '—'} – ${s.full_name}`,
      Markup.inlineKeyboard([
        [Markup.button.callback(B.pickStudent, `broadcast_pick_${s.id}`)],
      ])
    );
  await ctx.answerCbQuery();
});

bot.action(/^broadcast_pick_(.+)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  bc.session.flow = {
    kind: 'broadcast',
    audience: 'single',
    targetId: ctx.match[1],
  };
  await ctx.answerCbQuery();
  await ctx.reply(t(lang).admin.broadcast.askSingleMessage);
});

bot.action(/^broadcast_(all|male|female)$/, async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  bc.session.flow = {
    kind: 'broadcast',
    audience: ctx.match[1] as any,
  };
  await ctx.answerCbQuery();
  await ctx.reply(t(lang).admin.broadcast.askMessage);
});

bot.action('broadcast_send', async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const f = bc.session.flow;
  if (!f || f.kind !== 'broadcast_confirm')
    return ctx.answerCbQuery(t(lang).errors.sessionExpired);

  let q = db.from('students').select('id,telegram_id').eq('status', 'active');
  if (f.audience === 'male' || f.audience === 'female')
    q = q.eq('gender', f.audience);
  if (f.audience === 'single' && f.targetId) q = q.eq('id', f.targetId);
  const { data: targets } = await q;

  let sent = 0;
  let failed = 0;
  for (const s of targets || []) {
    try {
      await bot.telegram.sendMessage(Number(s.telegram_id), f.message);
      sent++;
      await new Promise(r => setTimeout(r, 50));
    } catch {
      failed++;
    }
  }

  await db.from('broadcasts').insert({
    audience: f.audience,
    message_text: f.message,
    sent_count: sent,
    failed_count: failed,
    created_by: ctx.from!.id,
  });

  bc.session.flow = undefined;
  await ctx.answerCbQuery(t(lang).admin.broadcast.sending);
  await ctx.reply(t(lang).admin.broadcast.result(sent, failed));
});

bot.action('broadcast_edit', async ctx => {
  const bc = asBot(ctx);
  const f = bc.session.flow;
  const lang = langOf(bc);
  if (f?.kind === 'broadcast_confirm')
    bc.session.flow = {
      kind: 'broadcast',
      audience: f.audience,
      targetId: f.targetId,
    };
  await ctx.answerCbQuery();
  await ctx.reply(t(lang).admin.broadcast.askEdit);
});

bot.action('broadcast_cancel', async ctx => {
  const bc = asBot(ctx);
  bc.session.flow = undefined;
  const lang = langOf(bc);
  await ctx.answerCbQuery();
  await ctx.editMessageText(t(lang).admin.broadcast.cancelled).catch(() => {});
});

// ==================== تصدير CSV ====================

bot.action('export_students', async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const E = t(lang).admin.export;
  await ctx.answerCbQuery(E.sending);
  try {
    const { filename, buffer } = await exportStudentsCsv();
    await ctx.replyWithDocument(
      { source: buffer, filename },
      { caption: E.caption(filename) }
    );
  } catch (err) {
    console.error(err);
    await ctx.reply(E.failed);
  }
});

bot.action('export_attendance', async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const E = t(lang).admin.export;
  await ctx.answerCbQuery();
  bc.session.flow = { kind: 'export_attendance_range' };
  await ctx.reply(E.attendanceRange, backKeyboard(lang, 'cancel_flow'));
});

bot.action('export_excuses', async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const E = t(lang).admin.export;
  await ctx.answerCbQuery(E.sending);
  try {
    const { filename, buffer } = await exportExcusesCsv();
    await ctx.replyWithDocument(
      { source: buffer, filename },
      { caption: E.caption(filename) }
    );
  } catch (err) {
    console.error(err);
    await ctx.reply(E.failed);
  }
});

bot.action('export_stats', async ctx => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery(t('ar').errors.unauthorized);
  const bc = asBot(ctx);
  const lang = langOf(bc);
  const E = t(lang).admin.export;
  await ctx.answerCbQuery(E.sending);
  try {
    const { filename, buffer } = await exportStatsCsv();
    await ctx.replyWithDocument(
      { source: buffer, filename },
      { caption: E.caption(filename) }
    );
  } catch (err) {
    console.error(err);
    await ctx.reply(E.failed);
  }
});

// ==================== مساعدات ====================

async function getTelegramId(studentId: string) {
  const { data } = await db
    .from('students')
    .select('telegram_id')
    .eq('id', studentId)
    .single();
  return data?.telegram_id || 0;
}

// ==================== معالجة الأخطاء ====================

bot.catch((err, ctx) => {
  console.error('[bot.catch] Error:', err);
  console.error('[bot.catch] Update type:', ctx.updateType);
  console.error('[bot.catch] From:', ctx.from?.id);
  try {
    const bc = asBot(ctx);
    const lang = langOf(bc);
    ctx.reply(t(lang).errors.generic).catch(() => {});
  } catch {
    // ignore
  }
});

// ==================== تشغيل Cron ====================

setupCron(bot);

// ==================== Health Check Server ====================

const PORT = Number(process.env.PORT) || 3000;

http
  .createServer((req, res) => {
    if (req.url === '/health' || req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', bot: 'running' }));
    } else {
      res.writeHead(404);
      res.end();
    }
  })
  .listen(PORT, '0.0.0.0', () => {
    console.log(`[health] HTTP server listening on port ${PORT}`);
  });

// ==================== تشغيل البوت مع إعادة محاولة ====================

async function launchBot() {
  try {
    await bot.launch();
    console.log(`${courseTitle} bot started (ar/am)`);
  } catch (err) {
    console.error('[launch] Failed to start bot:', err);
    console.log('[launch] Retrying in 10 seconds...');
    await new Promise(r => setTimeout(r, 10_000));
    return launchBot();
  }
}

launchBot();

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
