// Las animaciones que se repiten sin fin (estrellas que titilan, formas que flotan, anillos
// de los botones, brillo del panel...) siguen gastando procesador aunque estén fuera de
// pantalla: el celular recalcula sus estilos en cada cuadro. Este servicio las pausa
// mientras su elemento no se ve y las reanuda un poco antes de que entre en pantalla, así
// que se ven igual (PERF-01). La pausa la hace la clase fx-pausa (ver efectos.css).

// Margen para reanudarlas antes de que el elemento aparezca al hacer scroll
const MARGEN = '100px'

// Cada cuánto, como mucho, se buscan animaciones nuevas cuando cambia la página
const ESPERA_MS = 400

export function pausarAnimacionesFueraDePantalla() {
  if (!('IntersectionObserver' in window) || typeof document.getAnimations !== 'function') return

  const observados = new WeakSet()

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      entrada.target.classList.toggle('fx-pausa', !entrada.isIntersecting)
    })
  }, { rootMargin: `${MARGEN} 0px` })

  function buscar() {
    pendiente = 0

    document.getAnimations().forEach((animacion) => {
      const efecto = animacion.effect
      const elemento = efecto?.target

      if (!elemento || observados.has(elemento)) return
      if (efecto.getTiming().iterations !== Infinity) return

      observados.add(elemento)
      observador.observe(elemento)
    })
  }

  // Contenido que aparece después (otra página, datos de la API, secciones que se cargan
  // aparte) o clases que activan una animación (botón activo, elemento que ya apareció):
  // se vuelve a buscar, agrupando los cambios
  let pendiente = 0
  new MutationObserver(() => {
    if (!pendiente) pendiente = setTimeout(buscar, ESPERA_MS)
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })

  buscar()
}
