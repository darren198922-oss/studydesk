import { useState, useEffect } from 'react';
import { X, Archive } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { updateStudent, archiveStudent } from '@/api/tutortrackSupabase';

export default function EditStudentModal({ open, onClose, student, onSaved, onArchived, useSupabase = false }) {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      setForm({
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        display_name: student.display_name || '',
        subject: student.subject || '',
        year_group: student.year_group || '',
        parent_name: student.parent_name || '',
        parent_email: student.parent_email || '',
        notes: student.notes || '',
      });
      setConfirmArchive(false);
      setError('');
    }
  }, [student, open]);

  const computedDisplayName = [form.first_name, form.last_name].filter(Boolean).join(' ');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.first_name.trim()) { setError('First name is required.'); return; }
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      display_name: computedDisplayName || form.first_name,
    };

    try {
      if (useSupabase) {
        await updateStudent(student.id, payload);
      } else {
        await base44.entities.Student.update(student.id, payload);
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive() {
    setArchiving(true);
    setError('');
    try {
      if (useSupabase) {
        await archiveStudent(student.id);
      } else {
        await base44.entities.Student.update(student.id, { status: 'archived' });
      }
      onArchived();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not archive student. Please try again.');
      setConfirmArchive(false);
    } finally {
      setArchiving(false);
    }
  }

  function handleClose() {
    setConfirmArchive(false);
    setError('');
    onClose();
  }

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
            className="bg-[hsl(38,22%,98%)] w-full md:max-w-lg md:rounded-2xl rounded-t-3xl max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border">
              <div>
                <div className="w-10 h-1 bg-border rounded-full mx-auto mb-4 md:hidden" />
                <h2 className="text-lg font-lora font-semibold text-foreground">Edit Student</h2>
              </div>
              <button onClick={handleClose} className="p-1.5 rounded-lg hover:bg-secondary transition-colors">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {confirmArchive ? (
              /* Archive confirmation */
              <div className="p-5 space-y-4">
                <div className="bg-secondary rounded-xl p-4">
                  <p className="text-sm font-medium text-foreground font-inter mb-1">Archive this student?</p>
                  <p className="text-xs text-muted-foreground font-inter leading-relaxed">
                    Their session history will be kept, but they will no longer appear in your active student list.
                  </p>
                </div>
                {error && <p className="text-sm text-destructive font-inter">{error}</p>}
                <div className="flex gap-3">
                  <button
                    onClick={() => setConfirmArchive(false)}
                    className="flex-1 py-3 bg-secondary text-secondary-foreground rounded-xl text-sm font-medium font-inter hover:bg-border transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleArchive}
                    disabled={archiving}
                    className="flex-1 py-3 bg-destructive/90 text-white rounded-xl text-sm font-semibold font-inter hover:bg-destructive transition-colors disabled:opacity-60"
                  >
                    {archiving ? 'Archiving…' : 'Yes, archive'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {/* Name row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">First name *</label>
                    <input
                      type="text"
                      value={form.first_name}
                      onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Last name</label>
                    <input
                      type="text"
                      value={form.last_name}
                      onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                </div>

                {/* Subject + Year */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Subject</label>
                    <input
                      type="text"
                      value={form.subject}
                      onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Year / Age</label>
                    <input
                      type="text"
                      value={form.year_group}
                      onChange={e => setForm(f => ({ ...f, year_group: e.target.value }))}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                </div>

                {/* Parent */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Parent / Guardian</label>
                    <input
                      type="text"
                      value={form.parent_name}
                      onChange={e => setForm(f => ({ ...f, parent_name: e.target.value }))}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter block mb-1.5">Parent email</label>
                    <input
                      type="email"
                      value={form.parent_email}
                      onChange={e => setForm(f => ({ ...f, parent_email: e.target.value }))}
                      className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter text-foreground focus:outline-none focus:ring-2 focus:ring-ring/30"
                    />
                  </div>
                </div>

                {/* Private notes */}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent font-inter block mb-1.5">Private notes (tutor only)</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    placeholder="Goals, support needs, useful context — not shared with parents…"
                    className="w-full bg-accent/5 border border-accent/20 rounded-xl px-3 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring/30 resize-none"
                  />
                </div>

                {error && <p className="text-sm text-destructive font-inter">{error}</p>}

                <div className="flex gap-3 pt-1">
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

                {/* Archive — separated visually */}
                {student?.status !== 'archived' && (
                  <div className="pt-2 border-t border-border">
                    <button
                      type="button"
                      onClick={() => setConfirmArchive(true)}
                      className="flex items-center gap-2 text-xs text-muted-foreground font-inter hover:text-destructive transition-colors"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archive this student
                    </button>
                  </div>
                )}
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
