import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import StudyDeskFooter from '@/components/layout/StudyDeskFooter';

function PasswordField({ id, label, value, onChange, autoComplete, showPassword }) {
  return (
    <div>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        id={id}
        type={showPassword ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={label}
        value={value}
        onChange={onChange}
        className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
      />
    </div>
  );
}

function isRecoveryContext(event, session) {
  if (event === 'PASSWORD_RECOVERY') return Boolean(session);
  const hash = window.location.hash;
  const search = window.location.search;
  return Boolean(
    session &&
    (hash.includes('type=recovery') || search.includes('type=recovery'))
  );
}

export default function ResetPassword() {
  const { isConfigured, loading, supabase } = useSupabaseAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitPending, setSubmitPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checked, setChecked] = useState(false);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setChecked(true);
      return undefined;
    }

    let active = true;

    const evaluateRecovery = (event, session) => {
      if (isRecoveryContext(event, session)) {
        setRecoveryReady(true);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      evaluateRecovery(event, session);
      if (active) setChecked(true);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      evaluateRecovery('INITIAL_SESSION', session);
      if (active) setChecked(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  if (loading || !checked) {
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
            Password reset is unavailable because Supabase is not configured for this environment.
          </p>
        </div>
      </div>
    );
  }

  if (updated) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-lora font-semibold text-foreground">StudyDesk</h1>
              <p className="text-sm text-muted-foreground font-inter mt-2">
                Password updated. You can now sign in.
              </p>
            </div>
            <Link
              to="/signin"
              className="inline-block px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90"
            >
              Sign in
            </Link>
          </div>
        </div>
        <StudyDeskFooter />
      </div>
    );
  }

  if (!recoveryReady) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-lora font-semibold text-foreground">StudyDesk</h1>
              <p className="text-sm text-muted-foreground font-inter mt-2">
                This password reset link is invalid or has expired.
              </p>
            </div>
            <Link
              to="/forgot-password"
              className="inline-block px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90"
            >
              Request a new link
            </Link>
            <p className="text-sm text-muted-foreground font-inter">
              <Link to="/signin" className="text-primary font-medium hover:underline">
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
        <StudyDeskFooter />
      </div>
    );
  }

  function validateForm() {
    if (!password) {
      return 'Password is required.';
    }
    if (password.length < 8) {
      return 'Password must be at least 8 characters.';
    }
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase) return;

    const validationMessage = validateForm();
    if (validationMessage) {
      setValidationError(validationMessage);
      setAuthError('');
      return;
    }

    setSubmitPending(true);
    setValidationError('');
    setAuthError('');

    const { error } = await supabase.auth.updateUser({ password });
    setSubmitPending(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    await supabase.auth.signOut();
    setUpdated(true);
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-lora font-semibold text-foreground">Choose a new password</h1>
          <p className="text-sm text-muted-foreground font-inter mt-2">
            Enter a new password for your StudyDesk account.
          </p>
        </div>

        <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-4">
          <form className="space-y-3" onSubmit={handleSubmit}>
            <PasswordField
              id="reset-password"
              label="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              showPassword={showPassword}
            />
            <PasswordField
              id="reset-confirm-password"
              label="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              showPassword={showPassword}
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-muted-foreground font-inter hover:text-foreground rounded-md"
              >
                {showPassword ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hide passwords</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Show passwords</span>
                  </>
                )}
              </button>
            </div>
            <button
              type="submit"
              disabled={submitPending}
              className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter disabled:opacity-50"
            >
              {submitPending ? 'Updating password…' : 'Update password'}
            </button>
          </form>

          {(validationError || authError) && (
            <p className="text-sm text-destructive font-inter" role="alert">
              {validationError || authError}
            </p>
          )}
        </section>

        <p className="text-center text-sm text-muted-foreground font-inter">
          <Link to="/signin" className="text-primary font-medium hover:underline">
            Back to sign in
          </Link>
        </p>

        <StudyDeskFooter />
      </div>
    </div>
  );
}
