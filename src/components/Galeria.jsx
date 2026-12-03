import { useEffect, useState } from 'react'
import { useReveal } from '../hooks/useReveal'
import styles from './Galeria.module.css'

const photos = [
  { src: 'Foto3.jpg', phrase: 'Tu estilo merece una prenda hecha para ti.' },
  { src: 'Foto20.jpg', phrase: 'Detalles que hacen única cada prenda.' },
  { src: 'Foto1.jpeg', phrase: 'Elegancia y comodidad, en armonía.' },
  { src: 'FotoM.jpeg', phrase: 'Viste con la seguridad de ser tú.' },
  { src: 'Foto9.jpeg', phrase: 'Un diseño que refleja tu esencia.' },
  { src: 'Foto6.jpeg', phrase: 'Cada look empieza con una buena idea.' },
  { src: 'Foto8.jpeg', phrase: 'Confección pensada para acompañarte.' },
  { src: 'FotoL.jpeg', phrase: 'Dale forma a eso que imaginas.' },
]

export default function Galeria() {
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [photoAspectRatio, setPhotoAspectRatio] = useState(0.75)
  const gridRef = useReveal()

  const openPhoto = photo => {
    setPhotoAspectRatio(0.75)
    setSelectedPhoto(photo)
  }

  useEffect(() => {
    if (!selectedPhoto) return

    const handleKeyDown = event => {
      if (event.key === 'Escape') setSelectedPhoto(null)
    }
    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedPhoto])

  return (
    <section id="galeria" className={styles.section}>
      <div className={styles.header}>
        <span className={styles.tag}>Nuestro trabajo</span>
        <h2 className={styles.title}>Galería de <em>Inspiración</em></h2>
        <span className={styles.line} />
      </div>

      <div ref={gridRef} className={`${styles.masonry} reveal`}>
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            type="button"
            className={styles.item}
            onClick={() => openPhoto(photo)}
            aria-label={`Ver inspiración: ${photo.phrase}`}
          >
            <img
              src={`/${photo.src}`}
              alt={`Prenda confeccionada en Cazamoda, trabajo ${index + 1} de la galería`}
              loading="lazy"
              decoding="async"
            />
            <span className={styles.hover} aria-hidden="true">
              <span>Ver inspiración <span aria-hidden="true">↗</span></span>
            </span>
          </button>
        ))}
      </div>

      {selectedPhoto && (
        <div className={styles.modalBackdrop} onClick={() => setSelectedPhoto(null)}>
          <div
            className={styles.modal}
            style={{ '--photo-aspect-ratio': photoAspectRatio }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-phrase"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.modalClose}
              onClick={() => setSelectedPhoto(null)}
              aria-label="Cerrar imagen"
              autoFocus
            >
              ×
            </button>
            <div className={styles.modalImage}>
              <img
                src={`/${selectedPhoto.src}`}
                alt="Prenda confeccionada en Cazamoda"
                onLoad={event => {
                  const image = event.currentTarget
                  setPhotoAspectRatio(image.naturalWidth / image.naturalHeight)
                }}
              />
            </div>
            <div className={styles.modalInfo}>
              <span className={styles.modalTag}>Inspiración Cazamoda</span>
              <span className={styles.modalLine} />
              <h3 id="gallery-phrase" className={styles.modalPhrase}>
                {selectedPhoto.phrase}
              </h3>
              <p className={styles.modalPrompt}>¿Tienes una idea para tu próxima prenda?</p>
              <a
                href="#contacto"
                className={styles.modalCta}
                onClick={() => setSelectedPhoto(null)}
              >
                Hablemos de tu idea <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
