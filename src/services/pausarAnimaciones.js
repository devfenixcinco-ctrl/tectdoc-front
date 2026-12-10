// Las animaciones que se repiten sin fin (estrellas que titilan, formas que flotan, anillos
// de los botones, brillo del panel...) siguen gastando procesador aunque estén fuera de
// pantalla: el celular recalcula sus estilos en cada cuadro. Este servicio las pausa
// mientras su elemento no se ve y las reanuda un poco antes de que entre en pantalla, así
// que se ven igual (PERF-01). La pausa la hace la clase fx-pausa (ver efectos.css).
//
// Cada animación se detecta con el evento animationstart, que el navegador lanza cuando
// empieza: así no hay que buscarlas en toda la página (document.getAnimations() obligaba
// a recalcular los estilos de todo el documento cada vez que algo cambiaba)

// Margen para reanudarlas antes de que el elemento aparezca al hacer scroll
const MARGEN = '100px'

export function pausarAnimacionesFueraDePantalla() {
  if (!('IntersectionObserver' in window)) return

  const observados = new WeakSet()

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      entrada.target.classList.toggle('fx-pausa', !entrada.isIntersecting)
    })
  }, { rootMargin: `${MARGEN} 0px` })

  document.addEventListener('animationstart', (evento) => {
    const elemento = evento.target
    if (!(elemento instanceof Element) || observados.has(elemento)) return

    // Solo las que se repiten sin fin (en ::before y ::after el evento llega al elemento)
    const repeticiones = getComputedStyle(elemento, evento.pseudoElement || null).animationIterationCount
    if (!repeticiones.includes('infinite')) return

    observados.add(elemento)
    observador.observe(elemento)
  }, true)
}
