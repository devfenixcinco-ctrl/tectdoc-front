<template>
    <!-- Referencia que no está en el catálogo: página 404 (FUNC-05) -->
    <NotFoundView v-if="notFound" :product-id="idProduct" />

    <template v-else>
    <PageLoader
        :loading="isLoading"
        :minDuration="500"
        messages="Cargando información del producto..."
    >
    </PageLoader>
    <!-- Fondo decorativo de la página (banda oscura que se difumina hacia un fondo claro) -->
    <div class="fx-producto-fondo" aria-hidden="true" />
    <!-- Header -->
    <Header />

    <main class="ficha" :class="{ 'ficha-cargando': isLoading }">
        <!-- Ruta de navegación -->
        <nav class="ficha-migas" :aria-label="$t('single-products.ruta')">
            <router-link to="/catalogo">{{ $t('single-products.catalogo') }}</router-link>
            <span aria-hidden="true">›</span>
            <span v-if="producto?.group" class="ficha-miga-grupo">{{ producto.group }}</span>
            <span v-if="producto?.group" aria-hidden="true">›</span>
            <span class="ficha-miga-actual">{{ idProduct }}</span>
        </nav>

        <!-- Bloque principal: galería, información y caja de compra -->
        <section class="ficha-principal">
            <!-- Galería de imágenes -->
            <div class="ficha-galeria">
                <div v-if="isLoading" class="ficha-galeria-vacia" />
                <template v-else-if="producto">
                    <div v-if="imagenes.length > 1" class="ficha-miniaturas">
                        <button
                            v-for="(imagen, i) in imagenes"
                            :key="i"
                            type="button"
                            class="ficha-miniatura"
                            :class="{ 'ficha-miniatura-activa': i === imagenActiva }"
                            :aria-label="$t('single-products.ver-imagen', { n: i + 1 })"
                            @click="imagenActiva = i"
                            @mouseenter="imagenActiva = i"
                        >
                            <img :src="imagen" alt="" loading="lazy" />
                        </button>
                    </div>
                    <div class="ficha-imagen-principal">
                        <img :src="imagenes[imagenActiva]" :alt="titulo" />
                    </div>
                </template>
            </div>

            <!-- Información del producto -->
            <div class="ficha-info">
                <template v-if="producto">
                    <p class="ficha-marca-linea">
                        {{ $t('single-products.marca') }}
                        <strong>{{ producto.fabriName }}</strong>
                    </p>
                    <h1 class="ficha-titulo">{{ titulo }}</h1>
                    <p class="ficha-ref">
                        {{ $t('single-products.ref') }} <strong>{{ producto.partNumber }}</strong>
                        <template v-if="producto.gtin"> · EAN {{ producto.gtin }}</template>
                    </p>

                    <div v-if="destacados.length > 0" class="ficha-destacados">
                        <h2>{{ $t('single-products.que-saber') }}</h2>
                        <ul>
                            <li v-for="criterio in destacados" :key="criterio.criteriaId">
                                {{ criterio.criteriaDescription }}: <strong>{{ criterio.formattedValue }}</strong>
                            </li>
                        </ul>
                        <a href="#caracteristicas" class="ficha-enlace">{{ $t('single-products.ver-todas') }}</a>
                    </div>
                </template>
            </div>

            <!-- Caja de cotización: el sitio es un catálogo sin venta directa (no hay precios ni
                 pago). El repuesto se agrega al carrito de cotización o se cotiza por WhatsApp -->
            <aside v-if="producto" class="ficha-compra">
                <div class="ficha-compra-caja">
                    <div>
                        <p class="ficha-compra-titulo">{{ $t('single-products.cotizar-titulo') }}</p>
                        <p class="ficha-gris">{{ $t('single-products.cotizar-texto', { company: empresa }) }}</p>
                    </div>

                    <!-- Cantidad y botón en la misma fila -->
                    <div class="ficha-agregar">
                        <QuantityStepper v-model="cantidad" :max="MAX_QUANTITY" :label="$t('cart.quantity')" />
                        <v-btn
                            variant="flat"
                            prepend-icon="mdi-cart-plus"
                            class="fx-btn ficha-boton ficha-boton-carrito"
                            @click="agregarAlCarrito"
                        >
                            {{ $t('cart.add') }}
                        </v-btn>
                    </div>

                    <!-- Confirmación con acceso al carrito -->
                    <Transition name="ficha-aviso">
                        <p
                            v-if="agregado"
                            :key="avisoId"
                            class="ficha-agregado"
                            :class="{ 'ficha-agregado--lleno': agregado === 'lleno' }"
                            role="status"
                        >
                            <i :class="['mdi', agregado === 'lleno' ? 'mdi-alert-circle' : 'mdi-check-circle']" aria-hidden="true" />
                            <span>{{ $t(agregado === 'lleno' ? 'cart.full' : 'cart.added') }}</span>
                            <router-link :to="{ name: 'cart' }">{{ $t('cart.view') }}</router-link>
                        </p>
                    </Transition>

                    <!-- Alternativa: cotizar al instante por WhatsApp -->
                    <v-btn
                        v-if="whatsappCotizacion"
                        :href="whatsappCotizacion"
                        target="_blank"
                        rel="noopener"
                        variant="outlined"
                        class="fx-btn ficha-boton ficha-boton-whatsapp"
                        @click="trackEvent('click_whatsapp', { page: route.name })"
                    >
                        <i class="mdi mdi-whatsapp" aria-hidden="true" />
                        {{ $t('single-products.cotizar-whatsapp') }}
                    </v-btn>

                    <ul class="ficha-confianza">
                        <li>
                            <i class="mdi mdi-database-check-outline" />
                            <span>
                                <strong>{{ $t('single-products.datos-titulo') }}</strong>
                                {{ $t('single-products.datos-texto') }}
                            </span>
                        </li>
                        <li>
                            <i class="mdi mdi-car-cog" />
                            <span>
                                <strong>{{ $t('single-products.revise-titulo') }}</strong>
                                {{ $t('single-products.revise-texto') }}
                            </span>
                        </li>
                        <li>
                            <i class="mdi mdi-handshake-outline" />
                            <span>
                                <strong>{{ $t('single-products.proveedores-titulo') }}</strong>
                                {{ $t('single-products.proveedores-texto') }}
                            </span>
                        </li>
                    </ul>
                </div>
            </aside>
        </section>

        <!-- Características y compatibilidad -->
        <section v-if="producto" id="caracteristicas" class="ficha-detalle">
            <div class="ficha-tarjeta ficha-tarjeta-ancha">
                <h2>{{ $t('single-products.caracteristicas') }}</h2>
                <div class="ficha-tabla-caja">
                    <table class="ficha-tabla">
                        <tbody>
                            <tr v-for="fila in filasTabla" :key="fila.key">
                                <th scope="row">{{ fila.clave }}</th>
                                <td>{{ fila.valor }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div v-if="oemAgrupado.length > 0" class="ficha-tarjeta">
                <h2>{{ $t('single-products.compatibilidad') }}</h2>
                <p class="ficha-gris">{{ $t('single-products.compatibilidad-texto') }}</p>
                <div class="ficha-oem">
                    <div v-for="grupo in oemAgrupado" :key="grupo.marca" class="ficha-oem-fila">
                        <span class="ficha-oem-marca">{{ grupo.marca }}</span>
                        <span class="ficha-oem-numeros">
                            <span v-for="numero in grupo.numeros" :key="numero" class="ficha-chip">{{ numero }}</span>
                        </span>
                    </div>
                </div>
            </div>
        </section>

        <!-- Los carruseles aparecen cuando ya está la ficha: si se mostraran mientras carga,
             quedarían arriba y la ficha los empujaría hacia abajo al llegar (CLS, PERF-01) -->
        <template v-if="!isLoading">
            <!-- Productos similares (mismo tipo de repuesto) -->
            <ProductosRecomendados
                :titulo="$t('single-products.similares')"
                :productos="similares"
                :cargando="cargandoRecomendados"
            />

            <!-- Más productos de la misma marca -->
            <ProductosRecomendados
                :titulo="$t('single-products.mas-de', { marca: producto?.fabriName || '' })"
                :productos="mismaMarca"
                :cargando="cargandoRecomendados"
            />

            <!-- Otros repuestos relacionados -->
            <ProductosRecomendados
                :titulo="$t('single-products.relacionados')"
                :productos="relacionados"
                :cargando="cargandoRecomendados"
            />
        </template>
    </main>

    <!-- Footer -->
    <Footer />
    </template>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { tecdoc } from '../services/tecdoc'
import { setPageTitle } from '../services/pageTracking'
import NotFoundView from './NotFoundView.vue'
import { trackEvent } from '../services/analytics'
import { clientConfig } from '../services/config'
import { MAX_QUANTITY, addToCart } from '../services/cart'
import QuantityStepper from '../components/QuantityStepper.vue'

import Header from '../components/sections/Header.vue'
import Footer from '../components/sections/Footer.vue'

import ProductosRecomendados from '../components/ProductosRecomendados.vue'
import { aTarjeta } from '../services/productCards'

import ImagenDefault from '../assets/images/default.jpg'

import PageLoader from '../components/PageLoader.vue'


import { useRoute } from 'vue-router'

import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const route = useRoute()

// Obtener variables de la URL
const idProduct = ref(route.params.id)

// Lista de productos disponibles
const infoProduct = ref([])

const isLoading = ref(true)

// TecDoc respondió sin artículos para esa referencia
const notFound = ref(false)

// Producto que se está mostrando
const producto = computed(() => infoProduct.value[0] || null)

// Nombre del cliente para los textos de la caja de cotización
const empresa = computed(() => clientConfig.footer?.company || clientConfig.name || '')

// Carrito de cotización: cantidad elegida y confirmación ('ok' o 'lleno') tras agregar
const cantidad = ref(1)
const agregado = ref(null)
// Cambia en cada clic para repetir la animación del aviso
const avisoId = ref(0)

function agregarAlCarrito() {
    const p = producto.value

    const ok = addToCart({
        ref: p.partNumber,
        id: idProduct.value,
        name: p.name,
        brand: p.fabriName,
        image: p.images?.[0] || ''
    }, cantidad.value)

    agregado.value = ok ? 'ok' : 'lleno'
    avisoId.value++
    cantidad.value = 1
}

// Cotización por WhatsApp con el nombre, la referencia y la marca del repuesto ya escritos.
// Sin número configurado queda solo el formulario.
const whatsappCotizacion = computed(() => {
    const numero = String(clientConfig.whatsapp || '').replace(/\D/g, '')

    if (!numero || !producto.value) {
        return null
    }

    const mensaje = t('single-products.cotizar-mensaje', {
        nombre: producto.value.name,
        ref: producto.value.partNumber,
        marca: producto.value.fabriName
    })

    return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`
})

// Imagen que se ve en grande dentro de la galería
const imagenActiva = ref(0)

// Imágenes del producto (la imagen por defecto si TecDoc no trae ninguna)
const imagenes = computed(() => {
    const lista = producto.value?.images || []
    return lista.length > 0 ? lista : [ImagenDefault]
})

// Título de la ficha: tipo de artículo, marca y referencia
const titulo = computed(() => {
    if (!producto.value) return ''
    return `${producto.value.name} ${producto.value.fabriName} ${producto.value.partNumber}`.replace(/\s+/g, ' ').trim()
})

// Primeras características de TecDoc para el resumen junto al título
const destacados = computed(() => (producto.value?.criteria || []).slice(0, 5))

// Filas de la tabla de características: datos generales y criterios de TecDoc
const filasTabla = computed(() => {
    if (!producto.value) return []

    const p = producto.value
    const generales = [
        [t('single-products.marca'), p.fabriName],
        [t('single-products.numero-articulo'), p.partNumber],
        [t('single-products.grupo'), p.group],
        ['GTIN/EAN', p.gtin],
        [t('single-products.unidad-embalaje'), p.unitPerEmbalaje],
        [t('single-products.cantidad-unidad'), p.quantityPerUnit]
    ]
    const criterios = (p.criteria || []).map(c => [c.criteriaDescription, c.formattedValue])

    return [...generales, ...criterios]
        .filter(([, valor]) => valor !== undefined && valor !== null && valor !== '')
        .map(([clave, valor], i) => ({ clave, valor, key: i }))
})

// Números OEM agrupados por fabricante del vehículo (sin repetir ni mezclar marcas combinadas)
const oemAgrupado = computed(() => {
    const mapa = new Map()
    for (const oem of producto.value?.oem || []) {
        if (!oem.mfrName || oem.mfrName.includes('/')) continue
        if (!mapa.has(oem.mfrName)) mapa.set(oem.mfrName, new Set())
        mapa.get(oem.mfrName).add(oem.articleNumber)
    }
    return [...mapa.entries()]
        .slice(0, 8)
        .map(([marca, numeros]) => ({ marca, numeros: [...numeros].slice(0, 6) }))
})

// Recomendaciones
const similares = ref([])
const mismaMarca = ref([])
const relacionados = ref([])
const cargandoRecomendados = ref(true)

// Función para obtener la información del producto desde la API
async function getInfoProduct() {
    try {
        let response = await tecdoc({
            "getArticles": {
                "articleCountry": localStorage.getItem('country'),
                "searchQuery": idProduct.value,
                "perPage": 5,
                "page": 1,
                "includeAll": true
            }
        });

        if (response.data.articles?.length === 0) {
            notFound.value = true
            setPageTitle(t('page_titles.not_found'), route.fullPath)
            return
        }

        infoProduct.value = response.data.articles.map(item => ({
            fabriName: item.mfrName,
            group: item.genericArticles.map(item => item.genericArticleDescription).join(', ') || "",
            // Tipo de artículo principal: el mismo nombre que usa el backend en el título
            name: item.genericArticles[0]?.genericArticleDescription || "",
            gtin: item.gtins[0],
            partNumber: item.articleNumber,
            unitPerEmbalaje: item.misc.quantityPerPackage,
            quantityPerUnit: item.misc.quantityPerPartPerPackage,
            price: item.price ? `$ ${item.price}` : '$0',
            // 800 px basta para el tamaño en pantalla; la de 3200 px pesaba varias veces más
            images: item.images.map(img => img.imageURL800 || img.imageURL1600 || img.imageURL3200),
            criteria: item.articleCriteria,
            oem: item.oemNumbers || [],
            supplierId: item.dataSupplierId,
            genericIds: item.genericArticles.map(g => g.genericArticleId)
        }));

        // Mismo título que genera el backend: nombre, referencia y marca
        const product = infoProduct.value[0]
        setPageTitle(`${product.name} ${product.partNumber} - ${product.fabriName}`.trim(), route.fullPath)

        // Vista de producto (ANA-05) con el formato de comercio electrónico de GA4.
        // No hay precio de venta, así que no se envía valor ni moneda.
        trackEvent('view_item', {
            ecommerce: {
                items: [{
                    item_id: product.partNumber,
                    item_name: product.name,
                    item_brand: product.fabriName
                }]
            }
        })
    } catch (error) {
        console.log(error);
    }
}

// Busca artículos con un filtro de TecDoc y deja solo los que tienen foto, sin el producto actual
async function buscarRecomendados(filtro, cantidad = 14) {
    const response = await tecdoc({
        "getArticles": {
            "articleCountry": localStorage.getItem('country'),
            "perPage": cantidad,
            "page": 1,
            "includeGenericArticles": true,
            "includeImages": true,
            ...filtro
        }
    })

    return (response.data.articles || [])
        .map(aTarjeta)
        .filter(tarjeta => tarjeta.conImagen && tarjeta.ref !== producto.value.partNumber)
}

// Tipos de repuesto (TecDoc) para que los carruseles no se vean todos iguales:
// filtros, arranque y alternador de la misma marca, y carrocería, eléctrico y transmisión de cualquier marca
const TIPOS_MISMA_MARCA = [8, 7, 9, 2, 4]
const TIPOS_VARIADOS = [50, 20, 1, 34, 572, 5]

// Pide pocos productos de cada tipo y los intercala, así se alternan repuestos distintos
async function buscarVariados(tipos, filtroExtra = {}) {
    const porTipo = 4
    const listas = await Promise.all(
        tipos.map(id => buscarRecomendados({ genericArticleIds: [id], ...filtroExtra }, porTipo).catch(() => []))
    )

    const mezclados = []
    for (let i = 0; i < porTipo; i++) {
        for (const lista of listas) {
            if (lista[i]) mezclados.push(lista[i])
        }
    }
    return mezclados
}

// Carga los tres carruseles sin bloquear la ficha: si uno falla, solo queda vacío
async function getRecomendados() {
    const p = producto.value
    if (!p) {
        cargandoRecomendados.value = false
        return
    }

    const [idPrincipal] = p.genericIds
    const [a, b, c] = await Promise.allSettled([
        idPrincipal ? buscarRecomendados({ genericArticleIds: [idPrincipal] }) : Promise.resolve([]),
        p.supplierId ? buscarVariados(TIPOS_MISMA_MARCA, { dataSupplierIds: [p.supplierId] }) : Promise.resolve([]),
        buscarVariados(TIPOS_VARIADOS)
    ])

    similares.value = a.status === 'fulfilled' ? a.value.slice(0, 12) : []
    mismaMarca.value = b.status === 'fulfilled' ? b.value.slice(0, 12) : []
    relacionados.value = c.status === 'fulfilled' ? c.value.slice(0, 12) : []
    cargandoRecomendados.value = false
}

// Llamar a la función para obtener la información del producto cuando el componente se monta
onMounted(async () => {
    await getInfoProduct();
    isLoading.value = false
    // Las recomendaciones se piden después para que la ficha aparezca primero
    if (!notFound.value) {
        getRecomendados()
    }
});
</script>

<style scoped>
.ficha {
    width: min(96%, 1320px);
    margin: 0 auto;
    padding: 20px 0 56px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    font-family: 'Poppins', sans-serif;
    color: #1A1A1A;
}

/* Mientras carga, la ficha ocupa al menos una pantalla: así el pie de página no queda a la
   vista y no salta hacia abajo cuando llega el producto (CLS, PERF-01) */
.ficha-cargando {
    min-height: 100vh;
}

/* Ruta de navegación sobre la banda oscura */
.ficha-migas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #E6E6E6;
    padding: 0 4px;
}

.ficha-migas a {
    color: #FFFFFF;
    font-weight: 500;
}

.ficha-migas a:hover {
    text-decoration: underline;
}

.ficha-miga-actual {
    color: #FFFFFF;
    font-weight: 600;
}

.ficha-miga-grupo {
    max-width: 40ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

/* Bloque principal */
.ficha-principal {
    background: #FFFFFF;
    border-radius: 10px;
    box-shadow: 0 6px 24px rgba(0, 0, 0, .14);
    display: flex;
    flex-wrap: wrap;
    align-items: stretch;
}

.ficha-galeria {
    flex: 1 1 520px;
    min-width: 0;
    padding: 24px;
    display: flex;
    gap: 16px;
}

/* Recuadro mientras carga: mismo alto que la foto principal, para que la ficha no salte
   al llegar la imagen (CLS, PERF-01) */
.ficha-galeria-vacia {
    flex: 1;
    min-height: 460px;
    border-radius: 8px;
    background: #F2F2F2;
}

.ficha-miniaturas {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-self: flex-start;
    max-height: 460px;
    overflow-y: auto;
    padding-right: 2px;
    scrollbar-width: thin;
}

.ficha-miniatura {
    flex: none;
}

.ficha-miniatura {
    width: 64px;
    height: 64px;
    padding: 4px;
    background: #FFFFFF;
    border: 1px solid #DDDDDD;
    border-radius: 6px;
    cursor: pointer;
    transition: border-color .2s;
}

.ficha-miniatura img {
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.ficha-miniatura:hover,
.ficha-miniatura-activa {
    border: 2px solid #0080BB;
}

.ficha-imagen-principal {
    flex: 1;
    min-width: 0;
    height: 460px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.ficha-imagen-principal img {
    max-width: 100%;
    max-height: 440px;
    object-fit: contain;
}

/* Información */
.ficha-info {
    flex: 1 1 340px;
    min-width: 0;
    padding: 24px 24px 24px 8px;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.ficha-marca-linea {
    margin: 0;
    font-size: 13px;
    color: #666666;
}

.ficha-marca-linea strong {
    color: #1A1A1A;
}

.ficha-titulo {
    margin: 0;
    font-size: clamp(20px, 1.8vw, 26px);
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -.01em;
}

.ficha-ref {
    margin: 0;
    font-size: 13px;
    color: #666666;
}

.ficha-ref strong {
    color: #1A1A1A;
}

.ficha-destacados {
    border-top: 1px solid #EEEEEE;
    padding-top: 16px;
}

.ficha-destacados h2 {
    margin: 0 0 10px;
    font-size: 16px;
    font-weight: 600;
}

.ficha-destacados ul {
    margin: 0;
    padding-left: 20px;
    font-size: 14px;
    line-height: 1.9;
    color: #333333;
    list-style: disc;
}

.ficha-enlace {
    display: inline-block;
    margin-top: 10px;
    font-size: 14px;
    font-weight: 500;
    color: #0080BB;
}

.ficha-enlace:hover {
    text-decoration: underline;
}

/* Caja de compra */
.ficha-compra {
    flex: 0 1 360px;
    min-width: 280px;
    padding: 20px 24px 24px 0;
    box-sizing: border-box;
}

.ficha-compra-caja {
    border: 1px solid #DDDDDD;
    border-radius: 10px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.ficha-compra-titulo {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: #1A1A1A;
}

.ficha-gris {
    margin: 2px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: #666666;
}

.ficha-agregar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

/* Si no cabe junto a la cantidad, el botón pasa debajo a todo el ancho */
.ficha-boton.ficha-boton-carrito {
    flex: 1 1 auto;
    width: auto !important;
    padding: 0 14px !important;
    font-size: 14px !important;
    background: #FF4338 !important;
    color: #FFFFFF !important;
}

.ficha-boton-carrito :deep(.v-btn__prepend) {
    margin-inline-end: 6px;
}

.ficha-boton-whatsapp {
    gap: 8px;
    border-color: #D0D0D0 !important;
    color: #1A1A1A !important;
}

.ficha-boton-whatsapp .mdi-whatsapp {
    font-size: 20px;
    color: #25D366;
}

.ficha-agregado {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin: 0;
    padding: 8px 12px;
    border-radius: 6px;
    background: #E8F6EE;
    font-size: 13px;
    line-height: 1.4;
    color: #0A6B40;
}

.ficha-agregado--lleno {
    background: #FDF1E6;
    color: #9A4B00;
}

.ficha-agregado a {
    margin-left: auto;
    font-weight: 600;
    color: #0080BB;
}

.ficha-aviso-enter-active {
    transition: opacity 0.2s ease, transform 0.2s ease;
}

.ficha-aviso-enter-from {
    opacity: 0;
    transform: translateY(-4px);
}

.ficha-boton {
    width: 100%;
    height: 44px !important;
    border-radius: 6px !important;
    font-family: 'Poppins', sans-serif !important;
    font-size: 15px !important;
    font-weight: 600 !important;
    letter-spacing: normal !important;
    text-transform: none !important;
}

.ficha-confianza {
    margin: 0;
    padding: 14px 0 0;
    border-top: 1px solid #EEEEEE;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-size: 13px;
    line-height: 1.45;
    color: #555555;
}

.ficha-confianza li {
    display: flex;
    gap: 10px;
}

.ficha-confianza i {
    flex: none;
    font-size: 20px;
    line-height: 1.2;
    color: #0080BB;
}

.ficha-confianza strong {
    color: #1A1A1A;
}

/* Características y compatibilidad */
.ficha-detalle {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-start;
}

.ficha-tarjeta {
    flex: 1 1 360px;
    min-width: 0;
    background: #FFFFFF;
    border-radius: 10px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
    padding: 28px;
}

.ficha-tarjeta-ancha {
    flex: 1.4 1 520px;
}

.ficha-tarjeta h2 {
    margin: 0 0 16px;
    font-size: clamp(18px, 1.6vw, 22px);
    font-weight: 600;
}

.ficha-tarjeta > .ficha-gris {
    margin: -8px 0 18px;
}

.ficha-tabla-caja {
    overflow-x: auto;
    border: 1px solid #EEEEEE;
    border-radius: 8px;
}

.ficha-tabla {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
}

.ficha-tabla tr:nth-child(odd) {
    background: #F7F7F7;
}

.ficha-tabla th,
.ficha-tabla td {
    padding: 13px 18px;
    text-align: left;
    vertical-align: top;
}

.ficha-tabla th {
    width: 42%;
    font-weight: 600;
    color: #333333;
}

.ficha-oem {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.ficha-oem-fila {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    align-items: center;
}

.ficha-oem-marca {
    width: 120px;
    font-size: 13px;
    font-weight: 600;
    color: #333333;
}

.ficha-oem-numeros {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.ficha-chip {
    padding: 6px 12px;
    border-radius: 999px;
    background: #F2F2F2;
    font-size: 13px;
    font-weight: 500;
}

@media (max-width: 1100px) {
    .ficha-compra {
        flex: 1 1 100%;
        padding: 0 24px 24px;
    }

    .ficha-compra-caja {
        max-width: 520px;
    }
}

@media (max-width: 767px) {
    .ficha-galeria {
        padding: 16px;
        flex-direction: column-reverse;
    }

    .ficha-miniaturas {
        flex-direction: row;
        justify-content: center;
    }

    /* Alto fijo de la foto en celular: así el recuadro de carga mide lo mismo y la
       información no salta al llegar la imagen (CLS, PERF-01) */
    .ficha-imagen-principal {
        flex: none;
        height: 300px;
    }

    .ficha-imagen-principal img {
        max-height: 100%;
    }

    /* Foto (300 px) + separación (16 px) + fila de miniaturas (64 px) */
    .ficha-galeria-vacia {
        flex: none;
        min-height: 380px;
    }

    .ficha-miniaturas {
        max-height: none;
        overflow-x: auto;
        overflow-y: hidden;
        max-width: 100%;
    }

    .ficha-info {
        padding: 0 16px 16px;
    }

    .ficha-compra {
        padding: 0 16px 16px;
    }

    .ficha-tarjeta {
        padding: 20px 16px;
    }

    .ficha-tabla th,
    .ficha-tabla td {
        padding: 11px 12px;
    }

    .ficha-oem-marca {
        width: 100%;
    }
}
</style>
