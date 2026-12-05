import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import unusedUtilities from './vite-plugins/unused-utilities.js'

export default {
  plugins: [
    tailwindcss(),
    autoprefixer(),
    // Solo en el build de producción: quita las utilidades de Vuetify que el sitio no
    // usa (PERF-01, ver vite-plugins/unused-utilities.js)
    ...(process.env.NODE_ENV === 'production' ? [unusedUtilities()] : []),
  ],
}
