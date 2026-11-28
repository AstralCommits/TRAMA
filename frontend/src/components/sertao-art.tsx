/** Ilustrações decorativas do sertão usadas no painel. São só enfeite: ficam escondidas dos leitores de tela. */

function CactusShape({ x, y, scale = 1, color }: { x: number; y: number; scale?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={color}>
      <rect x="-6" y="-58" width="12" height="58" rx="6" />
      <path d="M-6 -26h-9a6 6 0 0 1-6-6v-14a5 5 0 0 1 10 0v10h5z" />
      <path d="M6 -34h9a6 6 0 0 0 6-6v-10a5 5 0 0 0-10 0v6H6z" />
    </g>
  );
}

/** Faixa de serras e cactos, para o topo e o rodapé das telas. */
export function SertaoBand({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1200 120" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
      <path d="M0 120V78c90-22 170-30 260-14s170 18 250-6 170-40 270-20 180 34 260 18 120-26 160-24v88z" fill="#f6e0c8" />
      <path d="M0 120V96c110-16 210-10 310 2s190 6 280-12 200-22 300-4 210 14 310-6v44z" fill="#efcfac" />
      <path d="M420 120c80-26 180-34 290-20s200 8 280-6 150-12 210 0v26z" fill="#e7bb8f" />
      <CactusShape x={905} y={104} scale={0.9} color="#8d9a5b" />
      <CactusShape x={1010} y={100} scale={1.25} color="#7d8a4c" />
      <CactusShape x={1120} y={108} scale={0.7} color="#97a466" />
      <circle cx="1060" cy="34" r="16" fill="#f3c27a" opacity=".55" />
    </svg>
  );
}

/** Um cacto sozinho, para cards. */
export function CactusArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-30 -66 60 72" aria-hidden="true" focusable="false">
      <ellipse cx="0" cy="2" rx="24" ry="4" fill="#efd4b4" />
      <CactusShape x={0} y={0} color="#7d8a4c" />
    </svg>
  );
}
