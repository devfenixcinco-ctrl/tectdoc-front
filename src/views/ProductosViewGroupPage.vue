<template>
    <!-- Indicador de carga: evita mostrar "No hay repuestos" mientras llegan los productos -->
    <PageLoader
        :loading="isLoading"
        :minDuration="500"
        :messages="$t('products.loading')"
    />

    <!-- Fondo decorativo de la página (banda oscura que se difumina hacia un fondo claro) -->
    <div class="fx-producto-fondo fx-listado-fondo" aria-hidden="true" />

    <!-- Header -->
    <Header />

    <main class="listado">
        <!-- Titulo -->
        <div class="listado-cabecera">
            <h1 class="listado-titulo">{{ $t('products.autoparts') }}</h1>
        </div>

        <!-- Filtros -->
        <div class="listado-filtros listado-filtros-3">
            <!-- Filtro por Marca -->
            <SelectFiltros
                v-model="brand"
                customClass="listado-select"
                :outlinedBorder="false"
                :label="$t('filters.brand')"
                :itemsSelect="brandsArray"
                @update:model-value="filterItems"
            />

            <!-- Filtro por Modelo -->
            <SelectFiltros
                v-model="model"
                customClass="listado-select"
                :outlinedBorder="false"
                :label="$t('filters.model')"
                :itemsSelect="modelsArray"
                @update:model-value="filterItems"
                :disabled="disabledModel"
            />

            <!-- Filtro por Versión -->
            <SelectFiltros
                v-model="version"
                customClass="listado-select"
                :outlinedBorder="false"
                :label="$t('filters.model-specific')"
                :itemsSelect="versionsArray"
                @update:model-value="filterItems"
                :disabled="disabled"
            />

        </div>

        <div class="listado-cuerpo">
            <!-- Filtros laterales -->
            <FiltrosLateral
                :titulo="text"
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
            <section class="listado-panel" :aria-label="$t('products.autoparts')">
                <p v-if="!isLoading && filterArticles.length > 0" class="listado-conteo">
                    {{ $t('products.results', { n: filterArticles.length }) }}
                </p>

                <!-- Componente card de productos -->
                <div v-if="totalPages > 0" class="listado-grid">
                    <CardProductsSearch
                        v-for="articulo in paginatedArticles"
                        :key="articulo.id"
                        :images="articulo.img"
                        :name="articulo.name"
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

                <!-- Mensaje de no hay productos -->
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
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { tecdoc } from '../services/tecdoc'

import SelectFiltros from '../components/SelectFiltros.vue'
import FiltrosLateral from '../components/FiltrosLateral.vue'
import { useFacetas } from '../composables/useFacetas'

import CardProductsSearch from '../components/CardProductsSearch.vue'

import Header from '../components/sections/Header.vue'

import Footer from '../components/sections/Footer.vue'
import PageLoader from '../components/PageLoader.vue'

import { useRoute, useRouter } from 'vue-router'
const router = useRouter()
const route = useRoute()

import NotAvailable from '../assets/images/not_available.png?w=800&format=webp&quality=80'

// Obtener variables de la URL
const search = ref(route.params.search)
const text = ref(route.params.text)
const brand = ref(null)
const model = ref(null)
const version = ref(null)

// Variable reactiva para deshabilitar el filtro de grupo
let disabled = ref(true)
let disabledModel = ref(true)

// Variable reactiva para la paginacion
const page = ref(1)
// Variable reactiva para el numero de productos por pagina
const perPage = computed(() => {
  return windowWidth.value < 768 ? 8 : 12
})

// Variable reactiva para el numero de paginas
const totalPages = computed(() => {
  return Math.ceil(filterArticles.value?.length / perPage.value)
})

// Variable reactiva para el filtro de búsqueda
const searchQuery = ref('')

// Variable reactiva para los articulos paginados
const paginatedArticles = computed(() => {
  const start = (page.value - 1) * perPage.value
  return filterArticles.value.slice(start, start + perPage.value)
})

// Variables reactivas para los modelos
const models = ref([])
const modelsArray = ref([])

const versions = ref([])
const versionsArray = ref([])

// Funcion para obtener los modelos
async function getModels(idBrand) {
    try {
        let response = await tecdoc({
            "getLinkageTargets": {
                "linkageTargetCountry": localStorage.getItem('country'),
                "linkageTargetType": "P",
                "mfrIds": idBrand,
                "perPage": 0,
                "page": 1,
                "includeVehicleModelSeriesFacets": true
            }
        });
        modelsArray.value = response.data.vehicleModelSeriesFacets.counts.map(item => ({
            id: item.id,
            name:  item.endYearMonth === undefined &&  item.beginYearMonth === undefined ? item.name : item.endYearMonth === undefined ? item.name + ' ' + formatDate(item.beginYearMonth) + ' -' : item.name + ' ' + formatDate(item.beginYearMonth) + ' - ' + formatDate(item.endYearMonth)
        }))
        models.value = response.data.vehicleModelSeriesFacets.counts
    } catch (error) {
        console.log(error);
    }
}

// Lista de marcas disponibles
// Solo se usan los nombres de las marcas; se toman de los logos livianos del carrusel
const brandsObj = import.meta.glob('../assets/svg/small/*.svg', { eager: true, query: '?w=140&format=webp&quality=80', import: 'default' });
const brandsArray = Object.entries(brandsObj).map(([path]) => {
    const parts = path.split('/');
    const file = parts[parts.length - 1];
    const name = file.replace('.svg', '');
    return name;
});

// Mientras es true se muestra el indicador de carga y no el mensaje de "sin resultados"
const isLoading = ref(true)

// Lista de articulos
const articles = ref([])
const assemblyGroups = ref([])

// Funcion para obtener los articulos
async function getArticles() {
    try {
        let response = await tecdoc({
            "getArticles": { 
                "articleCountry": localStorage.getItem('country'), 
                "assemblyGroupNodeIds": [
                    search.value
                ],
                "includeAll": true,
                "linkageTargetCountry": localStorage.getItem('country'),
                "linkageTargetId": 0,
                "linkageTargetType": "U",
                "perPage": 1000,
                "page": 1
            } 
        });
        articles.value = response.data.articles.map(article => {
                return {
                    id: article.articleNumber,
                    name: article.genericArticles.map(item => item.genericArticleDescription).join(', ') || "",
                    group: article.genericArticles.map(item => item.assemblyGroupName).join(', ') || "",
                    group: article.genericArticles.map(item => item.assemblyGroupName).join(', ') || "",
                    idGroup: article.genericArticles.map(item => item.assemblyGroupNodeId).join(', ') || "",
                    fabriName: article.mfrName,
                    conFoto: article.images.length > 0,
                    img: article.images.length > 0
                    ? article.images.map(image => image.imageURL3200)
                    : [NotAvailable],
                    brands: article.oemNumbers.map(item => item.mfrName + "-" + item.mfrId).join(', ') || ""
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
        const searchText = text.value?.toLowerCase();

        function matchScore(groupName, search) {
            const gWords = groupName.split(/[\s,\/]+/).filter(w => w.length > 3);
            const sWords = search.split(/[\s,\/]+/).filter(w => w.length > 3);
            
            const forwardMatches = sWords.filter(w => groupName.includes(w)).length;
            const backwardMatches = gWords.filter(w => search.includes(w)).length;

            const forwardScore = sWords.length ? forwardMatches / sWords.length : 0;
            const backwardScore = gWords.length ? backwardMatches / gWords.length : 0;

            return Math.max(forwardScore, backwardScore);
        }

        const matchedGroup = assemblyGroups.value
            .filter(g => {
                const gText = g.group.toLowerCase();
                return gText.includes(searchText) ||
                    searchText.includes(gText) ||
                    matchScore(gText, searchText) >= 0.5 
            })
            .sort((a, b) => {
                const aText = a.group.toLowerCase();
                const bText = b.group.toLowerCase();

                if (aText === searchText) return -1;
                if (bText === searchText) return 1;

                const aContains = aText.includes(searchText);
                const bContains = bText.includes(searchText);
                if (aContains && !bContains) return -1;
                if (!aContains && bContains) return 1;

                // Desempate por score de palabras
                const scoreA = matchScore(aText, searchText);
                const scoreB = matchScore(bText, searchText);
                if (scoreA !== scoreB) return scoreB - scoreA;

                return Math.abs(aText.length - searchText.length) - Math.abs(bText.length - searchText.length);
            })
            [0] ?? null;

        group.value = null;

        await nextTick();

        group.value = matchedGroup ?? null;
    } catch (error) {
        console.log(error);
    }
}

// Lista de fabricantes
const fabricantes = ref([])

// Funcion para obtener los fabricantes
async function getFabricantes() {
    try {
        let response = await tecdoc({
            "getBrands": {
                "articleCountry": localStorage.getItem('country'),
            }
        });

        fabricantes.value = response.data.data.array.map(item => item.mfrName)
    } catch (error) {
        console.log(error);
    }
}

// Función para obtener los modelos disponibles
async function getSpecificModels(idBrand, idModel) {
    try {
        let response = await tecdoc({
            "getLinkageTargets": {
                "linkageTargetCountry": localStorage.getItem('country'),
                "linkageTargetType": "P",
                "mfrIds": idBrand,
                "vehicleModelSeriesIds": idModel,
                "perPage": 100,
                "page": 1
            }
        });

        versionsArray.value = response.data.linkageTargets.map(item => ({
            id: item.vehicleModelSeriesId,
            name: item.beginYearMonth === undefined && item.endYearMonth === undefined ? item.vehicleModelSeriesName : item.endYearMonth === undefined ? `${item.vehicleModelSeriesName} (${item.beginYearMonth})` : `${item.vehicleModelSeriesName} (${item.beginYearMonth} / ${item.endYearMonth})`
        }))
        versions.value = response.data.linkageTargets
    } catch (error) {
        console.log(error);
    }
}

function formatDate(date) {
  let dateString = String(date)
  let dateParse = dateString.slice(0,4) + '/' + dateString.slice(4)
  return dateParse
}

// Variable reactiva para el fabricante seleccionado
const fabriProduct = ref(null)

// Variable reactiva para el grupo seleccionado
const group = ref(null)
const groupSelect = ref(null)

// Funcion para filtrar los articulos
const filterArticles = computed(() => {
  let result = articles.value
  let idBrand = ''
  let idModel = ''

  // Marca
  if (brand.value) {
    result = result.filter(item =>
      item.brands?.toLowerCase().includes(brand.value.toLowerCase())
    )

    idBrand = result[0].brands.split(',')[0].split('-')[1]

    getModels(idBrand)
    disabledModel.value = false
  }

  // Marca
  if (model.value) {
    idModel = model.value.id
    getSpecificModels(idBrand, idModel)
    disabled.value = false
  }

  // Versión
  if (version.value) {
    router.push({ name: 'vehicles-articles-query', params: {query: search.value, brand: brand.value, idBrand: idBrand, model: model.value.name, idModel: idModel, car: version.value.name, idCar: version.value.id } })
  }

  // Fabricante
  if (fabriProduct.value) {
    result = result.filter(a => a.fabriName === fabriProduct.value)
  }

  // Grupo
  if (group.value) {
    result = result.filter(item => item.idGroup.includes(group.value.idGroup))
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
    base: item => !brand.value || item.brands?.toLowerCase().includes(brand.value.toLowerCase())
})

function seleccionarGrupo(opcion) {
    group.value = opcion ? { group: opcion.nombre, idGroup: opcion.id } : null
}

// Al cambiar un filtro se vuelve a la primera página
watch([fabriProduct, group, soloFoto], () => { page.value = 1 })

// Manejo del tamaño de la ventana
const windowWidth = ref(window.innerWidth)

// Funcion para actualizar el ancho de la ventana
const handler = () => (windowWidth.value = window.innerWidth)

// Funcion para obtener los modelos al montar el componente
onMounted(async () => {
    try {
        await getFabricantes();
        await getArticles();
        filterArticles.value = articles.value
    } finally {
        isLoading.value = false
    }

    window.addEventListener('resize', handler)
})

// Funcion para eliminar el manejador de la ventana al desmontar el componente
onUnmounted(() => {
    window.removeEventListener('resize', handler)
})
</script>

<style scoped>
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