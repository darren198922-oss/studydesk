import { supabase } from '@/lib/supabaseClient';

const STUDENTS_TABLE = 'studydesk_students';
const SESSIONS_TABLE = 'studydesk_sessions';

function assertSupabase() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
    );
  }
  return supabase;
}

async function getAuthenticatedUserId() {
  const client = assertSupabase();
  const { data: { user }, error } = await client.auth.getUser();
  if (error) throw error;
  if (!user) throw new Error('Not authenticated');
  return user.id;
}

function studentWritableFields(payload) {
  const {
    id,
    user_id,
    created_at,
    updated_at,
    ...fields
  } = payload ?? {};
  return fields;
}

function sessionWritableFields(payload) {
  const {
    id,
    user_id,
    created_at,
    updated_at,
    student_id,
    student_name,
    ...fields
  } = payload ?? {};
  return fields;
}

export async function getActiveStudents() {
  const client = assertSupabase();
  const { data, error } = await client
    .from(STUDENTS_TABLE)
    .select('*')
    .eq('status', 'active')
    .order('display_name', { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getStudents() {
  const client = assertSupabase();
  const { data, error } = await client
    .from(STUDENTS_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getStudentById(id) {
  const client = assertSupabase();
  const { data, error } = await client
    .from(STUDENTS_TABLE)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createStudent(payload) {
  const client = assertSupabase();
  const userId = await getAuthenticatedUserId();
  const { data, error } = await client
    .from(STUDENTS_TABLE)
    .insert({ ...studentWritableFields(payload), user_id: userId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateStudent(id, payload) {
  const client = assertSupabase();
  const { data, error } = await client
    .from(STUDENTS_TABLE)
    .update(studentWritableFields(payload))
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function archiveStudent(id) {
  return updateStudent(id, { status: 'archived' });
}

export async function getRecentSessions(limit = 5) {
  const client = assertSupabase();
  const { data, error } = await client
    .from(SESSIONS_TABLE)
    .select('*')
    .order('session_date', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data ?? [];
}

export async function getSessionCount() {
  const client = assertSupabase();
  const { count, error } = await client
    .from(SESSIONS_TABLE)
    .select('*', { count: 'exact', head: true });

  if (error) throw error;
  return count ?? 0;
}

export async function getActiveStudentCount() {
  const client = assertSupabase();
  const { count, error } = await client
    .from(STUDENTS_TABLE)
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active');

  if (error) throw error;
  return count ?? 0;
}

export async function getSessions() {
  const client = assertSupabase();
  const { data, error } = await client
    .from(SESSIONS_TABLE)
    .select('*')
    .order('session_date', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function getSessionsForStudent(studentId) {
  const client = assertSupabase();
  const { data, error } = await client
    .from(SESSIONS_TABLE)
    .select('*')
    .eq('student_id', studentId)
    .order('session_date', { ascending: false });

  if (error) throw error;
  return data ?? [];
}

export async function createSession(payload) {
  const client = assertSupabase();
  const userId = await getAuthenticatedUserId();
  const { id, user_id, created_at, updated_at, ...fields } = payload ?? {};
  const { data, error } = await client
    .from(SESSIONS_TABLE)
    .insert({ ...fields, user_id: userId })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateSession(id, payload) {
  const client = assertSupabase();
  const { data, error } = await client
    .from(SESSIONS_TABLE)
    .update(sessionWritableFields(payload))
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function exportStudyDeskData() {
  const [students, sessions] = await Promise.all([
    getStudents(),
    getSessions(),
  ]);

  return {
    app: 'StudyDesk',
    exported_at: new Date().toISOString(),
    students: students ?? [],
    sessions: sessions ?? [],
    note: 'This export contains all StudyDesk records visible to the signed-in tutor account, including archived students.',
  };
}
