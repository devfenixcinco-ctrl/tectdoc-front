// Ejecuta una función cuando la página ya terminó de cargar y el navegador queda libre.
// Sirve para preparar lo que no se ve al entrar (menú del celular, resumen del carrito)
// sin competir con la primera pantalla (PERF-01)
export function cuandoEsteLibre(funcion) {
  const esperar = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(funcion, { timeout: 3000 })
    else setTimeout(funcion, 200)
  }

  if (document.readyState === 'complete') esperar()
  else window.addEventListener('load', esperar, { once: true })
}
