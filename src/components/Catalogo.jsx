import { useState, useEffect, useCallback } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useProductos } from '../context/ProductosContext'
import styles from './Catalogo.module.css'

const WHATSAPP_NUMBER = '573001281861'

const filtersHombre      = ['Todo', 'Camisas', 'Jeans', 'Chaquetas', 'Conjuntos', 'Camisa', 'Pantalón', 'Bermuda', 'Camisetas', 'Polo', 'Saco']
const filtersMujer       = ['Todo', 'Blusas', 'Shorts', 'Vestidos', 'Camisas', 'Pantalón', 'Camisa', 'Falda', 'Short', 'Vestido', 'Enterizo']
const filtersCorporativo = ['Todo', 'Administrativo', 'Operativo e Industrial', 'Hospitalarios', 'Hostelería', 'Servicio General', 'Promo Colegiales']

function ProductCard({ p, onClick }) {
  const hasColors = p.colores && p.colores.length > 0
  const [colorIdx, setColorIdx] = useState(0)
  const imgActual = hasColors ? p.colores[colorIdx].img : p.img
  const colorActual = hasColors ? p.colores[colorIdx] : null

  const handleSwatchClick = (e, i) => {
    e.stopPropagation()
    setColorIdx(i)
  }

  return (
    <article className={styles.card}>
      <div className={styles.imgWrap}>
        <button
          type="button"
          className={styles.cardImageButton}
          aria-label={`Ver detalles de ${p.name}`}
          onClick={() => onClick(p, colorIdx)}
        >
          <img src={imgActual} alt="" loading="lazy" decoding="async" />
          <div className={styles.overlay}>
            <span className={styles.viewAction}>Ver prenda <span aria-hidden="true">↗</span></span>
          </div>
        </button>
        {p.tag && <span className={styles.cardTag}>{p.tag}</span>}
        {hasColors && (
          <div className={styles.cardSwatches}>
            {p.colores.map((c, i) => (
              <button
                key={i}
                title={c.nombre}
                className={`${styles.cardSwatch} ${colorIdx === i ? styles.cardSwatchActive : ''}`}
                style={{ background: c.hex, border: c.hex === '#FFFFFF' ? '1px solid rgba(0,0,0,0.2)' : 'none' }}
                onClick={(e) => handleSwatchClick(e, i)}
              />
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        className={styles.cardInfo}
        aria-label={`Ver detalles de ${p.name}`}
        onClick={() => onClick(p, colorIdx)}
      >
        <span className={styles.cardCategory}>{p.category}</span>
        <span className={styles.cardName}>{p.name}</span>
        {colorActual && <span className={styles.cardColorName}>{colorActual.nombre}</span>}
        {p.precioMin && (
          <span className={styles.cardInfoPrice}>
            <span>Desde</span> ${Number(p.precioMin).toLocaleString('es-CO')}
          </span>
        )}
      </button>
    </article>
  )
}

export default function Catalogo() {
  const { productos } = useProductos()
  const [genero, setGenero]               = useState('Hombre')
  const [active, setActive]               = useState('Todo')
  const [modalOpen, setModalOpen]         = useState(false)
  const [modalIndex, setModalIndex]       = useState(0)
  const [modalItems, setModalItems]       = useState([])
  const [modalColorIdx, setModalColorIdx] = useState(0)
  const [modalImageRatio, setModalImageRatio] = useState(0.75)
  const [pedidoPorColor, setPedidoPorColor] = useState({})
  const [formOpen, setFormOpen]           = useState(false)
  const [formError, setFormError]         = useState(false)
  const [tallaError, setTallaError]       = useState(false)
  const [loading, setLoading]             = useState(false)

  const [datos, setDatos] = useState({
    nombre: '', telefono: '', cedula: '', prenda: '', precio: '', direccion: ''
  })

  const headerRef = useReveal()
  const gridRef   = useReveal()

  const isCorporativo = genero === 'Corporativo'

  const filters = genero === 'Hombre'
    ? filtersHombre
    : genero === 'Mujer'
    ? filtersMujer
    : filtersCorporativo

  const cambiarGenero = (g) => { setGenero(g); setActive('Todo') }

  const disponibles = productos.filter(p => p.disponible && (p.genero === genero || !p.genero))
  const visible = active === 'Todo'
    ? disponibles
    : disponibles.filter(p => p.category === active)

  const openModal = (product, colorIdx = 0) => {
    const items = visible.length > 1 ? visible : disponibles
    const idx = items.findIndex(p => p.id === product.id)
    setModalItems(items)
    setModalIndex(idx)
    setModalColorIdx(colorIdx)
    setModalImageRatio(0.75)
    setPedidoPorColor({})
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setFormOpen(false)
    setFormError(false)
    setTallaError(false)
    setLoading(false)
    setPedidoPorColor({})
  }

  const prev = useCallback(() => {
    setModalIndex(i => (i - 1 + modalItems.length) % modalItems.length)
    setModalColorIdx(0)
    setModalImageRatio(0.75)
    setPedidoPorColor({})
    setTallaError(false)
    setFormOpen(false)
    setFormError(false)
    setLoading(false)
  }, [modalItems.length])

  const next = useCallback(() => {
    setModalIndex(i => (i + 1) % modalItems.length)
    setModalColorIdx(0)
    setModalImageRatio(0.75)
    setPedidoPorColor({})
    setTallaError(false)
    setFormOpen(false)
    setFormError(false)
    setLoading(false)
  }, [modalItems.length])

  useEffect(() => {
    if (!modalOpen) return
    const handler = (e) => {
      if (e.key === 'Escape')     closeModal()
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [modalOpen, prev, next])

  useEffect(() => {
    document.body.style.overflow = modalOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [modalOpen])

  const current          = modalItems[modalIndex]
  const hasColors        = current?.colores?.length > 0
  const colorModalActual = hasColors ? current.colores[modalColorIdx] : null
  const imgModal         = hasColors ? colorModalActual.img : current?.img

  // Tallas: si tiene colores, usa las del color seleccionado; si no, las generales
  const tallasActuales = hasColors
    ? (colorModalActual?.tallas || [])
    : (current?.tallas || [])

  const colorPedidoKey = hasColors ? String(modalColorIdx) : 'default'
  const pedidoActual = pedidoPorColor[colorPedidoKey] || {}
  const cantidadesPorTalla = pedidoActual.tallas || {}
  const cantidadSinTalla = pedidoActual.cantidad ?? (hasColors ? 0 : 1)
  const hasTallas = tallasActuales.length > 0
  const tallasConCantidad = tallasActuales
    .filter(talla => cantidadesPorTalla[talla] > 0)
    .map(talla => ({ talla, cantidad: cantidadesPorTalla[talla] }))
  const resumenPorColor = hasColors
    ? current.colores.map((color, index) => {
        const pedido = pedidoPorColor[String(index)] || {}
        const tallasColor = color.tallas || []
        const tallas = tallasColor
          .filter(talla => pedido.tallas?.[talla] > 0)
          .map(talla => ({ talla, cantidad: pedido.tallas[talla] }))
        const cantidad = tallasColor.length
          ? tallas.reduce((total, item) => total + item.cantidad, 0)
          : (pedido.cantidad || 0)
        return { index, color: color.nombre, tallas, cantidad }
      }).filter(item => item.cantidad > 0)
    : []
  const totalPrendas = hasColors
    ? resumenPorColor.reduce((total, item) => total + item.cantidad, 0)
    : hasTallas
    ? tallasConCantidad.reduce((total, item) => total + item.cantidad, 0)
    : cantidadSinTalla
  const precioUnitario = Number(current?.precioMin)
  const precioDisponible = Number.isFinite(precioUnitario) && precioUnitario > 0

  const alternarTalla = talla => {
    setPedidoPorColor(actual => {
      const pedido = actual[colorPedidoKey] || { tallas: {}, cantidad: hasColors ? 0 : 1 }
      const tallas = { ...pedido.tallas }
      if (tallas[talla]) delete tallas[talla]
      else tallas[talla] = 1
      return { ...actual, [colorPedidoKey]: { ...pedido, tallas } }
    })
    setTallaError(false)
  }

  const ajustarCantidadTalla = (talla, cambio) => {
    setPedidoPorColor(actual => {
      const pedido = actual[colorPedidoKey] || { tallas: {}, cantidad: hasColors ? 0 : 1 }
      return {
        ...actual,
        [colorPedidoKey]: {
          ...pedido,
          tallas: {
            ...pedido.tallas,
            [talla]: Math.max(1, (pedido.tallas[talla] || 1) + cambio)
          }
        }
      }
    })
  }

  const ajustarCantidadSinTalla = cambio => {
    const minimo = hasColors ? 0 : 1
    setPedidoPorColor(actual => {
      const pedido = actual[colorPedidoKey] || { tallas: {}, cantidad: minimo }
      return {
        ...actual,
        [colorPedidoKey]: {
          ...pedido,
          cantidad: Math.max(minimo, (pedido.cantidad ?? minimo) + cambio)
        }
      }
    })
  }

  const handleColorChange = (i) => {
    setModalColorIdx(i)
    setModalImageRatio(0.75)
    setTallaError(false)
    setFormOpen(false)
    setFormError(false)
  }

  const abrirFormulario = () => {
    if (totalPrendas === 0) {
      setTallaError(true)
      return
    }
    setTallaError(false)
    setDatos(prev => ({
      ...prev,
      prenda: current?.name || '',
      precio: current?.precioMin
        ? `$${Number(current.precioMin).toLocaleString('es-CO')}`
        : ''
    }))
    setFormOpen(true)
    setFormError(false)
  }

  const handleChange = (e) =>
    setDatos(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const enviarWhatsApp = () => {
    if (totalPrendas === 0) {
      setTallaError(true)
      setFormOpen(false)
      return
    }
    if (Object.values(datos).some(v => !v.trim())) {
      setFormError(true)
      return
    }
    setLoading(true)
    const detallePedido = hasColors
      ? resumenPorColor.map(({ color, tallas, cantidad }) => {
          const detalleTallas = tallas.length
            ? tallas.map(({ talla, cantidad: cantidadTalla }) => `${talla} x ${cantidadTalla}`).join(', ')
            : `${cantidad} prendas`
          return `${color}: ${detalleTallas}`
        }).join(' | ')
      : hasTallas
      ? tallasConCantidad.map(({ talla, cantidad }) => `${talla} x ${cantidad}`).join(', ')
      : `${cantidadSinTalla} prendas`
    const totalEstimado = precioDisponible
      ? `$${(precioUnitario * totalPrendas).toLocaleString('es-CO')}`
      : 'Pendiente de cotización'
    const msg =
      `*Nuevo pedido*\n` +
      `Nombre: ${datos.nombre}\n` +
      `Teléfono: ${datos.telefono}\n` +
      `Cédula: ${datos.cedula}\n` +
      `Prenda: ${datos.prenda}\n` +
      `Colores y tallas: ${detallePedido}\n` +
      `Cantidad total: ${totalPrendas}\n` +
      `Precio unitario en catálogo: ${datos.precio || 'Pendiente de cotización'}\n` +
      `Total estimado: ${totalEstimado}\n` +
      `Dirección: ${datos.direccion}`

    setTimeout(() => {
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank')
      setLoading(false)
      closeModal()
      setDatos({ nombre: '', telefono: '', cedula: '', prenda: '', precio: '', direccion: '' })
    }, 2000)
  }

  return (
    <>
      <section id="catalogo" className={styles.section}>
        <div ref={headerRef} className={`${styles.header} reveal`}>
          <span className={styles.tag}>Nuestras prendas</span>
          <h2 className={styles.title}>Catálogo</h2>
          <span className={styles.line} />
          <p className={styles.subtitle}>Encuentra prendas para cada ocasión.</p>
        </div>

        <div className={styles.generoSelector} role="group" aria-label="Selecciona una línea">
          <button type="button" aria-pressed={genero === 'Hombre'} className={`${styles.generoBtn} ${genero === 'Hombre' ? styles.generoActive : ''}`} onClick={() => cambiarGenero('Hombre')}>Hombre</button>
          <button type="button" aria-pressed={genero === 'Mujer'} className={`${styles.generoBtn} ${genero === 'Mujer' ? styles.generoActive : ''}`} onClick={() => cambiarGenero('Mujer')}>Mujer</button>
          <button type="button" aria-pressed={genero === 'Corporativo'} className={`${styles.generoBtn} ${styles.generoBtnCorp} ${genero === 'Corporativo' ? styles.generoActive : ''}`} onClick={() => cambiarGenero('Corporativo')}>Línea Corporativa</button>
        </div>

        <div className={styles.filters} role="group" aria-label="Filtrar por categoría">
          {filters.map(f => (
            <button
              type="button"
              key={f}
              aria-pressed={active === f}
              className={`${styles.filterBtn} ${active === f ? styles.filterActive : ''}`}
              onClick={() => setActive(f)}
            >
              {f}
            </button>
          ))}
        </div>

        <div ref={gridRef} className={`${styles.grid} reveal`}>
          {visible.length === 0 ? (
            <p className={styles.emptyState}>
              {isCorporativo
                ? 'Próximamente productos de línea corporativa. Contáctanos por WhatsApp para cotizar.'
                : 'No hay productos disponibles en esta categoría.'}
            </p>
          ) : (
            visible.map(p => <ProductCard key={p.id} p={p} onClick={openModal} />)
          )}
        </div>
      </section>

      {modalOpen && current && (
        <div className={styles.modalBackdrop} onClick={closeModal}>
          <div className={styles.modalBox} onClick={e => e.stopPropagation()}>
            <button className={styles.modalClose} onClick={closeModal}>✕</button>
            <div
              className={styles.modalMain}
              style={{ '--product-image-ratio': modalImageRatio }}
            >
              <img
                key={imgModal}
                src={imgModal}
                alt={current.name}
                className={styles.modalImg}
                onLoad={event => {
                  const image = event.currentTarget
                  if (image.naturalWidth && image.naturalHeight) {
                    setModalImageRatio(image.naturalWidth / image.naturalHeight)
                  }
                }}
              />
              {modalItems.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${styles.arrow} ${styles.arrowLeft}`}
                    aria-label="Prenda anterior"
                    onClick={prev}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className={`${styles.arrow} ${styles.arrowRight}`}
                    aria-label="Prenda siguiente"
                    onClick={next}
                  >
                    ›
                  </button>
                  <span className={styles.modalCounter}>
                    {modalIndex + 1} / {modalItems.length}
                  </span>
                </>
              )}
            </div>
            <div className={styles.modalInfo}>
              <h3 className={styles.modalName}>{current.name}</h3>

              {current.precioMin && (
                <p className={styles.modalPrice}>
                  ${Number(current.precioMin).toLocaleString('es-CO')}
                  <span>por prenda</span>
                </p>
              )}

              {/* Selector de color */}
              {hasColors && (
                <div className={styles.modalColors}>
                  <p className={styles.modalColorsLabel}>
                    Color: <strong>{colorModalActual?.nombre}</strong>
                  </p>
                  <div className={styles.modalSwatches}>
                    {current.colores.map((c, i) => (
                      <button
                        type="button"
                        key={i}
                        title={`${c.nombre}${resumenPorColor.some(item => item.index === i) ? ' — incluido en el pedido' : ''}`}
                        aria-label={`Ver color ${c.nombre}${resumenPorColor.some(item => item.index === i) ? ', incluido en el pedido' : ''}`}
                        aria-pressed={modalColorIdx === i}
                        className={`${styles.modalSwatch} ${modalColorIdx === i ? styles.modalSwatchActive : ''} ${resumenPorColor.some(item => item.index === i) ? styles.modalSwatchInOrder : ''}`}
                        style={{ background: c.hex, border: c.hex === '#FFFFFF' ? '1px solid rgba(255,255,255,0.3)' : 'none' }}
                        onClick={() => handleColorChange(i)}
                      />
                    ))}
                  </div>
                  <div className={styles.modalColorThumbs}>
                    {current.colores.map((c, i) => (
                      <button
                        type="button"
                        key={i}
                        aria-label={`Ver color ${c.nombre}${resumenPorColor.some(item => item.index === i) ? ', incluido en el pedido' : ''}`}
                        aria-pressed={modalColorIdx === i}
                        className={`${styles.modalColorThumb} ${modalColorIdx === i ? styles.modalColorThumbActive : ''} ${resumenPorColor.some(item => item.index === i) ? styles.modalColorThumbInOrder : ''}`}
                        onClick={() => handleColorChange(i)}
                      >
                        <img src={c.img} alt={c.nombre} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasTallas ? (
                <div className={styles.modalTallas}>
                  <p className={styles.modalTallasLabel}>
                    Tallas y cantidades
                  </p>
                  <p className={styles.modalTallasHint}>Elige una o varias tallas y define cuántas prendas quieres.</p>
                  <div className={styles.modalTallasGrid}>
                    {tallasActuales.map(t => {
                      const cantidad = cantidadesPorTalla[t] || 0
                      const seleccionada = cantidad > 0

                      return (
                        <div key={t} className={styles.modalTallaOption}>
                          <button
                            type="button"
                            aria-pressed={seleccionada}
                            className={`${styles.modalTallaBtn} ${seleccionada ? styles.modalTallaActive : ''}`}
                            onClick={() => alternarTalla(t)}
                          >
                            {t}
                          </button>
                          {seleccionada && (
                            <div className={styles.quantityControls} aria-label={`Cantidad talla ${t}`}>
                              <button
                                type="button"
                                className={styles.quantityButton}
                                aria-label={`Disminuir cantidad talla ${t}`}
                                disabled={cantidad <= 1}
                                onClick={() => ajustarCantidadTalla(t, -1)}
                              >
                                −
                              </button>
                              <span className={styles.quantityValue} aria-live="polite">{cantidad}</span>
                              <button
                                type="button"
                                className={styles.quantityButton}
                                aria-label={`Aumentar cantidad talla ${t}`}
                                onClick={() => ajustarCantidadTalla(t, 1)}
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                  {tallaError && <p className={styles.tallaError}>Agrega al menos una talla o cantidad al pedido.</p>}
                  <p className={styles.modalQuantityTotal}>
                    Total del pedido: <strong>{totalPrendas}</strong> {totalPrendas === 1 ? 'prenda' : 'prendas'}
                  </p>
                </div>
              ) : (
                <div className={styles.modalTallas}>
                  <p className={styles.modalTallasLabel}>Cantidad de prendas</p>
                  {hasColors && <p className={styles.modalTallasHint}>Agrega una cantidad para incluir este color. Al cambiar de color, tu selección se conserva.</p>}
                  <div className={styles.quantityControls}>
                    <button
                      type="button"
                      className={styles.quantityButton}
                      aria-label="Disminuir cantidad"
                      disabled={cantidadSinTalla <= (hasColors ? 0 : 1)}
                      onClick={() => ajustarCantidadSinTalla(-1)}
                    >
                      −
                    </button>
                    <span className={styles.quantityValue} aria-live="polite">{cantidadSinTalla}</span>
                    <button
                      type="button"
                      className={styles.quantityButton}
                      aria-label="Aumentar cantidad"
                      onClick={() => ajustarCantidadSinTalla(1)}
                    >
                      +
                    </button>
                  </div>
                  {tallaError && <p className={styles.tallaError}>Agrega al menos una talla o cantidad al pedido.</p>}
                  <p className={styles.modalQuantityTotal}>
                    Total del pedido: <strong>{totalPrendas}</strong> {totalPrendas === 1 ? 'prenda' : 'prendas'}
                  </p>
                </div>
              )}

              {hasColors && resumenPorColor.length > 0 && (
                <div className={styles.modalOrderSummary} aria-live="polite">
                  <p>Colores incluidos</p>
                  {resumenPorColor.map(({ index, color, tallas, cantidad }) => (
                    <div className={styles.modalOrderSummaryItem} key={index}>
                      <strong>{color}</strong>
                      <span>
                        {tallas.length
                          ? tallas.map(({ talla, cantidad: cantidadTalla }) => `${talla} x ${cantidadTalla}`).join(', ')
                          : `${cantidad} ${cantidad === 1 ? 'prenda' : 'prendas'}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {!formOpen ? (
                <button className={styles.boldBtn} onClick={abrirFormulario}>
                  Pedir por WhatsApp
                </button>
              ) : (
                <div className={styles.waForm}>
                  <p className={styles.waTitle}>Confirmación de pedido</p>
                  {Object.keys(datos).map(key => (
                    <div key={key} className={styles.waField}>
                      <label>{key}</label>
                      <input name={key} value={datos[key]} onChange={handleChange} />
                    </div>
                  ))}
                  {formError && <p className={styles.waError}>Por favor completa todos los campos.</p>}
                  <p className={styles.waPrivacy}>
                    Al confirmar el pedido aceptas nuestra{' '}
                    <a href="/privacidad" target="_blank" rel="noreferrer">Politica de privacidad</a>
                    {' '}y autorizas el uso de tus datos para gestionar esta solicitud.
                  </p>
                  <div className={styles.waActions}>
                    <button className={styles.boldBtn} onClick={() => setFormOpen(false)}>Cancelar</button>
                    <button className={styles.boldBtn} onClick={enviarWhatsApp} disabled={loading}>
                      {loading ? 'Enviando...' : 'Confirmar pedido'}
                    </button>
                  </div>
                </div>
              )} 
            </div>
          </div>
        </div>
      )}
    </>
  )
}
