-- Rename TutorTrack-prefixed tables to StudyDesk (data preserved via ALTER TABLE RENAME).
-- Safe to re-run: skips renames when studydesk_* tables already exist.

do $$
begin
  if to_regclass('public.tutortrack_students') is not null
     and to_regclass('public.studydesk_students') is null then
    alter table public.tutortrack_students rename to studydesk_students;
  end if;

  if to_regclass('public.tutortrack_sessions') is not null
     and to_regclass('public.studydesk_sessions') is null then
    alter table public.tutortrack_sessions rename to studydesk_sessions;
  end if;
end $$;

-- Triggers (drop legacy names, ensure studydesk names)
drop trigger if exists tutortrack_students_set_updated_at on public.studydesk_students;
drop trigger if exists studydesk_students_set_updated_at on public.studydesk_students;
create trigger studydesk_students_set_updated_at
  before update on public.studydesk_students
  for each row
  execute function public.set_updated_at();

drop trigger if exists tutortrack_sessions_set_updated_at on public.studydesk_sessions;
drop trigger if exists studydesk_sessions_set_updated_at on public.studydesk_sessions;
create trigger studydesk_sessions_set_updated_at
  before update on public.studydesk_sessions
  for each row
  execute function public.set_updated_at();

-- Row level security (idempotent)
alter table public.studydesk_students enable row level security;
alter table public.studydesk_sessions enable row level security;

-- Policies: drop legacy tutortrack names, then studydesk names for re-run safety
drop policy if exists tutortrack_students_select_own on public.studydesk_students;
drop policy if exists tutortrack_students_insert_own on public.studydesk_students;
drop policy if exists tutortrack_students_update_own on public.studydesk_students;
drop policy if exists tutortrack_students_delete_own on public.studydesk_students;

drop policy if exists studydesk_students_select_own on public.studydesk_students;
create policy studydesk_students_select_own
  on public.studydesk_students
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists studydesk_students_insert_own on public.studydesk_students;
create policy studydesk_students_insert_own
  on public.studydesk_students
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists studydesk_students_update_own on public.studydesk_students;
create policy studydesk_students_update_own
  on public.studydesk_students
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists studydesk_students_delete_own on public.studydesk_students;
create policy studydesk_students_delete_own
  on public.studydesk_students
  for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists tutortrack_sessions_select_own on public.studydesk_sessions;
drop policy if exists tutortrack_sessions_insert_own on public.studydesk_sessions;
drop policy if exists tutortrack_sessions_update_own on public.studydesk_sessions;
drop policy if exists tutortrack_sessions_delete_own on public.studydesk_sessions;

drop policy if exists studydesk_sessions_select_own on public.studydesk_sessions;
create policy studydesk_sessions_select_own
  on public.studydesk_sessions
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists studydesk_sessions_insert_own on public.studydesk_sessions;
create policy studydesk_sessions_insert_own
  on public.studydesk_sessions
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists studydesk_sessions_update_own on public.studydesk_sessions;
create policy studydesk_sessions_update_own
  on public.studydesk_sessions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists studydesk_sessions_delete_own on public.studydesk_sessions;
create policy studydesk_sessions_delete_own
  on public.studydesk_sessions
  for delete
  to authenticated
  using (user_id = auth.uid());

-- Indexes: rename legacy names when present, otherwise create studydesk names
do $$
begin
  if to_regclass('public.tutortrack_students_user_status_idx') is not null then
    alter index public.tutortrack_students_user_status_idx rename to studydesk_students_user_status_idx;
  elsif to_regclass('public.studydesk_students_user_status_idx') is null
        and to_regclass('public.studydesk_students') is not null then
    create index studydesk_students_user_status_idx on public.studydesk_students (user_id, status);
  end if;

  if to_regclass('public.tutortrack_students_user_created_idx') is not null then
    alter index public.tutortrack_students_user_created_idx rename to studydesk_students_user_created_idx;
  elsif to_regclass('public.studydesk_students_user_created_idx') is null
        and to_regclass('public.studydesk_students') is not null then
    create index studydesk_students_user_created_idx on public.studydesk_students (user_id, created_at desc);
  end if;

  if to_regclass('public.tutortrack_sessions_user_date_idx') is not null then
    alter index public.tutortrack_sessions_user_date_idx rename to studydesk_sessions_user_date_idx;
  elsif to_regclass('public.studydesk_sessions_user_date_idx') is null
        and to_regclass('public.studydesk_sessions') is not null then
    create index studydesk_sessions_user_date_idx on public.studydesk_sessions (user_id, session_date desc);
  end if;

  if to_regclass('public.tutortrack_sessions_student_idx') is not null then
    alter index public.tutortrack_sessions_student_idx rename to studydesk_sessions_student_idx;
  elsif to_regclass('public.studydesk_sessions_student_idx') is null
        and to_regclass('public.studydesk_sessions') is not null then
    create index studydesk_sessions_student_idx on public.studydesk_sessions (student_id);
  end if;

  if to_regclass('public.tutortrack_sessions_user_student_idx') is not null then
    alter index public.tutortrack_sessions_user_student_idx rename to studydesk_sessions_user_student_idx;
  elsif to_regclass('public.studydesk_sessions_user_student_idx') is null
        and to_regclass('public.studydesk_sessions') is not null then
    create index studydesk_sessions_user_student_idx on public.studydesk_sessions (user_id, student_id);
  end if;
end $$;
