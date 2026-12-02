<template>
    <!-- Slider de logos -->
    <div class="fx-brand-strip !w-full !h-[130px] !overflow-hidden !bg-[#a7a7a7] !py-6 !relative !z-[10]
    !flex !items-center"
    @mouseenter="pauseSlider"
    @mouseleave="resumeSlider"
    >
      <div
      class="!flex !items-center !gap-12 !w-[150px]"
      :style="{ transform: `translateX(${offset}px)` }"
      ref="sliderRef"
      >
        <!-- Logos de las marcas disponibles -->
        <img
            v-for="(logo, index) in logos"
            :key="index"
            :src="logo"
            loading="lazy"
            class="fx-brand !h-[70px] !w-[70px] !rounded-full object-contain !shadow-lg !bg-[#FFFFFF] !bg-opacity-80 !p-1"
            alt="logo"
        />
      </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// Obtener los logos de las marcas disponibles. Algunos SVG originales pesan más de
// 1 MB; se convierten a WebP de 140 px (se muestran a 70 px)
const logos = ref(
  Object.values(
    import.meta.glob('../assets/svg/small/*.svg', { eager: true, query: '?w=140&format=webp&quality=80', import: 'default' })
  )
)

// Variables y referencias para la animación del slider
const sliderRef = ref(null)
const offset = ref(0)
const SPEED = 0.5
let speed = SPEED
let animationId = null

// El slider se detiene mientras el mouse está encima para poder ver cada logo
const pauseSlider = () => { speed = 0 }
const resumeSlider = () => { speed = SPEED }

// Función para animar el slider
const animate = () => {
  offset.value -= speed

  const firstEl = sliderRef.value.children[0]
  if (firstEl && firstEl.getBoundingClientRect().right < 0) {
    logos.value.push(logos.value.shift())
    offset.value += firstEl.offsetWidth + 48
  }

  animationId = requestAnimationFrame(animate)
}

// Iniciar animación del slider
onMounted(() => {
  animationId = requestAnimationFrame(animate)
})

// Limpiar la animación al desmontar el componente
onBeforeUnmount(() => {
  cancelAnimationFrame(animationId)
})
</script>

<style scoped>
/* Estilos para el slider */
@keyframes scroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

.animate-scroll {
  animation: scroll 20s linear infinite;
  width: max-content;
}
</style>