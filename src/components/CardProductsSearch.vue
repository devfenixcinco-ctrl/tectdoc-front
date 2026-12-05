<template>
    <!-- Tarjeta de producto de los listados (estilo marketplace): foto, marca, nombre y referencia -->
    <div class="pc fx-product">
        <router-link :to="{ name: 'product-one', params: { id } }" class="pc-enlace">
            <div
                class="pc-imagen"
                @touchstart.passive="alTocar"
                @touchend="alSoltar"
            >
                <!-- Slide de fotos: solo cambia con las flechas o deslizando el dedo -->
                <div class="pc-pista" :style="{ transform: `translateX(-${indice * 100}%)` }">
                    <div
                        v-for="(src, i) in imagenes"
                        :key="i"
                        class="pc-foto"
                        :aria-hidden="i !== indice"
                    >
                        <!-- Se carga la foto visible y la siguiente; las demás al llegar a ellas -->
                        <img
                            v-if="i <= vistas + 1"
                            :src="src"
                            :alt="i === indice ? titulo : ''"
                            loading="lazy"
                        />
                    </div>
                </div>

                <!-- Foto actual y total -->
                <span v-if="imagenes.length > 1" class="pc-fotos" aria-hidden="true">
                    <i class="mdi mdi-image-multiple-outline" /> {{ indice + 1 }}/{{ imagenes.length }}
                </span>
            </div>

            <div class="pc-info">
                <span class="pc-marca">{{ fabri }}</span>
                <span class="pc-nombre">{{ titulo }}</span>
                <span v-if="subtitulo" class="pc-grupo">{{ subtitulo }}</span>
                <span class="pc-ref">{{ $t('single-products.ref') }} {{ id }}</span>
            </div>
        </router-link>

        <!-- Flechas del slide (fuera del enlace: cambian la foto sin abrir el producto) -->
        <template v-if="imagenes.length > 1">
            <button
                v-show="indice > 0"
                type="button"
                class="pc-flecha pc-flecha-izq"
                :aria-label="$t('single-products.previous-image')"
                @click="mover(-1)"
            >
                <i class="mdi mdi-chevron-left" />
            </button>
            <button
                v-show="indice < imagenes.length - 1"
                type="button"
                class="pc-flecha pc-flecha-der"
                :aria-label="$t('single-products.next-image')"
                @click="mover(1)"
            >
                <i class="mdi mdi-chevron-right" />
            </button>
        </template>
    </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

// Propiedades que se le comparten al componente
const props = defineProps({
    images: {
        type: Array,
        default: () => []
    },
    name: {
        type: String,
        default: ''
    },
    fabri: {
        type: String,
        default: ''
    },
    group: {
        type: String,
        default: ''
    },
    id: {
        type: String
    }
})

// Foto que se muestra en el slide y la más lejana a la que se ha llegado (para cargar solo esas)
const indice = ref(0)
const vistas = ref(0)
const imagenes = computed(() => (props.images && props.images.length > 0 ? props.images : ['']))

// Si la tarjeta pasa a mostrar otro producto, vuelve a la primera foto
watch(imagenes, () => {
    indice.value = 0
    vistas.value = 0
})

function mover(paso) {
    const nuevo = Math.min(Math.max(indice.value + paso, 0), imagenes.value.length - 1)
    indice.value = nuevo
    vistas.value = Math.max(vistas.value, nuevo)
}

// En pantallas táctiles el slide se mueve deslizando el dedo de lado. Un deslizamiento
// no abre el producto (se cancela el clic); un toque sí. Deslizar hacia arriba o abajo
// sigue desplazando la página
let inicio = null

function alTocar(evento) {
    inicio = { x: evento.touches[0].clientX, y: evento.touches[0].clientY }
}

function alSoltar(evento) {
    if (!inicio || imagenes.value.length < 2) return
    const dx = evento.changedTouches[0].clientX - inicio.x
    const dy = evento.changedTouches[0].clientY - inicio.y
    inicio = null

    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        evento.preventDefault()
        mover(dx < 0 ? 1 : -1)
    }
}

// El nombre del artículo; si no viene, el grupo al que pertenece
const titulo = computed(() => props.name || props.group || props.id)
const subtitulo = computed(() => (props.name && props.group ? props.group : ''))
</script>

<style scoped>
.pc {
    display: flex;
    flex-direction: column;
    background: #FFFFFF;
    border: 1px solid #EAEAEA;
    border-radius: 10px;
    overflow: hidden;
    color: inherit;
    text-decoration: none;
    font-family: 'Poppins', sans-serif;
    cursor: pointer;
}

.pc-enlace {
    display: flex;
    flex-direction: column;
    flex: 1;
    color: inherit;
    text-decoration: none;
}

.pc-imagen {
    --alto-foto: clamp(150px, 15vw, 230px);
    position: relative;
    height: var(--alto-foto);
    overflow: hidden;
    border-bottom: 1px solid #F0F0F0;
}

.pc-pista {
    display: flex;
    height: 100%;
    transition: transform .35s ease;
}

.pc-foto {
    flex: 0 0 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
    box-sizing: border-box;
}

.pc-foto img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

/* Flechas: círculo blanco a los lados de la foto, visibles al pasar el mouse */
.pc-flecha {
    position: absolute;
    top: calc(clamp(150px, 15vw, 230px) / 2);
    transform: translateY(-50%);
    z-index: 2;
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 50%;
    background: #FFFFFF;
    color: #3483FA;
    font-size: 24px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, .2);
    cursor: pointer;
    opacity: 0;
    transition: opacity .2s ease, box-shadow .2s ease;
}

.pc-flecha-izq { left: 6px; }
.pc-flecha-der { right: 6px; }

.pc:hover .pc-flecha,
.pc-flecha:focus-visible {
    opacity: 1;
}

.pc-flecha:hover {
    box-shadow: 0 3px 12px rgba(0, 0, 0, .3);
}

/* En pantallas táctiles no hay mouse: las flechas se ven siempre */
@media (hover: none) {
    .pc-flecha {
        opacity: .9;
        width: 30px;
        height: 30px;
        font-size: 22px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .pc-pista { transition: none; }
}

.pc-fotos {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(0, 0, 0, .65);
    color: #FFFFFF;
    font-size: 11px;
}

.pc-info {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 14px;
}

.pc-marca {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .02em;
    text-transform: uppercase;
    color: #0080BB;
}

.pc-nombre {
    font-size: 14px;
    font-weight: 500;
    line-height: 1.35;
    color: #1A1A1A;
    min-height: 38px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.pc-grupo {
    font-size: 12px;
    color: #777777;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.pc-ref {
    font-size: 12px;
    color: #777777;
}

@media (max-width: 767px) {
    .pc-info { padding: 10px; }
    .pc-nombre { font-size: 13px; }
}
</style>
