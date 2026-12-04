<template>
    <!-- Los dos logos están siempre cargados y uno encima del otro: al cambiar solo se
         cruza la opacidad, así no hay saltos mientras se carga la imagen nueva -->
    <span class="logo-alterno">
        <img
            v-for="(src, i) in logos"
            :key="src"
            :src="src"
            :alt="i === actual ? alt : ''"
            :aria-hidden="i !== actual"
            :class="{ 'logo-visible': i === actual }"
            decoding="async"
        />
    </span>
</template>

<script>
import { ref } from 'vue'

// Estado compartido por todos los logos de la página (encabezado y pie): cambian a la
// vez, con un solo temporizador, y al pasar a otra página siguen por donde iban en
// lugar de volver al primero
const actual = ref(0)
let total = 1
let usuarios = 0
let temporizador = null

function iniciar(intervalo) {
    if (temporizador || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    temporizador = setInterval(() => {
        actual.value = (actual.value + 1) % total
    }, intervalo)
}

function detener() {
    clearInterval(temporizador)
    temporizador = null
}
</script>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
    logos: {
        type: Array,
        required: true
    },
    alt: {
        type: String,
        default: 'logo'
    },
    intervalo: {
        type: Number,
        default: 2700
    }
})

onMounted(() => {
    total = props.logos.length
    actual.value %= total
    usuarios++
    iniciar(props.intervalo)
})

onBeforeUnmount(() => {
    usuarios--
    if (usuarios === 0) detener()
})
</script>

<style scoped>
/* Misma proporción que el logo de Fenix (125 x 56): los dos ocupan el mismo espacio */
.logo-alterno {
    display: inline-grid;
    aspect-ratio: 125 / 56;
}

.logo-alterno img {
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: inherit;
    opacity: 0;
    transform: scale(.95);
    transition: opacity .4s ease, transform .4s ease;
}

.logo-alterno img.logo-visible {
    opacity: 1;
    transform: none;
}
</style>
