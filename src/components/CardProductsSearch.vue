<template>
    <!-- Tarjeta de producto de los listados (estilo marketplace): foto, marca, nombre y referencia -->
    <router-link
        :to="{ name: 'product-one', params: { id } }"
        class="pc fx-product"
        @mouseenter="alEntrar"
        @mouseleave="indice = 0"
        @focus="alEntrar"
        @blur="indice = 0"
    >
        <div class="pc-imagen">
            <img :src="imagenes[indice]" :alt="titulo" loading="lazy" />

            <!-- Cantidad de fotos disponibles -->
            <span v-if="imagenes.length > 1" class="pc-fotos" aria-hidden="true">
                <i class="mdi mdi-image-multiple-outline" /> {{ imagenes.length }}
            </span>
        </div>

        <div class="pc-info">
            <span class="pc-marca">{{ fabri }}</span>
            <span class="pc-nombre">{{ titulo }}</span>
            <span v-if="subtitulo" class="pc-grupo">{{ subtitulo }}</span>
            <span class="pc-ref">{{ $t('single-products.ref') }} {{ id }}</span>
        </div>
    </router-link>
</template>

<script setup>
import { ref, computed } from 'vue'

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

// Foto que se muestra: al pasar el cursor se ve la segunda, si existe
const indice = ref(0)
const imagenes = computed(() => (props.images && props.images.length > 0 ? props.images : ['']))

function alEntrar() {
    if (imagenes.value.length > 1) indice.value = 1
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

.pc-imagen {
    position: relative;
    height: clamp(150px, 15vw, 230px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
    box-sizing: border-box;
    border-bottom: 1px solid #F0F0F0;
}

.pc-imagen img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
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
