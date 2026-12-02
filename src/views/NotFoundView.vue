<template>
    <section>
        <div class="fx-band !bg-[#000000] !h-[300px]">
            <Header />
        </div>
    </section>

    <!-- Página 404 (FUNC-05): rutas inexistentes y productos que no están en el catálogo -->
    <section class="!flex !justify-center !relative !z-[5] !mt-[-120px] !px-[16px] !pb-[80px]">
        <article
            class="fx-card !bg-[#FFFFFF] !rounded-[16px] !shadow-xl !w-full !max-w-[720px] !text-center
            !p-[clamp(1.5rem,4vw,3rem)]"
        >
            <p class="!font-poppins !font-bold !text-[#FF4338] !text-[clamp(3rem,8vw,4.5rem)] !leading-none">404</p>
            <h1 class="!font-poppins !font-bold !text-[clamp(1.6rem,3vw,2.2rem)] !my-[12px]">
                {{ $t('not_found.title') }}
            </h1>
            <p class="!font-sans !text-[#444444] !mb-[24px]">
                {{ productId ? $t('not_found.product_text', { id: productId }) : $t('not_found.text') }}
            </p>

            <!-- Buscador de repuestos por número o nombre -->
            <form class="!flex !gap-[8px] !mb-[28px] max-sm:!flex-col" role="search" @submit.prevent="search">
                <v-text-field
                    v-model="query"
                    :label="$t('not_found.search_label')"
                    prepend-inner-icon="mdi-magnify"
                    variant="outlined"
                    density="comfortable"
                    hide-details
                    class="!flex-1"
                />
                <v-btn
                    type="submit"
                    color="#FF4338"
                    size="large"
                    class="!text-white !normal-case !font-poppins !h-[48px]"
                    :disabled="!query.trim()"
                >
                    {{ $t('not_found.search') }}
                </v-btn>
            </form>

            <!-- Accesos directos -->
            <h2 class="!font-poppins !font-semibold !text-[1.05rem] !mb-[12px]">{{ $t('not_found.shortcuts') }}</h2>
            <nav class="!flex !flex-wrap !justify-center !gap-[10px]">
                <v-btn
                    v-for="link in shortcuts"
                    :key="link.label"
                    :to="link.to"
                    :prepend-icon="link.icon"
                    variant="outlined"
                    color="#1A1A1A"
                    class="!normal-case !font-poppins"
                >
                    {{ $t(link.label) }}
                </v-btn>
            </nav>
        </article>
    </section>

    <Footer />
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Header from '../components/sections/Header.vue'
import Footer from '../components/sections/Footer.vue'

defineProps({
    // Referencia buscada cuando el producto no existe en el catálogo
    productId: {
        type: String,
        default: ''
    }
})

const router = useRouter()
const query = ref('')

const shortcuts = [
    { label: 'not_found.vehicle', icon: 'mdi-car-search-outline', to: { name: 'home' } },
    { label: 'not_found.brands', icon: 'mdi-view-grid-outline', to: { name: 'catalogo' } },
    { label: 'not_found.manufacturers', icon: 'mdi-factory', to: { name: 'audience-manufacturers' } },
    { label: 'not_found.distributors', icon: 'mdi-truck-delivery-outline', to: { name: 'audience-distributors' } },
    { label: 'not_found.workshops', icon: 'mdi-wrench-outline', to: { name: 'audience-workshops' } },
    { label: 'not_found.contact', icon: 'mdi-email-outline', to: { name: 'contact' } },
]

// Misma búsqueda por nombre o número de artículo que la del encabezado
function search() {
    const text = query.value.trim()

    if (text) {
        router.push({ name: 'products', params: { search: text, type: 'Nombre de articulo' } })
    }
}
</script>
