<template>
    <!-- Carrito de cotización: el ícono abre un resumen rápido; el detalle está en /carrito -->
    <div class="cart-menu">
        <v-menu
            v-model="abierto"
            location="bottom end"
            :offset="10"
            :close-on-content-click="false"
            transition="slide-y-transition"
        >
            <template #activator="{ props: activador }">
                <button
                    v-bind="activador"
                    type="button"
                    class="cart-button"
                    :class="{ 'cart-button--claro': !oscuro }"
                    :aria-label="$t('cart.header_label', { count: cartCount }, cartCount)"
                >
                    <i class="mdi mdi-cart-outline" aria-hidden="true" />
                    <span v-if="cartCount > 0" class="cart-button__badge">{{ cartCount > 99 ? '99+' : cartCount }}</span>
                </button>
            </template>

            <div class="mini-cart">
                <div class="mini-cart__cabecera">
                    <div>
                        <p class="mini-cart__titulo">{{ $t('cart.title') }}</p>
                        <p v-if="cartCount > 0" class="mini-cart__unidades">
                            {{ $t('cart.units', { count: cartCount }, cartCount) }}
                        </p>
                    </div>
                    <button type="button" class="mini-cart__icono" :aria-label="$t('cart.close')" @click="cerrar">
                        <i class="mdi mdi-close" aria-hidden="true" />
                    </button>
                </div>

                <!-- Aviso para deshacer "Eliminar" -->
                <div v-if="removedCount > 0" class="mini-cart__deshacer" role="status">
                    <span>{{ $t('cart.removed', { count: removedCount }, removedCount) }}</span>
                    <button type="button" @click="undoRemove">{{ $t('cart.undo') }}</button>
                </div>

                <!-- Carrito vacío -->
                <div v-if="items.length === 0" class="mini-cart__vacio">
                    <i class="mdi mdi-cart-outline" aria-hidden="true" />
                    <p>{{ $t('cart.empty') }}</p>
                    <router-link :to="{ name: 'catalogo' }" class="mini-cart__boton mini-cart__boton--principal" @click="cerrar">
                        {{ $t('cart.browse') }}
                    </router-link>
                </div>

                <template v-else>
                    <!-- Marcar o desmarcar todos -->
                    <div v-if="items.length > 1" class="mini-cart__todos">
                        <label class="mini-cart__casilla">
                            <input
                                type="checkbox"
                                :checked="todos"
                                :indeterminate="algunos"
                                @change="selectAll($event.target.checked)"
                            >
                            {{ $t('cart.select_all') }}
                        </label>
                        <button
                            type="button"
                            class="mini-cart__eliminar"
                            :disabled="selectedItems.length === 0"
                            @click="removeSelected"
                        >
                            <i class="mdi mdi-delete-outline" aria-hidden="true" />
                            {{ todos ? $t('cart.remove_all') : $t('cart.remove_short', { count: selectedItems.length }) }}
                        </button>
                    </div>

                    <ul class="mini-cart__lista">
                        <li
                            v-for="item in items"
                            :key="`${item.brand}-${item.ref}`"
                            class="mini-cart__item"
                            :class="{ 'mini-cart__item--fuera': !item.selected }"
                        >
                            <input
                                type="checkbox"
                                class="mini-cart__check"
                                :checked="item.selected"
                                :aria-label="$t('cart.select_item', { name: item.name || item.ref })"
                                @change="setSelected(item, $event.target.checked)"
                            >

                            <router-link :to="ficha(item)" class="mini-cart__imagen" @click="cerrar">
                                <img :src="item.image || ImagenDefault" :alt="item.name || item.ref" loading="lazy">
                            </router-link>

                            <div class="mini-cart__datos">
                                <router-link :to="ficha(item)" class="mini-cart__nombre" @click="cerrar">
                                    {{ item.name || item.ref }}
                                </router-link>
                                <p class="mini-cart__ref">
                                    <template v-if="item.brand">{{ item.brand }} · </template>
                                    {{ $t('cart.ref') }} {{ item.ref }}
                                </p>
                                <QuantityStepper
                                    class="stepper--sm"
                                    :model-value="item.quantity"
                                    :max="MAX_QUANTITY"
                                    :label="$t('cart.quantity')"
                                    @update:model-value="setQuantity(item, $event)"
                                />
                            </div>

                            <button
                                type="button"
                                class="mini-cart__icono"
                                :aria-label="$t('cart.remove', { name: item.name || item.ref })"
                                @click="removeFromCart(item)"
                            >
                                <i class="mdi mdi-delete-outline" aria-hidden="true" />
                            </button>
                        </li>
                    </ul>

                    <div class="mini-cart__acciones">
                        <router-link
                            v-if="selectedItems.length > 0"
                            :to="{ name: 'quote' }"
                            class="mini-cart__boton mini-cart__boton--principal"
                            @click="cerrar"
                        >
                            {{ $t('cart.request_selected', { count: selectedItems.length }) }}
                        </router-link>
                        <template v-else>
                            <p class="mini-cart__aviso">{{ $t('cart.none_selected') }}</p>
                            <span class="mini-cart__boton mini-cart__boton--principal mini-cart__boton--inactivo" aria-disabled="true">
                                {{ $t('cart.request_selected', { count: 0 }) }}
                            </span>
                        </template>
                        <router-link :to="{ name: 'cart' }" class="mini-cart__boton" @click="cerrar">
                            {{ $t('cart.view') }}
                        </router-link>
                    </div>
                </template>
            </div>
        </v-menu>
    </div>
</template>

<script setup>
import { computed, ref } from 'vue'

import ImagenDefault from '../../assets/images/default.jpg'
import QuantityStepper from '../QuantityStepper.vue'
import {
    MAX_QUANTITY,
    cartCount,
    cartItems,
    removeFromCart,
    removeSelected,
    removedCount,
    selectAll,
    selectedItems,
    setQuantity,
    setSelected,
    undoRemove
} from '../../services/cart'

defineProps({
    oscuro: {
        type: Boolean,
        default: true
    }
})

const items = cartItems
const abierto = ref(false)

const todos = computed(() => selectedItems.value.length === items.value.length)
const algunos = computed(() => selectedItems.value.length > 0 && !todos.value)

const ficha = (item) => `/product/${encodeURIComponent(item.id)}`

function cerrar() {
    abierto.value = false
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

/* Menú desplegable */
.mini-cart {
    display: flex;
    flex-direction: column;
    width: min(370px, calc(100vw - 24px));
    max-height: min(560px, calc(100vh - 100px));
    border-radius: 12px;
    background: #FFFFFF;
    box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.15), 0 8px 10px -6px rgb(0 0 0 / 0.12);
    font-family: 'Poppins', sans-serif;
    color: #1A1A1A;
    overflow: hidden;
}

.mini-cart__cabecera {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 16px 12px 20px;
    border-bottom: 1px solid #EEEEEE;
}

.mini-cart__titulo {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
}

.mini-cart__unidades {
    margin: 2px 0 0;
    font-size: 13px;
    color: #666666;
}

.mini-cart__icono {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    color: #666666;
    font-size: 20px;
    transition: background 0.15s ease, color 0.15s ease;
}

.mini-cart__icono:hover {
    background: #F2F2F2;
    color: #1A1A1A;
}

.mini-cart__lista {
    flex: 1 1 auto;
    margin: 0;
    padding: 0 20px;
    list-style: none;
    overflow-y: auto;
}

.mini-cart__item {
    display: grid;
    grid-template-columns: auto 56px 1fr auto;
    align-items: start;
    gap: 12px;
    padding: 14px 0;
}

.mini-cart__item + .mini-cart__item {
    border-top: 1px solid #EEEEEE;
}

/* Casillas de selección */
.mini-cart__check,
.mini-cart__casilla input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: #FF4338;
    cursor: pointer;
}

.mini-cart__check {
    align-self: center;
}

.mini-cart__todos {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 10px 20px;
    border-bottom: 1px solid #EEEEEE;
    font-size: 12px;
    color: #666666;
}

.mini-cart__casilla {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
    font-weight: 600;
    color: #1A1A1A;
    cursor: pointer;
}

.mini-cart__eliminar {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 6px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    color: #C62828;
    transition: background 0.15s ease;
}

.mini-cart__eliminar i {
    font-size: 16px;
}

.mini-cart__eliminar:hover:not(:disabled) {
    background: #FDECEA;
}

.mini-cart__eliminar:disabled {
    color: #BBBBBB;
    cursor: not-allowed;
}

.mini-cart__deshacer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 20px;
    background: #F4F4F4;
    font-size: 13px;
}

.mini-cart__deshacer button {
    flex: none;
    font-weight: 700;
    color: #0080BB;
}

.mini-cart__deshacer button:hover {
    text-decoration: underline;
}

/* Repuesto sin marcar: se queda en el carrito pero no se cotiza */
.mini-cart__item--fuera .mini-cart__imagen,
.mini-cart__item--fuera .mini-cart__nombre,
.mini-cart__item--fuera .mini-cart__ref {
    opacity: 0.5;
}

.mini-cart__aviso {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    text-align: center;
    color: #C62828;
}

/* Va antes que --principal en el archivo: necesita más especificidad para ganarle */
.mini-cart__boton.mini-cart__boton--inactivo,
.mini-cart__boton.mini-cart__boton--inactivo:hover {
    border-color: #E0E0E0;
    background: #E0E0E0;
    color: #8A8A8A;
    cursor: not-allowed;
}

.mini-cart__imagen {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border: 1px solid #EEEEEE;
    border-radius: 8px;
    overflow: hidden;
}

.mini-cart__imagen img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

.mini-cart__datos {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    min-width: 0;
}

.mini-cart__nombre {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    font-size: 14px;
    font-weight: 600;
    line-height: 1.35;
    color: #1A1A1A;
    text-decoration: none;
}

.mini-cart__nombre:hover {
    color: #FF4338;
}

.mini-cart__ref {
    margin: -4px 0 2px;
    font-size: 12px;
    color: #666666;
}

.mini-cart__acciones {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 20px 18px;
    border-top: 1px solid #EEEEEE;
}

.mini-cart__vacio {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 24px 24px 22px;
    text-align: center;
    font-size: 14px;
    line-height: 1.5;
    color: #555555;
}

.mini-cart__vacio i {
    font-size: 44px;
    color: #BBBBBB;
}

.mini-cart__vacio p {
    margin: 0 0 4px;
}

.mini-cart__boton {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 42px;
    border: 1px solid #FF4338;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 600;
    color: #FF4338;
    text-decoration: none;
    transition: background 0.15s ease;
}

.mini-cart__boton:hover {
    background: #FFF1F0;
}

.mini-cart__boton--principal {
    background: #FF4338;
    color: #FFFFFF;
}

.mini-cart__boton--principal:hover {
    background: #E8382E;
}
</style>
