import { computed, reactive } from 'vue'

import { trackEvent } from './analytics'

// Carrito de cotización: repuestos que el usuario quiere cotizar con un asesor. No hay
// precios ni pago (TecDoc no trae precios): la "compra" es enviar la solicitud con el
// formulario, que llega a HubSpot con la lista de repuestos.
//
// Se guarda en el navegador (localStorage), así se mantiene al volver al sitio, y se
// sincroniza entre pestañas. Cada repuesto tiene una casilla ("selected"): solo los marcados
// van en la solicitud, y al enviarla salen del carrito; los demás se quedan guardados. Los eventos siguen el comercio electrónico de GA4
// (add_to_cart, remove_from_cart, view_cart, begin_checkout, purchase) sin valor ni moneda.

const KEY = 'fenix_cart'
const MAX_ITEMS = 50
export const MAX_QUANTITY = 999

const state = reactive({ items: load() })

function load() {
  try {
    const items = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(items)
      ? items
        .filter((item) => item?.ref && item.quantity > 0)
        // Los guardados antes de existir la casilla se toman como marcados
        .map((item) => ({ ...item, selected: item.selected !== false }))
      : []
  } catch {
    return []
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(state.items))
}

// Otra pestaña cambió el carrito
window.addEventListener('storage', (event) => {
  if (event.key === KEY) {
    state.items = load()
  }
})

function clampQuantity(quantity) {
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(Number(quantity) || 1)))
}

// Formato de GA4 para los productos del evento
export function ecommerceItems(items) {
  return items.map((item) => ({
    item_id: item.ref,
    item_name: item.name || item.ref,
    item_brand: item.brand || undefined,
    quantity: item.quantity,
  }))
}

function track(event, items) {
  trackEvent(event, { ecommerce: { items: ecommerceItems(items) } })
}

export const cartItems = computed(() => state.items)

// Repuestos marcados para cotizar
export const selectedItems = computed(() => state.items.filter((item) => item.selected))

// Total de unidades, para el contador del encabezado
export const cartCount = computed(() => state.items.reduce((total, item) => total + item.quantity, 0))

/**
 * Agrega un repuesto o suma la cantidad si ya está en el carrito.
 * @param {{ ref: string, id?: string, name?: string, brand?: string, image?: string }} product
 * @returns {boolean} false si el carrito está lleno
 */
export function addToCart(product, quantity = 1) {
  const amount = clampQuantity(quantity)
  const existing = state.items.find((item) => item.ref === product.ref && item.brand === product.brand)

  if (existing) {
    existing.quantity = clampQuantity(existing.quantity + amount)
    // Si lo vuelve a agregar es porque lo quiere cotizar
    existing.selected = true
  } else {
    if (state.items.length >= MAX_ITEMS) {
      return false
    }

    state.items.push({
      ref: product.ref,
      // Identificador de la ruta /product/:id para volver a la ficha
      id: product.id || product.ref,
      name: product.name || '',
      brand: product.brand || '',
      image: product.image || '',
      quantity: amount,
      selected: true,
    })
  }

  save()
  track('add_to_cart', [{ ...product, quantity: amount }])
  return true
}

export function setQuantity(item, quantity) {
  const target = state.items.find((entry) => entry === item)

  if (target) {
    target.quantity = clampQuantity(quantity)
    save()
  }
}

export function removeFromCart(item) {
  const index = state.items.indexOf(item)

  if (index !== -1) {
    const [removed] = state.items.splice(index, 1)
    save()
    track('remove_from_cart', [removed])
  }
}

export function setSelected(item, selected) {
  const target = state.items.find((entry) => entry === item)

  if (target) {
    target.selected = Boolean(selected)
    save()
  }
}

// Marca o desmarca todos los repuestos
export function selectAll(selected) {
  state.items.forEach((item) => {
    item.selected = Boolean(selected)
  })
  save()
}

// Quita del carrito los repuestos que ya se enviaron en una solicitud. Los que quedan se
// vuelven a marcar, listos para una próxima cotización
export function removeQuoted(items) {
  const quoted = new Set(items.map((item) => `${item.brand}|${item.ref}`))

  state.items = state.items
    .filter((item) => !quoted.has(`${item.brand}|${item.ref}`))
    .map((item) => ({ ...item, selected: true }))
  save()
}

export function trackCartEvent(event, items = state.items) {
  if (items.length > 0) {
    track(event, items)
  }
}
