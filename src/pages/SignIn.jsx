import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import StudyDeskFooter from '@/components/layout/StudyDeskFooter';

export default function SignIn() {
  const { isConfigured, session, user, loading, supabase, signOut } = useSupabaseAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authPending, setAuthPending] = useState(false);
  const [signOutPending, setSignOutPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSignIn(event) {
    event.preventDefault();
    if (!supabase) return;
    setAuthPending(true);
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthPending(false);
    if (error) {
      setAuthError(error.message);
    }
  }

  async function handleSignOut() {
    setSignOutPending(true);
    setAuthError('');
    const { error } = await signOut();
    setSignOutPending(false);
    if (error) {
      setAuthError(error.message);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md rounded-xl border border-border bg-[hsl(38,22%,98%)] p-6 text-center">
          <h1 className="text-lg font-lora font-semibold text-foreground mb-2">StudyDesk</h1>
          <p className="text-sm text-muted-foreground font-inter">
            Sign-in is unavailable because Supabase is not configured for this environment.
          </p>
        </div>
      </div>
    );
  }

  if (session && user) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-lora font-semibold text-foreground">StudyDesk</h1>
              <p className="text-sm text-muted-foreground font-inter mt-2">
                You are signed in{user.email ? ` as ${user.email}` : ''}.
              </p>
            </div>
            <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-3">
              <Link
                to="/"
                className="inline-block w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90"
              >
                Go to Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signOutPending}
                className="w-full px-4 py-2 border border-border rounded-xl text-sm font-inter disabled:opacity-50"
              >
                {signOutPending ? 'Signing out…' : 'Sign out'}
              </button>
              {authError && (
                <p className="text-sm text-destructive font-inter" role="alert">{authError}</p>
              )}
            </div>
            {import.meta.env.DEV && (
              <p className="text-xs text-muted-foreground font-inter">
                <Link to="/dev/supabase-auth" className="hover:text-foreground underline">
                  Developer auth test
                </Link>
              </p>
            )}
          </div>
        </div>
        <StudyDeskFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-lora font-semibold text-foreground">StudyDesk</h1>
          <p className="text-sm text-muted-foreground font-inter mt-2">
            Sign in to your tutor admin account.
          </p>
        </div>

        <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-4">
          <form className="space-y-3" onSubmit={handleSignIn}>
            <div>
              <label htmlFor="signin-email" className="sr-only">Email</label>
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
              />
            </div>
            <div className="relative">
              <label htmlFor="signin-password" className="sr-only">Password</label>
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 pr-16 text-sm font-inter"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground font-inter hover:text-foreground rounded-md"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-right">
              <Link to="/forgot-password" className="text-xs text-primary font-inter hover:underline">
                Forgot your password?
              </Link>
            </p>
            <button
              type="submit"
              disabled={authPending || !email || !password}
              className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter disabled:opacity-50"
            >
              {authPending ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {authError && (
            <p className="text-sm text-destructive font-inter" role="alert">{authError}</p>
          )}
        </section>

        <p className="text-center text-sm text-muted-foreground font-inter">
          New to StudyDesk?{' '}
          <Link to="/signup" className="text-primary font-medium hover:underline">
            Create an account
          </Link>
        </p>

        <p className="text-center text-xs text-muted-foreground font-inter">
          Need help?{' '}
          <a href="mailto:hello@nfdlogicsystems.co.uk" className="text-primary hover:underline">
            hello@nfdlogicsystems.co.uk
          </a>
        </p>

        <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground font-inter">
          <Link to="/privacy" className="hover:text-foreground underline">Privacy</Link>
          <Link to="/terms" className="hover:text-foreground underline">Terms</Link>
          <Link to="/payments" className="hover:text-foreground underline">Billing</Link>
        </div>

        {import.meta.env.DEV && (
          <p className="text-center text-xs text-muted-foreground font-inter">
            <Link to="/dev/supabase-auth" className="hover:text-foreground underline">
              Developer auth test
            </Link>
          </p>
        )}

        <StudyDeskFooter />
      </div>
    </div>
  );
}
