export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-muted-foreground">
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </span>
      )}
      <p className="mt-4 font-heading text-[16px] font-semibold text-foreground">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}