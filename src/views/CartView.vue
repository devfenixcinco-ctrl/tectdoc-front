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

            <!-- Aviso para deshacer "Eliminar seleccionados" -->
            <div v-if="removedCount > 0" class="carrito-deshacer" role="status">
                <span>{{ $t('cart.removed', { count: removedCount }, removedCount) }}</span>
                <button type="button" @click="undoRemove">{{ $t('cart.undo') }}</button>
            </div>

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

            <!-- Marcar o desmarcar todos -->
            <div v-if="items.length > 1" class="carrito-todos">
                <label class="carrito-casilla">
                    <input
                        type="checkbox"
                        :checked="todos"
                        :indeterminate="algunos"
                        @change="selectAll($event.target.checked)"
                    >
                    {{ $t('cart.select_all') }}
                </label>
                <div class="carrito-todos__acciones">
                    <span>{{ $t('cart.selected', { count: selectedItems.length, total: items.length }) }}</span>
                    <button
                        type="button"
                        class="carrito-eliminar"
                        :disabled="selectedItems.length === 0"
                        @click="removeSelected"
                    >
                        <i class="mdi mdi-delete-outline" aria-hidden="true" />
                        {{ todos ? $t('cart.remove_all') : $t('cart.remove_selected', { count: selectedItems.length }) }}
                    </button>
                </div>
            </div>

            <ul v-if="items.length > 0" class="carrito-items">
                <li
                    v-for="item in items"
                    :key="`${item.brand}-${item.ref}`"
                    class="carrito-item"
                    :class="{ 'carrito-item--fuera': !item.selected }"
                >
                    <input
                        type="checkbox"
                        class="carrito-check"
                        :checked="item.selected"
                        :aria-label="$t('cart.select_item', { name: item.name || item.ref })"
                        @change="setSelected(item, $event.target.checked)"
                    >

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
                        <QuantityStepper
                            class="stepper--sm"
                            :model-value="item.quantity"
                            :max="MAX_QUANTITY"
                            :label="$t('cart.quantity')"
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
            <p class="carrito-total">{{ $t('cart.units_selected', { count: unidades }, unidades) }}</p>
            <p v-if="selectedItems.length === 0" class="carrito-aviso">{{ $t('cart.none_selected') }}</p>
            <p class="carrito-nota">{{ $t('cart.note', { company: empresa }) }}</p>

            <v-btn
                :to="{ name: 'quote' }"
                :disabled="selectedItems.length === 0"
                variant="flat"
                block
                class="fx-btn carrito-boton !bg-[#FF4338] !text-white !normal-case !font-poppins"
            >
                {{ $t('cart.request_selected', { count: selectedItems.length }) }}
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
import QuantityStepper from '../components/QuantityStepper.vue'
import {
    MAX_QUANTITY,
    cartItems,
    removeFromCart,
    removeSelected,
    removedCount,
    selectAll,
    selectedItems,
    setQuantity,
    setSelected,
    trackCartEvent,
    undoRemove
} from '../services/cart'
import { clientConfig } from '../services/config'

const items = cartItems
const empresa = computed(() => clientConfig.footer?.company || clientConfig.name || '')

const todos = computed(() => selectedItems.value.length === items.value.length)
const algunos = computed(() => selectedItems.value.length > 0 && !todos.value)
// Unidades de los repuestos marcados, las que van en la solicitud
const unidades = computed(() => selectedItems.value.reduce((total, item) => total + item.quantity, 0))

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
    grid-template-columns: auto 72px 1fr auto auto;
    align-items: center;
    gap: 16px;
    padding: 16px 0;
    border-top: 1px solid #EEEEEE;
}

/* Casillas de selección */
.carrito-check,
.carrito-casilla input {
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: #FF4338;
    cursor: pointer;
}

.carrito-todos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 0 14px;
    font-size: 14px;
    color: #666666;
}

.carrito-casilla {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-weight: 600;
    color: #1A1A1A;
    cursor: pointer;
}

.carrito-todos__acciones {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 16px;
}

.carrito-eliminar {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    color: #C62828;
    transition: background 0.15s ease;
}

.carrito-eliminar i {
    font-size: 18px;
}

.carrito-eliminar:hover:not(:disabled) {
    background: #FDECEA;
}

.carrito-eliminar:disabled {
    color: #BBBBBB;
    cursor: not-allowed;
}

.carrito-deshacer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin: 0 0 16px;
    padding: 10px 14px;
    border-radius: 8px;
    background: #F4F4F4;
    font-size: 14px;
    color: #1A1A1A;
}

.carrito-deshacer button {
    flex: none;
    font-weight: 700;
    color: #0080BB;
}

.carrito-deshacer button:hover {
    text-decoration: underline;
}

/* Repuesto sin marcar: se queda en el carrito pero no se cotiza */
.carrito-item--fuera .carrito-imagen,
.carrito-item--fuera .carrito-datos {
    opacity: 0.5;
}

.carrito-aviso {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: #C62828;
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
        grid-template-columns: auto 64px 1fr auto;
        gap: 12px;
    }

    .carrito-imagen {
        width: 64px;
        height: 64px;
    }

    /* La cantidad pasa a su propia fila, bajo los datos del repuesto */
    .carrito-cantidad {
        grid-column: 3 / 4;
        grid-row: 2;
    }

    .carrito-resumen {
        flex-basis: 100%;
    }
}
</style>
