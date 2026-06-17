import { useState } from 'react';
import { Bell, Download, Lock, ChevronRight } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import PageHeader from '@/components/ui/PageHeader';
import StudentAvatar from '@/components/ui/StudentAvatar';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';

export default function Settings() {
  const { user } = useAuth();
  const [exporting, setExporting] = useState(false);
  const [exportDone, setExportDone] = useState(false);

  async function handleExport() {
    setExporting(true);
    setExportDone(false);
    const [students, sessions] = await Promise.all([
      base44.entities.Student.list(),
      base44.entities.TutorSession.list('-session_date', 200),
    ]);

    const payload = {
      exported_at: new Date().toISOString(),
      note: 'Export generated from TutorTrack. Keep this file somewhere safe.',
      students: students || [],
      sessions: sessions || [],
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tutortrack-export.json';
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    setExportDone(true);
    setTimeout(() => setExportDone(false), 3000);
  }

  return (
    <AppShell>
      <PageHeader title="Settings" />

      <div className="px-6 md:px-8 py-7 max-w-2xl space-y-6">

        {/* Account */}
        <Section title="Account">
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-3">
              <StudentAvatar name={user?.full_name || 'Tutor'} color="sage" size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground font-inter truncate">
                  {user?.full_name || 'Tutor'}
                </p>
                <p className="text-xs text-muted-foreground font-inter truncate mt-0.5">
                  {user?.email || 'Not set'}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-inter mt-3 pt-3 border-t border-border">
              Account details are managed through your login provider.
            </p>
          </div>
        </Section>

        {/* Data & Privacy */}
        <Section title="Data & Privacy">
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden divide-y divide-border">

            {/* Real export */}
            <button
              onClick={handleExport}
              disabled={exporting}
              className="w-full flex items-center gap-3 p-4 hover:bg-secondary transition-colors text-left disabled:opacity-60"
            >
              <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                <Download className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground font-inter">
                  {exporting ? 'Preparing export…' : exportDone ? 'Downloaded ✓' : 'Export my data'}
                </p>
                <p className="text-xs text-muted-foreground font-inter mt-0.5">
                  Downloads students &amp; sessions as tutortrack-export.json to your device
                </p>
              </div>
            </button>

            {/* Privacy link */}
            <Link to="/privacy" className="flex items-center gap-3 p-4 hover:bg-secondary transition-colors">
              <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                <Lock className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground font-inter">Privacy policy</p>
                <p className="text-xs text-muted-foreground font-inter mt-0.5">How TutorTrack handles your data</p>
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
        </div>

        <p className="text-center text-xs text-muted-foreground font-inter pb-2">
          TutorTrack · Built for independent tutors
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