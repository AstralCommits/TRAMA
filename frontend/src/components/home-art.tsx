/** Ilustrações da página inicial, desenhadas em SVG. São decorativas: ficam escondidas dos leitores de tela. */

const RED = '#c2502a';
const YELLOW = '#f2b632';
const CREAM = '#fff6ea';

/** Florzinha de seis pétalas, contorno vermelho (motivo de chita). */
export function Flower({ x = 0, y = 0, r = 12, color = RED, fill = 'none' }: { x?: number; y?: number; r?: number; color?: string; fill?: string }) {
  const petals = Array.from({ length: 6 }, (_, index) => {
    const angle = (index * Math.PI) / 3;
    return <ellipse key={index} cx={x + Math.cos(angle) * r * 0.62} cy={y + Math.sin(angle) * r * 0.62} rx={r * 0.38} ry={r * 0.38} fill={fill} stroke={color} strokeWidth={r / 7} />;
  });
  return <g>{petals}<circle cx={x} cy={y} r={r * 0.26} fill={YELLOW} stroke={color} strokeWidth={r / 9} /></g>;
}

function FlowerSvg({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-16 -16 32 32" aria-hidden="true" focusable="false"><Flower r={12} /></svg>
  );
}
export { FlowerSvg };

/** Agulha com linha, para o destaque costurado do título. */
export function NeedleThread({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 90 120" aria-hidden="true" focusable="false">
      <path d="M4 10c18 2 34 10 44 24" fill="none" stroke={RED} strokeWidth="2.5" strokeLinecap="round" />
      <g transform="rotate(32 52 40)">
        <rect x="49" y="30" width="6" height="88" rx="3" fill="#9a9a9a" />
        <path d="M49 112l3 8 3-8z" fill="#9a9a9a" />
        <rect x="50.5" y="34" width="3" height="10" rx="1.5" fill={CREAM} />
      </g>
    </svg>
  );
}

/** Igrejinha e casario em traço vermelho. */
export function VillageLine({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 170" aria-hidden="true" focusable="false">
      <g fill="none" stroke={RED} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 160c60-30 120-40 180-30s80 20 116 6" />
        <path d="M150 10v14M144 16h12" />
        <path d="M132 64l18-36 18 36" />
        <path d="M134 64v76h32V64" />
        <path d="M144 140v-22a6 6 0 0 1 12 0v22" />
        <rect x="145" y="78" width="10" height="14" rx="5" />
        <path d="M80 140V104l26-22 26 22" />
        <path d="M80 104h52M94 140v-18h12v18" />
        <rect x="112" y="112" width="10" height="10" />
        <path d="M168 140v-34l32-20 34 20v34" />
        <path d="M168 106h66M186 140v-16h12v16" />
        <rect x="208" y="114" width="12" height="10" />
        <rect x="222" y="114" width="0.1" height="0.1" />
        <path d="M234 140v-22l24-14 24 14v22" />
        <rect x="250" y="122" width="10" height="10" />
      </g>
    </svg>
  );
}

/** Linha tracejada ondulada com flores, para separar as faixas. */
export function StitchWave({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="M0 50c120-40 220 30 340 10s200-50 320-20 220 50 340 10 150-30 200-20" fill="none" stroke={RED} strokeWidth="2.5" strokeDasharray="10 9" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
