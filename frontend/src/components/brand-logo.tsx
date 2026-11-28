/** Logo da TRAMA: o "T" bordado com o nome ao lado. O link ou botão em volta leva o rótulo acessível. */
export function BrandLogo({ tagline = true }: { tagline?: boolean }) {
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
