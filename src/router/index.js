import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

// El home va en el paquete inicial (es la página de entrada); el resto de páginas se
// descarga solo cuando se visita
const ProductosView = () => import('../views/ProductosView.vue')
const ProductosViewGroup = () => import('../views/ProductosViewGroup.vue')
const ProductosViewGroupPage = () => import('../views/ProductosViewGroupPage.vue')
const ProductosViewOne = () => import('../views/ProductosViewOne.vue')
const Catalogo = () => import('../views/Catalogo.vue')
const CatalogoModels = () => import('../views/CatalogoModels.vue')
const Vehicles = () => import('../views/Vehicles.vue')
const VehiclesArticles = () => import('../views/VehiclesArticles.vue')
const LegalView = () => import('../views/LegalView.vue')
const ContactView = () => import('../views/ContactView.vue')
const ThanksView = () => import('../views/ThanksView.vue')
const CartView = () => import('../views/CartView.vue')
const QuoteView = () => import('../views/QuoteView.vue')
const AudienceView = () => import('../views/AudienceView.vue')
const NotFoundView = () => import('../views/NotFoundView.vue')

// meta.asyncTitle: la vista define su título cuando carga sus datos (ver pageTracking.js)
const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/catalogo/page/results/:search/:type', name: 'products', component: ProductosView },
  { path: '/catalogo/page/group/results/:search/:text', name: 'products-group-page', component: ProductosViewGroupPage },
  { path: '/catalogo/group/results/:search', name: 'products-group', component: ProductosViewGroup },
  { path: '/product/:id', name: 'product-one', component: ProductosViewOne, meta: { asyncTitle: true } },
  { path: '/catalogo', name: 'catalogo', component: Catalogo },
  { path: '/catalogo/model/:brand/:id', name: 'catalogo-model', component: CatalogoModels },
  { path: '/vehicles/:brand/:idBrand/:model/:idModel', name: 'vehicles', component: Vehicles },
  { path: '/vehicles/:brand/:idBrand/:model/:idModel/articles/:car/:idCar', name: 'vehicles-articles', component: VehiclesArticles },
  { path: '/vehicles/search/:query/:brand/:idBrand/:model/:idModel/articles/:car/:idCar', name: 'vehicles-articles-query', component: VehiclesArticles },
  { path: '/politica-de-privacidad', name: 'privacy-policy', component: LegalView, props: { policy: 'privacidad' }, meta: { asyncTitle: true } },
  { path: '/politica-de-cookies', name: 'cookies-policy', component: LegalView, props: { policy: 'cookies' }, meta: { asyncTitle: true } },
  { path: '/terminos-y-condiciones', name: 'terms', component: LegalView, props: { policy: 'terminos' }, meta: { asyncTitle: true } },
  { path: '/contacto', name: 'contact', component: ContactView },
  { path: '/gracias', name: 'thanks', component: ThanksView },
  { path: '/carrito', name: 'cart', component: CartView },
  { path: '/carrito/solicitud', name: 'quote', component: QuoteView },
  { path: '/fabricantes', name: 'audience-manufacturers', component: AudienceView, props: { page: 'fabricantes', segment: 'fabricante' }, meta: { asyncTitle: true } },
  { path: '/distribuidores', name: 'audience-distributors', component: AudienceView, props: { page: 'distribuidores', segment: 'distribuidor' }, meta: { asyncTitle: true } },
  { path: '/talleres', name: 'audience-workshops', component: AudienceView, props: { page: 'talleres', segment: 'taller' }, meta: { asyncTitle: true } },
  // Cualquier otra ruta: página 404 (FUNC-05). Debe ir al final.
  // Al agregar una ruta nueva, agregar también su primer segmento en vite.config.js (SPA_SECTIONS)
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Al pasar a otra página se empieza desde arriba. Con atrás/adelante se vuelve a
  // donde estaba, y si solo cambian los parámetros de búsqueda de la misma página
  // (filtros, paginación) se mantiene la posición.
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash }
    if (to.path !== from.path) return { top: 0 }
    return false
  }
})

export default router