export default function TrendSpark({ series = [], tone = "up", height = 34 }) {
  if (!series.length) return null;
  const max = Math.max(...series);
  const min = Math.min(...series);
  const span = max - min || 1;
  const points = series
    .map((value, index) => {
      const x = (index / (series.length - 1 || 1)) * 100;
      const y = height - ((value - min) / span) * (height - 6) - 3;
      return `${x},${y}`;
    })
    .join(" ");
  const color = tone === "up" ? "hsl(var(--success))" : tone === "down" ? "hsl(var(--destructive))" : "hsl(var(--gold))";
  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="h-8 w-full" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}