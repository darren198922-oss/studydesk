import { useState, useEffect } from 'react';
import { Bell, Download, Lock, ChevronRight } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/ui/PageHeader';
import StudentAvatar from '@/components/ui/StudentAvatar';
import { Link } from 'react-router-dom';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import { exportStudyDeskData } from '@/api/studydeskSupabase';

export default function Settings() {
  const { isConfigured, user, loading: authLoading, signOut } = useSupabaseAuth();
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [exportError, setExportError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const canUseSupabase = isConfigured && !!user;
  const fullName = user?.user_metadata?.full_name || 'Tutor';
  const email = user?.email || 'Not set';

  useEffect(() => {
    if (!user && !authLoading) {
      setExportDone(false);
      setExportError('');
    }
  }, [user, authLoading]);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError('');
    setExportDone(false);
    setExportError('');

    const { error } = await signOut();
    setSigningOut(false);

    if (error) {
      setSignOutError(error.message || 'Could not sign out.');
    }
  }

  async function handleExport() {
    if (!canUseSupabase) return;
    setExporting(true);
    setExportDone(false);
    setExportError('');
    try {
      const payload = await exportStudyDeskData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'studydesk-export.json';
      a.click();
      URL.revokeObjectURL(url);
      setExportDone(true);
      setTimeout(() => setExportDone(false), 3000);
    } catch (error) {
      setExportError(error.message || 'Could not export data.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <AppShell>
      <PageHeader title="Settings" />

      <div className="px-6 md:px-8 py-7 max-w-2xl space-y-6">
        {!authLoading && (!isConfigured || !user) && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <p className="text-sm text-amber-900 font-inter">
              {!isConfigured
                ? 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your local .env file.'
                : (
                  <>
                    Sign in on{' '}
                    <Link to="/signin" className="underline font-medium">
                      /signin
                    </Link>{' '}
                    to continue.
                  </>
                )}
            </p>
          </div>
        )}

        {/* Account */}
        <Section title="Account">
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm p-4">
            {canUseSupabase ? (
              <>
                <div className="flex items-center gap-3">
                  <StudentAvatar name={fullName} color="sage" size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground font-inter truncate">
                      {fullName}
                    </p>
                    <p className="text-xs text-muted-foreground font-inter truncate mt-0.5">
                      {email}
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground font-inter">
                    Signed in with Supabase
                  </p>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="shrink-0 px-3 py-1.5 text-xs font-semibold font-inter text-foreground border border-border rounded-lg hover:bg-secondary transition-colors disabled:opacity-50"
                  >
                    {signingOut ? 'Signing out…' : 'Sign out'}
                  </button>
                </div>
                {signOutError && (
                  <p className="text-xs text-destructive font-inter mt-2">{signOutError}</p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground font-inter">
                Sign in with Supabase to view your account details.
              </p>
            )}
            {canUseSupabase ? null : (
            <p className="text-xs text-muted-foreground font-inter mt-3 pt-3 border-t border-border">
              Account details are managed through your login provider.
            </p>
            )}
          </div>
        </Section>

        {/* Data & Privacy */}
        <Section title="Data & Privacy">
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden divide-y divide-border">

            {/* Real export */}
            <button
              onClick={handleExport}
              disabled={exporting || !canUseSupabase}
              className="w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors text-left disabled:opacity-60"
            >
              <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                <Download className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground font-inter">
                  {!canUseSupabase
                    ? 'Sign in required for export'
                    : exporting
                      ? 'Preparing export…'
                      : exportDone
                        ? 'Downloaded ✓'
                        : 'Export my data'}
                </p>
                <p className="text-xs text-muted-foreground font-inter mt-0.5">
                  Downloads students &amp; sessions as studydesk-export.json to your device
                </p>
              </div>
            </button>
            {exportError && (
              <p className="text-sm text-destructive font-inter p-4">{exportError}</p>
            )}

            {/* Privacy link */}
            <Link to="/privacy" className="flex items-center gap-3 p-4 hover:bg-secondary transition-colors">
              <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground font-inter">Privacy policy</p>
                <p className="text-xs text-muted-foreground font-inter mt-0.5">How StudyDesk handles your data</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            </Link>
          </div>
        </Section>

        {/* Reminders — coming soon, honest */}
        <Section title="Reminders">
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground font-inter">Session reminders</p>
                  <p className="text-xs text-muted-foreground font-inter mt-0.5">Coming soon — not yet active</p>
                </div>
              </div>
              <span className="text-[10px] bg-secondary text-muted-foreground px-2.5 py-1 rounded-full font-inter font-semibold uppercase tracking-wide">
                Soon
              </span>
            </div>
          </div>
        </Section>

        {/* Footer links */}
        <div className="flex flex-wrap gap-4 pt-2 border-t border-border">
          <Link to="/privacy" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Privacy</Link>
          <Link to="/terms" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Terms</Link>
          <Link to="/payments" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Billing</Link>
          <a href="mailto:hello@nfdlogicsystems.co.uk" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Contact</a>
        </div>

        <p className="text-center text-xs text-muted-foreground font-inter pb-2">
          StudyDesk · Built for independent tutors
        </p>
      </div>
    </AppShell>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-2.5">
        {title}
      </p>
      {children}
    </div>
  );
}