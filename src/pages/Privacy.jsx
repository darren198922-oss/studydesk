import PublicShell from '@/components/layout/PublicShell';
import { Link } from 'react-router-dom';

export default function Privacy() {
  return (
    <PublicShell>
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-5 border-b border-border">
        <Link to="/signin" className="inline-flex items-center gap-1.5 text-muted-foreground text-sm font-inter mb-4 hover:text-foreground transition-colors">
          ← Back to sign in
        </Link>
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground font-inter mt-0.5">Last updated: June 2026</p>
      </div>
      <div className="px-6 md:px-8 py-8 max-w-2xl space-y-6">
        <Section title="What StudyDesk is">
          <p>StudyDesk is a tutor admin support tool. It helps independent tutors record session notes, track students, and manage simple admin. It is not a safeguarding system, a legal compliance platform, or an official educational records service. The tutor remains responsible for their own professional duties.</p>
        </Section>
        <Section title="What data we store">
          <p>StudyDesk stores only the information you enter: student names, subject details, session notes, homework records, and progress notes. We do not share your data with third parties. We do not sell data.</p>
        </Section>
        <Section title="Student and child data">
          <p>StudyDesk may be used to store notes relating to young people. Tutors are responsible for ensuring they have appropriate permission to store such records. Avoid storing unnecessary sensitive personal data. StudyDesk is not a safeguarding or child protection system.</p>
        </Section>
        <Section title="Data ownership">
          <p>You own your data. Your student and session records are visible only to you (the account holder). StudyDesk does not expose your records to other users.</p>
        </Section>
        <Section title="Data retention">
          <p>Your data is retained while your account is active. You may delete records at any time from within the app.</p>
        </Section>
        <Section title="Contact">
          <p>Questions about your data: <a href="mailto:hello@nfdlogicsystems.co.uk" className="text-primary underline">hello@nfdlogicsystems.co.uk</a></p>
        </Section>
        <Section title="Ownership">
          <p>StudyDesk is owned and operated by NFD Logic Systems.</p>
        </Section>
        <div className="text-xs text-muted-foreground font-inter pt-4 border-t border-border">
          StudyDesk does not replace safeguarding, legal, or professional responsibilities. The tutor remains responsible for their own records and professional conduct.
        </div>
      </div>
    </PublicShell>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h2 className="text-base font-lora font-semibold text-foreground mb-2">{title}</h2>
      <div className="text-sm text-foreground font-inter leading-relaxed">{children}</div>
    </div>
  );
}