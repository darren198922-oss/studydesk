const confidenceConfig = {
  low: { label: 'Low', classes: 'bg-destructive/10 text-destructive' },
  growing: { label: 'Growing', classes: 'bg-accent/20 text-amber-700' },
  solid: { label: 'Solid', classes: 'bg-primary/10 text-primary' },
  strong: { label: 'Strong', classes: 'bg-emerald-50 text-emerald-700' },
};

export default function ConfidenceBadge({ level }) {
  const config = confidenceConfig[level] || confidenceConfig.growing;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium font-inter ${config.classes}`}>
      {config.label}
    </span>
  );
}