-- TutorTrack core tables for the shared NFD Supabase hub.
-- App-prefixed table names avoid collisions with other apps in the same project.

-- Reusable updated_at trigger function (safe to run alongside other apps).
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Students
create table if not exists public.tutortrack_students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  display_name text,
  subject text,
  year_group text,
  parent_name text,
  parent_email text,
  notes text,
  status text not null default 'active',
  avatar_color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists tutortrack_students_set_updated_at on public.tutortrack_students;
create trigger tutortrack_students_set_updated_at
  before update on public.tutortrack_students
  for each row
  execute function public.set_updated_at();

-- Sessions
create table if not exists public.tutortrack_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid references public.tutortrack_students(id) on delete set null,
  student_name text,
  session_date timestamptz,
  subject text,
  attendance_status text not null default 'attended',
  lesson_notes text,
  homework_set text,
  progress_note text,
  next_steps text,
  confidence text,
  private_note text,
  status text not null default 'completed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists tutortrack_sessions_set_updated_at on public.tutortrack_sessions;
create trigger tutortrack_sessions_set_updated_at
  before update on public.tutortrack_sessions
  for each row
  execute function public.set_updated_at();

-- Row level security
alter table public.tutortrack_students enable row level security;
alter table public.tutortrack_sessions enable row level security;

-- tutortrack_students policies
drop policy if exists tutortrack_students_select_own on public.tutortrack_students;
create policy tutortrack_students_select_own
  on public.tutortrack_students
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists tutortrack_students_insert_own on public.tutortrack_students;
create policy tutortrack_students_insert_own
  on public.tutortrack_students
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists tutortrack_students_update_own on public.tutortrack_students;
create policy tutortrack_students_update_own
  on public.tutortrack_students
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists tutortrack_students_delete_own on public.tutortrack_students;
create policy tutortrack_students_delete_own
  on public.tutortrack_students
  for delete
  to authenticated
  using (user_id = auth.uid());

-- tutortrack_sessions policies
drop policy if exists tutortrack_sessions_select_own on public.tutortrack_sessions;
create policy tutortrack_sessions_select_own
  on public.tutortrack_sessions
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists tutortrack_sessions_insert_own on public.tutortrack_sessions;
create policy tutortrack_sessions_insert_own
  on public.tutortrack_sessions
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists tutortrack_sessions_update_own on public.tutortrack_sessions;
create policy tutortrack_sessions_update_own
  on public.tutortrack_sessions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists tutortrack_sessions_delete_own on public.tutortrack_sessions;
create policy tutortrack_sessions_delete_own
  on public.tutortrack_sessions
  for delete
  to authenticated
  using (user_id = auth.uid());

-- Indexes
create index if not exists tutortrack_students_user_status_idx
  on public.tutortrack_students (user_id, status);

create index if not exists tutortrack_students_user_created_idx
  on public.tutortrack_students (user_id, created_at desc);

create index if not exists tutortrack_sessions_user_date_idx
  on public.tutortrack_sessions (user_id, session_date desc);

create index if not exists tutortrack_sessions_student_idx
  on public.tutortrack_sessions (student_id);

create index if not exists tutortrack_sessions_user_student_idx
  on public.tutortrack_sessions (user_id, student_id);
