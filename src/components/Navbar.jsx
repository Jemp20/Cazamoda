import { useEffect, useState } from 'react'
import styles from './Navbar.module.css'

const whatsappUrl = 'https://wa.me/573001281861?text=Hola%20Cazamoda!%20Estoy%20interesado%20en%20sus%20prendas%20y%20arreglos.%20¿Podrían%20darme%20más%20información?'

const links = [
  { href: '/#nosotros', label: 'Nosotros'  },
  { href: '/#catalogo', label: 'Catálogo'  },
  { href: '/#arreglos', label: 'Arreglos'  },
  { href: '/#galeria',  label: 'Galería'   },
  { href: '/#clientes', label: 'Clientes'  },
  { href: '/#contacto', label: 'Contacto'  },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = event => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <nav className={styles.nav} aria-label="Navegación principal">
      <a href="/#inicio" className={styles.logo} onClick={() => setMenuOpen(false)}>
        <img src="/Logo.png.jpeg" alt="Cazamoda logo" className={styles.logoImg} />
      </a>
      <button
        type="button"
        className={`${styles.menuButton} ${menuOpen ? styles.menuButtonOpen : ''}`}
        aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen(open => !open)}
      >
        <span className={styles.menuBar} />
        <span className={styles.menuBar} />
        <span className={styles.menuBar} />
      </button>
      <ul
        id="primary-navigation"
        className={`${styles.links} ${menuOpen ? styles.linksOpen : ''}`}
      >
        {links.map(l => (
          <li key={l.href} onClick={() => setMenuOpen(false)}>
            <a href={l.href}>{l.label}</a>
          </li>
        ))}
        <li className={styles.mobileCtaItem}>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </li>
      </ul>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.cta}
      >
        WhatsApp
      </a>
    </nav>
  )
}
