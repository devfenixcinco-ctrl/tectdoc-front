<template>
    <PageLoader
        :loading="isLoading"
        :minDuration="1000"
        :messages="$t('products.loading')"
    />

    <!-- Fondo decorativo de la página (banda oscura que se difumina hacia un fondo claro) -->
    <div class="fx-producto-fondo fx-listado-fondo" aria-hidden="true" />

    <!-- Header -->
    <Header />

    <main class="listado">
        <!-- Titulo y miga de pan -->
        <div class="listado-cabecera">
            <h1 class="listado-titulo">{{ $t('catalogo.name') }}</h1>

            <v-breadcrumbs
                :items="[
                    { title: $t('catalogo.name'), href: '/catalogo', link: true },
                    { title: brand, href: '/catalogo/model/' + brand + '/' + idBrand },
                    { title: model, href: '/vehicles/' + brand + '/' + idBrand + '/' + model + '/' + idModel },
                    { title: car }
                ]"
                class="listado-migas !text-center !font-poppins !justify-center"
            ></v-breadcrumbs>
        </div>

        <!-- Filtros -->
        <div class="listado-filtros listado-filtros-busqueda">
            <SearchFiltros
                class="search-filtros"
                customClass="listado-select"
                :label="$t('header.search_label_name')"
                :onChange="filterItemsQuery"
                v-model="searchQuery"
                :vehicleArticles="true"
            />

        </div>

        <div class="listado-cuerpo">
            <!-- Filtros laterales -->
            <FiltrosLateral
                :titulo="`${brand} ${model}`"
                :total="filterArticles.length"
                :marcas="marcas"
                :grupos="grupos"
                :marca="fabriProduct"
                :grupo="grupoSeleccionado"
                v-model:soloFoto="soloFoto"
                @update:marca="fabriProduct = $event"
                @update:grupo="seleccionarGrupo"
            />

            <!-- Resultados -->
            <section class="listado-panel" :aria-label="$t('catalogo.name')">
                <p v-if="!isLoading && filterArticles.length > 0" class="listado-conteo">
                    {{ $t('products.results', { n: filterArticles.length }) }}
                </p>

                <!-- Componente card de articulos -->
                <div v-if="totalPages > 0" class="listado-grid">
                    <CardProductsSearch
                        v-for="articulo in paginatedArticles"
                        :key="articulo.id + '-' + articulo.idGroup"
                        :images="articulo.img"
                        :fabri="articulo.fabriName"
                        :group="articulo.group"
                        :id="articulo.id"
                    />
                </div>

                <!-- Paginacion -->
                <div v-if="totalPages > 1" class="listado-paginacion">
                    <v-pagination
                        v-model="page"
                        :length="totalPages"
                        :total-visible="windowWidth < 768 ? 3 : 6"
                        class="!font-poppins"
                        rounded="circle"
                        next-icon="mdi-menu-right"
                        prev-icon="mdi-menu-left"
                    />
                </div>

                <!-- Mensaje de no hay articulos -->
                <p v-if="totalPages === 0 && !isLoading" class="listado-vacio">
                    {{ $t('products.empty') }}
                </p>
            </section>
        </div>
    </main>

    <!-- Footer -->
    <Footer />
</template>

<script setup>
import { paisActual } from '../services/config'
import { onMounted, ref, computed, watch, onUnmounted } from 'vue'
import { tecdoc } from '../services/tecdoc'

import SelectFiltros from '../components/SelectFiltros.vue'
import FiltrosLateral from '../components/FiltrosLateral.vue'
import { useFacetas } from '../composables/useFacetas'
import SearchFiltros from '../components/SearchFiltros.vue'

import PageLoader from '../components/PageLoader.vue'

import Header from '../components/sections/Header.vue'

import NotAvailable from '../assets/images/not_available.png?w=800&format=webp&quality=80'

import CardProductsSearch from '../components/CardProductsSearch.vue';

import Footer from '../components/sections/Footer.vue'

import { useRoute } from 'vue-router'
const route = useRoute()

// Obtener variables de la URL
const brand = ref(route.params.brand)
const idBrand = ref(route.params.idBrand)
const model = ref(route.params.model)
const idModel = ref(route.params.idModel)
const car = ref(route.params.car)
const idCar = ref(route.params.idCar)
const search = ref(route.params.query)
const isLoading = ref(true)

// Lista de articulos disponibles
const articles = ref([])
const assemblyGroups = ref([])

// Variable reactiva para el grupo de la búsqueda
const group = ref(localStorage.getItem('grupo') || null)

// Variable reactiva para el fabricante seleccionado
const fabriProduct = ref(localStorage.getItem('fabricante') || null)

// Lista de fabricantes
const fabricantes = ref([])

// Variable reactiva para el tamaño de la ventana
const windowWidth = ref(window.innerWidth)

// Variable reactiva para la paginación
const page = ref(1)
// Variable reactiva para el numero de articulos por pagina
const perPage = computed(() => {
  return windowWidth.value < 768 ? 8 : 12
})

// Variable reactiva para el filtro de búsqueda
const searchQuery = ref('')

// Variable reactiva para el numero de paginas
const totalPages = computed(() => {
  return Math.ceil(filterArticles.value?.length / perPage.value)
})

// Lista de articulos paginados
const paginatedArticles = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filterArticles.value.slice(start, start + perPage.value)
})

// Función para obtener los articulos
async function searchArticles(id) {
    try {
        let response = await tecdoc({
            "getArticles": {
                "articleCountry": paisActual(),
                "linkageTargetType": "P",
                "linkageTargetId": id,
                "perPage": 1000,
                "page": 1,
                "includeAll": true
            }
        });

        articles.value = response.data.articles.map(article => {
                return {
                    id: article.articleNumber,
                    name: article.genericArticles.map(item => item.genericArticleDescription).join(', ') || "",
                    group: article.genericArticles.map(item => item.assemblyGroupName).join(', ') || "",
                    fabriName: article.mfrName,
                    conFoto: article.images.length > 0,
                    img: (article.images.length > 0) ? (article.images).map(image => image.imageURL3200) : [NotAvailable]
                }
            }).sort((a, b) => a.name.localeCompare(b.name))

        assemblyGroups.value = Object.values(
            response.data.articles
            .flatMap(item =>
                (item.genericArticles || []).map(article => ({
                    group: article.assemblyGroupName || "",
                    idGroup: article.assemblyGroupNodeId || "",
                }))
            )
            .reduce((acc, curr) => {
                acc[curr.idGroup] = curr; 
                return acc;
            }, {})
        );

    } catch (error) {
        console.log(error);
    }
}

// Manejo del tamaño de la ventana
const handler = () => (windowWidth.value = window.innerWidth)

const filterArticles = computed(() => {
    let result = articles.value
    
    // 🔹 Filtro por grupo
    if (group.value) {
        result = result.filter(item => item.group.includes(group.value.group || group.value))
    }

    // 🔹 Filtro por fabricante
    if (fabriProduct.value) {
        result = result.filter(item => item.fabriName === fabriProduct.value)
    }

    // 🔹 Filtro por búsqueda (nombre)
    if (searchQuery.value.trim() !== '') {
        result = result.filter(item =>
        item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
        )
    }

    // Solo productos con foto
    if (soloFoto.value) {
        result = result.filter(item => item.conFoto)
    }

    return result
})

// Filtros de la barra lateral (marca, grupo y solo con foto)
const soloFoto = ref(false)
const grupoSeleccionado = computed(() =>
    group.value?.idGroup || group.value?.group || (typeof group.value === 'string' ? group.value : null)
)
const { marcas, grupos } = useFacetas({
    articulos: articles,
    marca: fabriProduct,
    grupo: group,
    soloFoto,
    gruposDisponibles: assemblyGroups,
    base: () => true
})

function seleccionarGrupo(opcion) {
    group.value = opcion ? { group: opcion.nombre, idGroup: opcion.id } : null
}

// Al cambiar un filtro se vuelve a la primera página
watch([fabriProduct, group, soloFoto], () => { page.value = 1 })

async function searchQueryFunction() {
    if (!search.value?.trim()) return
    articles.value = articles.value.filter(item => item.name.toLowerCase().includes(search.value.toLowerCase()))
}

// Funcion para obtener los fabricantes
async function getFabricantes() {
    try {
        let response = await tecdoc({
            "getBrands": {
                "articleCountry": paisActual(),
            }
        });

        fabricantes.value = response.data.data.array
        .map(item => ({ name: item.mfrName, id: item.dataSupplierId }))
        .sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
        console.log(error);
    }
}

// Llamar a la función para obtener los articulos cuando el componente se monta
onMounted(async () => {
    await searchArticles(idCar.value);
    await searchQueryFunction()
    await getFabricantes();
    filterArticles.value = articles.value
    isLoading.value = false
    window.addEventListener('resize', handler)
})

// Función para eliminar el manejador de la ventana al desmontar el componente
onUnmounted(() => {
    window.removeEventListener('resize', handler)
    localStorage.removeItem('fabricante')
    localStorage.removeItem('grupo')
})
</script>

<style scoped>
/* Estilos para el miga de pan */
::v-deep(.v-breadcrumbs-item:last-child) {
  color: #FF4338 !important;
  text-decoration: underline !important;
}

/* Estilos responsivos para los elementos dentro del componente SearchFiltros */
@media (max-width: 768px) {
    .search-filtros :deep(.v-field-label),
    .search-filtros :deep(.v-field__append-inner) {
        font-size: 13px !important;
    }
    .search-filtros :deep(.v-field) {
        height: 45px !important;
    }
}
.search-filter :deep(.v-field),
.search-filter :deep(.v-field-label) {
    color: #FFFFFF !important;
}

.search-filter :deep(.v-field) {
    border: 2px solid #FFFFFF !important;
}
</style>