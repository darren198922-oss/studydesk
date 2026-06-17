const statusConfig = {
  paid: { label: 'Paid', classes: 'bg-primary/10 text-primary' },
  unpaid: { label: 'Unpaid', classes: 'bg-accent/20 text-amber-700' },
  overdue: { label: 'Overdue', classes: 'bg-destructive/10 text-destructive' },
};

export default function PaymentStatusBadge({ status }) {
  const config = statusConfig[status] || statusConfig.unpaid;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium font-inter ${config.classes}`}>
      {config.label}
    </span>
  );
}