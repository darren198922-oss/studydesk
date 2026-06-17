import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Plus, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import StudentAvatar from '@/components/ui/StudentAvatar';
import ConfidenceBadge from '@/components/ui/ConfidenceBadge';
import AddStudentModal from '@/components/students/AddStudentModal';
import {
  getActiveStudentCount,
  getSessionCount,
  getRecentSessions,
  getActiveStudents,
} from '@/api/studydeskSupabase';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';

export default function Dashboard() {
  const { isConfigured, user, loading: authLoading } = useSupabaseAuth();
  const [activeStudents, setActiveStudents] = useState([]);
  const [recentSessions, setRecentSessions] = useState([]);
  const [activeStudentCount, setActiveStudentCount] = useState(0);
  const [totalSessionCount, setTotalSessionCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const canUseSupabase = isConfigured && !!user;
  const showAuthGate = !authLoading && (!isConfigured || !user);

  const loadData = useCallback(async () => {
    if (!isConfigured || !user) {
      setActiveStudents([]);
      setRecentSessions([]);
      setActiveStudentCount(0);
      setTotalSessionCount(0);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const [activeCount, sessionCount, recent, activeList] = await Promise.all([
        getActiveStudentCount(),
        getSessionCount(),
        getRecentSessions(5),
        getActiveStudents(),
      ]);
      setActiveStudentCount(activeCount);
      setTotalSessionCount(sessionCount);
      setRecentSessions(recent);
      setActiveStudents(activeList);
    } catch (error) {
      setActiveStudents([]);
      setRecentSessions([]);
      setActiveStudentCount(0);
      setTotalSessionCount(0);
      setLoadError(error.message || 'Could not load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [isConfigured, user]);

  useEffect(() => {
    if (authLoading) return;
    loadData();
  }, [authLoading, loadData]);

  useEffect(() => {
    if (!user && !authLoading) {
      setActiveStudents([]);
      setRecentSessions([]);
      setActiveStudentCount(0);
      setTotalSessionCount(0);
      setShowAddModal(false);
      setLoadError('');
    }
  }, [user, authLoading]);

  const firstName =
    user?.user_metadata?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'there';
  const hasActiveStudents = activeStudentCount > 0;

  return (
    <AppShell>
      {/* Header */}
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-6 border-b border-border">
        <p className="text-[10px] font-inter font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5">
          {format(new Date(), 'EEEE, d MMMM yyyy')}
        </p>
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground leading-tight">
          Good {getTimeOfDay()}, {canUseSupabase ? firstName : 'there'}
        </h1>
      </div>

      <div className="px-6 md:px-8 py-7 md:py-8">

        {showAuthGate && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 max-w-lg">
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
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 mb-6 max-w-lg">
            <p className="text-sm text-destructive font-inter">{loadError}</p>
          </div>
        )}

        {(loading || authLoading) && canUseSupabase ? (
          <div className="flex justify-center py-16">
            <div className="w-5 h-5 border-2 border-border border-t-primary rounded-full animate-spin" />
          </div>
        ) : canUseSupabase && !hasActiveStudents ? (
          /* ── Onboarding empty state ── */
          <div className="max-w-lg">
            <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="h-0.5 bg-primary/30" />
              <div className="p-7 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-lora font-semibold text-foreground mb-2">Welcome to StudyDesk</h2>
                <p className="text-sm text-muted-foreground font-inter mb-6 leading-relaxed">
                  Start by adding your first student, then log sessions after each lesson to build a record of your tutoring work.
                </p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-xl text-sm font-semibold font-inter hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
                >
                  <Plus className="w-4 h-4" />
                  Add first student
                </button>
              </div>
            </div>
          </div>
        ) : canUseSupabase ? (
          /* ── Main dashboard layout ── */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-10 max-w-5xl">

            {/* Left: main column */}
            <div className="md:col-span-2 space-y-8">

              {/* Stats row */}
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Active students"
                  value={activeStudentCount}
                  href="/students"
                />
                <StatCard
                  label="Sessions logged"
                  value={totalSessionCount}
                  href="/schedule"
                  cta="View history"
                />
              </div>

              {/* Recent sessions */}
              <div>
                <SectionLabel label="Recent sessions" />
                {recentSessions.length === 0 ? (
                  <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-6 text-center shadow-sm">
                    <p className="text-sm text-muted-foreground font-inter mb-3">No sessions logged yet</p>
                    <Link to="/log-session" className="text-sm font-semibold text-primary font-inter hover:underline">
                      Log first session →
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {recentSessions.map((session, i) => {
                      const student = activeStudents.find(s => s.id === session.student_id);
                      return (
                        <motion.div
                          key={session.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                        >
                          <Link to={`/students/${session.student_id}`}>
                            <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl hover:shadow-sm transition-all overflow-hidden flex">
                              <div className="w-0.5 bg-accent/30 flex-shrink-0" />
                              <div className="flex-1 p-4">
                                <div className="flex items-start justify-between gap-3 mb-1.5">
                                  <div className="flex items-center gap-2.5">
                                    <StudentAvatar name={student?.display_name || session.student_name} color={student?.avatar_color} size="sm" />
                                    <p className="text-sm font-semibold text-foreground font-inter">{student?.display_name || session.student_name}</p>
                                  </div>
                                  <div className="flex items-center gap-2 flex-shrink-0">
                                    {session.confidence && <ConfidenceBadge level={session.confidence} />}
                                    <span className="text-[10px] text-muted-foreground font-inter whitespace-nowrap">
                                      {session.session_date ? format(parseISO(session.session_date), 'd MMM') : ''}
                                    </span>
                                  </div>
                                </div>
                                {session.lesson_notes && (
                                  <p className="text-xs text-muted-foreground font-inter leading-relaxed line-clamp-2 ml-[calc(2rem+0.625rem)]">
                                    {session.lesson_notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right: student roster */}
            <div className="space-y-6">
              <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden">
                <div className="px-4 py-2.5 border-b border-border bg-secondary/40 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter">Students</span>
                  <button onClick={() => setShowAddModal(true)} className="text-[10px] text-primary font-semibold font-inter hover:underline">+ Add</button>
                </div>
                <div className="p-3 space-y-0.5">
                  {activeStudents.slice(0, 8).map(student => (
                    <Link key={student.id} to={`/students/${student.id}`}>
                      <div className="flex items-center gap-2.5 py-2 px-2 rounded-lg hover:bg-secondary transition-colors -mx-2">
                        <StudentAvatar name={student.display_name} color={student.avatar_color} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground font-inter truncate leading-tight">{student.display_name}</p>
                          <p className="text-xs text-muted-foreground font-inter truncate">{student.subject}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                  {activeStudents.length > 8 && (
                    <Link to="/students" className="block text-xs text-muted-foreground font-inter text-center py-2 hover:text-primary transition-colors">
                      +{activeStudents.length - 8} more
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className="mt-10 pt-6 border-t border-border flex flex-wrap gap-4 justify-center">
          <Link to="/privacy" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Privacy</Link>
          <Link to="/terms" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Terms</Link>
          <a href="mailto:hello@nfdlogicsystems.co.uk" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Contact</a>
        </div>
      </div>

      <AddStudentModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={() => loadData()}
        useSupabase
      />
    </AppShell>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function SectionLabel({ label }) {
  return (
    <div className="flex items-center gap-3 mb-3.5">
      <span className="text-[10px] font-inter font-bold uppercase tracking-[0.15em] text-muted-foreground">{label}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

function StatCard({ label, value, href, cta }) {
  return (
    <Link to={href}>
      <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-all">
        <p className="text-2xl font-lora font-semibold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground font-inter mt-0.5">{label}</p>
        {cta && <p className="text-xs text-primary font-semibold font-inter mt-2">{cta} →</p>}
      </div>
    </Link>
  );
}
