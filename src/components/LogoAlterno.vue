<template>
    <span class="logo-alterno">
        <!-- Los dos logos están siempre cargados y uno encima del otro, así no hay saltos
             mientras se carga la imagen nueva. Al cambiar, el actual se desvanece y se
             encoge, y después aparece el siguiente con un pequeño zoom -->

        <img
            v-for="(src, i) in logos"
            :key="src"
            :src="src"
            :alt="i === actual ? alt : ''"
            :aria-hidden="i !== actual"
            :class="{ 'logo-visible': i === actual && visible }"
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
const visible = ref(true)
let total = 1
let usuarios = 0
let temporizador = null
let entrada = null

// Lo que tarda en desaparecer el logo actual antes de mostrar el siguiente (igual que
// la transición del CSS)
const SALIDA_MS = 400

function iniciar(intervalo) {
    if (temporizador || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    temporizador = setInterval(() => {
        // primero sale el actual...
        visible.value = false
        entrada = setTimeout(() => {
            // ...y luego entra el siguiente
            actual.value = (actual.value + 1) % total
            visible.value = true
        }, SALIDA_MS)
    }, intervalo)
}

function detener() {
    clearInterval(temporizador)
    clearTimeout(entrada)
    temporizador = null
    // Si se detiene a mitad del cambio, el logo no se queda oculto
    visible.value = true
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
    /* filter: para el brillo al pasar el mouse (efectos.css) */
    transition: opacity .4s ease, transform .4s ease, filter .4s;
}

.logo-alterno img.logo-visible {
    opacity: 1;
    transform: none;
}
</style>
