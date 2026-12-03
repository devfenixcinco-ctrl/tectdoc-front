<template>
    <!-- Acceso al carrito de cotización con el número de unidades -->
    <router-link
        :to="{ name: 'cart' }"
        class="cart-button"
        :class="{ 'cart-button--claro': !oscuro }"
        :aria-label="$t('cart.header_label', { count: cartCount }, cartCount)"
    >
        <i class="mdi mdi-cart-outline" aria-hidden="true" />
        <span v-if="cartCount > 0" class="cart-button__badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
    </router-link>
</template>

<script setup>
import { cartCount } from '../../services/cart'

defineProps({
    oscuro: {
        type: Boolean,
        default: true
    }
})
</script>

<style scoped>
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
    text-decoration: none;
    transition: background 0.2s ease;
}

.cart-button:hover {
    background: rgb(255 255 255 / 0.3);
}

.cart-button--claro {
    background: rgb(0 0 0 / 0.08);
    color: #1A1A1A;
}

.cart-button--claro:hover {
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
