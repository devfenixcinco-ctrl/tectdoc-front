<template>
    <!-- Navigation Drawer Menu - MOBILE. Se carga aparte cuando el navegador queda libre
         (PERF-01); lo monta y lo abre Header.vue -->
    <v-navigation-drawer
        v-model="menu"
        temporary
        location="end"
        scrim
        class="!bg-[#C7C7C7] !bg-opacity-80 !backdrop-blur-[5px]
        2xl:!hidden
        xl:!hidden
        max-[1024px]:!w-[500px] max-[1024px]:!h-[100vh] max-[1024px]:!rounded-[12px, 0, 0, 12px] max-[1024px]:!right-0 max-[1024px]:!top-0
        min-[400px]:!w-[250px] min-[400px]:!h-[100vh] min-[400px]:!rounded-[12px, 0, 0, 12px] min-[400px]:!right-0 min-[400px]:!top-0
        min-[350px]:!w-[250px] min-[350px]:!h-[100vh] min-[350px]:!rounded-[12px, 0, 0, 12px] min-[350px]:!right-0 min-[350px]:!top-0
        min-[200px]:!w-[240px] min-[200px]:!h-[100vh] min-[200px]:!rounded-[12px, 0, 0, 12px] min-[200px]:!right-0 min-[200px]:!top-0"
    >
        <template v-slot:default>
            <div class="!flex !justify-end !pr-[5px] !pt-[8px]">
                <v-btn icon="mdi-close" variant="text" :aria-label="t('a11y.close-menu')" @click="menu = false"></v-btn>
            </div>

            <!-- Vuetify marca la lista como "listbox" (lista de opciones para elegir); son
                 enlaces de navegación, así que se anuncia como navegación con su nombre -->
            <v-list role="navigation" :aria-label="t('a11y.main-menu')">
            <v-list-item
                v-for="(item, i) in items"
                :key="i"
                :title="item.title"
                :prepend-icon="item.icon"
                :to="item.route"
                link
                @click="menu = false"
            />
            </v-list>
        </template>
    </v-navigation-drawer>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const menu = defineModel({ type: Boolean, default: false })

// Items para el menu lateral
const items = [
    { title: 'Home', icon: 'mdi-home', route: { name: 'home' } },
    { title: 'Cátalogo de autopartes', icon: 'mdi-file-document-outline', route: { name: 'catalogo' } },
    { title: 'Fabricantes', icon: 'mdi-factory', route: { name: 'audience-manufacturers' } },
    { title: 'Distribuidores', icon: 'mdi-truck-delivery-outline', route: { name: 'audience-distributors' } },
    { title: 'Talleres', icon: 'mdi-wrench-outline', route: { name: 'audience-workshops' } },
    { title: 'Carrito de cotización', icon: 'mdi-cart-outline', route: { name: 'cart' } },
    { title: 'Contacto', icon: 'mdi-email-outline', route: { name: 'contact' } }
]
</script>
