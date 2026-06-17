import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import StudentAvatar from '@/components/ui/StudentAvatar';
import { getActiveStudents, createSession } from '@/api/studydeskSupabase';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';

const confidenceLevels = [
  { value: 'low', label: 'Low', desc: 'Struggling' },
  { value: 'growing', label: 'Growing', desc: 'Getting there' },
  { value: 'solid', label: 'Solid', desc: 'On track' },
  { value: 'strong', label: 'Strong', desc: 'Nailed it' },
];

const attendanceOptions = [
  { value: 'attended', label: 'Attended' },
  { value: 'missed', label: 'Missed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function LogSession() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('student');
  const { isConfigured, user, loading: authLoading } = useSupabaseAuth();

  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({
    student_id: preselectedId || '',
    lesson_notes: '',
    homework_set: '',
    confidence: '',
    attendance_status: 'attended',
    progress_note: '',
    next_steps: '',
    private_note: '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [copyState, setCopyState] = useState('idle');

  const canUseSupabase = isConfigured && !!user;

  const loadStudents = useCallback(async () => {
    if (!isConfigured || !user) {
      setStudents([]);
      setLoadingStudents(false);
      return;
    }

    setLoadingStudents(true);
    setLoadError('');
    try {
      const data = await getActiveStudents();
      setStudents(data);
      if (preselectedId) {
        const match = data.find(s => s.id === preselectedId);
        setForm(f => ({
          ...f,
          student_id: match ? preselectedId : (f.student_id === preselectedId ? '' : f.student_id),
        }));
      }
    } catch (error) {
      setStudents([]);
      setLoadError(error.message || 'Could not load students.');
    } finally {
      setLoadingStudents(false);
    }
  }, [isConfigured, user, preselectedId]);

  useEffect(() => {
    if (authLoading) return;
    loadStudents();
  }, [authLoading, loadStudents]);

  useEffect(() => {
    if (!user && !authLoading) {
      setStudents([]);
      setForm(f => ({ ...f, student_id: '' }));
      setLoadError('');
      setSaveError('');
    }
  }, [user, authLoading]);

  const selectedStudent = students.find(s => s.id === form.student_id);

  async function saveSession() {
    if (!form.student_id || !canUseSupabase) return;
    setSaving(true);
    setSaveError('');
    try {
      await createSession({
        student_id: form.student_id,
        student_name: selectedStudent?.display_name || '',
        session_date: new Date().toISOString(),
        subject: selectedStudent?.subject || '',
        lesson_notes: form.lesson_notes,
        homework_set: form.homework_set,
        confidence: form.confidence || null,
        attendance_status: form.attendance_status,
        progress_note: form.progress_note,
        next_steps: form.next_steps,
        private_note: form.private_note,
        status: 'completed',
      });
      setSaved(true);
      setTimeout(() => navigate(`/students/${form.student_id}`), 1200);
    } catch (error) {
      setSaveError(error.message || 'Could not save session. Please try again.');
      setSaved(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleSave() {
    await saveSession();
  }

  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  return (
    <AppShell>
      {/* Header */}
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-5 border-b border-border">
        <Link to="/" className="inline-flex items-center gap-1.5 text-muted-foreground text-sm font-inter mb-4 hover:text-foreground transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back
        </Link>
        <p className="text-[10px] font-inter font-semibold text-muted-foreground uppercase tracking-[0.15em] mb-1">{today}</p>
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground">Lesson Record</h1>
      </div>

      <div className="px-6 md:px-8 py-7 max-w-2xl">
        {!authLoading && (!isConfigured || !user) && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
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

        {loadError && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 mb-6">
            <p className="text-sm text-destructive font-inter">{loadError}</p>
          </div>
        )}

        {saveError && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 mb-6">
            <p className="text-sm text-destructive font-inter">{saveError}</p>
          </div>
        )}

        <div className="space-y-5">

          {/* Student selector */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-2">Student</p>
            <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm">
              {!canUseSupabase ? (
                <div className="px-4 py-5 text-center">
                  <p className="text-sm text-muted-foreground font-inter">Sign in to select a student.</p>
                </div>
              ) : loadingStudents || authLoading ? (
                <div className="flex justify-center py-6">
                  <div className="w-4 h-4 border-2 border-border border-t-primary rounded-full animate-spin" />
                </div>
              ) : students.length === 0 ? (
                <div className="px-4 py-5 text-center">
                  <p className="text-sm text-muted-foreground font-inter mb-2">No active students found.</p>
                  <Link to="/students" className="text-sm text-primary font-semibold font-inter hover:underline">Add a student first →</Link>
                </div>
              ) : !form.student_id ? (
                <div className="divide-y divide-border">
                  {students.map(student => (
                    <button
                      key={student.id}
                      onClick={() => setForm(f => ({ ...f, student_id: student.id }))}
                      className="flex items-center gap-3 w-full px-4 py-3 hover:bg-secondary transition-colors text-left"
                    >
                      <StudentAvatar name={student.display_name} color={student.avatar_color} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-foreground font-inter">{student.display_name}</p>
                        <p className="text-xs text-muted-foreground font-inter">{student.subject}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3">
                  <StudentAvatar name={selectedStudent?.display_name} color={selectedStudent?.avatar_color} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground font-inter">{selectedStudent?.display_name}</p>
                    <p className="text-xs text-muted-foreground font-inter">{selectedStudent?.subject}</p>
                  </div>
                  <button
                    onClick={() => setForm(f => ({ ...f, student_id: '' }))}
                    className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors"
                  >
                    Change
                  </button>
                </div>
              )}
            </div>
          </div>

          {form.student_id && canUseSupabase && (
            <>
              {/* Attendance */}
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-2">Attendance</p>
                <div className="grid grid-cols-3 gap-2">
                  {attendanceOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => setForm(f => ({ ...f, attendance_status: opt.value }))}
                      className={`py-2.5 rounded-xl border text-xs font-semibold font-inter transition-all ${
                        form.attendance_status === opt.value
                          ? 'border-primary bg-primary/10 text-primary shadow-sm'
                          : 'border-border bg-[hsl(38,22%,98%)] text-muted-foreground hover:border-primary/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Session notes — only shown if attended */}
              {form.attendance_status === 'attended' && (
                <>
                  {/* Lesson notes */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-2">Session notes</p>
                    <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden">
                      <div className="relative px-5 pt-4 pb-3 border-b border-border">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground font-inter mb-2">What did you cover?</p>
                        <textarea
                          rows={5}
                          placeholder="Describe what you worked on this session…"
                          value={form.lesson_notes}
                          onChange={e => setForm(f => ({ ...f, lesson_notes: e.target.value }))}
                          className="w-full bg-transparent text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none resize-none leading-[1.8] tracking-[0.01em]"
                          style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent calc(1.8em - 1px), hsl(34,14%,90%) calc(1.8em - 1px), hsl(34,14%,90%) 1.8em)', backgroundSize: '100% 1.8em', lineHeight: '1.8em' }}
                        />
                      </div>
                      <div className="px-5 pt-4 pb-3">
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground font-inter mb-2">Homework assigned</p>
                        <textarea
                          rows={3}
                          placeholder="What should they practise before next time?"
                          value={form.homework_set}
                          onChange={e => setForm(f => ({ ...f, homework_set: e.target.value }))}
                          className="w-full bg-transparent text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none resize-none leading-[1.8]"
                          style={{ backgroundImage: 'repeating-linear-gradient(transparent, transparent calc(1.8em - 1px), hsl(34,14%,90%) calc(1.8em - 1px), hsl(34,14%,90%) 1.8em)', backgroundSize: '100% 1.8em', lineHeight: '1.8em' }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Confidence */}
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-2">Confidence this session</p>
                    <div className="grid grid-cols-4 gap-2">
                      {confidenceLevels.map(level => (
                        <button
                          key={level.value}
                          onClick={() => setForm(f => ({ ...f, confidence: level.value }))}
                          className={`flex flex-col items-center py-3 px-2 rounded-xl border transition-all text-center ${
                            form.confidence === level.value
                              ? 'border-primary bg-primary/10 text-primary shadow-sm'
                              : 'border-border bg-[hsl(38,22%,98%)] text-muted-foreground hover:border-primary/30 hover:bg-secondary'
                          }`}
                        >
                          <span className="text-xs font-semibold font-inter">{level.label}</span>
                          <span className="text-[10px] font-inter mt-0.5 opacity-70">{level.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Secondary notes */}
                  <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm divide-y divide-border">
                    <NoteField
                      label="Progress note"
                      placeholder="How did the student progress today?"
                      value={form.progress_note}
                      onChange={v => setForm(f => ({ ...f, progress_note: v }))}
                      rows={2}
                      optional
                    />
                    <NoteField
                      label="Next session focus"
                      placeholder="What will you pick up next time?"
                      value={form.next_steps}
                      onChange={v => setForm(f => ({ ...f, next_steps: v }))}
                      rows={2}
                      optional
                    />
                  </div>

                  {/* Private note */}
                  <div className="bg-accent/5 border border-accent/20 rounded-xl px-5 py-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent font-inter">Private note</p>
                      <span className="text-[10px] text-muted-foreground font-inter">Not shared with parents</span>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Personal note — visible to you only…"
                      value={form.private_note}
                      onChange={e => setForm(f => ({ ...f, private_note: e.target.value }))}
                      className="w-full bg-transparent text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none resize-none leading-relaxed"
                    />
                  </div>
                </>
              )}

              <p className="text-center text-xs text-muted-foreground font-inter">
                Notes are saved to your StudyDesk account only.
              </p>

              {/* Actions */}
              <div className="flex gap-3 pt-1 pb-4">
                <button
                  onClick={handleSave}
                  disabled={saving || saved}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm font-inter transition-all active:scale-[0.98] hover:bg-primary/90 shadow-sm shadow-primary/20 disabled:opacity-70"
                >
                  {saved ? <Check className="w-4 h-4" /> : null}
                  {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Notes'}
                </button>
                {form.attendance_status === 'attended' && (
                  <button
                    onClick={() => setShowSummary(true)}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-secondary text-secondary-foreground rounded-xl font-medium text-sm font-inter transition-all active:scale-[0.98] hover:bg-border"
                  >
                    <Share2 className="w-4 h-4" />
                    Save & Share
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Parent summary overlay */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end md:items-center md:justify-center"
            onClick={() => setShowSummary(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="bg-[hsl(38,22%,98%)] w-full md:max-w-lg md:rounded-2xl rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-10 h-1 bg-border rounded-full mx-auto mb-5 md:hidden" />
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-1">Parent summary</p>
              <h2 className="text-lg font-lora font-semibold text-foreground mb-1">
                Session with {selectedStudent?.display_name}
              </h2>
              <p className="text-xs text-muted-foreground font-inter mb-4">Based on your session notes. Copy and paste to share with the parent — private notes are not included.</p>
              <div className="space-y-3 text-sm font-inter text-foreground leading-relaxed">
                <div className="border-l-2 border-primary pl-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold mb-1">What we covered</p>
                  <p>{form.lesson_notes || '—'}</p>
                </div>
                {form.homework_set && (
                  <div className="border-l-2 border-accent pl-3">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold mb-1">Homework</p>
                    <p>{form.homework_set}</p>
                  </div>
                )}
                {form.confidence && (
                  <div className="border-l-2 border-border pl-3">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold mb-1">How it went</p>
                    <p>{
                      form.confidence === 'growing' ? 'Growing in confidence — good progress this session.' :
                      form.confidence === 'solid' ? 'Solid understanding — on track.' :
                      form.confidence === 'strong' ? 'Excellent session — really strong work.' :
                      "Still building confidence — we'll keep working on it."
                    }</p>
                  </div>
                )}
                {form.next_steps && (
                  <div className="border-l-2 border-border pl-3">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-semibold mb-1">Next session</p>
                    <p>{form.next_steps}</p>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-muted-foreground font-inter mt-4 italic">This summary is based on your notes. StudyDesk is a tutor admin support tool only.</p>
              <div className="mt-4 pt-4 border-t border-border flex gap-3">
                <button
                  className={`flex-1 py-3 rounded-xl text-sm font-semibold font-inter transition-colors ${
                    copyState === 'copied' ? 'bg-primary/80 text-primary-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                  onClick={async () => {
                    const text = `Session with ${selectedStudent?.display_name}\n\nWhat we covered: ${form.lesson_notes}\n\nHomework: ${form.homework_set}\n\nNext session: ${form.next_steps}`;
                    try {
                      await navigator.clipboard.writeText(text);
                      setCopyState('copied');
                      setTimeout(async () => {
                        setShowSummary(false);
                        setCopyState('idle');
                        await saveSession();
                      }, 1500);
                    } catch {
                      setCopyState('idle');
                    }
                  }}
                >
                  {copyState === 'copied' ? 'Copied ✓' : 'Copy to clipboard'}
                </button>
                <button
                  className="px-4 py-3 bg-secondary text-secondary-foreground rounded-xl text-sm font-medium font-inter hover:bg-border transition-colors"
                  onClick={() => setShowSummary(false)}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}

function NoteField({ label, placeholder, value, onChange, rows = 3, optional }) {
  return (
    <div className="px-5 py-4">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground font-inter">{label}</p>
        {optional && <span className="text-[10px] text-muted-foreground font-inter">Optional</span>}
      </div>
      <textarea
        rows={rows}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="w-full bg-transparent text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none resize-none leading-relaxed"
      />
    </div>
  );
}