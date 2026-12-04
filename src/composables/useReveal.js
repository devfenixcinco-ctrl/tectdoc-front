import { onMounted, onBeforeUnmount, nextTick } from 'vue'

/**
 * Hace que los elementos aparezcan suavemente al entrar en pantalla al hacer scroll.
 * Recibe grupos { selector, step }: step es el retraso en segundos entre un elemento
 * y el siguiente del mismo grupo (efecto escalonado). Si el usuario pidió reducir el
 * movimiento no toca nada. Las clases están en assets/efectos.css.
 *
 * Los elementos que aparecen después (por ejemplo las categorías o los productos que
 * llegan de la API) también se animan: se vuelven a buscar cada vez que cambia la página.
 */

// Tope del retraso escalonado, para que las listas largas no tarden en verse
const MAX_PASOS = 10

export function useReveal(groups) {
  let observer = null
  let mutaciones = null
  let pendiente = 0

  function preparar() {
    pendiente = 0

    groups.forEach(({ selector, step = 0.08 }) => {
      const nuevos = [...document.querySelectorAll(selector)].filter(el => !el.classList.contains('fx-reveal'))

      nuevos.forEach((el, index) => {
        el.classList.add('fx-reveal')
        el.style.setProperty('--fx-d', `${(Math.min(index, MAX_PASOS) * step).toFixed(2)}s`)
        observer.observe(el)
      })
    })
  }

  onMounted(async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    await nextTick()

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('fx-in')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' })

    preparar()

    // Contenido que llega más tarde: se revisa una vez por cuadro, no en cada cambio
    mutaciones = new MutationObserver(() => {
      if (!pendiente) pendiente = requestAnimationFrame(preparar)
    })
    mutaciones.observe(document.body, { childList: true, subtree: true })
  })

  onBeforeUnmount(() => {
    mutaciones?.disconnect()
    observer?.disconnect()
    if (pendiente) cancelAnimationFrame(pendiente)
  })
}
