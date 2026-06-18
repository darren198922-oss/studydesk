import PublicShell from '@/components/layout/PublicShell';
import { Link } from 'react-router-dom';

export default function Payments() {
  return (
    <PublicShell>
      <div className="px-6 md:px-8 pt-8 md:pt-10 pb-5 border-b border-border">
        <h1 className="text-2xl md:text-3xl font-lora font-semibold text-foreground">Billing</h1>
        <p className="text-sm text-muted-foreground font-inter mt-0.5">Early access — no charges active</p>
      </div>

      <div className="px-6 md:px-8 py-7 space-y-5">

        {/* Early access notice */}
        <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl overflow-hidden shadow-sm">
          <div className="h-0.5 bg-primary/30" />
          <div className="p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary font-inter mb-2">Early Access</p>
            <p className="text-base font-lora font-semibold text-foreground mb-1.5">StudyDesk is currently free to use</p>
            <p className="text-sm text-muted-foreground font-inter leading-relaxed">
              StudyDesk is in early access. Billing is not active and you are not charged. All current features are free while early access continues.
            </p>
          </div>
        </div>

        {/* Planned pricing — clearly labelled */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground font-inter mb-3">Planned pricing (not yet active)</p>
          <div className="bg-[hsl(38,22%,98%)] border border-border rounded-xl shadow-sm overflow-hidden divide-y divide-border">
            <PricingRow
              tier="Early Access"
              price="Free"
              note="While testing — all features included"
              current
            />
            <PricingRow
              tier="Basic"
              price="Free"
              note="Up to 5 students — planned"
            />
            <PricingRow
              tier="Solo Tutor"
              price="£5 / month"
              note="Unlimited students and sessions — planned"
            />
            <PricingRow
              tier="Tutor Pro"
              price="£9 / month"
              note="Additional features — planned"
            />
          </div>
          <p className="text-xs text-muted-foreground font-inter mt-3">
            Pricing is indicative and subject to change. No billing will be activated without notice.
          </p>
        </div>

        {/* Footer links */}
        <div className="flex flex-wrap gap-4 pt-2">
          <Link to="/privacy" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Privacy</Link>
          <Link to="/terms" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Terms</Link>
          <a href="mailto:hello@nfdlogicsystems.co.uk" className="text-xs text-muted-foreground font-inter hover:text-foreground transition-colors">Contact</a>
        </div>
      </div>
    </PublicShell>
  );
}

function PricingRow({ tier, price, note, current }) {
  return (
    <div className={`px-4 py-3.5 flex items-center justify-between gap-3 ${current ? 'bg-primary/5' : ''}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-foreground font-inter">{tier}</p>
          {current && (
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold font-inter uppercase tracking-wide">Current</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground font-inter mt-0.5">{note}</p>
      </div>
      <p className="text-sm font-semibold text-foreground font-inter flex-shrink-0">{price}</p>
    </div>
  );
}