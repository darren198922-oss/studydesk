import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { ArrowLeft, AlertCircle, ChevronDown, ChevronUp, Pencil } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import StudentAvatar from '@/components/ui/StudentAvatar';
import ConfidenceBadge from '@/components/ui/ConfidenceBadge';
import EditStudentModal from '@/components/students/EditStudentModal';
import EditSessionModal from '@/components/sessions/EditSessionModal';
import { getStudentById, getSessionsForStudent } from '@/api/studydeskSupabase';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';

const tabs = ['Sessions', 'Notes'];

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isConfigured, user, loading: authLoading } = useSupabaseAuth();
  const [student, setStudent] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState('Sessions');
  const [expandedSession, setExpandedSession] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSession, setEditingSession] = useState(null);

  const loadData = useCallback(async () => {
    if (!isConfigured || !user || !id) {
      setStudent(null);
      setSessions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const [studentData, sessionsData] = await Promise.all([
        getStudentById(id),
        getSessionsForStudent(id),
      ]);
      setStudent(studentData);
      setSessions(studentData ? sessionsData : []);
    } catch (error) {
      setStudent(null);
      setSessions([]);
      setLoadError(error.message || 'Could not load student profile.');
    } finally {
      setLoading(false);
    }
  }, [isConfigured, user, id]);

  useEffect(() => {
    if (authLoading) return;
    loadData();
  }, [authLoading, loadData]);

  useEffect(() => {
    if (!user && !authLoading) {
      setStudent(null);
      setSessions([]);
      setExpandedSession(null);
      setEditingSession(null);
      setShowEditModal(false);
      setLoadError('');
    }
  }, [user, authLoading]);

  if (authLoading || loading) {
    return (
      <AppShell>
        <div className="flex justify-center pt-20">
          <div className="w-5 h-5 border-2 border-border border-t-primary rounded-full animate-spin" />
        </div>
      </AppShell>
    );
  }

  if (!isConfigured || !user) {
    return (
      <AppShell>
        <div className="px-6 md:px-8 pt-12 max-w-2xl">
          <Link to="/students" className="inline-flex items-center gap-1.5 text-muted-foreground text-sm font-inter mb-6">
            <ArrowLeft className="w-4 h-4" /> Students
          </Link>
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
        </div>
      </AppShell>
    );
  }

  if (loadError) {
    return (
      <AppShell>
        <div className="px-6 md:px-8 pt-12 max-w-2xl text-center">
          <p className="text-sm text-destructive font-inter">{loadError}</p>
          <Link to="/students" className="text-primary text-sm font-inter mt-4 inline-block">← Back to students</Link>
        </div>
      </AppShell>
    );
  }

  if (!student) {
    return (
      <AppShell>
        <div className="px-6 md:px-8 pt-12 max-w-2xl text-center">
          <p className="text-muted-foreground font-inter">
            Student not found, or you do not have access to this record.
          </p>
          <Link to="/students" className="text-primary text-sm font-inter mt-4 inline-block">← Back to students</Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      {/* Back */}
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-2 flex items-center justify-between">
        <Link to="/students" className="inline-flex items-center gap-1.5 text-muted-foreground text-sm font-inter">
          <ArrowLeft className="w-4 h-4" /> Students
        </Link>
        <button
          onClick={() => setShowEditModal(true)}
          className="flex items-center gap-1.5 text-sm text-muted-foreground font-inter hover:text-foreground transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>

      {/* Student header */}
      <div className="px-6 md:px-8 pb-4 max-w-2xl">
        <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="h-0.5 bg-primary/30" />
          <div className="p-5">
            <div className="flex items-center gap-4 mb-4">
              <StudentAvatar name={student.display_name} color={student.avatar_color} size="xl" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-lora font-semibold text-foreground">{student.display_name}</h1>
                  {student.status === 'archived' && (
                    <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-inter font-semibold uppercase tracking-wide">Archived</span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground font-inter mt-0.5">
                  {[student.subject, student.year_group].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>

            {/* Parent contact */}
            {(student.parent_name || student.parent_email) && (
              <div className="border-t border-border pt-3 space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-1">Parent Contact</p>
                {student.parent_name && <p className="text-sm font-medium text-foreground font-inter">{student.parent_name}</p>}
                {student.parent_email && <p className="text-xs text-muted-foreground font-inter">{student.parent_email}</p>}
              </div>
            )}

            {/* Session count */}
            <div className="border-t border-border pt-3 mt-3 flex items-center justify-between">
              <p className="text-sm text-muted-foreground font-inter">Sessions logged</p>
              <span className="text-sm font-semibold text-foreground font-inter">{sessions.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 md:px-8 mb-3 max-w-2xl">
        <div className="flex bg-secondary rounded-xl p-1 gap-1">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 text-xs font-medium font-inter rounded-lg transition-all ${
                activeTab === tab
                  ? 'bg-[hsl(38,22%,98%)] text-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="px-6 md:px-8 pb-8 max-w-2xl">
        {activeTab === 'Sessions' && (
          <div className="flex flex-col gap-2">
            {sessions.length === 0 && (
              <div className="text-center py-12">
                <p className="text-sm text-muted-foreground font-inter mb-3">No sessions logged yet</p>
                <Link
                  to={`/log-session?student=${student.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary font-inter hover:underline"
                >
                  Log first session →
                </Link>
              </div>
            )}
            {sessions.map((session, i) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <div
                  className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
                >
                  <div
                    className="p-4 flex items-start justify-between gap-3 cursor-pointer"
                    onClick={() => setExpandedSession(expandedSession === session.id ? null : session.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-foreground font-inter">
                          {session.session_date ? format(parseISO(session.session_date), 'EEE d MMM yyyy') : 'Date unknown'}
                        </p>
                        {session.confidence && <ConfidenceBadge level={session.confidence} />}
                        {session.attendance_status && session.attendance_status !== 'attended' && (
                          <span className={`text-xs px-1.5 py-0.5 rounded-full font-inter capitalize ${
                            session.attendance_status === 'missed' ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-muted-foreground'
                          }`}>
                            {session.attendance_status}
                          </span>
                        )}
                      </div>
                      {session.lesson_notes && (
                        <p className="text-xs text-muted-foreground font-inter mt-1 line-clamp-2 leading-relaxed">
                          {session.lesson_notes}
                        </p>
                      )}
                    </div>
                    {expandedSession === session.id
                      ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                      : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                    }
                  </div>
                  <AnimatePresence>
                    {expandedSession === session.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 border-t border-border pt-3 space-y-3">
                          {session.topic && <NoteBlock label="Topic" value={session.topic} />}
                          {session.homework_set && <NoteBlock label="Homework" value={session.homework_set} />}
                          {session.progress_note && <NoteBlock label="Progress" value={session.progress_note} />}
                          {session.next_steps && <NoteBlock label="Next steps" value={session.next_steps} />}
                          {session.private_note && <NoteBlock label="Private note (tutor only)" value={session.private_note} isPrivate />}
                          <button
                            onClick={e => { e.stopPropagation(); setEditingSession(session); }}
                            className="flex items-center gap-1.5 text-xs text-muted-foreground font-inter hover:text-primary transition-colors pt-1"
                          >
                            <Pencil className="w-3 h-3" /> Edit session
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {activeTab === 'Notes' && (
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-3.5 h-3.5 text-accent" />
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent font-inter">Private tutor notes</p>
            </div>
            <p className="text-sm text-foreground font-inter leading-relaxed whitespace-pre-wrap">
              {student.notes || 'No private notes saved yet.'}
            </p>
            <p className="text-[10px] text-muted-foreground font-inter mt-4 pt-3 border-t border-border">
              These notes are visible to you only. Not shared with parents.
            </p>
          </div>
        )}
      </div>
      <EditStudentModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        student={student}
        onSaved={loadData}
        onArchived={() => navigate('/students')}
        useSupabase
      />
      <EditSessionModal
        open={!!editingSession}
        onClose={() => setEditingSession(null)}
        session={editingSession}
        onSaved={loadData}
        useSupabase
      />
    </AppShell>
  );
}

function NoteBlock({ label, value, isPrivate }) {
  return (
    <div>
      <p className={`text-[10px] font-bold uppercase tracking-[0.15em] mb-1 font-inter ${isPrivate ? 'text-accent' : 'text-muted-foreground'}`}>
        {label}
      </p>
      <p className="text-sm text-foreground font-inter leading-relaxed">{value}</p>
    </div>
  );
}
