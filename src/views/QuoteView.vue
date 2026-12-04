<template>
    <section>
        <div class="fx-band !bg-[#000000] !h-[300px]">
            <Header />
        </div>
    </section>

    <!-- Solicitud de cotización: formulario de contacto con los repuestos marcados en el carrito -->
    <section v-if="items.length > 0" class="solicitud">
        <article class="fx-card solicitud-formulario">
            <h1 class="solicitud-titulo">{{ $t('quote.title') }}</h1>
            <p class="solicitud-intro">{{ $t('quote.intro', { company: empresa }) }}</p>

            <ContactForm :items="items" />
        </article>

        <aside class="fx-card solicitud-resumen">
            <h2>{{ $t('quote.summary') }}</h2>
            <ul>
                <li v-for="item in items" :key="`${item.brand}-${item.ref}`">
                    <span class="solicitud-cantidad">{{ item.quantity }} ×</span>
                    <span>
                        {{ item.name || item.ref }}
                        <small>
                            <template v-if="item.brand">{{ item.brand }} · </template>{{ $t('cart.ref') }} {{ item.ref }}
                        </small>
                    </span>
                </li>
            </ul>
            <router-link :to="{ name: 'cart' }" class="solicitud-editar">
                <i class="mdi mdi-pencil-outline" aria-hidden="true" /> {{ $t('quote.edit_cart') }}
            </router-link>
        </aside>
    </section>

    <Footer />
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import Header from '../components/sections/Header.vue'
import Footer from '../components/sections/Footer.vue'
import ContactForm from '../components/ContactForm.vue'
import { selectedItems, trackCartEvent } from '../services/cart'
import { clientConfig } from '../services/config'

const router = useRouter()
const items = selectedItems
const empresa = computed(() => clientConfig.footer?.company || clientConfig.name || '')

onMounted(() => {
    // Sin repuestos marcados no hay nada que cotizar: vuelve al carrito para elegirlos
    if (items.value.length === 0) {
        router.replace({ name: 'cart' })
        return
    }

    trackCartEvent('begin_checkout', items.value)
})
</script>

<style scoped>
.solicitud {
    position: relative;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 20px;
    width: min(96%, 1100px);
    margin: -120px auto 0;
    padding: 0 0 80px;
    font-family: 'Poppins', sans-serif;
}

.solicitud-formulario,
.solicitud-resumen {
    background: #FFFFFF;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
    box-sizing: border-box;
}

.solicitud-formulario {
    flex: 1 1 520px;
    min-width: 0;
    padding: clamp(1.5rem, 4vw, 3rem);
}

.solicitud-resumen {
    flex: 0 1 340px;
    padding: 24px;
}

.solicitud-titulo {
    margin: 0 0 8px;
    font-size: clamp(1.6rem, 3vw, 2.2rem);
    font-weight: 700;
}

.solicitud-intro {
    margin: 0 0 24px;
    color: #444444;
}

.solicitud-resumen h2 {
    margin: 0 0 12px;
    font-size: 18px;
    font-weight: 700;
}

.solicitud-resumen ul {
    margin: 0 0 16px;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 12px;
    font-size: 14px;
}

.solicitud-resumen li {
    display: flex;
    gap: 8px;
}

.solicitud-resumen small {
    display: block;
    color: #666666;
}

.solicitud-cantidad {
    flex: none;
    font-weight: 600;
    color: #FF4338;
}

.solicitud-editar {
    font-size: 14px;
    font-weight: 600;
    color: #0080BB;
    text-decoration: none;
}

@media (max-width: 767px) {
    /* En móvil el resumen va primero: el usuario ve qué está cotizando antes del formulario */
    .solicitud-resumen {
        order: -1;
        flex-basis: 100%;
    }
}
</style>
