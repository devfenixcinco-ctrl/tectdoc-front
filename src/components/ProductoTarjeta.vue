<template>
    <!-- Tarjeta de producto: foto, marca, nombre y referencia; lleva a la ficha del producto -->
    <router-link
        :to="{ name: 'product-one', params: { id: producto.ref } }"
        class="tarjeta fx-tile"
        :aria-hidden="oculto ? 'true' : null"
        :tabindex="oculto ? -1 : null"
        @click="$emit('seleccionar', producto)"
    >
        <div class="tarjeta-imagen">
            <img :src="producto.img" :alt="oculto ? '' : producto.titulo" loading="lazy" />
        </div>
        <div class="tarjeta-info">
            <span class="tarjeta-marca">{{ producto.marca }}</span>
            <span class="tarjeta-nombre">{{ producto.titulo }}</span>
            <span class="tarjeta-ref">{{ $t('single-products.ref') }} {{ producto.ref }}</span>
        </div>
    </router-link>
</template>

<script setup>
defineProps({
    producto: {
        type: Object,
        required: true
    },
    // Copias decorativas del carrusel en bucle: se ocultan para lectores de pantalla y teclado
    oculto: {
        type: Boolean,
        default: false
    }
})

defineEmits(['seleccionar'])
</script>

<style scoped>
.tarjeta {
    border: 1px solid #EAEAEA;
    border-radius: 10px;
    background: #FFFFFF;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    text-decoration: none;
    color: inherit;
    font-family: 'Poppins', sans-serif;
}

.tarjeta-imagen {
    height: var(--tarjeta-alto, clamp(140px, 13vw, 200px));
    display: flex;
    align-items: center;
    justify-content: center;
    border-bottom: 1px solid #F0F0F0;
    padding: 12px;
    box-sizing: border-box;
}

.tarjeta-imagen img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
}

.tarjeta-info {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 14px;
}

.tarjeta-marca {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: .02em;
    text-transform: uppercase;
    color: #0080BB;
}

.tarjeta-nombre {
    font-size: 14px;
    line-height: 1.35;
    color: #1A1A1A;
    min-height: 38px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.tarjeta-ref {
    font-size: 12px;
    color: #777777;
}
</style>
