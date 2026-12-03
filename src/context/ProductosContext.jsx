import { createContext, useContext, useState, useEffect } from 'react'
import { db } from '../firebase'
import {
  collection, onSnapshot, addDoc, deleteDoc,
  doc, updateDoc
} from 'firebase/firestore'

const DEFAULT_PRODUCTS = [
  { name: 'Camisa Clásica',     category: 'Camisas',   genero: 'Hombre', tag: 'Nuevo',   desc: 'Confección a medida', precioMin: 40000, img: '/Camisa.jpg',              disponible: true, colores: [] },
  { name: 'Jean Urbano',         category: 'Jeans',     genero: 'Hombre', tag: '',        desc: 'Confort fit',         precioMin: 55000, img: '/Jean-Urbano.jpg',          disponible: true, colores: [] },
  { name: 'Chaqueta Premium',    category: 'Chaquetas', genero: 'Hombre', tag: 'Popular', desc: 'Edición limitada',    precioMin: 90000, img: '/Chaqueta-Premium.jpg',    disponible: true, colores: [] },
  { name: 'Conjunto Casual',     category: 'Conjuntos', genero: 'Hombre', tag: '',        desc: 'Tendencia',           precioMin: 70000, img: '/Conjunto-Casual.jpg',     disponible: true, colores: [] },
  { name: 'Vestido Moderno',     category: 'Vestidos',  genero: 'Mujer',  tag: '',        desc: 'Diseño exclusivo',    precioMin: 65000, img: '/Vestido-Moderno.jpg',     disponible: true, colores: [] },
  { name: 'Blusa Contemporánea', category: 'Blusas',    genero: 'Mujer',  tag: 'Nuevo',   desc: 'Tallas disponibles',  precioMin: 35000, img: '/Blusa-Contemporánea.jpg', disponible: true, colores: [] },
  { name: 'Short Casual',        category: 'Shorts',    genero: 'Mujer',  tag: '',        desc: 'Cómodo y moderno',    precioMin: 30000, img: '/Short-Casual.jpg',        disponible: true, colores: [] },
  { name: 'Camisa Mujer',        category: 'Camisas',   genero: 'Mujer',  tag: '',        desc: 'Estilo femenino',     precioMin: 38000, img: '/Camisa-Mujer.jpg',        disponible: true, colores: [] },
]

const ProductosContext = createContext(null)
const COL = 'productos'
const MAX_PRODUCT_DOCUMENT_BYTES = 800 * 1024

function validarTamanoProducto(producto) {
  const tamano = new Blob([JSON.stringify(producto)]).size
  if (tamano > MAX_PRODUCT_DOCUMENT_BYTES) {
    throw new Error(
      'Las fotos superan el límite seguro de Firestore. Reduce su tamaño o la cantidad de variantes.'
    )
  }
}

export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando]   = useState(true)

  useEffect(() => {
    let sembrado = false

    const unsub = onSnapshot(
      collection(db, COL),
      { includeMetadataChanges: false },
      async (snap) => {
        // Si el snapshot viene del caché local (sin confirmación del servidor),
        // ignoramos el chequeo de vacío para no re-insertar los defaults
        // cuando el teléfono cambia de red (WiFi → datos móviles).
        const esDeServidor = !snap.metadata.fromCache

        if (snap.empty) {
          if (esDeServidor && !sembrado) {
            // Única vez real: la colección está vacía en Firestore
            sembrado = true
            // Con las reglas de seguridad activas solo el admin autenticado puede escribir;
            // para visitantes este intento se rechaza y se ignora.
            try {
              for (const p of DEFAULT_PRODUCTS) {
                await addDoc(collection(db, COL), p)
              }
            } catch { /* sin permisos: es lo esperado para visitantes */ }
          }
          // Si viene del caché, simplemente esperamos el snapshot del servidor
          return
        }

        const data = snap.docs.map(d => ({
          id: d.id,
          ...d.data(),
          colores: d.data().colores || []
        }))
        setProductos(data)
        setCargando(false)
      },
      (err) => {
        console.error('Firestore:', err.code)
        setCargando(false)
      }
    )
    return () => unsub()
  }, [])

  const agregar = (prod) => {
    const producto = { ...prod, disponible: true, colores: prod.colores || [] }
    validarTamanoProducto(producto)
    return addDoc(collection(db, COL), producto)
  }

  const eliminar = (id) =>
    deleteDoc(doc(db, COL, id))

  const toggleDisponible = (id, actual) =>
    updateDoc(doc(db, COL, id), { disponible: !actual })

  const editar = (id, datos) => {
    const producto = { ...datos, colores: datos.colores || [] }
    validarTamanoProducto(producto)
    return updateDoc(doc(db, COL, id), producto)
  }

  return (
    <ProductosContext.Provider value={{
      productos, agregar, eliminar, toggleDisponible, editar, cargando
    }}>
      {children}
    </ProductosContext.Provider>
  )
}

export function useProductos() {
  return useContext(ProductosContext)
}
