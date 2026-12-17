import cron from 'node-cron';
import { Telegraf } from 'telegraf';
import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { t, type Lang } from './i18n';

const db = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { transport: WebSocket as any },
  }
);

const tz = process.env.TIME_ZONE || 'Africa/Addis_Ababa';

const todayStr = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

// ==================== 1) تسجيل الغياب التلقائي ====================

async function markAbsentees(bot: Telegraf) {
  const today = todayStr();
  console.log(`[cron] Marking absentees for ${today}...`);

  const { data: active, error: e1 } = await db
    .from('students')
    .select('id, full_name, telegram_id, language')
    .eq('status', 'active');
  if (e1) return console.error('[cron] active students error:', e1);

  const { data: present, error: e2 } = await db
    .from('attendance')
    .select('student_id')
    .eq('attendance_date', today)
    .eq('status', 'present');
  if (e2) return console.error('[cron] present error:', e2);

  const presentIds = new Set((present || []).map((p: any) => p.student_id));
  const absentees = (active || []).filter((s: any) => !presentIds.has(s.id));

  if (!absentees.length) {
    console.log('[cron] No absentees today.');
    return;
  }

  const rows = absentees.map((s: any) => ({
    student_id: s.id,
    attendance_date: today,
    status: 'absent',
  }));

  const { error: e3 } = await db
    .from('attendance')
    .upsert(rows, { onConflict: 'student_id,attendance_date' });
  if (e3) return console.error('[cron] upsert absentees error:', e3);

  console.log(`[cron] Marked ${absentees.length} absentees.`);

  const admins = (process.env.ADMIN_IDS || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean);

  for (const id of admins) {
    await bot.telegram
      .sendMessage(
        Number(id),
        `📊 تقرير الغياب التلقائي (${today})\n` +
          `✅ الحاضرون: ${presentIds.size}\n` +
          `❌ الغائبون: ${absentees.length}`
      )
      .catch(console.error);
  }
}

// ==================== 2) تذكير بالحضور ====================

async function remindAttendance(bot: Telegraf) {
  console.log('[cron] Sending attendance reminders...');

  const { data: active, error } = await db
    .from('students')
    .select('id, telegram_id, language')
    .eq('status', 'active');
  if (error) return console.error('[cron] reminder error:', error);

  const today = todayStr();
  const dayNames = {
    ar: new Intl.DateTimeFormat('ar', {
      timeZone: tz,
      weekday: 'long',
    }).format(new Date()),
    am: new Intl.DateTimeFormat('am', {
      timeZone: tz,
      weekday: 'long',
    }).format(new Date()),
  };

  let sent = 0;
  let failed = 0;

  for (const s of active || []) {
    const lang: Lang = s.language || 'ar';
    const L = t(lang);

    const { data: att } = await db
      .from('attendance')
      .select('id')
      .eq('student_id', s.id)
      .eq('attendance_date', today)
      .maybeSingle();

    if (att) continue;

    try {
      await bot.telegram.sendMessage(
        Number(s.telegram_id),
        `⏰ ${L.attendance.prompt(dayNames[lang], today)}`
      );
      sent++;
      await new Promise(r => setTimeout(r, 40));
    } catch {
      failed++;
    }
  }

  console.log(`[cron] Reminders sent: ${sent}, failed: ${failed}`);
}

// ==================== 3) جدولة المهام ====================

export function setupCron(bot: Telegraf) {
  if (process.env.CRON_DEBUG === '1') {
    console.log('[cron] DEBUG mode — running tasks immediately');
    setTimeout(() => markAbsentees(bot), 5000);
    setTimeout(() => remindAttendance(bot), 10000);
    return;
  }

  cron.schedule(
    '59 23 * * *',
    () => {
      markAbsentees(bot).catch(err => console.error('[cron] markAbsentees:', err));
    },
    { timezone: tz }
  );

  cron.schedule(
    '0 8 * * *',
    () => {
      remindAttendance(bot).catch(err =>
        console.error('[cron] remindAttendance:', err)
      );
    },
    { timezone: tz }
  );

  console.log(`[cron] Scheduled jobs (timezone: ${tz}):`);
  console.log(`  ⏰ 08:00 — تذكير بالحضور`);
  console.log(`  🌙 23:59 — تسجيل الغياب التلقائي`);
}
