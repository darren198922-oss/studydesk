const colorMap = {
  sage: 'bg-primary/15 text-primary',
  amber: 'bg-accent/20 text-accent-foreground',
  rose: 'bg-rose-100 text-rose-700',
  sky: 'bg-sky-100 text-sky-700',
  violet: 'bg-violet-100 text-violet-700',
  teal: 'bg-teal-100 text-teal-700',
  orange: 'bg-orange-100 text-orange-700',
  default: 'bg-secondary text-secondary-foreground',
};

export default function StudentAvatar({ name, color = 'default', size = 'md' }) {
  const initials = name
    ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  return (
    <div
      className={`${sizeClasses[size]} ${colorMap[color] || colorMap.default} rounded-full flex items-center justify-center font-medium font-inter flex-shrink-0`}
    >
      {initials}
    </div>
  );
}