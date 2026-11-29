/** Masque à largeur fixe : de petites cases avec un tiret, sans révéler la longueur. */
export function SecretMask({ cells = 8 }: { cells?: number }) {
  return (
    <span className="wasp-secret-mask" aria-label="Valeur masquée">
      {Array.from({ length: cells }, (_, index) => (
        <span key={index} className="wasp-secret-mask-cell" aria-hidden="true">
          –
        </span>
      ))}
    </span>
  )
}
