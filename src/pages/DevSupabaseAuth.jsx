import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import { createStudent } from '@/api/tutortrackSupabase';

const TEST_STUDENT = {
  first_name: 'Supabase',
  last_name: 'Test',
  display_name: 'Supabase Test Student',
  status: 'active',
  notes: 'Created by /dev/supabase-auth for RLS validation. Safe to delete.',
};

function StatusRow({ label, value, tone = 'default' }) {
  const toneClass =
    tone === 'ok'
      ? 'text-green-700'
      : tone === 'warn'
        ? 'text-amber-700'
        : tone === 'error'
          ? 'text-destructive'
          : 'text-foreground';

  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-border last:border-0">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground font-inter sm:w-44 shrink-0">
        {label}
      </dt>
      <dd className={`text-sm font-inter break-all ${toneClass}`}>{value}</dd>
    </div>
  );
}

export default function DevSupabaseAuth() {
  const { isConfigured, session, user, loading, supabase } = useSupabaseAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authPending, setAuthPending] = useState(false);
  const [readResult, setReadResult] = useState(null);
  const [readPending, setReadPending] = useState(false);
  const [insertResult, setInsertResult] = useState(null);
  const [insertPending, setInsertPending] = useState(false);

  if (!import.meta.env.DEV) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <p className="text-sm text-muted-foreground font-inter">Not available in production builds.</p>
      </div>
    );
  }

  async function handleSignIn(event) {
    event.preventDefault();
    if (!supabase) return;
    setAuthPending(true);
    setAuthError('');
    setAuthMessage('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthPending(false);
    if (error) {
      setAuthError(error.message);
    } else {
      setAuthMessage('Signed in.');
    }
  }

  async function handleSignUp(event) {
    event.preventDefault();
    if (!supabase) return;
    setAuthPending(true);
    setAuthError('');
    setAuthMessage('');
    const { error } = await supabase.auth.signUp({ email, password });
    setAuthPending(false);
    if (error) {
      setAuthError(error.message);
    } else {
      setAuthMessage('Sign up submitted. Check email if confirmation is required.');
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setAuthError('');
    setAuthMessage('');
    const { error } = await supabase.auth.signOut();
    if (error) {
      setAuthError(error.message);
    } else {
      setAuthMessage('Signed out.');
      setReadResult(null);
      setInsertResult(null);
    }
  }

  async function handleReadTest() {
    if (!supabase) return;
    setReadPending(true);
    setReadResult(null);
    const { data, error, status } = await supabase
      .from('tutortrack_students')
      .select('id, display_name, first_name, last_name, user_id')
      .limit(10);

    if (error) {
      const isRls =
        error.code === '42501' ||
        /permission|rls|jwt|not authorized/i.test(error.message ?? '');
      setReadResult({
        ok: false,
        isRls,
        message: error.message,
        code: error.code,
        status,
      });
    } else {
      setReadResult({
        ok: true,
        rowCount: data?.length ?? 0,
        rows: data ?? [],
        status,
      });
    }
    setReadPending(false);
  }

  async function handleInsertTest() {
    if (!user) return;
    setInsertPending(true);
    setInsertResult(null);
    try {
      const created = await createStudent(TEST_STUDENT);
      setInsertResult({ ok: true, student: created });
    } catch (error) {
      setInsertResult({
        ok: false,
        message: error.message ?? 'Insert failed',
        code: error.code,
      });
    }
    setInsertPending(false);
  }

  const sessionLabel = loading
    ? 'Loading…'
    : session
      ? 'Active session'
      : 'No session';

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-6 py-10 space-y-8">
        <div>
          <p className="text-[10px] font-inter font-semibold uppercase tracking-[0.15em] text-amber-700 mb-2">
            Dev only — not in navigation
          </p>
          <h1 className="text-2xl font-lora font-semibold">Supabase Auth Test</h1>
          <p className="text-sm text-muted-foreground font-inter mt-2">
            Validate Supabase login and RLS before migrating off Base44. No service_role. No secrets shown.
          </p>
          <Link
            to="/"
            className="inline-block mt-3 text-sm text-primary font-inter hover:underline"
          >
            ← Back to app (Base44)
          </Link>
        </div>

        <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5">
          <h2 className="text-sm font-semibold font-inter mb-3">Connection</h2>
          <dl>
            <StatusRow
              label="Supabase configured"
              value={isConfigured ? 'Yes' : 'No — set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY'}
              tone={isConfigured ? 'ok' : 'error'}
            />
            <StatusRow label="Session state" value={sessionLabel} tone={session ? 'ok' : 'warn'} />
            <StatusRow
              label="User email"
              value={user?.email ?? '—'}
            />
            <StatusRow
              label="User id"
              value={user?.id ?? '—'}
            />
          </dl>
        </section>

        {isConfigured && (
          <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold font-inter">Email / password</h2>
            <form className="space-y-3" onSubmit={handleSignIn}>
              <input
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
              />
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={authPending || !email || !password}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-inter disabled:opacity-50"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  disabled={authPending || !email || !password}
                  onClick={handleSignUp}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-xl text-sm font-inter disabled:opacity-50"
                >
                  Sign up
                </button>
                <button
                  type="button"
                  disabled={authPending || !session}
                  onClick={handleSignOut}
                  className="px-4 py-2 border border-border rounded-xl text-sm font-inter disabled:opacity-50"
                >
                  Sign out
                </button>
              </div>
            </form>
            {authMessage && (
              <p className="text-sm text-green-700 font-inter">{authMessage}</p>
            )}
            {authError && (
              <p className="text-sm text-destructive font-inter">{authError}</p>
            )}
          </section>
        )}

        {isConfigured && (
          <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-semibold font-inter">RLS table tests</h2>
            <p className="text-xs text-muted-foreground font-inter">
              Reads and inserts use the anon key with your session JWT. RLS is never bypassed.
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleReadTest}
                disabled={readPending}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-xl text-sm font-inter disabled:opacity-50"
              >
                {readPending ? 'Reading…' : 'Read tutortrack_students (max 10)'}
              </button>

              {readResult && (
                <div className="text-sm font-inter space-y-1 rounded-lg bg-background border border-border p-3">
                  {readResult.ok ? (
                    <>
                      <p className="text-green-700">
                        Read OK — {readResult.rowCount} row(s) visible to current session
                      </p>
                      {readResult.rowCount === 0 && !session && (
                        <p className="text-muted-foreground text-xs">
                          Expected when logged out: RLS hides all rows (empty result).
                        </p>
                      )}
                      {readResult.rows?.length > 0 && (
                        <ul className="text-xs text-muted-foreground list-disc pl-4 mt-2">
                          {readResult.rows.map((row) => (
                            <li key={row.id}>
                              {row.display_name || `${row.first_name} ${row.last_name}`} ({row.id.slice(0, 8)}…)
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ) : (
                    <>
                      <p className={readResult.isRls ? 'text-amber-700' : 'text-destructive'}>
                        {readResult.isRls ? 'RLS / permission blocked' : 'Read error'}: {readResult.message}
                      </p>
                      {readResult.isRls && !session && (
                        <p className="text-xs text-muted-foreground">
                          Positive security result when logged out.
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3 pt-2 border-t border-border">
              <button
                type="button"
                onClick={handleInsertTest}
                disabled={insertPending || !user}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-inter disabled:opacity-50"
              >
                {insertPending ? 'Inserting…' : 'Insert test student (logged in only)'}
              </button>
              {!user && (
                <p className="text-xs text-muted-foreground font-inter">
                  Sign in first. No auto-insert on page load.
                </p>
              )}

              {insertResult && (
                <div className="text-sm font-inter rounded-lg bg-background border border-border p-3">
                  {insertResult.ok ? (
                    <p className="text-green-700">
                      Insert OK — {insertResult.student.display_name} ({insertResult.student.id.slice(0, 8)}…)
                    </p>
                  ) : (
                    <p className="text-destructive">Insert error: {insertResult.message}</p>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
