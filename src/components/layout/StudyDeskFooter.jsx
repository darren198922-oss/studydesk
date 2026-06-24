export default function StudyDeskFooter({ className = '' }) {
  return (
    <footer className={`text-center px-6 py-4 ${className}`}>
      <p className="text-[10px] text-muted-foreground font-inter">
        © 2026 NFD Logic Systems. All rights reserved.
      </p>
      <p className="text-[10px] text-muted-foreground/80 font-inter mt-1">
        Built and maintained by NFD Logic Systems.
      </p>
    </footer>
  );
}
