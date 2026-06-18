import { useState, useEffect } from 'react';
import { Bell, Download, FileText, Lock, ChevronRight } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/ui/PageHeader';
import StudentAvatar from '@/components/ui/StudentAvatar';
import { Link } from 'react-router-dom';
import { useSupabaseAuth } from '@/lib/useSupabaseAuth';
import { exportStudyDeskData } from '@/api/studydeskSupabase';
import { downloadJsonFile } from '@/lib/downloadJsonFile';
import { downloadHtmlFile } from '@/lib/downloadHtmlFile';
import { buildStudyDeskReportHtml } from '@/lib/buildStudyDeskReportHtml';

export default function Settings() {
  const { isConfigured, user, loading: authLoading, signOut } = useSupabaseAuth();
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);
  const [exportError, setExportError] = useState('');
  const [lastExportJson, setLastExportJson] = useState('');
  const [copyDone, setCopyDone] = useState(false);
  const [reportExporting, setReportExporting] = useState(false);
  const [reportDone, setReportDone] = useState(false);
  const [reportExportError, setReportExportError] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const canUseSupabase = isConfigured && !!user;
  const fullName = user?.user_metadata?.full_name || 'Tutor';
  const email = user?.email || 'Not set';

  useEffect(() => {
    if (!user && !authLoading) {
      setExportDone(false);
      setExportError('');
      setLastExportJson('');
      setCopyDone(false);
      setReportDone(false);
      setReportExportError('');
    }
  }, [user, authLoading]);

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError('');
    setExportDone(false);
    setExportError('');
    setLastExportJson('');
    setCopyDone(false);
    setReportDone(false);
    setReportExportError('');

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
      const json = downloadJsonFile('studydesk-export.json', payload);
      setLastExportJson(json);
      setExportDone(true);
      setCopyDone(false);
      setTimeout(() => setExportDone(false), 8000);
    } catch (error) {
      setExportError(error.message || 'Could not export data.');
    } finally {
      setExporting(false);
    }
  }

  async function handleReportExport() {
    if (!canUseSupabase) return;
    setReportExporting(true);
    setReportDone(false);
    setReportExportError('');
    try {
      const payload = await exportStudyDeskData();
      const html = buildStudyDeskReportHtml({ payload, tutorEmail: email });
      downloadHtmlFile('studydesk-report.html', html);
      setReportDone(true);
      setTimeout(() => setReportDone(false), 8000);
    } catch (error) {
      setReportExportError(error.message || 'Could not create report.');
    } finally {
      setReportExporting(false);
    }
  }

  async function handleCopyExport() {
    if (!lastExportJson) return;
    setCopyDone(false);
    setExportError('');
    try {
      await navigator.clipboard.writeText(lastExportJson);
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 3000);
    } catch {
      setExportError('Could not copy to clipboard. Use the downloaded file instead.');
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
                  Downloads all your StudyDesk records, including archived students, as a backup file
                </p>
              </div>
            </button>
            {exportError && (
              <p className="text-sm text-destructive font-inter p-4">{exportError}</p>
            )}
            {exportDone && (
              <div className="p-4 space-y-2 border-t border-border bg-green-50/50">
                <p className="text-sm text-green-800 font-inter">
                  Downloaded studydesk-export.json
                </p>
                <p className="text-xs text-muted-foreground font-inter">
                  If the file does not open automatically, open it with TextEdit, VS Code, or your browser.
                </p>
              </div>
            )}
            {lastExportJson && canUseSupabase && (
              <div className="p-4 border-t border-border">
                <button
                  type="button"
                  onClick={handleCopyExport}
                  className="text-sm font-medium text-primary font-inter hover:underline"
                >
                  {copyDone ? 'Copied to clipboard ✓' : 'Copy export JSON'}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleReportExport}
              disabled={reportExporting || !canUseSupabase}
              className="w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors text-left disabled:opacity-60"
            >
              <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground font-inter">
                  {!canUseSupabase
                    ? 'Sign in required for report'
                    : reportExporting
                      ? 'Preparing report…'
                      : reportDone
                        ? 'Downloaded ✓'
                        : 'Download readable report'}
                </p>
                <p className="text-xs text-muted-foreground font-inter mt-0.5">
                  Creates a printable StudyDesk summary of your students and sessions, including archived students
                </p>
              </div>
            </button>
            {reportExportError && (
              <p className="text-sm text-destructive font-inter px-4 pb-4">{reportExportError}</p>
            )}
            {reportDone && (
              <div className="px-4 pb-4 space-y-2 border-t border-border bg-green-50/50">
                <p className="text-sm text-green-800 font-inter pt-4">
                  Downloaded studydesk-report.html
                </p>
                <p className="text-xs text-muted-foreground font-inter">
                  Open the file in your browser. Use Print → Save as PDF if you need a PDF copy.
                </p>
              </div>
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