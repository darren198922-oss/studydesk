import { useState, useEffect } from 'react';
import { X, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { updateSession } from '@/api/studydeskSupabase';

const attendanceOptions = ['attended', 'missed', 'cancelled'];
const confidenceOptions = ['low', 'growing', 'solid', 'strong'];

export default function EditSessionModal({ open, onClose, session, onSaved, useSupabase = false }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (session && open) {
      setForm({
        session_date: session.session_date
          ? session.session_date.slice(0, 16) // "YYYY-MM-DDTHH:MM" for datetime-local
          : '',
        subject: session.subject || '',
        attendance_status: session.attendance_status || 'attended',
        lesson_notes: session.lesson_notes || '',
        homework_set: session.homework_set || '',
        progress_note: session.progress_note || '',
        next_steps: session.next_steps || '',
        confidence: session.confidence || '',
        private_note: session.private_note || '',
      });
      setError('');
    }
  }, [session, open]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.session_date) { setError('Session date is required.'); return; }
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      session_date: new Date(form.session_date).toISOString(),
      confidence: form.confidence || null,
    };

    try {
      if (useSupabase) {
        await updateSession(session.id, payload);
      } else {
        await base44.entities.TutorSession.update(session.id, payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function handleClose() {
    setError('');
    onClose();
  }

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-end md:items-center md:justify-center"
          onClick={handleClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="bg-[hsl(38,22%,98%)] w-full md:max-w-lg md:rounded-2xl rounded-t-3xl max-h-[92vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border sticky top-0 bg-[hsl(38,22%,98%)] z-10">
              <div>
                <div className="w-10 h-1 bg-border rounded-full mx-auto mb-4 md:hidden" />
                <h2 className="text-lg font-lora font-semibold text-foreground">Edit Session</h2>
              </div>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Date */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Session date & time *</label>
                <input
                  type="datetime-local"
                  value={form.session_date}
                  onChange={e => f('session_date', e.target.value)}
                  className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                />
              </div>

              {/* Subject + Attendance */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Subject</label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={e => f('subject', e.target.value)}
                    placeholder="e.g. GCSE Maths"
                    className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Attendance</label>
                  <select
                    value={form.attendance_status}
                    onChange={e => f('attendance_status', e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                  >
                    {attendanceOptions.map(o => (
                      <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Confidence */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Confidence</label>
                <div className="flex gap-2 flex-wrap">
                  {confidenceOptions.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => f('confidence', form.confidence === opt ? '' : opt)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold font-inter capitalize transition-all ${
                        form.confidence === opt
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'bg-secondary text-secondary-foreground hover:bg-border'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lesson notes */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Lesson notes</label>
                <textarea
                  rows={3}
                  value={form.lesson_notes}
                  onChange={e => f('lesson_notes', e.target.value)}
                  placeholder="What was covered…"
                  className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none"
                />
              </div>

              {/* Homework */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Homework set</label>
                <textarea
                  rows={2}
                  value={form.homework_set}
                  onChange={e => f('homework_set', e.target.value)}
                  placeholder="Tasks assigned…"
                  className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none"
                />
              </div>

              {/* Progress + Next steps */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Progress note</label>
                  <textarea
                    rows={2}
                    value={form.progress_note}
                    onChange={e => f('progress_note', e.target.value)}
                    placeholder="Observations on student progress…"
                    className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Next steps</label>
                  <textarea
                    rows={2}
                    value={form.next_steps}
                    onChange={e => f('next_steps', e.target.value)}
                    placeholder="What to focus on next time…"
                    className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none"
                  />
                </div>
              </div>

              {/* Private note */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent font-inter block mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 inline-block" /> Private note (tutor only — not shared with parents)
                </label>
                <textarea
                  rows={2}
                  value={form.private_note}
                  onChange={e => f('private_note', e.target.value)}
                  placeholder="Tutor-only observations…"
                  className="w-full bg-accent/5 border border-accent/20 rounded-xl px-3 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none"
                />
              </div>

              {error && <p className="text-sm text-destructive font-inter">{error}</p>}

              <div className="flex gap-3 pt-1 pb-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="py-3 px-4 bg-secondary text-secondary-foreground rounded-xl text-sm font-medium font-inter hover:bg-border transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90 transition-colors disabled:opacity-60 shadow-sm shadow-primary/20"
                >
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}