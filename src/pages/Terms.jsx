import PublicShell from '@/components/layout/PublicShell';
import { Link } from 'react-router-dom';

export default function Terms() {
  return (
    <PublicShell>
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-5 border-b border-border">
        <Link to="/signin" className="inline-flex items-center gap-1.5 text-muted-foreground text-sm font-inter mb-4 hover:text-foreground transition-colors">
          ← Back to sign in
        </Link>
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground">Terms of Use</h1>
        <p className="text-sm text-muted-foreground font-inter mt-0.5">Last updated: June 2026</p>
      </div>
      <div className="px-6 md:px-8 py-8 max-w-2xl space-y-6">
        <Section title="What StudyDesk provides">
          <p>StudyDesk provides a digital tool for tutors to record session notes, student details, and simple admin records. It is a practical support tool only. It does not provide safeguarding advice, legal advice, educational assessment, or official academic records.</p>
        </Section>
        <Section title="Your responsibilities">
          <p>You are responsible for the accuracy and appropriateness of the data you store. You are responsible for your own safeguarding, legal, and professional duties as a tutor. StudyDesk does not make any guarantees about student progress or educational outcomes.</p>
        </Section>
        <Section title="Acceptable use">
          <p>StudyDesk is intended for use by independent tutors and small tutoring businesses. Do not store unnecessary sensitive personal data. Do not use StudyDesk to make or record professional safeguarding decisions.</p>
        </Section>
        <Section title="No guarantees">
          <p>StudyDesk does not guarantee improvements in student grades, exam results, or educational outcomes. Records stored in StudyDesk do not constitute official educational or legal documents.</p>
        </Section>
        <Section title="Contact">
          <p>Questions or concerns: <a href="mailto:hello@nfdlogicsystems.co.uk" className="text-primary underline">hello@nfdlogicsystems.co.uk</a></p>
        </Section>
        <Section title="Ownership">
          <p>StudyDesk is owned and operated by NFD Logic Systems.</p>
        </Section>
        <div className="text-xs text-muted-foreground font-inter pt-4 border-t border-border">
          StudyDesk is a tutor admin support tool. It does not replace safeguarding, legal, or professional responsibilities.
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