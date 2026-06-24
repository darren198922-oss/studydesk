import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import StudyDeskFooter from '@/components/layout/StudyDeskFooter';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function getResetPasswordRedirectUrl() {
  return `${window.location.origin}/reset-password`;
}

export default function ForgotPassword() {
  const { isConfigured, loading, supabase } = useSupabaseAuth();
  const [email, setEmail] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitPending, setSubmitPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
            Password reset is unavailable because Supabase is not configured for this environment.
          </p>
        </div>
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      setValidationError('Enter a valid email address.');
      return;
    }

    setSubmitPending(true);
    setValidationError('');

    await supabase.auth.resetPasswordForEmail(trimmedEmail, {
      redirectTo: getResetPasswordRedirectUrl(),
    });

    setSubmitPending(false);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-lora font-semibold text-foreground">StudyDesk</h1>
              <p className="text-sm text-muted-foreground font-inter mt-2">
                If an account exists for that email, you&apos;ll receive a password reset link.
              </p>
            </div>
            <Link
              to="/signin"
              className="inline-block px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90"
            >
              Back to sign in
            </Link>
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
          <h1 className="text-2xl font-lora font-semibold text-foreground">Reset your password</h1>
          <p className="text-sm text-muted-foreground font-inter mt-2">
            Enter your email and we&apos;ll send you a link to choose a new password.
          </p>
        </div>

        <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-4">
          <form className="space-y-3" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="forgot-email" className="sr-only">Email</label>
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
              />
            </div>
            <button
              type="submit"
              disabled={submitPending}
              className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter disabled:opacity-50"
            >
              {submitPending ? 'Sending link…' : 'Send reset link'}
            </button>
          </form>

          {validationError && (
            <p className="text-sm text-destructive font-inter" role="alert">{validationError}</p>
          )}
        </section>

        <p className="text-center text-sm text-muted-foreground font-inter">
          <Link to="/signin" className="text-primary font-medium hover:underline">
            Back to sign in
          </Link>
        </p>

        <div className="flex flex-wrap justify-center gap-4 text-xs text-muted-foreground font-inter">
          <Link to="/privacy" className="hover:text-foreground underline">Privacy</Link>
          <Link to="/terms" className="hover:text-foreground underline">Terms</Link>
          <Link to="/payments" className="hover:text-foreground underline">Billing</Link>
        </div>

        <StudyDeskFooter />
      </div>
    </div>
  );
}
