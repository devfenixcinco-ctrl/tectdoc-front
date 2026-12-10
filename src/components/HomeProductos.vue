<template>
    <div ref="raiz" class="hp-raiz">
        <!-- Explora por categoría -->
        <section
            v-if="cargandoCategorias || categorias.length > 0"
            id="categorias"
            class="hp-categorias"
            :aria-label="$t('home.featured.categories-title')"
        >
            <div class="hp-contenedor">
                <div class="hp-encabezado">
                    <span class="hp-subtitulo">{{ $t('home.featured.categories-kicker') }}</span>
                    <h2 class="hp-titulo">{{ $t('home.featured.categories-title') }}</h2>
                </div>

                <!-- Buscador de categorías, solo en el celular: con 34 categorías la lista
                     completa es muy larga -->
                <div v-if="esCelular && !cargandoCategorias && categorias.length" class="hp-cat-buscador">
                    <i class="mdi mdi-magnify" aria-hidden="true" />
                    <input
                        v-model="busquedaCategoria"
                        type="search"
                        :placeholder="$t('home.featured.search-categories')"
                        :aria-label="$t('home.featured.search-categories')"
                        enterkeyhint="search"
                    />
                </div>

                <!-- Marcadores mientras llegan las categorías -->
                <div v-if="cargandoCategorias" class="hp-cuadricula-cat" aria-hidden="true">
                    <div v-for="n in limiteCategorias" :key="n" class="hp-cat hp-cat-esqueleto" />
                </div>

                <!-- Categorías del catálogo de TecDoc con sus subcategorías -->
                <ul v-else class="hp-cuadricula-cat">
                    <li v-for="categoria in categoriasVisibles" :key="categoria.id" class="hp-cat">
                        <router-link
                            :to="rutaGrupo(categoria)"
                            class="hp-cat-cabecera"
                            :title="categoria.nombre"
                            @click="medirCategoria(categoria.nombre)"
                        >
                            <span class="hp-cat-icono">
                                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                                    <path :d="categoria.icono" fill="currentColor" />
                                </svg>
                            </span>
                            <span class="hp-cat-nombre">{{ categoria.nombre }}</span>
                        </router-link>

                        <ul v-if="categoria.subcategorias.length" class="hp-cat-sub">
                            <li v-for="sub in categoria.subcategorias.slice(0, SUBCATEGORIAS)" :key="sub.id">
                                <router-link :to="rutaGrupo(sub)" @click="medirCategoria(sub.nombre)">
                                    {{ sub.nombre }}
                                </router-link>
                            </li>
                        </ul>

                        <router-link
                            v-if="categoria.subcategorias.length > SUBCATEGORIAS"
                            :to="rutaGrupo(categoria)"
                            class="hp-cat-todo"
                        >
                            {{ $t('home.featured.show-all') }}
                        </router-link>
                    </li>
                </ul>

                <p v-if="categoriasFiltradas && !categoriasFiltradas.length" class="hp-cat-vacio">
                    {{ $t('home.featured.no-categories', { q: busquedaCategoria.trim() }) }}
                </p>

                <div v-if="!cargandoCategorias && !categoriasFiltradas && categorias.length > limiteCategorias" class="hp-cat-mas">
                    <button type="button" class="hp-ver-todo" @click="todasCategorias = !todasCategorias">
                        {{ todasCategorias ? $t('home.featured.fewer-categories') : $t('home.featured.all-categories', { n: categorias.length }) }}
                        <i :class="todasCategorias ? 'mdi mdi-chevron-up' : 'mdi mdi-chevron-down'" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </section>

        <!-- Punto donde empiezan los productos: al acercarse a él se piden (no ocupa espacio) -->
        <div ref="inicioProductos" aria-hidden="true"></div>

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
                <!-- Carrusel en bucle, con el banner de búsqueda por vehículo sobre las tarjetas -->
                <ProductosRecomendados
                    :titulo="tituloMarca"
                    :subtitulo="$t('home.featured.brand-kicker')"
                    :productos="productosMarca"
                    :cargando="cargandoMarca"
                    plano
                    @seleccionar="medirProducto('marca', $event)"
                >
                    <template #intermedio>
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
                    </template>
                </ProductosRecomendados>
            </div>
        </section>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { clientConfig } from '../services/config'
import { tecdoc } from '../services/tecdoc'
import {
    mdiCarBattery,
    mdiCarBrakeAbs,
    mdiCarClutch,
    mdiCarDoor,
    mdiCarElectricOutline,
    mdiCarLightHigh,
    mdiCarSeat,
    mdiCarSeatHeater,
    mdiCarTractionControl,
    mdiCogOutline,
    mdiCoolantTemperature,
    mdiEngineOutline,
    mdiFan,
    mdiFlashOutline,
    mdiFlaskOutline,
    mdiFuel,
    mdiGarageVariant,
    mdiGasStationOutline,
    mdiGauge,
    mdiNut,
    mdiPackageVariantClosed,
    mdiPuzzleOutline,
    mdiRadio,
    mdiShieldCar,
    mdiSnowflake,
    mdiSteering,
    mdiTire,
    mdiTools,
    mdiTowTruck,
    mdiTruckOutline,
    mdiTruckTrailer,
    mdiWeatherFog,
    mdiWeatherWindy,
    mdiWiper,
    mdiWrenchOutline
} from '@mdi/js'
import { trackEvent } from '../services/analytics'
import { buscarTarjetasPorReferencias } from '../services/productCards'
import ProductosRecomendados from './ProductosRecomendados.vue'
import CATEGORIAS_EN from '../locales/categorias-en.json'
// Correcciones de nombres que TecDoc entrega con errores (p. ej. "alimentaci¡on")
import CATEGORIAS_ES from '../locales/categorias-es.json'

const { t, locale } = useI18n()

// Icono de cada categoría principal del catálogo (trazado SVG de Material Design Icons),
// por su id de grupo en TecDoc, que no cambia con el idioma. Las que no estén aquí usan
// un engranaje.
const ICONOS = {
    705103: mdiPuzzleOutline,          // Accesorios
    701187: mdiSnowflake,               // Aire acondicionado
    700292: mdiGasStationOutline,     // Alimentación de combustible
    705095: mdiPackageVariantClosed,  // Aseguramiento de la carga
    701230: mdiTruckOutline,           // Cabina del conductor
    701240: mdiFan,                     // Calefacción / ventilación
    700202: mdiCarDoor,                // Carrocería
    700302: mdiSteering,                // Dirección
    701287: mdiTowTruck,               // Dispositivo de remolque
    700294: mdiCarClutch,              // Embrague
    700332: mdiCarSeat,                // Equipamiento del habitáculo
    703527: mdiGarageVariant,          // Equipamiento para taller
    700203: mdiCarBrakeAbs,           // Frenos
    704170: mdiWrenchOutline,          // Herramientas
    704415: mdiTools,                   // Herramientas especiales
    703521: mdiCarElectricOutline,    // Híbrido
    700201: mdiCarLightHigh,          // Iluminación / señalización
    700286: mdiGauge,                   // Instrumentos
    701273: mdiWiper,                   // Limpieza de cristales
    705972: mdiEngineOutline,          // Motor
    705705: mdiTruckTrailer,           // Piezas para remolque
    700180: mdiNut,                     // Piezas normalizadas / consumibles
    701253: mdiFuel,                    // Preparación de la mezcla
    700001: mdiFlaskOutline,           // Productos químicos
    701304: mdiCoolantTemperature,     // Refrigeración
    703042: mdiTire,                    // Ruedas / neumáticos
    703524: mdiWeatherWindy,           // Sistema de aire comprimido
    705160: mdiFlashOutline,           // Encendido / incandescencia
    701281: mdiWeatherFog,             // Sistema de escape
    700200: mdiCarBattery,             // Sistema eléctrico
    700283: mdiCarSeatHeater,         // Sistemas de confort
    700289: mdiRadio,                   // Información y comunicación
    700310: mdiShieldCar,              // Sistemas de seguridad
    700305: mdiCarTractionControl     // Tracción a las ruedas
}
const ICONO_GENERICO = mdiCogOutline

// Subcategorías que se ven en cada tarjeta antes de "Mostrar todo"
const SUBCATEGORIAS = 6

// Nodos del árbol tal como los devuelve TecDoc (en español)
const arbol = ref([])
const cargandoCategorias = ref(true)
const todasCategorias = ref(false)

// Al inicio se ven dos filas en escritorio y unas pocas en el celular
const anchoVentana = ref(typeof window !== 'undefined' ? window.innerWidth : 1280)
const esCelular = computed(() => anchoVentana.value < 768)
const limiteCategorias = computed(() => (esCelular.value ? 4 : 12))
const categoriasVisibles = computed(() =>
    categoriasFiltradas.value
    ?? (todasCategorias.value ? categorias.value : categorias.value.slice(0, limiteCategorias.value))
)

// Búsqueda de categorías en el celular: sin importar mayúsculas ni tildes. Si coincide el
// nombre de la categoría se ve completa; si coincide una subcategoría, la tarjeta muestra
// solo las subcategorías que coinciden. Sin texto (o en escritorio) devuelve null
const busquedaCategoria = ref('')
const normalizar = (texto) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
const categoriasFiltradas = computed(() => {
    const texto = normalizar(busquedaCategoria.value)
    if (!esCelular.value || !texto) return null

    return categorias.value
        .map(categoria => {
            if (normalizar(categoria.nombre).includes(texto)) return categoria
            const subcategorias = categoria.subcategorias.filter(sub => normalizar(sub.nombre).includes(texto))
            return subcategorias.length ? { ...categoria, subcategorias } : null
        })
        .filter(Boolean)
})

const porNombre = (a, b) => a.nombre.localeCompare(b.nombre, locale.value)

// TecDoc solo entrega los nombres en español (la licencia no incluye inglés), así que en
// inglés se usa la traducción propia por id de grupo y, si falta, el nombre de TecDoc
const nombreGrupo = (nodo) =>
    (locale.value === 'en' && CATEGORIAS_EN[nodo.assemblyGroupNodeId])
    || CATEGORIAS_ES[nodo.assemblyGroupNodeId]
    || nodo.assemblyGroupName

// Categorías principales y, dentro de cada una, sus subcategorías, en el idioma de la página
const categorias = computed(() => {
    const hijos = new Map()
    arbol.value.forEach(nodo => {
        if (!nodo.parentNodeId) return
        if (!hijos.has(nodo.parentNodeId)) hijos.set(nodo.parentNodeId, [])
        hijos.get(nodo.parentNodeId).push({ id: nodo.assemblyGroupNodeId, nombre: nombreGrupo(nodo) })
    })

    return arbol.value
        .filter(nodo => !nodo.parentNodeId)
        .map(nodo => ({
            id: nodo.assemblyGroupNodeId,
            nombre: nombreGrupo(nodo),
            icono: ICONOS[nodo.assemblyGroupNodeId] || ICONO_GENERICO,
            subcategorias: (hijos.get(nodo.assemblyGroupNodeId) || []).sort(porNombre)
        }))
        .sort(porNombre)
})

// Árbol de grupos de productos del catálogo (el mismo de la portada de TecDoc)
async function cargarCategorias() {
    try {
        const response = await tecdoc({
            "getArticles": {
                "articleCountry": localStorage.getItem('country'),
                "perPage": 0,
                "page": 1,
                "assemblyGroupFacetOptions": {
                    "enabled": true,
                    "assemblyGroupType": "U",
                    "includeCompleteTree": true
                }
            }
        })

        arbol.value = response.data.assemblyGroupFacets?.counts || []
    } catch (error) {
        console.log(error)
    } finally {
        cargandoCategorias.value = false
    }
}

// Listado de productos de un grupo (y de sus subgrupos)
const rutaGrupo = (grupo) => ({ name: 'products-group-page', params: { search: grupo.id, text: grupo.nombre } })

function alAjustar() {
    anchoVentana.value = window.innerWidth
}

const raiz = ref(null)
const inicioProductos = ref(null)

// Los productos se piden cuando la portada se acerca a esta zona, no al cargar la página.
// Se mide desde donde empiezan (después de las categorías) y no desde el principio del
// bloque: en el celular el bloque ya queda cerca al cargar y se hacían más de 20
// peticiones mientras se pintaba la primera pantalla (PERF-01)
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

function medirCategoria(nombre) {
    trackEvent('select_content', { content_type: 'home_category', item_id: nombre })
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
    cargarCategorias()
    window.addEventListener('resize', alAjustar)

    if (!('IntersectionObserver' in window) || !inicioProductos.value) {
        cargarProductos()
        return
    }

    observador = new IntersectionObserver(entradas => {
        if (entradas.some(entrada => entrada.isIntersecting)) {
            observador.disconnect()
            cargarProductos()
        }
    }, { rootMargin: '600px 0px' })
    observador.observe(inicioProductos.value)
})

onBeforeUnmount(() => {
    observador?.disconnect()
    window.removeEventListener('resize', alAjustar)
})
</script>

<style scoped>
.hp-raiz {
    font-family: 'Poppins', sans-serif;
    position: relative;
    z-index: 10;
}

.hp-contenedor {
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

/* Categorías: tarjetas con la categoría y sus subcategorías (como el catálogo de TecDoc) */
.hp-cuadricula-cat {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    /* Columnas fijas por ancho (6, 4, 3, 2 o 1): las 12 primeras llenan filas completas */
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: clamp(10px, 1.4vw, 20px);
}

@media (max-width: 1599px) {
    .hp-cuadricula-cat { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

@media (max-width: 1199px) {
    .hp-cuadricula-cat { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 767px) {
    .hp-cuadricula-cat { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}

@media (max-width: 479px) {
    .hp-cuadricula-cat { grid-template-columns: minmax(0, 1fr); }
}

.hp-cat {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px;
    border: 1px solid #EAEAEA;
    border-radius: 12px;
    background: #FFFFFF;
    transition: border-color .25s, box-shadow .25s;
}

.hp-cat:hover {
    border-color: #D0D0D0;
    box-shadow: 0 10px 24px -16px rgba(0, 0, 0, .35);
}

.hp-cat-cabecera {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #1A1A1A;
    text-decoration: none;
}

.hp-cat-icono {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #F3F4F7;
    color: #000000;
    font-size: 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color .3s, color .3s;
}

.hp-cat-cabecera:hover .hp-cat-icono {
    background: #FF4338;
    color: #FFFFFF;
}

.hp-cat-nombre {
    min-width: 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.25;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    /* Nombres con barra (Calefacción/Ventilación) también pasan a la segunda línea */
    overflow-wrap: anywhere;
}

.hp-cat-cabecera:hover .hp-cat-nombre {
    color: #0080BB;
}

.hp-cat-sub {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.hp-cat-sub a {
    display: block;
    position: relative;
    padding-left: 14px;
    font-size: 13px;
    line-height: 1.4;
    color: #555555;
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.hp-cat-sub a::before {
    content: '›';
    position: absolute;
    left: 2px;
    color: #999999;
}

.hp-cat-sub a:hover {
    color: #0080BB;
}

.hp-cat-todo {
    margin-top: auto;
    font-size: 13px;
    font-weight: 600;
    color: #0080BB;
    text-decoration: none;
}

.hp-cat-todo:hover {
    text-decoration: underline;
}

.hp-cat-esqueleto {
    height: 210px;
    background: #F6F6F6;
    border-color: #F0F0F0;
}

.hp-cat-buscador {
    position: relative;
    margin-bottom: 16px;
}

.hp-cat-buscador .mdi {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 20px;
    color: #8A8A8A;
    pointer-events: none;
}

.hp-cat-buscador input {
    width: 100%;
    height: 46px;
    padding: 0 14px 0 44px;
    border: 1px solid #EAEAEA;
    border-radius: 12px;
    background: #FFFFFF;
    font-family: inherit;
    font-size: 15px;
    color: #1A1A1A;
    outline: none;
    transition: border-color .25s, box-shadow .25s;
}

.hp-cat-buscador input::placeholder {
    color: #8A8A8A;
}

.hp-cat-buscador input:focus {
    border-color: #0080BB;
    box-shadow: 0 0 0 3px rgba(0, 128, 187, .15);
}

.hp-cat-vacio {
    margin: 4px 0 0;
    font-size: 14px;
    color: #555555;
    text-align: center;
}

.hp-cat-mas {
    display: flex;
    justify-content: center;
    margin-top: clamp(16px, 2vw, 24px);
}

.hp-cat-mas .hp-ver-todo {
    background: transparent;
    font-family: inherit;
    cursor: pointer;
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

/* Desde 1024px aparecen los botones laterales fijos a la derecha: se deja su ancho libre
   a ambos lados para que el contenido quede centrado y sin taparse, sin límite de ancho */
@media (min-width: 1024px) {
    .hp-contenedor {
        padding-inline: calc(clamp(95px, 6vw, 120px) + clamp(1rem, 4vw, 4rem) + 1rem);
    }
}

@media (max-width: 639px) {
    .hp-banner {
        flex-direction: column;
        align-items: flex-start;
    }

    .hp-banner-boton { width: 100%; }
}
</style>
