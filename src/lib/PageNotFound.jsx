import { Link, useLocation } from 'react-router-dom';

export default function PageNotFound() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-background">
      <div className="max-w-md w-full bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm p-6 text-center space-y-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter">404</p>
        <h1 className="text-2xl font-lora font-semibold text-foreground">Page not found</h1>
        <p className="text-sm text-muted-foreground font-inter">
          We could not find <span className="font-medium text-foreground">{location.pathname}</span>.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link to="/" className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold font-inter hover:bg-primary/90 transition-colors">
            Go to Dashboard
          </Link>
          <Link to="/students" className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-sm font-medium font-inter hover:bg-border transition-colors">
            Go to Students
          </Link>
        </div>
      </div>
    </div>
  );
}