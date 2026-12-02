import { onMounted, onBeforeUnmount, nextTick } from 'vue'

/**
 * Hace que los elementos aparezcan suavemente al entrar en pantalla al hacer scroll.
 * Recibe grupos { selector, step }: step es el retraso en segundos entre un elemento
 * y el siguiente del mismo grupo (efecto escalonado). Si el usuario pidió reducir el
 * movimiento no toca nada. Las clases están en assets/efectos.css.
 */
export function useReveal(groups) {
  let observer = null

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

    groups.forEach(({ selector, step = 0.08 }) => {
      document.querySelectorAll(selector).forEach((el, index) => {
        el.classList.add('fx-reveal')
        el.style.setProperty('--fx-d', `${(index * step).toFixed(2)}s`)
        observer.observe(el)
      })
    })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
  })
}
