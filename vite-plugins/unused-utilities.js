import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { extname, join } from 'node:path'

// Plugin de PostCSS: quita del CSS las clases de utilidades de Vuetify que el sitio no
// usa (PERF-01). Se aplica solo en el build de producción (ver postcss.config.js).
//
// "vuetify/styles" trae miles de utilidades (márgenes, rellenos, tamaños de texto,
// display, flex... con sus variantes por tamaño de pantalla), ~220 KB que el navegador
// descarga y evalúa antes de pintar. Este plugin solo borra un selector cuando es una
// utilidad simple (".ma-4", ".text-h5", ".d-sm-flex"...) cuyo nombre no aparece en
// ninguna parte:
//
// - en el código fuente (src/ e index.html), que incluye las clases escritas en las plantillas;
// - en el código de los componentes de Vuetify, que incluye las clases que ponen solos;
// - en las clases que Vuetify arma a partir de atributos (rounded="lg" -> "rounded-lg",
//   align="center" -> "align-center", color="primary" -> "bg-primary", ...).
//
// No toca los estilos de los componentes (.v-*), los íconos (.mdi-*), los efectos (.fx-*),
// Tailwind (clases con "!", "[]" o ":") ni nada con selectores compuestos. Por seguridad
// también conserva siempre los colores del tema, los bordes, las esquinas y las sombras.
// Como actúa antes de que Vite calcule el hash, el nombre del CSS cambia con su contenido.

const UTILIDAD = /^(?:\.v-locale--is-(?:ltr|rtl)\s?)?\.([a-z][a-z0-9-]*)$/
const PROTEGIDAS = /^(?:v-|mdi|fx-)|^(?:bg|text|border)-(?:on-)?(?:primary|secondary|error|info|success|warning|background|surface)|^(?:rounded|elevation|border)(?:-|$)/
const COLORES = ['color', 'bg-color', 'base-color', 'text-color', 'active-color', 'slider-color', 'track-color', 'thumb-color', 'icon-color']

function archivos(dir, extensiones) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return archivos(path, extensiones)
    return extensiones.includes(extname(entry.name)) ? [path] : []
  })
}

function agregarPalabras(texto, usadas) {
  for (const [palabra] of texto.matchAll(/[A-Za-z0-9_-]+/g)) usadas.add(palabra)
}

// Clases que Vuetify forma con el nombre y el valor de un atributo
function agregarDeAtributos(texto, usadas) {
  for (const [, nombre, valor] of texto.matchAll(/\s([a-z][a-z-]*)="([^"{}$`]*)"/g)) {
    for (const v of valor.split(/\s+/).filter(Boolean)) {
      usadas.add(`${nombre}-${v}`)
      if (COLORES.includes(nombre)) {
        usadas.add(`bg-${v}`)
        usadas.add(`text-${v}`)
      }
    }
  }
}

let cache = null

function clasesUsadas(root) {
  if (cache) return cache
  const usadas = new Set()

  for (const file of [...archivos(join(root, 'src'), ['.vue', '.js', '.ts', '.css', '.json']), join(root, 'index.html')]) {
    const texto = readFileSync(file, 'utf-8')
    agregarPalabras(texto, usadas)
    if (file.endsWith('.vue') || file.endsWith('.html')) agregarDeAtributos(texto, usadas)
  }
  for (const file of archivos(join(root, 'node_modules/vuetify/lib'), ['.js'])) {
    agregarPalabras(readFileSync(file, 'utf-8'), usadas)
  }

  cache = usadas
  return usadas
}

export default function unusedUtilities({ root = process.cwd() } = {}) {
  return {
    postcssPlugin: 'unused-utilities',
    OnceExit(css) {
      const usadas = clasesUsadas(root)

      css.walkRules((rule) => {
        // Reglas dentro de @keyframes (from, to, 50%) no son selectores de clase
        if (rule.parent?.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return

        const conservar = rule.selectors.filter((selector) => {
          const m = selector.trim().match(UTILIDAD)
          if (!m) return true
          return PROTEGIDAS.test(m[1]) || usadas.has(m[1])
        })

        if (conservar.length === 0) rule.remove()
        else if (conservar.length < rule.selectors.length) rule.selectors = conservar
      })

      // @media que quedaron vacíos
      css.walkAtRules((at) => {
        if (at.nodes && at.nodes.length === 0) at.remove()
      })
    },
  }
}
unusedUtilities.postcss = true
