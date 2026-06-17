export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="px-6 md:px-8 pt-8 md:pt-10 pb-5 border-b border-border flex items-end justify-between">
      <div>
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-sm text-muted-foreground font-inter mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}