import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';

const db = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
    realtime: { transport: WebSocket as any },
  }
);

function escapeCsv(v: any): string {
  if (v === null || v === undefined) return '';
  const s = String(v);
  if (/[",\n\r]/.test(s)) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}

function toCsv(headers: string[], rows: any[][]): string {
  const lines = [
    headers.map(escapeCsv).join(','),
    ...rows.map(r => r.map(escapeCsv).join(',')),
  ];
  return '\uFEFF' + lines.join('\r\n');
}

export async function exportStudentsCsv(): Promise<{ filename: string; buffer: Buffer }> {
  const { data, error } = await db
    .from('students')
    .select('*')
    .neq('status', 'deleted')
    .order('created_at');
  if (error) throw error;

  const headers = [
    'id',
    'telegram_id',
    'telegram_username',
    'full_name',
    'age',
    'gender',
    'city',
    'previous_school',
    'memorization_level',
    'previous_teacher',
    'memorization_year',
    'preferred_times',
    'language',
    'status',
    'student_code',
    'created_at',
  ];

  const rows = (data || []).map((s: any) => [
    s.id,
    s.telegram_id,
    s.telegram_username || '',
    s.full_name,
    s.age,
    s.gender,
    s.city,
    s.previous_school,
    s.memorization_level,
    s.previous_teacher,
    s.memorization_year,
    (s.preferred_times || []).join(' | '),
    s.language || 'ar',
    s.status,
    s.student_code || '',
    s.created_at,
  ]);

  const csv = toCsv(headers, rows);
  return {
    filename: `students_${new Date().toISOString().slice(0, 10)}.csv`,
    buffer: Buffer.from(csv, 'utf-8'),
  };
}

export async function exportAttendanceCsv(
  fromDate?: string,
  toDate?: string
): Promise<{ filename: string; buffer: Buffer }> {
  let q = db
    .from('attendance')
    .select('*, students(full_name, student_code)')
    .order('attendance_date', { ascending: false });

  if (fromDate) q = q.gte('attendance_date', fromDate);
  if (toDate) q = q.lte('attendance_date', toDate);

  const { data, error } = await q;
  if (error) throw error;

  const headers = ['student_code', 'full_name', 'attendance_date', 'status'];

  const rows = (data || []).map((a: any) => [
    a.students?.student_code || '',
    a.students?.full_name || '',
    a.attendance_date,
    a.status,
  ]);

  const csv = toCsv(headers, rows);
  const today = new Date().toISOString().slice(0, 10);
  return {
    filename: `attendance_${fromDate || 'all'}_${toDate || today}.csv`,
    buffer: Buffer.from(csv, 'utf-8'),
  };
}

export async function exportExcusesCsv(): Promise<{ filename: string; buffer: Buffer }> {
  const { data, error } = await db
    .from('excuses')
    .select('*, students(full_name, student_code)')
    .order('created_at', { ascending: false });
  if (error) throw error;

  const headers = [
    'student_code',
    'full_name',
    'excuse_date',
    'session_period',
    'reason',
    'status',
    'admin_reason',
    'created_at',
  ];

  const rows = (data || []).map((e: any) => [
    e.students?.student_code || '',
    e.students?.full_name || '',
    e.excuse_date,
    e.session_period,
    e.reason,
    e.status,
    e.admin_reason || '',
    e.created_at,
  ]);

  const csv = toCsv(headers, rows);
  return {
    filename: `excuses_${new Date().toISOString().slice(0, 10)}.csv`,
    buffer: Buffer.from(csv, 'utf-8'),
  };
}

export async function exportStatsCsv(): Promise<{ filename: string; buffer: Buffer }> {
  const { data: students } = await db
    .from('students')
    .select('id, full_name, student_code, gender, status')
    .neq('status', 'deleted');

  const { data: att } = await db
    .from('attendance')
    .select('student_id, status');

  const headers = [
    'student_code',
    'full_name',
    'gender',
    'status',
    'present_days',
    'absent_days',
    'attendance_rate_%',
  ];

  const rows = (students || []).map((s: any) => {
    const studentAtt = (att || []).filter((a: any) => a.student_id === s.id);
    const present = studentAtt.filter((a: any) => a.status === 'present').length;
    const absent = studentAtt.filter((a: any) => a.status === 'absent').length;
    const total = present + absent;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;
    return [
      s.student_code || '',
      s.full_name,
      s.gender || '',
      s.status,
      present,
      absent,
      rate,
    ];
  });

  const csv = toCsv(headers, rows);
  return {
    filename: `stats_${new Date().toISOString().slice(0, 10)}.csv`,
    buffer: Buffer.from(csv, 'utf-8'),
  };
}
