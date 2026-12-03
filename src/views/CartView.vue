<template>
    <section>
        <div class="fx-band !bg-[#000000] !h-[300px]">
            <Header />
        </div>
    </section>

    <!-- Carrito de cotización -->
    <section class="carrito">
        <article class="fx-card carrito-lista">
            <h1 class="carrito-titulo">{{ $t('cart.title') }}</h1>
            <p v-if="items.length > 0" class="carrito-intro">{{ $t('cart.intro') }}</p>

            <!-- Carrito vacío -->
            <div v-if="items.length === 0" class="carrito-vacio">
                <i class="mdi mdi-cart-outline" aria-hidden="true" />
                <p>{{ $t('cart.empty') }}</p>
                <v-btn
                    :to="{ name: 'catalogo' }"
                    variant="flat"
                    class="fx-btn !bg-[#FF4338] !text-white !normal-case !font-poppins"
                >
                    {{ $t('cart.browse') }}
                </v-btn>
            </div>

            <ul v-else class="carrito-items">
                <li v-for="item in items" :key="`${item.brand}-${item.ref}`" class="carrito-item">
                    <router-link :to="`/product/${encodeURIComponent(item.id)}`" class="carrito-imagen">
                        <img :src="item.image || ImagenDefault" :alt="item.name || item.ref" loading="lazy">
                    </router-link>

                    <div class="carrito-datos">
                        <router-link :to="`/product/${encodeURIComponent(item.id)}`" class="carrito-nombre">
                            {{ item.name || item.ref }}
                        </router-link>
                        <p class="carrito-ref">
                            <template v-if="item.brand">{{ item.brand }} · </template>
                            {{ $t('cart.ref') }} {{ item.ref }}
                        </p>
                    </div>

                    <div class="carrito-cantidad">
                        <v-number-input
                            :model-value="item.quantity"
                            :min="1"
                            :max="MAX_QUANTITY"
                            :label="$t('cart.quantity')"
                            control-variant="split"
                            density="compact"
                            variant="outlined"
                            hide-details
                            inset
                            @update:model-value="setQuantity(item, $event)"
                        />
                    </div>

                    <v-btn
                        icon="mdi-delete-outline"
                        variant="text"
                        color="#666666"
                        :aria-label="$t('cart.remove', { name: item.name || item.ref })"
                        @click="removeFromCart(item)"
                    />
                </li>
            </ul>
        </article>

        <!-- Resumen -->
        <aside v-if="items.length > 0" class="fx-card carrito-resumen">
            <h2>{{ $t('cart.summary') }}</h2>
            <p class="carrito-total">{{ $t('cart.units', { count: cartCount }, cartCount) }}</p>
            <p class="carrito-nota">{{ $t('cart.note', { company: empresa }) }}</p>

            <v-btn
                :to="{ name: 'quote' }"
                variant="flat"
                block
                class="fx-btn carrito-boton !bg-[#FF4338] !text-white !normal-case !font-poppins"
            >
                {{ $t('cart.request_quote') }}
            </v-btn>
            <v-btn
                :to="{ name: 'catalogo' }"
                variant="outlined"
                block
                class="fx-btn carrito-boton !text-[#FF4338] !normal-case !font-poppins"
            >
                {{ $t('cart.keep_browsing') }}
            </v-btn>
        </aside>
    </section>

    <Footer />
</template>

<script setup>
import { computed, onMounted } from 'vue'

import Header from '../components/sections/Header.vue'
import Footer from '../components/sections/Footer.vue'
import ImagenDefault from '../assets/images/default.jpg'
import { MAX_QUANTITY, cartCount, cartItems, removeFromCart, setQuantity, trackCartEvent } from '../services/cart'
import { clientConfig } from '../services/config'

const items = cartItems
const empresa = computed(() => clientConfig.footer?.company || clientConfig.name || '')

onMounted(() => trackCartEvent('view_cart'))
</script>

<style scoped>
.carrito {
    position: relative;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 20px;
    width: min(96%, 1200px);
    margin: -120px auto 0;
    padding: 0 0 80px;
    font-family: 'Poppins', sans-serif;
}

.carrito-lista,
.carrito-resumen {
    background: #FFFFFF;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
    box-sizing: border-box;
}

.carrito-lista {
    flex: 1 1 560px;
    min-width: 0;
    padding: clamp(1.5rem, 3vw, 2.5rem);
}

.carrito-resumen {
    flex: 0 1 320px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.carrito-titulo {
    margin: 0 0 8px;
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    font-weight: 700;
}

.carrito-intro,
.carrito-nota {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: #555555;
}

.carrito-intro {
    margin-bottom: 20px;
}

.carrito-vacio {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 32px 0 16px;
    text-align: center;
    color: #555555;
}

.carrito-vacio i {
    font-size: 56px;
    color: #BBBBBB;
}

.carrito-items {
    margin: 0;
    padding: 0;
    list-style: none;
}

.carrito-item {
    display: grid;
    grid-template-columns: 72px 1fr 150px auto;
    align-items: center;
    gap: 16px;
    padding: 16px 0;
    border-top: 1px solid #EEEEEE;
}

.carrito-imagen {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    border: 1px solid #EEEEEE;
    border-radius: 8px;
    overflow: hidden;
}

.carrito-imagen img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

.carrito-datos {
    min-width: 0;
}

.carrito-nombre {
    font-size: 15px;
    font-weight: 600;
    color: #1A1A1A;
    text-decoration: none;
}

.carrito-nombre:hover {
    color: #FF4338;
}

.carrito-ref {
    margin: 4px 0 0;
    font-size: 13px;
    color: #666666;
}

.carrito-resumen h2 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
}

.carrito-total {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
}

.carrito-boton {
    height: 44px !important;
    border-radius: 6px !important;
    font-size: 15px !important;
}

@media (max-width: 767px) {
    .carrito-item {
        grid-template-columns: 64px 1fr auto;
        gap: 12px;
    }

    .carrito-imagen {
        width: 64px;
        height: 64px;
    }

    /* La cantidad pasa a su propia fila, bajo los datos del repuesto */
    .carrito-cantidad {
        grid-column: 2 / 3;
        grid-row: 2;
        max-width: 150px;
    }

    .carrito-resumen {
        flex-basis: 100%;
    }
}
</style>
