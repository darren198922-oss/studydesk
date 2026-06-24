import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import StudyDeskFooter from '@/components/layout/StudyDeskFooter';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function PasswordField({ id, label, value, onChange, autoComplete, showPassword }) {
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <input
        id={id}
        type={showPassword ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={label}
        value={value}
        onChange={onChange}
        className="w-full bg-background border border-border rounded-xl px-3 py-2.5 pr-16 text-sm font-inter"
      />
    </div>
  );
}

export default function SignUp() {
  const navigate = useNavigate();
  const { isConfigured, session, user, loading, supabase } = useSupabaseAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [validationError, setValidationError] = useState('');
  const [authPending, setAuthPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmationRequired, setConfirmationRequired] = useState(false);

  useEffect(() => {
    if (!loading && session && user && !confirmationRequired) {
      navigate('/', { replace: true });
    }
  }, [loading, session, user, confirmationRequired, navigate]);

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
            Sign-up is unavailable because Supabase is not configured for this environment.
          </p>
        </div>
      </div>
    );
  }

  if (session && user && !confirmationRequired) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  function validateForm() {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      return 'Full name is required.';
    }
    if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
      return 'Enter a valid email address.';
    }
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

  async function handleSignUp(event) {
    event.preventDefault();
    if (!supabase) return;

    const validationMessage = validateForm();
    if (validationMessage) {
      setValidationError(validationMessage);
      setAuthError('');
      return;
    }

    setAuthPending(true);
    setAuthError('');
    setValidationError('');
    setConfirmationRequired(false);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
      },
    });

    setAuthPending(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (data.session) {
      navigate('/', { replace: true });
      return;
    }

    setConfirmationRequired(true);
  }

  if (confirmationRequired) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col p-6">
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md space-y-6 text-center">
            <div>
              <h1 className="text-2xl font-lora font-semibold text-foreground">StudyDesk</h1>
              <p className="text-sm text-muted-foreground font-inter mt-2">
                Account created. Please check your email to confirm your account before signing in.
              </p>
            </div>
            <Link
              to="/signin"
              className="inline-block px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90"
            >
              Go to sign in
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
          <h1 className="text-2xl font-lora font-semibold text-foreground">Create your StudyDesk account</h1>
          <p className="text-sm text-muted-foreground font-inter mt-2">
            StudyDesk helps independent tutors keep simple student and session records.
          </p>
        </div>

        <section className="bg-[hsl(38,22%,98%)] border border-border rounded-xl p-5 space-y-4">
          <form className="space-y-3" onSubmit={handleSignUp}>
            <div>
              <label htmlFor="signup-full-name" className="sr-only">Full name</label>
              <input
                id="signup-full-name"
                type="text"
                autoComplete="name"
                placeholder="Full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
              />
            </div>
            <div>
              <label htmlFor="signup-email" className="sr-only">Email</label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm font-inter"
              />
            </div>
            <PasswordField
              id="signup-password"
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              showPassword={showPassword}
            />
            <PasswordField
              id="signup-confirm-password"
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
              disabled={authPending}
              className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter disabled:opacity-50"
            >
              {authPending ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          {(validationError || authError) && (
            <p className="text-sm text-destructive font-inter" role="alert">
              {validationError || authError}
            </p>
          )}
        </section>

        <p className="text-center text-sm text-muted-foreground font-inter">
          Already have an account?{' '}
          <Link to="/signin" className="text-primary font-medium hover:underline">
            Sign in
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
