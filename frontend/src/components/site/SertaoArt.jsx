const flowers = [10, 70, 130, 190, 250, 310, 370];

export default function SertaoArt() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative w-full bg-site-canvas">
      <svg
        viewBox="0 0 700 300"
        preserveAspectRatio="xMidYMax meet"
        className="block h-auto w-full"
      >
        <g transform="translate(566 82)">
          {Array.from({ length: 13 }, (_, i) => -90 + i * 15).map((a) => {
            const rad = (a * Math.PI) / 180;
            const long = a % 30 === 0;
            return (
              <line
                key={a}
                x1={Math.cos(rad) * 48}
                y1={Math.sin(rad) * 48}
                x2={Math.cos(rad) * (long ? 72 : 62)}
                y2={Math.sin(rad) * (long ? 72 : 62)}
                stroke="#E8895A"
                strokeWidth="5"
                strokeLinecap="round"
              />
            );
          })}
          <circle r="38" fill="#E8895A" />
        </g>

        <g fill="none" stroke="#7B7E52" strokeWidth="3" strokeLinecap="round">
          <path d="M296 66 q10 -9 20 0 q10 -9 20 0" />
          <path d="M356 100 q8 -7 16 0 q8 -7 16 0" />
        </g>

        <path d="M0 238 C110 192 240 178 360 168 S600 132 700 120 V300 H0Z" fill="#F4DCC4" />
        <path d="M180 300 C280 228 380 210 480 216 S640 198 700 192 V300Z" fill="#B9AE7E" />
        <path d="M330 300 C420 234 520 222 620 230 S690 222 700 220 V300Z" fill="#6E7348" />

        <g transform="translate(198 152)" fill="#4F5535">
          <path d="M16 140 V18 c0-12 18-12 18 0 v122 z" />
          <path d="M34 74 h12 c6 0 9-3 9-8 V40 c0-10 16-10 16 0 v28 c0 16-10 22-24 22 h-13 z" />
          <path d="M16 92 h-11 c-13 0-21-7-21-21 V54 c0-10 16-10 16 0 v17 c0 5 3 8 9 8 h7 z" />
        </g>

        <g
          transform="translate(452 150)"
          stroke="#5B6238"
          strokeWidth="2.5"
          fill="#FFF8EF"
          strokeLinejoin="round"
        >
          <path d="M34 120 V40 l26-22 26 22 v80 z" />
          <path d="M60 14 V0 M52 7 h16" fill="none" />
          <path d="M-34 120 V66 h68 v54 z" />
          <path d="M-40 68 l6-12 h68 l6 12" fill="#E9E1CF" />
          <path d="M50 120 v-22 a10 10 0 0 1 20 0 v22" fill="#5B6238" />
          <rect x="52" y="52" width="16" height="20" rx="8" fill="#5B6238" />
        </g>

        <g transform="translate(24 252) rotate(-4)">
          <rect width="420" height="40" rx="4" fill="#F7D9BF" />
          <path d="M0 6 H420 M0 34 H420" stroke="#E8895A" strokeWidth="1.6" strokeDasharray="5 5" />
          {flowers.map((x, i) => (
            <g key={x} transform={`translate(${x + 26} 20)`}>
              {[0, 60, 120, 180, 240, 300].map((r) => (
                <ellipse
                  key={r}
                  cx="0"
                  cy="-7"
                  rx="3.4"
                  ry="7"
                  transform={`rotate(${r})`}
                  fill={i % 2 ? "#D9693A" : "#E8895A"}
                />
              ))}
              <circle r="3" fill="#F4B63E" />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}