import { Link } from 'react-router-dom';
import StudyDeskFooter from './StudyDeskFooter';

export default function PublicShell({ children }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border bg-[hsl(38,22%,98%)]">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/signin" className="font-lora text-base font-semibold text-foreground hover:text-primary transition-colors">
            StudyDesk
          </Link>
          <Link
            to="/signin"
            className="text-sm font-semibold font-inter text-primary hover:underline"
          >
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto">
        {children}
      </main>

      <footer className="border-t border-border mt-auto">
        <div className="max-w-3xl mx-auto px-6 py-5 flex flex-wrap gap-4 justify-center text-xs text-muted-foreground font-inter">
          <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
          <Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link>
          <Link to="/payments" className="hover:text-foreground transition-colors">Billing</Link>
          <a href="mailto:hello@nfdlogicsystems.co.uk" className="hover:text-foreground transition-colors">Contact</a>
        </div>
        <StudyDeskFooter className="pt-0 pb-5" />
      </footer>
    </div>
  );
}
