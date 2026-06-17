import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Calendar, CreditCard, Settings, PenLine, BookOpen } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/students', icon: Users, label: 'Students' },
  { path: '/schedule', icon: Calendar, label: 'Sessions' },
  { path: '/payments', icon: CreditCard, label: 'Billing' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function DesktopSidebar() {
  const location = useLocation();

  return (
    <aside className="hidden md:flex flex-col w-56 min-h-screen bg-[hsl(38,22%,96%)] border-r border-border flex-shrink-0">
      {/* Brand mark */}
      <div className="px-5 pt-8 pb-6">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-7 h-7 bg-primary rounded-md flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <h1 className="font-lora text-base font-semibold text-foreground tracking-tight">TutorTrack</h1>
        </div>
        <p className="text-[11px] text-muted-foreground font-inter ml-9 leading-none">Tutor admin tool</p>
      </div>

      {/* Divider rule */}
      <div className="mx-5 h-px bg-border mb-3" />

      {/* Nav — planner index style */}
      <nav className="flex-1 px-3 py-1 space-y-px">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary-foreground/40 rounded-r-full" />
              )}
              <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'}`} />
              <span className={`text-sm font-inter font-medium ${isActive ? 'text-primary-foreground' : ''}`}>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Log Session CTA */}
      <div className="px-4 pb-7">
        <div className="h-px bg-border mb-4" />
        <Link
          to="/log-session"
          className="flex items-center justify-center gap-2.5 w-full px-4 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold font-inter hover:bg-primary/90 transition-all shadow-sm shadow-primary/20 active:scale-[0.98]"
        >
          <PenLine className="w-4 h-4 flex-shrink-0" />
          Log a Session
        </Link>
        <p className="text-center text-[10px] text-muted-foreground font-inter mt-2.5">
          Record notes after every lesson
        </p>
      </div>
    </aside>
  );
}