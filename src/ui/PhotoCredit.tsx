import type { Photo } from '../content/photos'

interface Props {
  photo: Photo
  /** Erst nach dem Prüfen verlinken: Der Dateiname auf Commons verrät oft die Lösung. */
  showSource: boolean
}

/** Urheber und Lizenz eines Fotos (Pflicht bei Creative-Commons-Lizenzen). */
export function PhotoCredit({ photo, showSource }: Props) {
  return (
    <p className="photo-credit">
      Foto: {photo.author} ({photo.license})
      {showSource && (
        <>
          {' '}
          <a href={photo.page} target="_blank" rel="noreferrer">
            Quelle
          </a>
        </>
      )}
    </p>
  )
}
