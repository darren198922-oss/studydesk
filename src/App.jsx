import { lazy, Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';

// Page imports
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import StudentProfile from './pages/StudentProfile';
import LogSession from './pages/LogSession';
import Schedule from './pages/Schedule';
import Payments from './pages/Payments';
import Settings from './pages/Settings';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import { Link } from 'react-router-dom';

const devSupabaseAuthRoute = import.meta.env.DEV
  ? (() => {
      const DevSupabaseAuth = lazy(() => import('./pages/DevSupabaseAuth'));
      return (
        <Route
          path="/dev/supabase-auth"
          element={(
            <Suspense
              fallback={(
                <div className="min-h-screen bg-background flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
                </div>
              )}
            >
              <DevSupabaseAuth />
            </Suspense>
          )}
        />
      );
    })()
  : null;

const StudyDeskAppGate = () => {
  const { isConfigured, user, loading } = useSupabaseAuth();

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-border border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-xl border border-border bg-[hsl(38,22%,98%)] p-5 text-center">
          <p className="text-sm text-foreground font-inter">
            Supabase is not configured. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your local `.env` file.
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-xl border border-border bg-[hsl(38,22%,98%)] p-6 text-center">
          <h1 className="text-lg font-lora font-semibold text-foreground mb-2">StudyDesk</h1>
          <p className="text-sm text-muted-foreground font-inter mb-4">
            Sign in to access your students, sessions, and records.
          </p>
          <Link
            to="/signin"
            className="inline-block px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90"
          >
            Sign in
          </Link>
          {import.meta.env.DEV ? (
            <p className="mt-4 text-xs text-muted-foreground font-inter">
              <Link to="/dev/supabase-auth" className="hover:text-foreground underline">
                Developer auth test
              </Link>
            </p>
          ) : null}
          <div className="mt-6 pt-4 border-t border-border flex flex-wrap justify-center gap-4 text-xs text-muted-foreground font-inter">
            <Link to="/privacy" className="hover:text-foreground underline">Privacy</Link>
            <Link to="/terms" className="hover:text-foreground underline">Terms</Link>
            <Link to="/payments" className="hover:text-foreground underline">Billing</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/students" element={<Students />} />
      <Route path="/students/:id" element={<StudentProfile />} />
      <Route path="/log-session" element={<LogSession />} />
      <Route path="/schedule" element={<Schedule />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <Router>
        <Routes>
          {devSupabaseAuthRoute}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/*" element={<StudyDeskAppGate />} />
        </Routes>
      </Router>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;