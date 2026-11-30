const TONES = {
  danger: "bg-destructive/10 text-destructive border-destructive/20",
  warning: "bg-gold-soft text-[#7A5A16] border-gold/30",
  success: "bg-success/10 text-success border-success/20",
  neutral: "bg-secondary text-muted-foreground border-border",
  info: "bg-accent-soft text-accent border-accent/20",
};

export default function StatusPill({ tone = "neutral", children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${TONES[tone] || TONES.neutral}`}>
      {children}
    </span>
  );
}