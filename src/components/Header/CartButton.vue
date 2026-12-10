<template>
    <!-- Carrito de cotización: el ícono abre un resumen rápido; el detalle está en /carrito.
         El resumen (MiniCarrito.vue, con el menú de Vuetify) se descarga cuando el navegador
         queda libre y se monta al abrirlo por primera vez: así no pesa en la carga inicial
         (PERF-01). Desde ahí el menú de Vuetify maneja este mismo botón -->
    <div class="cart-menu">
        <button
            ref="boton"
            type="button"
            class="cart-button"
            :class="{ 'cart-button--claro': !oscuro }"
            :aria-label="$t('cart.header_label', { count: cartCount }, cartCount)"
            aria-haspopup="menu"
            :aria-expanded="abierto ? 'true' : 'false'"
            @click="abrirPrimeraVez"
        >
            <i class="mdi mdi-cart-outline" aria-hidden="true" />
            <span v-if="cartCount > 0" class="cart-button__badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
        </button>

        <MiniCarrito v-if="montado" v-model="abierto" :activator="boton" />
    </div>
</template>

<script setup>
import { defineAsyncComponent, ref } from 'vue'

import { cartCount } from '../../services/cart'
import { cuandoEsteLibre } from '../../services/cuandoEsteLibre'

const cargarMiniCarrito = () => import('./MiniCarrito.vue')
const MiniCarrito = defineAsyncComponent(cargarMiniCarrito)

defineProps({
    oscuro: {
        type: Boolean,
        default: true
    }
})

const boton = ref(null)
const abierto = ref(false)
const montado = ref(false)

// Se descarga antes de que haga falta para que se abra sin espera
cuandoEsteLibre(cargarMiniCarrito)

// El primer clic monta el menú ya abierto (Vuetify lo anima al aparecer); los siguientes
// los atiende el propio menú
function abrirPrimeraVez() {
    if (montado.value) return
    montado.value = true
    abierto.value = true
}
</script>

<style scoped>
.cart-menu {
    display: inline-flex;
    flex: none;
}

.cart-button {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: clamp(34px, 2.6vw, 42px);
    height: clamp(34px, 2.6vw, 42px);
    border-radius: 50%;
    background: rgb(255 255 255 / 0.15);
    color: #FFFFFF;
    font-size: clamp(20px, 1.5vw, 24px);
    transition: background 0.2s ease;
}

.cart-button:hover,
.cart-button[aria-expanded="true"] {
    background: rgb(255 255 255 / 0.3);
}

.cart-button--claro {
    background: rgb(0 0 0 / 0.08);
    color: #1A1A1A;
}

.cart-button--claro:hover,
.cart-button--claro[aria-expanded="true"] {
    background: rgb(0 0 0 / 0.15);
}

.cart-button__badge {
    position: absolute;
    top: -4px;
    right: -6px;
    min-width: 19px;
    height: 19px;
    padding: 0 5px;
    border-radius: 10px;
    background: #FF4338;
    color: #FFFFFF;
    font-family: 'Poppins', sans-serif;
    font-size: 11px;
    font-weight: 700;
    line-height: 19px;
    text-align: center;
}
</style>
