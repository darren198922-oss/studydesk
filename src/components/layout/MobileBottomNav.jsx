import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Calendar, CreditCard, Settings } from 'lucide-react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/students', icon: Users, label: 'Students' },
  { path: '/schedule', icon: Calendar, label: 'Sessions' },
  { path: '/payments', icon: CreditCard, label: 'Billing' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export default function MobileBottomNav() {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[hsl(38,22%,98%)] border-t border-border z-40 safe-area-bottom">
      <div className="flex items-center justify-around px-1 pt-2 pb-3">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors min-w-[48px] ${
                isActive ? '' : ''
              }`}
            >
              <div className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${
                isActive ? 'bg-primary' : ''
              }`}>
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
              </div>
              <span className={`text-[10px] font-inter font-medium transition-colors leading-none ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}