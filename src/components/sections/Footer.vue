<template>
    <footer class="fx-footer ft">
        <!-- Línea de color de la marca en el borde superior -->
        <div class="ft-acento" aria-hidden="true" />

        <div class="ft-contenedor">
            <div class="ft-grid">
                <!-- Marca: logo, descripción y redes sociales -->
                <div class="ft-marca">
                    <!-- El espacio del logo es fijo para que nada se mueva al cambiar de logo -->
                    <RouterLink to="/" class="ft-logo" :aria-label="$t('footer.pages.home')">
                        <img
                            :src="LogoAMostrar"
                            alt="logo"
                            :class="['logo-base', isEntering ? 'logo-entrando' : 'logo-saliendo']"
                            loading="lazy"
                        />
                    </RouterLink>

                    <p class="ft-descripcion">{{ $t('footer.description') }}</p>

                    <div v-if="socialLinks.length > 0" class="ft-redes">
                        <a
                            v-for="social in socialLinks"
                            :key="social.name"
                            :href="social.href"
                            target="_blank"
                            rel="noopener"
                            class="ft-red"
                            :aria-label="social.name"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="social.icon" /></svg>
                        </a>
                    </div>
                </div>

                <!-- Navegación -->
                <nav class="ft-columna" :aria-label="$t('footer.titles.navigation')">
                    <h2 class="ft-titulo">{{ $t('footer.titles.navigation') }}</h2>
                    <ul class="ft-lista">
                        <li v-for="enlace in navegacion" :key="enlace.to">
                            <RouterLink :to="enlace.to" class="ft-enlace" :class="{ 'ft-enlace-activo': esActivo(enlace.to) }">
                                {{ $t(enlace.texto) }}
                            </RouterLink>
                        </li>
                    </ul>
                </nav>

                <!-- Soluciones por tipo de cliente -->
                <nav class="ft-columna" :aria-label="$t('footer.titles.solutions')">
                    <h2 class="ft-titulo">{{ $t('footer.titles.solutions') }}</h2>
                    <ul class="ft-lista">
                        <li v-for="enlace in soluciones" :key="enlace.to">
                            <RouterLink :to="enlace.to" class="ft-enlace" :class="{ 'ft-enlace-activo': esActivo(enlace.to) }">
                                {{ $t(enlace.texto) }}
                            </RouterLink>
                        </li>
                    </ul>
                </nav>

                <!-- Legal -->
                <nav class="ft-columna" :aria-label="$t('footer.titles.legal')">
                    <h2 class="ft-titulo">{{ $t('footer.titles.legal') }}</h2>
                    <ul class="ft-lista">
                        <li v-for="enlace in legales" :key="enlace.to">
                            <RouterLink :to="enlace.to" class="ft-enlace" :class="{ 'ft-enlace-activo': esActivo(enlace.to) }">
                                {{ $t(enlace.texto) }}
                            </RouterLink>
                        </li>
                        <li v-if="hasConsentManager()">
                            <!-- Vuelve a abrir el banner del gestor de consentimiento -->
                            <button type="button" class="cky-banner-element ft-enlace ft-enlace-boton" @click="openConsentSettings">
                                {{ $t('footer.pages.cookie_settings') }}
                            </button>
                        </li>
                    </ul>
                </nav>

                <!-- Contacto: datos de la empresa (FUNC-04), configurados por cliente -->
                <div class="ft-columna">
                    <h2 class="ft-titulo">{{ $t('footer.titles.contact') }}</h2>

                    <address v-if="tieneDatos" class="ft-datos">
                        <p v-if="footer.company" class="ft-empresa">
                            {{ footer.company }}
                            <span v-if="footer.tax_id" class="ft-nit">NIT {{ footer.tax_id }}</span>
                        </p>
                        <p v-if="footer.address" class="ft-dato">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="mdiMapMarkerOutline" /></svg>
                            <span>{{ footer.address }}</span>
                        </p>
                        <p v-if="footer.phone" class="ft-dato">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="mdiPhoneOutline" /></svg>
                            <a :href="`tel:${footer.phone.replace(/[^\d+]/g, '')}`" class="ft-enlace" @click="trackContactClick('click_phone')">{{ footer.phone }}</a>
                        </p>
                        <p v-if="footer.email" class="ft-dato">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="mdiEmailOutline" /></svg>
                            <a :href="`mailto:${footer.email}`" class="ft-enlace" @click="trackContactClick('click_email')">{{ footer.email }}</a>
                        </p>
                    </address>

                    <p class="ft-ayuda">{{ $t('footer.help') }}</p>

                    <div class="ft-acciones">
                        <a
                            v-if="whatsapp"
                            :href="`https://wa.me/${whatsapp}`"
                            target="_blank"
                            rel="noopener"
                            class="ft-boton ft-boton-whatsapp"
                            @click="trackContactClick('click_whatsapp')"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="mdiWhatsapp" /></svg>
                            {{ $t('footer.whatsapp') }}
                        </a>
                        <RouterLink to="/contacto" class="ft-boton ft-boton-contorno">
                            {{ $t('footer.contact_form') }}
                        </RouterLink>
                    </div>
                </div>
            </div>
        </div>

        <!-- Franja inferior: derechos y volver arriba -->
        <div class="ft-base">
            <div class="ft-contenedor ft-base-contenido">
                <p class="ft-derechos">© {{ anio }} {{ nombreEmpresa }}. {{ $t('footer.rights') }}</p>
                <button type="button" class="ft-arriba" @click="volverArriba">
                    {{ $t('footer.back_to_top') }}
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="mdiArrowUp" /></svg>
                </button>
            </div>
        </div>
    </footer>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
    mdiArrowUp,
    mdiEmailOutline,
    mdiFacebook,
    mdiInstagram,
    mdiMapMarkerOutline,
    mdiPhoneOutline,
    mdiWhatsapp
} from '@mdi/js'

import Logo from '../../assets/icons/logo.svg'
import LogoNextMobi from '../../assets/images/next_mobi_3.png?w=400&format=webp&quality=80'

import { hasConsentManager, openConsentSettings } from '../../services/cookieConsent'
import { clientConfig } from '../../services/config'
import { trackEvent } from '../../services/analytics'

// Datos del pie de página configurados para el cliente (razón social, NIT, contacto, redes)
const footer = computed(() => clientConfig.footer || {})
const tieneDatos = computed(() => Boolean(footer.value.company || footer.value.address || footer.value.phone || footer.value.email))
const whatsapp = computed(() => String(clientConfig.whatsapp || '').replace(/\D/g, ''))
const nombreEmpresa = computed(() => footer.value.company || clientConfig.name || 'Fenix')
const anio = new Date().getFullYear()

const route = useRoute()

// Clic en el teléfono, el correo o WhatsApp del pie de página (ANA-05), con la página de origen
const trackContactClick = (event) => trackEvent(event, { page: route.name || 'otra' })

const navegacion = [
    { to: '/', texto: 'footer.pages.home' },
    { to: '/catalogo', texto: 'footer.pages.catalog' },
    { to: '/contacto', texto: 'footer.pages.contact' }
]

const soluciones = [
    { to: '/fabricantes', texto: 'not_found.manufacturers' },
    { to: '/distribuidores', texto: 'not_found.distributors' },
    { to: '/talleres', texto: 'not_found.workshops' }
]

const legales = [
    { to: '/terminos-y-condiciones', texto: 'footer.pages.terms' },
    { to: '/politica-de-privacidad', texto: 'footer.pages.our_policy' },
    { to: '/politica-de-cookies', texto: 'footer.pages.cookies_policy' }
]

const esActivo = (ruta) => route.path === ruta

const socialLinks = computed(() => [
    { name: 'Facebook', icon: mdiFacebook, href: footer.value.facebook },
    { name: 'Instagram', icon: mdiInstagram, href: footer.value.instagram },
    { name: 'WhatsApp', icon: mdiWhatsapp, href: whatsapp.value ? `https://wa.me/${whatsapp.value}` : null }
].filter(social => social.href))

function volverArriba() {
    const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' })
}

// El logo alterna entre el de Fenix y el de Next Mobi
const LogoAMostrar = ref(LogoNextMobi)
const isEntering = ref(true)
let intervalo = null

onMounted(() => {
    intervalo = setInterval(() => {
        // primero sale
        isEntering.value = false

        setTimeout(() => {
            LogoAMostrar.value = LogoAMostrar.value === LogoNextMobi ? Logo : LogoNextMobi
            // luego entra
            isEntering.value = true
        }, 400)
    }, 2700)
})

onBeforeUnmount(() => clearInterval(intervalo))
</script>

<style scoped>
.ft {
    /* Queda al final de la página aunque el contenido sea corto */
    position: sticky;
    top: 100vh;
    z-index: 10;
    background: #0B0B0D;
    color: #FFFFFF;
    font-family: 'Poppins', sans-serif;
}

.ft-acento {
    height: 3px;
    background: linear-gradient(90deg, #0080BB 0%, #0080BB 45%, #FF4338 100%);
}

.ft-contenedor {
    width: 100%;
    max-width: 1440px;
    margin: 0 auto;
    padding: 0 clamp(1.25rem, 5vw, 4rem);
    box-sizing: border-box;
}

.ft-grid {
    display: grid;
    grid-template-columns: minmax(240px, 1.6fr) repeat(3, minmax(130px, 1fr)) minmax(230px, 1.4fr);
    gap: clamp(2rem, 3vw, 3rem);
    padding: clamp(2.75rem, 5vw, 4.5rem) 0 clamp(2.25rem, 4vw, 3.5rem);
}

/* Marca */
.ft-marca {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
}

.ft-logo {
    display: flex;
    align-items: center;
    width: 170px;
    /* Misma proporción que el logo más alto (125 x 56), así ambos ocupan el mismo espacio */
    aspect-ratio: 125 / 56;
}

.ft-logo img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: left center;
}

.ft-descripcion {
    margin: 0;
    max-width: 320px;
    font-size: 14px;
    line-height: 1.65;
    color: #A6A6AD;
}

.ft-redes {
    display: flex;
    gap: 10px;
}

.ft-red {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border: 1px solid rgba(255, 255, 255, .18);
    border-radius: 50%;
    color: #FFFFFF;
    transition: background-color .25s, border-color .25s, transform .25s;
}

.ft-red svg {
    width: 19px;
    height: 19px;
    fill: currentColor;
}

.ft-red:hover,
.ft-red:focus-visible {
    background: #FF4338;
    border-color: #FF4338;
    transform: translateY(-2px);
}

/* Columnas de enlaces */
.ft-titulo {
    margin: 0 0 18px;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #FFFFFF;
}

.ft-lista {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.ft-enlace {
    font-size: 14px;
    line-height: 1.4;
    color: #A6A6AD;
    text-decoration: none;
    transition: color .2s;
}

.ft-enlace:hover,
.ft-enlace:focus-visible {
    color: #FFFFFF;
}

.ft-enlace-activo {
    color: #FFFFFF;
    font-weight: 500;
}

.ft-enlace-boton {
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
}

/* Contacto */
.ft-datos {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 16px;
    font-style: normal;
}

.ft-datos p {
    margin: 0;
}

.ft-empresa {
    font-size: 14px;
    font-weight: 600;
}

.ft-nit {
    display: block;
    font-size: 13px;
    font-weight: 400;
    color: #A6A6AD;
}

.ft-dato {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-size: 14px;
    color: #A6A6AD;
    overflow-wrap: anywhere;
}

.ft-dato svg {
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 1px;
    fill: #0080BB;
}

.ft-ayuda {
    margin: 0 0 16px;
    font-size: 14px;
    line-height: 1.6;
    color: #A6A6AD;
}

.ft-acciones {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.ft-boton {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 500;
    text-decoration: none;
    white-space: nowrap;
    transition: background-color .25s, color .25s, border-color .25s;
}

.ft-boton svg {
    width: 18px;
    height: 18px;
    fill: currentColor;
}

.ft-boton-whatsapp {
    background: #FF4338;
    color: #FFFFFF;
}

.ft-boton-whatsapp:hover,
.ft-boton-whatsapp:focus-visible {
    background: #E5352B;
}

.ft-boton-contorno {
    border: 1px solid rgba(255, 255, 255, .3);
    color: #FFFFFF;
}

.ft-boton-contorno:hover,
.ft-boton-contorno:focus-visible {
    background: #FFFFFF;
    border-color: #FFFFFF;
    color: #0B0B0D;
}

/* Franja inferior */
.ft-base {
    border-top: 1px solid rgba(255, 255, 255, .1);
}

.ft-base-contenido {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding-top: 20px;
    padding-bottom: 20px;
}

.ft-derechos {
    margin: 0;
    font-size: 13px;
    color: #7C7C84;
}

.ft-arriba {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    font-size: 13px;
    color: #A6A6AD;
    cursor: pointer;
    transition: color .2s;
}

.ft-arriba svg {
    width: 16px;
    height: 16px;
    fill: currentColor;
    transition: transform .25s;
}

.ft-arriba:hover,
.ft-arriba:focus-visible {
    color: #FFFFFF;
}

.ft-arriba:hover svg {
    transform: translateY(-2px);
}

/* Deja libre la esquina del botón flotante de WhatsApp */
@media (min-width: 768px) {
    .ft-arriba {
        margin-right: 72px;
    }
}

.ft :focus-visible {
    outline: 2px solid #0080BB;
    outline-offset: 3px;
}

/* Tabletas: la marca ocupa toda la fila y las columnas van debajo */
@media (max-width: 1199px) {
    .ft-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(230px, 1.3fr);
    }

    .ft-marca {
        grid-column: 1 / -1;
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: 18px 32px;
    }

    .ft-descripcion {
        flex: 1 1 280px;
        max-width: 460px;
    }
}

@media (max-width: 767px) {
    .ft-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 2.25rem 1.5rem;
    }

    .ft-marca {
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
    }

    /* En columna, la base de 280px de las tabletas se volvería altura vacía */
    .ft-descripcion {
        flex: none;
    }

    .ft-logo {
        width: 140px;
    }

    .ft-grid > .ft-columna:last-child {
        grid-column: 1 / -1;
    }

    .ft-base-contenido {
        flex-direction: column-reverse;
        align-items: flex-start;
        gap: 12px;
        /* Espacio para el botón flotante de WhatsApp */
        padding-bottom: 96px;
    }
}

@media (max-width: 359px) {
    .ft-grid {
        grid-template-columns: 1fr;
    }
}
</style>

<style>
.ft .logo-base {
    transition: opacity .4s ease, transform .4s ease, filter .4s;
}

.ft .logo-saliendo {
    opacity: 0;
    transform: scale(.95);
}

.ft .logo-entrando {
    opacity: 1;
    transform: scale(1);
}
</style>
