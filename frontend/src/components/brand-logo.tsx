/**
 * Logo da TRAMA: o "T" bordado. O link ou botão em volta leva o rótulo acessível.
 * - "lockup" (padrão): o T com o nome TRAMA ao lado.
 * - "wordmark": o T bordado faz a primeira letra, seguido de "RAMA".
 */
export function BrandLogo({ tagline = true, variant = 'lockup' }: { tagline?: boolean; variant?: 'lockup' | 'wordmark' }) {
  if (variant === 'wordmark') {
    return (
      <span className="brand-wordmark">
        <img src="/images/trama-logo-t.png" alt="" width={389} height={512} />
        <span className="brand-wordmark-rest">RAMA</span>
      </span>
    );
  }
  return (
    <span className="brand-lockup">
      <img src="/images/trama-logo-t.png" alt="" width={389} height={512} />
      <span className="brand-lockup-text">
        <span className="brand-lockup-name">TRAMA</span>
        {tagline && <span className="brand-lockup-tagline">Tecendo relações no Agreste</span>}
      </span>
    </span>
  );
}
