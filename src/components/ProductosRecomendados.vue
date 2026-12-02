<template>
    <!-- Carrusel de productos recomendados (estilo marketplace) -->
    <section
        v-if="cargando || productos.length > 0"
        class="rec-seccion"
        :aria-label="titulo"
    >
        <h2 class="rec-titulo">{{ titulo }}</h2>

        <div class="rec-contenedor">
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

                <router-link
                    v-for="producto in productos"
                    v-else
                    :key="producto.ref"
                    :to="{ name: 'product-one', params: { id: producto.ref } }"
                    class="rec-tarjeta fx-tile"
                >
                    <div class="rec-imagen">
                        <img :src="producto.img" :alt="producto.titulo" loading="lazy" />
                    </div>
                    <div class="rec-info">
                        <span class="rec-marca">{{ producto.marca }}</span>
                        <span class="rec-nombre">{{ producto.titulo }}</span>
                        <span class="rec-ref">{{ $t('single-products.ref') }} {{ producto.ref }}</span>
                    </div>
                </router-link>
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
import { ref } from 'vue'

defineProps({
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
    }
})

const fila = ref(null)

// Desplaza la fila casi un ancho completo hacia un lado
function mover(direccion) {
    if (!fila.value) return
    fila.value.scrollBy({ left: direccion * fila.value.clientWidth * 0.85, behavior: 'smooth' })
}
</script>

<style scoped>
.rec-seccion {
    background: #FFFFFF;
    border-radius: 10px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
    padding: 24px;
    font-family: 'Poppins', sans-serif;
}

.rec-titulo {
    margin: 0 0 18px;
    font-size: clamp(18px, 1.6vw, 22px);
    font-weight: 600;
    color: #000000;
    letter-spacing: -.01em;
}

.rec-contenedor {
    position: relative;
}

.rec-fila {
    display: flex;
    gap: 14px;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    padding: 4px 2px 12px;
    scrollbar-width: none;
}

.rec-fila::-webkit-scrollbar {
    display: none;
}

.rec-tarjeta {
    flex: none;
    width: clamp(160px, 15vw, 224px);
    scroll-snap-align: start;
    border: 1px solid #EAEAEA;
    border-radius: 10px;
    background: #FFFFFF;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    text-decoration: none;
    color: inherit;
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

.rec-imagen img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

.rec-info {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px;
}

.rec-marca {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .02em;
    text-transform: uppercase;
    color: #0080BB;
}

.rec-nombre {
    font-size: 14px;
    line-height: 1.35;
    color: #1A1A1A;
    min-height: 38px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.rec-ref {
    font-size: 12px;
    color: #777777;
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

@media (max-width: 767px) {
    .rec-seccion { padding: 16px; }
    .rec-flecha { display: none; }
}
</style>
