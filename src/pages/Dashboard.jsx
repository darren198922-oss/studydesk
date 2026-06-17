import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format, parseISO, isToday } from 'date-fns';
import { Plus, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import StudentAvatar from '@/components/ui/StudentAvatar';
import ConfidenceBadge from '@/components/ui/ConfidenceBadge';
import AddStudentModal from '@/components/students/AddStudentModal';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [recentSessions, setRecentSessions] = useState([]);
  const [totalSessionCount, setTotalSessionCount] = useState(0);
  const [sessionsAtCap, setSessionsAtCap] = useState(false);
  const [studentsAtCap, setStudentsAtCap] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    // Fetch enough sessions for both the count stat and the recent list.
    // Base44 has no server-side count — we fetch up to SESSION_CAP and flag if we hit it.
    const SESSION_CAP = 500;
    const STUDENT_CAP = 500;
    const [allStudents, allSessions] = await Promise.all([
      base44.entities.Student.list('-created_date', STUDENT_CAP),
      base44.entities.TutorSession.list('-session_date', SESSION_CAP),
    ]);
    setStudents(allStudents);
    setSessionsAtCap(allSessions.length >= SESSION_CAP);
    setStudentsAtCap(allStudents.length >= STUDENT_CAP);
    setTotalSessionCount(allSessions.length);
    setRecentSessions(allSessions.slice(0, 5));
    setLoading(false);
  }

  const activeStudents = students.filter(s => (s.status || 'active') === 'active');
  const activeStudentDisplay = studentsAtCap ? '500+' : activeStudents.length;
  const sessionCountDisplay = sessionsAtCap ? '500+' : totalSessionCount;
  const firstName = user?.full_name?.split(' ')[0] || 'there';
  const hasStudents = students.length > 0;

  return (
    <AppShell>
      {/* Header */}
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-6 border-b border-border">
        <p className="text-[10px] font-inter font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1.5">
          {format(new Date(), 'EEEE, d MMMM yyyy')}
        </p>
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground leading-tight">
          Good {getTimeOfDay()}, {firstName}
        </h1>
      </div>

      <div className="px-6 md:px-8 py-7 md:py-8">

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-5 h-5 border-2 border-border border-t-primary rounded-full animate-spin" />
          </div>
        ) : !hasStudents ? (
          /* ── Onboarding empty state ── */
          <div className="max-w-lg">
            <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm">
              <div className="h-0.5 bg-primary/30" />
              <div className="p-7 text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-lora font-semibold text-foreground mb-2">Welcome to TutorTrack</h2>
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
        ) : (
          /* ── Main dashboard layout ── */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 md:gap-10 max-w-5xl">

            {/* Left: main column */}
            <div className="md:col-span-2 space-y-8">

              {/* Stats row */}
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Active students"
                  value={activeStudentDisplay}
                  href="/students"
                />
                <StatCard
                  label="Sessions logged"
                  value={sessionCountDisplay}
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
                      const student = students.find(s => s.id === session.student_id);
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
        )}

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