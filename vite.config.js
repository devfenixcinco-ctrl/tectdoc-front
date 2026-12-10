import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import svgLoader from 'vite-svg-loader'
import { imagetools } from 'vite-imagetools'
import mdiIcons from './vite-plugins/mdi-icons.js'
import VueI18nPlugin from '@intlify/unplugin-vue-i18n/vite'
import { fileURLToPath } from 'node:url'

// Fuera de producción (VITE_ALLOW_INDEXING distinto de "true") el sitio no se
// puede indexar: añade meta robots noindex y genera un robots.txt que bloquea todo
function robots(allowIndexing) {
  return {
    name: 'robots',
    transformIndexHtml() {
      return [{
        tag: 'meta',
        attrs: { name: 'robots', content: allowIndexing ? 'index, follow' : 'noindex, nofollow' },
        injectTo: 'head'
      }]
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\n${allowIndexing ? 'Disallow:' : 'Disallow: /'}\n`
      })
    }
  }
}

// Primer segmento de las rutas de src/router/index.js. En el sitio estático solo estas
// direcciones devuelven la app con estado 200; las demás responden 404 (FUNC-05).
const SPA_SECTIONS = [
  'catalogo', 'product', 'vehicles', 'politica-de-privacidad', 'politica-de-cookies',
  'terminos-y-condiciones',
  'contacto', 'gracias', 'carrito', 'fabricantes', 'distribuidores', 'talleres',
]

// Cuando el build se publica como sitio estático (VITE_BASE "/"), genera el .htaccess
// de Apache: rutas de la SPA, compresión, caché de los assets con hash y cabecera
// X-Robots-Tag fuera de producción. Detrás de Laravel lo hace el backend.
function apacheConfig(base, allowIndexing) {
  const robotsHeader = allowIndexing
    ? ''
    : `# No indexar el entorno de pruebas (también en páginas de error)
<IfModule mod_headers.c>
    Header always set X-Robots-Tag "noindex, nofollow"
</IfModule>

`

  const source = `${robotsHeader}# Compresión de texto (HTML, CSS, JS, JSON, SVG)
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/html text/plain text/css text/javascript application/javascript application/json image/svg+xml
</IfModule>

# Los archivos de /assets llevan hash en el nombre: se pueden guardar un año.
# index.html se revisa siempre para que cada despliegue llegue de inmediato.
<IfModule mod_headers.c>
    <FilesMatch "\\.(js|css|webp|png|jpg|svg|woff2?)$">
        Header set Cache-Control "public, max-age=31536000, immutable"
    </FilesMatch>
    <FilesMatch "\\.html$">
        Header set Cache-Control "no-cache"
    </FilesMatch>
</IfModule>

# SPA: las secciones de la app se sirven con index.html. Cualquier otra dirección
# responde 404 (FUNC-05) con index.html como página de error, y la app muestra su
# página 404 con buscador y accesos directos
ErrorDocument 404 /index.html

<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(${SPA_SECTIONS.join('|')})(/.*)?$ /index.html [L]
</IfModule>
`

  return {
    name: 'apache-config',
    generateBundle() {
      if (base !== '/') return
      this.emitFile({ type: 'asset', fileName: '.htaccess', source })
    }
  }
}

// Fondo de la franja superior (banda.webp) del catálogo, la ficha y los listados: es el
// elemento LCP de esas páginas, pero va en el CSS y el navegador no lo pide hasta que el
// JavaScript arma la página. Un script mínimo en <head> lo precarga en cuanto llega el
// HTML. En el inicio precarga en su lugar la foto del hero, que también llega por un estilo
// que arma Vue: así la primera pantalla se completa antes (Speed Index). La foto del hero va
// con prioridad normal para no quitarle velocidad al JavaScript que pinta el título (PERF-01)
function precargaFondo(base) {
  return {
    name: 'precarga-fondo',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const assets = Object.values(ctx.bundle || {}).filter(archivo => archivo.type === 'asset')
        const banda = assets.find(archivo => /(^|\/)banda-[\w-]+\.webp$/.test(archivo.fileName))
        // background.png del hero (no background-2): imagetools lo emite como background.webp
        const hero = assets.find(archivo => (archivo.names || [archivo.name]).includes('background.webp'))
        if (!banda || !hero) return html

        // Las rutas de la app empiezan en "/" aunque los archivos se sirvan desde /app/.
        // Va al principio del <head>: un script en línea después de la hoja de estilos
        // esperaría a que el CSS termine de bajar antes de ejecutarse
        return [{
          tag: 'script',
          children: `(function(){var i=location.pathname.replace(/\\/+$/,'')==='',l=document.createElement('link');l.rel='preload';l.as='image';l.href=i?${JSON.stringify(base + hero.fileName)}:${JSON.stringify(base + banda.fileName)};if(!i)l.fetchPriority='high';document.head.appendChild(l)})()`,
          injectTo: 'head-prepend'
        }]
      }
    }
  }
}

// Precarga Poppins negrita (alfabeto latino), la fuente del título del inicio, que es el
// elemento LCP en el celular: sin esto el navegador no la pide hasta tener el CSS y la
// página armada, y el título se vuelve a pintar al cambiar de la fuente de reemplazo (PERF-01)
function precargaFuente(base) {
  return {
    name: 'precarga-fuente',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const fuente = Object.values(ctx.bundle || {})
          .find(archivo => archivo.type === 'asset' && /(^|\/)poppins-latin-700-normal-[\w-]+\.woff2$/.test(archivo.fileName))
        if (!fuente) return html

        return [{
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: base + fuente.fileName, crossorigin: '' },
          injectTo: 'head'
        }]
      }
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const base = env.VITE_BASE || '/'
  const allowIndexing = env.VITE_ALLOW_INDEXING === 'true'

  return {
    // Ruta pública de los assets; "/app/" cuando el build lo sirve Laravel (public/app)
    base,
    plugins: [
      vue(),
      vuetify({ autoImport: true }),

      // Los textos de src/locales se compilan al construir el sitio: así se usa la versión
      // de vue-i18n sin compilador de mensajes (dropMessageCompiler), que pesaba unos 33 KB
      // en el JavaScript inicial (PERF-01). Solo se usa la API de composición (legacy:
      // false en main.js). Algunos textos llevan <strong> y se muestran con v-html, como
      // hasta ahora
      VueI18nPlugin({
        include: [fileURLToPath(new URL('./src/locales/**', import.meta.url))],
        compositionOnly: true,
        strictMessage: false,
        dropMessageCompiler: true
      }),

      // Antes que svgLoader: así los SVG importados con ?w=...&format=webp se
      // convierten a WebP del tamaño indicado. Los SVG sin esos parámetros (o con
      // ?component) siguen en manos de svgLoader
      imagetools({
        include: [
          '**/*.{heif,avif,jpeg,jpg,png,tiff,webp,gif}?*',
          /\.svg\?(?:.*&)?(?:w|width|format|quality)=/
        ]
      }),

      svgLoader({
        svgo: false,
        defaultImport: 'url'
      }),

      mdiIcons(),
      robots(allowIndexing),
      apacheConfig(base, allowIndexing),
      precargaFondo(base),
      precargaFuente(base)
    ],
    assetsInclude: ['**/*.svg'],
    build: {
      rollupOptions: {
        output: {
          // Nombres de archivo solo en ASCII ("CITROËN" → "CITROEN"): el extractor de ZIP
          // de cPanel daña los nombres con acentos y la imagen deja de cargar
          assetFileNames: (asset) => {
            const nombre = (asset.names?.[0] ?? asset.name ?? 'asset').replace(/\.[^.]+$/, '')
            const ascii = nombre.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.-]/g, '_')
            return `assets/${ascii}-[hash][extname]`
          }
        }
      }
    },
  }
})
