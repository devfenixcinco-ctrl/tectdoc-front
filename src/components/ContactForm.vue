<template>
    <!-- Formulario de contacto (CRM-01): el backend registra el consentimiento y guarda el lead -->
    <v-form
        ref="form"
        class="contact-form !flex !flex-col !gap-[6px]"
        @submit.prevent="submit"
    >
        <v-text-field
            v-model="fields.name"
            :label="$t('contact.name')"
            :rules="[required, max(120)]"
            autocomplete="name"
            variant="outlined"
            density="comfortable"
        />
        <v-text-field
            v-model="fields.company"
            :label="$t('contact.company')"
            :rules="[max(150)]"
            autocomplete="organization"
            variant="outlined"
            density="comfortable"
        />
        <v-select
            v-model="fields.segment"
            :label="$t('contact.segment')"
            :items="segments"
            :rules="[required]"
            variant="outlined"
            density="comfortable"
        />
        <v-text-field
            v-model="fields.email"
            :label="$t('contact.email')"
            :rules="[required, email]"
            type="email"
            autocomplete="email"
            variant="outlined"
            density="comfortable"
        />
        <v-text-field
            v-model="fields.phone"
            :label="$t('contact.phone')"
            :rules="[max(40)]"
            type="tel"
            autocomplete="tel"
            variant="outlined"
            density="comfortable"
        />
        <!-- Petición del cliente: llega como mensaje del ticket en el Helpdesk. En la solicitud
             del carrito es opcional, porque los repuestos ya dicen qué necesita -->
        <v-textarea
            v-model="fields.message"
            :label="items?.length ? $t('contact.message_optional') : $t('contact.message')"
            :placeholder="$t('contact.message_placeholder')"
            :rules="items?.length ? [max(2000)] : [required, max(2000)]"
            :counter="2000"
            rows="4"
            auto-grow
            variant="outlined"
            density="comfortable"
        />

        <!-- Trampa para robots: oculta para las personas, el backend rechaza el envío si viene llena -->
        <input
            v-model="fields.website"
            class="contact-form__trap"
            type="text"
            name="website"
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
        >

        <ConsentCheckbox v-model="fields.accepted" />

        <p v-if="error" class="!text-[#D32F2F] !text-[14px]" role="alert">{{ error }}</p>

        <v-btn
            type="submit"
            :loading="sending"
            color="#FF4338"
            class="!text-white !normal-case !font-poppins !mt-[8px]"
            size="large"
        >
            {{ $t('contact.submit') }}
        </v-btn>
    </v-form>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

import ConsentCheckbox from './ConsentCheckbox.vue'
import { api } from '../services/api'
import { getAttribution } from '../services/attribution'
import { clientId } from '../services/config'
import { hasConsent } from '../services/cookieConsent'
import { ecommerceItems, removeQuoted } from '../services/cart'

const props = defineProps({
    // Segmento preseleccionado (páginas por público): fabricante, distribuidor o taller
    segment: {
        type: String,
        default: null
    },
    // Repuestos del carrito de cotización que acompañan la solicitud
    items: {
        type: Array,
        default: null
    }
})

const { t } = useI18n()
const router = useRouter()

const form = ref(null)
const sending = ref(false)
const error = ref('')

const fields = reactive({
    name: '',
    company: '',
    segment: props.segment,
    email: '',
    phone: '',
    message: '',
    website: '',
    accepted: false
})

const segments = computed(() => ['fabricante', 'distribuidor', 'taller'].map(value => ({
    value,
    title: t(`contact.segments.${value}`)
})))

function readCookie(name) {
    return document.cookie.split('; ').find(row => row.startsWith(`${name}=`))?.slice(name.length + 1) || null
}

// Datos para la API de Conversiones de Meta (ANA-02), solo con la publicidad aceptada:
// las cookies del Pixel (_fbp, _fbc) y, si la visita llegó desde un anuncio de Meta y el
// Pixel aún no creó _fbc, el fbclid de la página de entrada en el formato de Meta.
function metaData(attribution) {
    if (!hasConsent('ad_storage')) {
        return { ad_consent: false }
    }

    let fbc = readCookie('_fbc')

    if (!fbc && attribution.landing_page) {
        try {
            const fbclid = new URL(attribution.landing_page).searchParams.get('fbclid')
            fbc = fbclid ? `fb.1.${Date.now()}.${fbclid}` : null
        } catch {
            fbc = null
        }
    }

    return { ad_consent: true, fbp: readCookie('_fbp'), fbc }
}

// Reglas de validación de los campos
const required = value => !!value || t('contact.required')
const max = length => value => !value || value.length <= length || t('contact.too_long', { length })
const email = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '') || t('contact.invalid_email')

async function submit() {
    error.value = ''
    const { valid } = await form.value.validate()

    if (!valid) {
        return
    }

    sending.value = true

    try {
        const attribution = getAttribution()
        const response = await api.post(`/leads/${clientId()}`, {
            ...fields,
            ...attribution,
            ...metaData(attribution),
            items: props.items?.length
                ? props.items.map(({ ref, name, brand, quantity }) => ({ ref, name, brand, quantity }))
                : undefined,
            page_uri: window.location.href,
            page_name: document.title
        })

        // La página de agradecimiento mide la conversión una sola vez por envío
        sessionStorage.setItem('fenix_last_lead', JSON.stringify({
            id: response.data.id,
            segment: response.data.segment,
            // Identificador compartido entre el Pixel y la API de Conversiones de Meta (ANA-02)
            event_id: response.data.event_id,
            // Correo y teléfono cifrados (SHA-256) para las conversiones mejoradas (ANA-03)
            user_data: response.data.user_data || null,
            // Repuestos cotizados: la página de agradecimiento los mide como purchase
            items: props.items?.length ? ecommerceItems(props.items) : null
        }))

        // Los repuestos cotizados salen del carrito; los que no se marcaron se quedan
        if (props.items?.length) {
            removeQuoted(props.items)
        }
        router.push({ name: 'thanks' })
    } catch (e) {
        console.log(e)
        error.value = e.response?.status === 429 ? t('contact.too_many') : t('contact.error')
    } finally {
        sending.value = false
    }
}
</script>

<style scoped>
.contact-form__trap {
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    opacity: 0;
}
</style>
