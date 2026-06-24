import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';
import DesktopSidebar from './DesktopSidebar';
import MobileBottomNav from './MobileBottomNav';
import StudyDeskFooter from './StudyDeskFooter';

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <DesktopSidebar />

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <main className="flex-1 pb-24 md:pb-8 overflow-y-auto flex flex-col">
          <div className="flex-1">
            {children}
          </div>
          <StudyDeskFooter className="md:px-8" />
        </main>
      </div>

      {/* Mobile FAB */}
      <Link
        to="/log-session"
        className="md:hidden fixed bottom-20 right-4 z-50 flex items-center gap-2 bg-primary text-primary-foreground px-4 py-3 rounded-full shadow-lg shadow-primary/20 active:scale-95 transition-transform"
      >
        <PenLine className="w-4 h-4" />
        <span className="text-sm font-medium font-inter">Log Session</span>
      </Link>

      {/* Mobile bottom nav */}
      <MobileBottomNav />
    </div>
  );
}