import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight, Plus, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import StudentAvatar from '@/components/ui/StudentAvatar';
import AddStudentModal from '@/components/students/AddStudentModal';
import EditStudentModal from '@/components/students/EditStudentModal';
import { getStudents } from '@/api/studydeskSupabase';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';

const statusFilters = ['active', 'paused', 'archived'];

export default function Students() {
  const { isConfigured, user, loading: authLoading, signOut } = useSupabaseAuth();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('active');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');

  const loadStudents = useCallback(async () => {
    if (!isConfigured || !user) {
      setStudents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError('');
    try {
      const data = await getStudents();
      setStudents(data);
    } catch (error) {
      setStudents([]);
      setLoadError(error.message || 'Could not load students.');
    } finally {
      setLoading(false);
    }
  }, [isConfigured, user]);

  useEffect(() => {
    if (authLoading) return;
    loadStudents();
  }, [authLoading, loadStudents]);

  useEffect(() => {
    if (!user && !authLoading) {
      setStudents([]);
      setSearch('');
      setActiveFilter('active');
      setEditingStudent(null);
      setShowAddModal(false);
      setLoadError('');
    }
  }, [user, authLoading]);

  async function handleSupabaseSignOut() {
    setSigningOut(true);
    setSignOutError('');
    setStudents([]);
    setEditingStudent(null);
    setShowAddModal(false);
    setLoadError('');

    const { error } = await signOut();
    setSigningOut(false);

    if (error) {
      setSignOutError(error.message || 'Could not sign out.');
    }
  }

  const filtered = students.filter(s => {
    const name = s.display_name || '';
    const subject = s.subject || '';
    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      subject.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = (s.status || 'active') === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const activeCount = students.filter(s => (s.status || 'active') === 'active').length;
  const canUseSupabase = isConfigured && !!user;
  const showAuthGate = !authLoading && (!isConfigured || !user);

  return (
    <AppShell>
      {/* Header */}
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-5 border-b border-border flex items-end justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground">Students</h1>
          <p className="text-sm text-muted-foreground font-inter mt-0.5">{activeCount} active</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          disabled={!canUseSupabase}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold font-inter hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20 disabled:opacity-50 disabled:pointer-events-none"
        >
          <Plus className="w-4 h-4" />
          Add student
        </button>
      </div>

      {canUseSupabase && (
        <div className="px-6 md:px-8 pt-4">
          <div className="max-w-4xl flex items-center justify-between gap-3 bg-secondary/50 border border-border rounded-xl px-4 py-2.5">
            <p className="text-xs text-muted-foreground font-inter truncate">
              StudyDesk pilot · signed in as{' '}
              <span className="text-foreground font-medium">{user.email}</span>
            </p>
            <button
              type="button"
              onClick={handleSupabaseSignOut}
              disabled={signingOut}
              className="shrink-0 px-3 py-1.5 text-xs font-semibold font-inter text-foreground border border-border rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
          {signOutError && (
            <p className="text-xs text-destructive font-inter mt-2">{signOutError}</p>
          )}
        </div>
      )}

      <div className="px-6 md:px-8 py-6 max-w-4xl">
        {showAuthGate && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-amber-900 font-inter">
              {!isConfigured
                ? 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your local .env file.'
                : (
                  <>
                    Supabase migration test: sign in on{' '}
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

        {/* Search + filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search students or subjects…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              disabled={!canUseSupabase}
              className="w-full bg-[hsl(38,22%,98%)] border border-border rounded-xl pl-9 pr-4 py-2.5 text-sm font-inter text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring/30 shadow-sm disabled:opacity-50"
            />
          </div>
          <div className="flex gap-1.5">
            {statusFilters.map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                disabled={!canUseSupabase}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold font-inter capitalize transition-all disabled:opacity-50 ${
                  activeFilter === filter
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary text-secondary-foreground hover:bg-border'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {(loading || authLoading) && (
          <div className="flex justify-center py-16">
            <div className="w-5 h-5 border-2 border-border border-t-primary rounded-full animate-spin" />
          </div>
        )}

        {/* Empty — no students at all */}
        {!loading && !authLoading && canUseSupabase && students.length === 0 && (
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm p-10 text-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="w-5 h-5 text-primary" />
            </div>
            <h3 className="text-base font-lora font-semibold text-foreground mb-1.5">No students yet</h3>
            <p className="text-sm text-muted-foreground font-inter mb-5">Start by adding your first student, then log sessions after each lesson.</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-semibold font-inter hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
            >
              <Plus className="w-4 h-4" />
              Add first student
            </button>
          </div>
        )}

        {/* Student list */}
        {!loading && !authLoading && canUseSupabase && students.length > 0 && (
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden divide-y divide-border">
            {filtered.map((student, i) => (
              <motion.div
                key={student.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <div className="flex items-center gap-4 px-4 py-3.5 hover:bg-secondary transition-colors">
                  <Link to={`/students/${student.id}`} className="flex items-center gap-4 flex-1 min-w-0">
                    <StudentAvatar name={student.display_name} color={student.avatar_color} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground font-inter">{student.display_name}</p>
                      <p className="text-xs text-muted-foreground font-inter mt-0.5">
                        {[student.subject, student.year_group].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEditingStudent(student)}
                    className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors px-2 py-1"
                  >
                    Edit
                  </button>
                  <Link to={`/students/${student.id}`}>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </Link>
                </div>
              </motion.div>
            ))}

            {filtered.length === 0 && students.length > 0 && (
              <div className="text-center py-10">
                <p className="text-muted-foreground font-inter text-sm">No students match your search</p>
              </div>
            )}
          </div>
        )}

        {/* Footer disclaimer */}
        <p className="text-xs text-muted-foreground font-inter mt-6 text-center">
          TutorTrack is a tutor admin support tool. It does not replace safeguarding or professional responsibilities.
        </p>
      </div>

      <AddStudentModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onCreated={() => loadStudents()}
        useSupabase
      />

      <EditStudentModal
        open={!!editingStudent}
        onClose={() => setEditingStudent(null)}
        student={editingStudent}
        onSaved={() => loadStudents()}
        onArchived={() => loadStudents()}
        useSupabase
      />
    </AppShell>
  );
}
