import { reactive } from 'vue'
import { api } from './api'

// Configuración pública del cliente (país, idioma, GTM, WhatsApp, pie de página)
export const clientConfig = reactive({})

export function clientId() {
  return clientConfig.id || import.meta.env.VITE_TECDOC_CLIENT
}

// País de las consultas a TecDoc: el que eligió el visitante o, si no hay ninguno guardado,
// el del cliente. CookieYes borra "country" de localStorage mientras el visitante no acepta
// las cookies, y TecDoc rechaza las consultas sin país (Field 'articleCountry' must be not
// null): sin este respaldo, las tarjetas de productos no cargaban para esos visitantes
export function paisActual() {
  return localStorage.getItem('country') || clientConfig.country || 'CO'
}

// Usa la configuración que el backend inserta en el HTML; si no está
// (servidor de desarrollo de Vite) la pide a /api/config/{client}
export async function loadClientConfig() {
  let config = window.__CLIENT_CONFIG__

  if (!config) {
    try {
      const response = await api.get(`/config/${clientId()}`)
      config = response.data
    } catch (error) {
      console.log(error)
      config = {}
    }
  }

  Object.assign(clientConfig, config)

  // País inicial del cliente; el usuario puede cambiarlo desde la cabecera
  if (!localStorage.getItem('country') && clientConfig.country) {
    localStorage.setItem('country', clientConfig.country)
  }

  return clientConfig
}
