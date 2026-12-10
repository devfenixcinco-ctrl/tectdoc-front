<template>
    <!-- Slider de logos -->
    <div class="fx-brand-strip !w-full !h-[130px] !overflow-hidden !bg-[#a7a7a7] !py-6 !relative !z-[10]
    !flex !items-center"
    >
      <!-- La cinta la mueve el navegador con una animación CSS de transform (ver estilos):
           no ocupa el hilo principal en cada cuadro como hacía requestAnimationFrame, que
           en el celular sumaba tareas largas (PERF-01). Los logos van dos veces seguidas y
           la cinta avanza lo que mide una copia, así que el bucle se ve continuo -->
      <div
      class="slider-cinta !flex !items-center !gap-12 !w-[150px]"
      :style="{ '--slider-copia': `${anchoCopia}px`, animationDuration: `${duracion}s` }"
      >
        <!-- Logos de las marcas disponibles (la segunda copia es solo visual) -->
        <img
            v-for="(logo, index) in cinta"
            :key="index"
            :src="logo"
            loading="lazy"
            class="fx-brand !h-[70px] !w-[70px] !rounded-full object-contain !shadow-lg !bg-[#FFFFFF] !bg-opacity-80 !p-1"
            :alt="index < logos.length ? 'logo' : ''"
            :aria-hidden="index >= logos.length || undefined"
        />
      </div>
    </div>
</template>

<script setup>
// Obtener los logos de las marcas disponibles. Algunos SVG originales pesan más de
// 1 MB; se convierten a WebP de 140 px (se muestran a 70 px)
const logos = Object.values(
  import.meta.glob('../assets/svg/small/*.svg', { eager: true, query: '?w=140&format=webp&quality=80', import: 'default' })
)

const cinta = [...logos, ...logos]

// Cada logo ocupa 70 px más el espacio de 48 px (gap-12) hasta el siguiente
const anchoCopia = logos.length * (70 + 48)

// La misma velocidad que tenía: 0,5 px por cuadro a 60 cuadros por segundo
const VELOCIDAD = 30
const duracion = anchoCopia / VELOCIDAD
</script>

<style scoped>
@keyframes slider-avance {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-1 * var(--slider-copia))); }
}

.slider-cinta {
  animation: slider-avance linear infinite;
}

/* El slider se detiene mientras el mouse está encima para poder ver cada logo */
.fx-brand-strip:hover .slider-cinta {
  animation-play-state: paused;
}
</style>
