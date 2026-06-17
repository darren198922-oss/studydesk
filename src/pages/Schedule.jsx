import { useState, useEffect, useCallback } from 'react';
import { format, parseISO, isToday, isTomorrow } from 'date-fns';
import { Clock, Pencil } from 'lucide-react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/ui/PageHeader';
import StudentAvatar from '@/components/ui/StudentAvatar';
import ConfidenceBadge from '@/components/ui/ConfidenceBadge';
import EditSessionModal from '@/components/sessions/EditSessionModal';
import { Link } from 'react-router-dom';
import { getSessions, getStudents } from '@/api/studydeskSupabase';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';

function dayLabel(dateStr) {
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'EEEE d MMMM');
}

export default function Schedule() {
  const { isConfigured, user, loading: authLoading } = useSupabaseAuth();
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editingSession, setEditingSession] = useState(null);
  const canUseSupabase = isConfigured && !!user;
  const showAuthGate = !authLoading && (!isConfigured || !user);

  const load = useCallback(async () => {
    if (!isConfigured || !user) {
      setSessions([]);
      setStudents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const [allSessions, allStudents] = await Promise.all([
        getSessions(),
        getStudents(),
      ]);
      setSessions(allSessions);
      setStudents(allStudents);
    } catch (error) {
      setSessions([]);
      setStudents([]);
      setLoadError(error.message || 'Could not load session history.');
    } finally {
      setLoading(false);
    }
  }, [isConfigured, user]);

  useEffect(() => {
    if (authLoading) return;
    load();
  }, [authLoading, load]);

  useEffect(() => {
    if (!user && !authLoading) {
      setSessions([]);
      setStudents([]);
      setEditingSession(null);
      setLoadError('');
    }
  }, [user, authLoading]);

  const grouped = sessions.reduce((acc, session) => {
    if (!session.session_date) return acc;
    const key = format(parseISO(session.session_date), 'yyyy-MM-dd');
    if (!acc[key]) acc[key] = [];
    acc[key].push(session);
    return acc;
  }, {});

  const days = Object.keys(grouped).sort((a, b) => b.localeCompare(a)); // most recent first

  return (
    <AppShell>
      <PageHeader title="Session history" subtitle="Your logged sessions" />

      <div className="px-6 md:px-8 py-7 max-w-3xl flex flex-col gap-7">
        {showAuthGate && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-900 font-inter">
              {!isConfigured
                ? 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your local .env file.'
                : (
                  <>
                    StudyDesk migration test: sign in on{' '}
                    <Link to="/dev/supabase-auth" className="underline font-medium">
                      /dev/supabase-auth
                    </Link>{' '}
                    first.
                  </>
                )}
            </p>
          </div>
        )}

        {loadError && canUseSupabase && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4">
            <p className="text-sm text-destructive font-inter">{loadError}</p>
          </div>
        )}

        {loading && canUseSupabase && (
          <div className="flex justify-center py-16">
            <div className="w-5 h-5 border-2 border-border border-t-primary rounded-full animate-spin" />
          </div>
        )}

        {!loading && canUseSupabase && days.map((day, di) => {
          const dayDate = parseISO(day + 'T00:00:00');
          const label = dayLabel(day + 'T00:00:00');
          const dateNum = format(dayDate, 'd');
          const dateMonth = format(dayDate, 'MMM');

          return (
            <motion.div
              key={day}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: di * 0.06 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`flex flex-col items-center justify-center w-10 h-10 rounded-lg flex-shrink-0 ${
                  isToday(dayDate) ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-secondary text-foreground'
                }`}>
                  <span className="text-sm font-bold font-inter leading-none">{dateNum}</span>
                  <span className="text-[9px] font-inter uppercase tracking-wide leading-none mt-0.5 opacity-80">{dateMonth}</span>
                </div>
                <div>
                  <p className={`text-xs font-bold uppercase tracking-[0.14em] font-inter ${isToday(dayDate) ? 'text-primary' : 'text-foreground'}`}>
                    {label}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-inter">
                    {grouped[day].length} {grouped[day].length === 1 ? 'session' : 'sessions'}
                  </p>
                </div>
                <div className="flex-1 h-px bg-border" />
              </div>

              <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden divide-y divide-border ml-[3.25rem]">
                {grouped[day].map(session => {
                  const student = students.find(s => s.id === session.student_id);
                  return (
                    <div key={session.id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-secondary transition-colors">
                      <div className="w-12 flex-shrink-0">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                          <span className="text-xs font-semibold font-inter text-foreground">
                            {format(parseISO(session.session_date), 'HH:mm')}
                          </span>
                        </div>
                      </div>
                      <div className="w-px h-8 bg-border flex-shrink-0" />
                      <Link to={`/students/${session.student_id}`} className="flex items-center gap-3 flex-1 min-w-0">
                        <StudentAvatar name={student?.display_name || session.student_name} color={student?.avatar_color} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-foreground font-inter">{student?.display_name || session.student_name}</p>
                          <p className="text-xs text-muted-foreground font-inter">{student?.subject || session.subject}</p>
                        </div>
                      </Link>
                      {session.confidence && <ConfidenceBadge level={session.confidence} />}
                      {session.attendance_status && session.attendance_status !== 'attended' && (
                        <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-1 rounded-full font-inter flex-shrink-0 capitalize">
                          {session.attendance_status}
                        </span>
                      )}
                      <button
                        onClick={() => setEditingSession(session)}
                        className="p-1.5 rounded-lg hover:bg-border transition-colors flex-shrink-0"
                        title="Edit session"
                      >
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}

        {!loading && canUseSupabase && days.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground font-inter text-sm mb-3">No sessions logged yet</p>
            <Link to="/log-session" className="text-sm font-semibold text-primary font-inter hover:underline">
              Log first session →
            </Link>
          </div>
        )}
      </div>

      <EditSessionModal
        open={!!editingSession}
        onClose={() => setEditingSession(null)}
        session={editingSession}
        onSaved={load}
        useSupabase
      />
    </AppShell>
  );
}