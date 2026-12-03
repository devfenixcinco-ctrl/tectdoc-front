<template>
    <!-- Carrusel de productos recomendados (estilo marketplace) con desplazamiento automático en bucle -->
    <section
        v-if="cargando || productos.length > 0"
        class="rec-seccion"
        :class="{ 'rec-plano': plano }"
        :aria-label="titulo"
    >
        <div class="rec-cabecera" :class="{ 'rec-cabecera-extra': $slots.acciones }">
            <div class="rec-textos">
                <span v-if="subtitulo" class="rec-subtitulo">{{ subtitulo }}</span>
                <h2 class="rec-titulo">{{ titulo }}</h2>
            </div>

            <div class="rec-acciones">
                <!-- Enlaces o botones extra del encabezado (por ejemplo "Ver todo") -->
                <slot name="acciones" />

                <!-- Pausa del movimiento automático (accesibilidad) -->
                <button
                    v-if="!cargando && animable"
                    type="button"
                    class="rec-pausa"
                    :aria-label="pausado ? $t('single-products.reanudar') : $t('single-products.pausar')"
                    :title="pausado ? $t('single-products.reanudar') : $t('single-products.pausar')"
                    @click="pausado = !pausado"
                >
                    <i :class="pausado ? 'mdi mdi-play' : 'mdi mdi-pause'" />
                </button>
            </div>
        </div>

        <!-- Contenido opcional entre el encabezado y las tarjetas (por ejemplo un banner) -->
        <slot name="intermedio" />

        <div
            class="rec-contenedor"
            @mouseenter="encima = true"
            @mouseleave="encima = false"
            @focusin="encima = true"
            @focusout="encima = false"
            @touchstart.passive="pausarTemporal(6000)"
        >
            <button
                v-show="!cargando && productos.length > 3"
                type="button"
                class="rec-flecha rec-flecha-izq"
                :aria-label="$t('single-products.anterior')"
                @click="mover(-1)"
            >
                <i class="mdi mdi-chevron-left" />
            </button>

            <div ref="fila" class="rec-fila">
                <!-- Marcadores mientras llegan los productos (evita saltos de diseño) -->
                <template v-if="cargando">
                    <div v-for="n in 6" :key="n" class="rec-tarjeta rec-esqueleto" aria-hidden="true">
                        <div class="rec-imagen" />
                        <div class="rec-info">
                            <span class="rec-linea" style="width: 40%" />
                            <span class="rec-linea" style="width: 90%" />
                            <span class="rec-linea" style="width: 55%" />
                        </div>
                    </div>
                </template>

                <!-- Las copias después de la primera solo sirven para que el bucle no tenga huecos -->
                <ProductoTarjeta
                    v-for="producto in lista"
                    v-else
                    :key="producto.clave"
                    :producto="producto"
                    :oculto="producto.copia > 0"
                    class="rec-tarjeta"
                    @seleccionar="$emit('seleccionar', $event)"
                />
            </div>

            <button
                v-show="!cargando && productos.length > 3"
                type="button"
                class="rec-flecha rec-flecha-der"
                :aria-label="$t('single-products.siguiente')"
                @click="mover(1)"
            >
                <i class="mdi mdi-chevron-right" />
            </button>
        </div>
    </section>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import ProductoTarjeta from './ProductoTarjeta.vue'

const props = defineProps({
    titulo: {
        type: String,
        required: true
    },
    productos: {
        type: Array,
        default: () => []
    },
    cargando: {
        type: Boolean,
        default: false
    },
    // Texto pequeño sobre el título
    subtitulo: {
        type: String,
        default: ''
    },
    // Sin tarjeta blanca alrededor: para usarlo sobre el fondo de la propia sección
    plano: {
        type: Boolean,
        default: false
    }
})

// Se avisa cuando se abre un producto (para medirlo en analítica)
defineEmits(['seleccionar'])

// Velocidad del desplazamiento automático (píxeles por segundo)
const VELOCIDAD = 40

const fila = ref(null)

// Estado del movimiento automático
const pausado = ref(false)
const encima = ref(false)
const copias = ref(1)

// Quien prefiere menos movimiento no ve el desplazamiento automático
const reducirMovimiento = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Se mueve solo si hay suficientes productos para repetirlos en bucle
const animable = computed(() => !reducirMovimiento && props.productos.length >= 4)

// Productos repetidos las veces necesarias para que el bucle no deje huecos
const lista = computed(() => {
    const total = animable.value ? copias.value : 1
    const resultado = []
    for (let copia = 0; copia < total; copia++) {
        props.productos.forEach(producto => {
            resultado.push({ ...producto, copia, clave: `${producto.ref}-${copia}` })
        })
    }
    return resultado
})

let cuadro = 0
let ultimoTiempo = 0
let posicion = 0
let ultimaFijada = 0
let anchoBucle = 0
let pausaHasta = 0
let enPantalla = false
let observador = null

function pausarTemporal(ms) {
    pausaHasta = performance.now() + ms
}

// Mide cuánto ocupa una vuelta completa y cuántas copias hacen falta para cubrir la fila
async function medir() {
    if (!animable.value || props.cargando || !fila.value) return

    copias.value = 1
    await nextTick()

    const tarjetas = fila.value.querySelectorAll('.rec-tarjeta')
    if (tarjetas.length < 2) return

    const ultima = tarjetas[tarjetas.length - 1]
    const separacion = parseFloat(getComputedStyle(fila.value).columnGap) || 0
    const anchoVuelta = ultima.offsetLeft + ultima.offsetWidth - tarjetas[0].offsetLeft + separacion

    // Con (copias - 1) vueltas por encima del ancho visible el bucle siempre tiene a dónde avanzar
    copias.value = Math.max(2, Math.ceil(fila.value.clientWidth / anchoVuelta) + 1)
    await nextTick()

    const total = props.productos.length
    const todas = fila.value.querySelectorAll('.rec-tarjeta')
    anchoBucle = todas[total] ? todas[total].offsetLeft - todas[0].offsetLeft : 0
    posicion = fila.value.scrollLeft
    ultimaFijada = fila.value.scrollLeft
}

// Un cuadro de animación: avanza la fila y vuelve al inicio cuando termina una vuelta
function paso(tiempo) {
    cuadro = requestAnimationFrame(paso)
    const delta = Math.min(tiempo - ultimoTiempo, 64)
    ultimoTiempo = tiempo

    const el = fila.value
    if (!el || !anchoBucle || !enPantalla) return

    // Si la fila se movió por otro medio (flechas, rueda, dedo), se continúa desde ahí
    if (Math.abs(el.scrollLeft - ultimaFijada) > 1.5) {
        posicion = el.scrollLeft
        ultimaFijada = el.scrollLeft
        pausarTemporal(3000)
    }

    if (pausado.value || encima.value || performance.now() < pausaHasta) return

    posicion += VELOCIDAD * delta / 1000

    // Al terminar una vuelta se regresa a la misma posición de la primera copia (se ve igual)
    if (posicion >= anchoBucle) {
        posicion -= anchoBucle
    }
    el.scrollLeft = posicion
    ultimaFijada = el.scrollLeft
}

// Desplaza la fila casi un ancho completo hacia un lado, también en bucle hacia atrás
function mover(direccion) {
    const el = fila.value
    if (!el) return

    pausarTemporal(4000)

    // Cerca de un extremo se salta a la misma posición de la otra copia para poder seguir en bucle
    if (anchoBucle) {
        if (direccion < 0 && el.scrollLeft < el.clientWidth) {
            el.scrollLeft += anchoBucle
        } else if (direccion > 0 && el.scrollLeft >= anchoBucle) {
            el.scrollLeft -= anchoBucle
        }
        posicion = el.scrollLeft
        ultimaFijada = el.scrollLeft
    }

    el.scrollBy({ left: direccion * el.clientWidth * 0.85, behavior: 'smooth' })
}

// Reinicia las medidas cuando llegan los productos o cambia el ancho de la ventana
watch(() => [props.cargando, props.productos.length], medir, { flush: 'post' })

let temporizadorAjuste = null
function alAjustar() {
    clearTimeout(temporizadorAjuste)
    temporizadorAjuste = setTimeout(medir, 250)
}

onMounted(() => {
    medir()
    window.addEventListener('resize', alAjustar)

    // Solo se anima mientras la sección está a la vista
    if (fila.value && 'IntersectionObserver' in window) {
        observador = new IntersectionObserver(entradas => {
            enPantalla = entradas[0].isIntersecting
        })
        observador.observe(fila.value)
    } else {
        enPantalla = true
    }

    cuadro = requestAnimationFrame(paso)
})

onBeforeUnmount(() => {
    cancelAnimationFrame(cuadro)
    window.removeEventListener('resize', alAjustar)
    clearTimeout(temporizadorAjuste)
    observador?.disconnect()
})
</script>

<style scoped>
.rec-seccion {
    background: #FFFFFF;
    border-radius: 10px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
    padding: 24px;
    font-family: 'Poppins', sans-serif;
}

.rec-cabecera {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 18px;
}

.rec-textos {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
}

.rec-subtitulo {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #0080BB;
}

.rec-acciones {
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
}

.rec-plano {
    background: transparent;
    box-shadow: none;
    padding: 0;
}

.rec-titulo {
    margin: 0;
    font-size: clamp(18px, 1.6vw, 22px);
    font-weight: 600;
    color: #000000;
    letter-spacing: -.01em;
}

.rec-pausa {
    flex: none;
    width: 34px;
    height: 34px;
    border: 1px solid #DDDDDD;
    border-radius: 50%;
    background: #FFFFFF;
    color: #555555;
    font-size: 18px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: border-color .2s, color .2s;
}

.rec-pausa:hover {
    border-color: #0080BB;
    color: #0080BB;
}

.rec-contenedor {
    position: relative;
}

.rec-fila {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    padding: 4px 2px 12px;
    scrollbar-width: none;
}

.rec-fila::-webkit-scrollbar {
    display: none;
}

.rec-tarjeta {
    flex: none;
    width: clamp(160px, 15vw, 224px);
}

.rec-esqueleto {
    border: 1px solid #EAEAEA;
    border-radius: 10px;
    background: #FFFFFF;
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.rec-imagen {
    height: clamp(140px, 13vw, 200px);
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1px solid #F0F0F0;
    padding: 12px;
    box-sizing: border-box;
}

.rec-info {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px;
}

.rec-flecha {
    position: absolute;
    top: 42%;
    z-index: 2;
    width: 44px;
    height: 44px;
    margin-top: -22px;
    border: 0;
    border-radius: 50%;
    background: #FFFFFF;
    box-shadow: 0 2px 10px rgba(0, 0, 0, .25);
    color: #0080BB;
    font-size: 28px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform .2s, box-shadow .2s;
}

.rec-flecha:hover {
    transform: scale(1.08);
    box-shadow: 0 4px 14px rgba(0, 0, 0, .3);
}

.rec-flecha-izq { left: -14px; }
.rec-flecha-der { right: -14px; }

/* Esqueleto de carga */
.rec-esqueleto .rec-imagen {
    background: #F2F2F2;
}

.rec-linea {
    display: block;
    height: 12px;
    border-radius: 6px;
    background: #EDEDED;
}

/* Con botón extra en el encabezado, en pantallas pequeñas pasa a una segunda fila */
@media (max-width: 639px) {
    .rec-cabecera-extra { flex-wrap: wrap; }
    .rec-cabecera-extra .rec-acciones { width: 100%; }
    .rec-cabecera-extra .rec-pausa { margin-left: auto; }
}

@media (max-width: 767px) {
    .rec-seccion { padding: 16px; }
    .rec-flecha { display: none; }
}
</style>
