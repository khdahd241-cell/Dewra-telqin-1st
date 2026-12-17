-- ============================================
-- Quran Course Bot - Supabase Schema (Bilingual)
-- ============================================

-- جدول الطلاب
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  telegram_id bigint unique not null,
  telegram_username text,
  full_name text not null,
  age int,
  gender text check (gender in ('male','female')),
  city text,
  previous_school text,
  memorization_level text,
  previous_teacher text,
  memorization_year text,
  preferred_times text[],
  language text default 'ar' check (language in ('ar','am')),
  status text default 'pending' check (status in ('pending','active','frozen','rejected','deleted')),
  student_code text unique,
  approved_at timestamptz,
  approved_by bigint,
  created_at timestamptz default now()
);

create index if not exists idx_students_telegram_id on students(telegram_id);
create index if not exists idx_students_status on students(status);

-- جدول الحضور
create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  attendance_date date not null,
  status text not null check (status in ('present','absent')),
  created_at timestamptz default now(),
  unique (student_id, attendance_date)
);

create index if not exists idx_attendance_date on attendance(attendance_date);
create index if not exists idx_attendance_student on attendance(student_id);

-- جدول الاستئذان
create table if not exists excuses (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  excuse_date date not null,
  session_period text,
  reason text,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  admin_reason text,
  reviewed_at timestamptz,
  reviewed_by bigint,
  created_at timestamptz default now()
);

create index if not exists idx_excuses_status on excuses(status);

-- جدول رسائل الدعم
create table if not exists support_messages (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  direction text check (direction in ('student_to_admin','admin_to_student')),
  message_text text,
  telegram_message_id bigint,
  created_at timestamptz default now()
);

-- جدول سجلات المشرفين
create table if not exists admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_telegram_id bigint,
  action text,
  student_id uuid,
  details jsonb default '{}',
  created_at timestamptz default now()
);

-- جدول الرسائل الجماعية
create table if not exists broadcasts (
  id uuid primary key default gen_random_uuid(),
  audience text,
  message_text text,
  sent_count int default 0,
  failed_count int default 0,
  created_by bigint,
  created_at timestamptz default now()
);

-- دالة توليد كود الطالب عند التفعيل
create or replace function generate_student_code()
returns trigger as $$
begin
  if new.status = 'active' and (new.student_code is null or new.student_code = '') then
    new.student_code := 'STD-' || lpad((floor(random() * 10000))::text, 4, '0');
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_generate_student_code on students;
create trigger trg_generate_student_code
  before insert or update on students
  for each row execute function generate_student_code();
