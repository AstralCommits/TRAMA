export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold leading-tight text-foreground">
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-muted-foreground">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}