<template>
    <div ref="raiz" class="hp-raiz">
        <!-- Explora por categoría -->
        <section id="categorias" class="hp-categorias" :aria-label="$t('home.featured.categories-title')">
            <div class="hp-contenedor">
                <div class="hp-encabezado">
                    <span class="hp-subtitulo">{{ $t('home.featured.categories-kicker') }}</span>
                    <h2 class="hp-titulo">{{ $t('home.featured.categories-title') }}</h2>
                </div>

                <ul class="hp-cuadricula-cat">
                    <li v-for="categoria in categorias" :key="categoria.clave">
                        <router-link
                            :to="{ name: 'products', params: { search: $t(`home.featured.categories.${categoria.clave}.search`), type: 'Nombre de articulo' } }"
                            class="hp-cat fx-tile"
                            @click="medirCategoria(categoria.clave)"
                        >
                            <span class="hp-cat-icono">
                                <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <path :d="categoria.icono" />
                                </svg>
                            </span>
                            <span class="hp-cat-nombre">{{ $t(`home.featured.categories.${categoria.clave}.label`) }}</span>
                        </router-link>
                    </li>
                </ul>
            </div>
        </section>

        <!-- Productos destacados -->
        <section
            v-if="iniciado && (cargandoDestacados || destacados.length > 0)"
            id="destacados"
            class="hp-destacados"
        >
            <div class="hp-contenedor">
                <ProductosRecomendados
                    :titulo="$t('home.featured.featured-title')"
                    :subtitulo="$t('home.featured.featured-kicker')"
                    :productos="destacados"
                    :cargando="cargandoDestacados"
                    plano
                    @seleccionar="medirProducto('destacados', $event)"
                >
                    <template #acciones>
                        <router-link :to="{ name: 'catalogo' }" class="hp-ver-todo">
                            {{ $t('home.featured.see-all') }}
                            <i class="mdi mdi-arrow-right" aria-hidden="true" />
                        </router-link>
                    </template>
                </ProductosRecomendados>
            </div>
        </section>

        <!-- Más buscados de la marca recomendada -->
        <section
            v-if="iniciado && (cargandoMarca || productosMarca.length > 0)"
            id="destacados-marca"
            class="hp-marca"
            :aria-label="tituloMarca"
        >
            <div class="hp-contenedor">
                <div class="hp-encabezado">
                    <span class="hp-subtitulo">{{ $t('home.featured.brand-kicker') }}</span>
                    <h2 class="hp-titulo">{{ tituloMarca }}</h2>
                </div>

                <div class="hp-banner">
                    <div class="hp-banner-textos">
                        <span class="hp-banner-kicker">{{ $t('home.featured.banner-kicker') }}</span>
                        <h3 class="hp-banner-titulo">{{ $t('home.featured.banner-title') }}</h3>
                        <p class="hp-banner-texto">{{ $t('home.featured.banner-text') }}</p>
                    </div>
                    <button type="button" class="hp-banner-boton" @click="irABuscador">
                        {{ $t('home.featured.banner-button') }}
                    </button>
                </div>

                <div class="hp-cuadricula-prod">
                    <template v-if="cargandoMarca">
                        <div v-for="n in 4" :key="n" class="hp-esqueleto" aria-hidden="true" />
                    </template>
                    <ProductoTarjeta
                        v-for="producto in productosMarca"
                        v-else
                        :key="producto.ref"
                        :producto="producto"
                        @seleccionar="medirProducto('marca', $event)"
                    />
                </div>
            </div>
        </section>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { clientConfig } from '../services/config'
import { trackEvent } from '../services/analytics'
import { buscarTarjetasPorReferencias } from '../services/productCards'
import ProductosRecomendados from './ProductosRecomendados.vue'
import ProductoTarjeta from './ProductoTarjeta.vue'

const { t } = useI18n()

// Categorías de la portada: icono (trazo SVG de 24x24) y textos en el idioma (home.featured.categories)
const categorias = [
    { clave: 'brakes', icono: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M3 12h3M18 12h3' },
    { clave: 'filters', icono: 'M7 4h10v3H7zM6 7h12v13H6zM9 11h6M9 15h6' },
    { clave: 'suspension', icono: 'M8 3h8M8 21h8M9 3l6 4-6 4 6 4-6 4' },
    { clave: 'engine', icono: 'M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1' },
    { clave: 'electrical', icono: 'M13 2L5 14h6l-1 8 8-12h-6z' },
    { clave: 'transmission', icono: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4' }
]

const raiz = ref(null)

// Los productos se piden cuando la portada se acerca a esta zona, no al cargar la página
const iniciado = ref(false)
const cargandoDestacados = ref(false)
const cargandoMarca = ref(false)
const destacados = ref([])
const productosMarca = ref([])

const tituloMarca = computed(() => t('home.featured.brand-title', { marca: clientConfig.featured?.brand_name || '' }))

async function cargarProductos() {
    const configurados = clientConfig.featured || {}
    const referencias = configurados.products || []
    const referenciasMarca = configurados.brand_products || []
    iniciado.value = true

    if (referencias.length) {
        cargandoDestacados.value = true
        buscarTarjetasPorReferencias(referencias)
            .then(lista => { destacados.value = lista })
            .finally(() => { cargandoDestacados.value = false })
    }

    if (referenciasMarca.length) {
        cargandoMarca.value = true
        buscarTarjetasPorReferencias(referenciasMarca)
            .then(lista => { productosMarca.value = lista })
            .finally(() => { cargandoMarca.value = false })
    }
}

function medirCategoria(clave) {
    trackEvent('select_content', { content_type: 'home_category', item_id: clave })
}

function medirProducto(lista, producto) {
    trackEvent('select_item', {
        ecommerce: {
            item_list_name: lista === 'marca' ? `home_${clientConfig.featured?.brand_name || 'marca'}` : 'home_destacados',
            items: [{
                item_id: producto.ref,
                item_name: producto.titulo,
                item_brand: producto.marca
            }]
        }
    })
}

// Lleva al buscador por vehículo de la parte alta de la portada
function irABuscador() {
    const seccion = document.getElementById('buscar-auto-parte')
    if (!seccion) return
    const rect = seccion.getBoundingClientRect()
    const scrollTop = window.scrollY || document.documentElement.scrollTop
    window.scrollTo({
        top: rect.top + scrollTop - window.innerHeight + rect.height / 2,
        behavior: 'smooth'
    })
}

let observador = null

onMounted(() => {
    if (!('IntersectionObserver' in window) || !raiz.value) {
        cargarProductos()
        return
    }

    observador = new IntersectionObserver(entradas => {
        if (entradas.some(entrada => entrada.isIntersecting)) {
            observador.disconnect()
            cargarProductos()
        }
    }, { rootMargin: '600px 0px' })
    observador.observe(raiz.value)
})

onBeforeUnmount(() => {
    observador?.disconnect()
})
</script>

<style scoped>
.hp-raiz {
    font-family: 'Poppins', sans-serif;
    position: relative;
    z-index: 10;
}

.hp-contenedor {
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 clamp(1rem, 4vw, 4rem);
}

/* Fondos de cada franja */
.hp-categorias {
    background: #FFFFFF;
    padding: clamp(36px, 5vw, 72px) 0 clamp(28px, 4vw, 56px);
}

.hp-destacados {
    background: #F3F4F7;
    padding: clamp(32px, 4vw, 56px) 0;
}

.hp-marca {
    background: #FFFFFF;
    padding: clamp(36px, 5vw, 72px) 0;
}

/* Encabezados */
.hp-encabezado {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-bottom: clamp(18px, 2.5vw, 30px);
}

.hp-subtitulo {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #0080BB;
}

.hp-titulo {
    margin: 0;
    font-size: clamp(22px, 2.2vw, 32px);
    font-weight: 600;
    letter-spacing: -.01em;
    color: #000000;
}

/* Categorías */
.hp-cuadricula-cat {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: clamp(10px, 1.4vw, 20px);
}

.hp-cat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: clamp(16px, 2vw, 26px) 10px;
    border: 1px solid #EAEAEA;
    border-radius: 12px;
    background: #FFFFFF;
    color: #1A1A1A;
    text-decoration: none;
}

.hp-cat-icono {
    width: 58px;
    height: 58px;
    border-radius: 50%;
    background: #F3F4F7;
    color: #000000;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color .3s, color .3s;
}

.hp-cat:hover .hp-cat-icono {
    background: #FF4338;
    color: #FFFFFF;
}

.hp-cat-nombre {
    font-size: 15px;
    font-weight: 500;
    text-align: center;
}

/* "Ver todo el catálogo" dentro de la cabecera del carrusel */
.hp-ver-todo {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: 1px solid #000000;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 500;
    color: #000000;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color .25s, color .25s;
}

.hp-ver-todo:hover {
    background: #000000;
    color: #FFFFFF;
}

/* Banner negro de la marca recomendada */
.hp-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding: clamp(22px, 3vw, 40px);
    margin-bottom: clamp(16px, 2vw, 24px);
    border-radius: 14px;
    background: #000000;
    color: #FFFFFF;
}

.hp-banner-textos {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

.hp-banner-kicker {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #FF4338;
}

.hp-banner-titulo {
    margin: 0;
    font-size: clamp(20px, 2.2vw, 30px);
    font-weight: 600;
    line-height: 1.2;
}

.hp-banner-texto {
    margin: 0;
    font-size: clamp(13px, 1.1vw, 15px);
    color: rgba(255, 255, 255, .75);
}

.hp-banner-boton {
    flex: none;
    padding: 12px 26px;
    border: 0;
    border-radius: 999px;
    background: #FF4338;
    color: #FFFFFF;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: transform .25s, background-color .25s;
}

.hp-banner-boton:hover {
    background: #E5352B;
    transform: translateY(-2px);
}

/* Productos de la marca */
.hp-cuadricula-prod {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(10px, 1.4vw, 20px);
}

.hp-esqueleto {
    height: 300px;
    border-radius: 10px;
    background: #F2F2F2;
}

/* Desde 1024px aparecen los botones laterales fijos: se deja su ancho libre a ambos lados para no taparlos con el contenido */
@media (min-width: 1024px) {
    .hp-contenedor {
        padding-inline: calc(clamp(95px, 6vw, 120px) + clamp(1rem, 4vw, 4rem) + 1rem);
    }
}

@media (max-width: 1023px) {
    .hp-cuadricula-cat { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .hp-cuadricula-prod { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 639px) {
    .hp-banner {
        flex-direction: column;
        align-items: flex-start;
    }

    .hp-banner-boton { width: 100%; }
    .hp-cat-icono { width: 50px; height: 50px; }
}
</style>
