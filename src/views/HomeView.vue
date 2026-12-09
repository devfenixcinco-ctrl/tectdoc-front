<template>
  <!-- Seccion de buscar auto parte -->
  <section
    id="buscar-auto-parte"
  >
    <!-- Imagen de fondo -->
    <div 
      class="
        relative
        isolate

        bg-cover
        bg-no-repeat
        bg-center

        min-h-[clamp(90vh,100vw,80vh)]

        max-[1024px]:h-[750px]
        max-sm:bg-[position:68%_100%]
        max-sm:min-h-screen
      "
      :style="{ backgroundImage: `url(${bgImage})` }"
    >
      <!-- Capas de efectos del fondo: zoom lento de la foto y luces suaves -->
      <div class="fx-hero-fx" aria-hidden="true">
        <div class="fx-hero-bg" :style="{ backgroundImage: `url(${bgImage})` }"></div>
        <div class="fx-orb fx-orb-red"></div>
        <div class="fx-orb fx-orb-blue"></div>
      </div>

      <!-- Header -->
      <Header 
        :mobileMostrar="false"
      />

      <!-- Contenedor de título -->
      <div
        class="
          flex
          flex-row

          px-[clamp(2rem,10vw,17.8125rem)]
          pt-[clamp(2.5rem,5vw,6.25rem)]
          pb-[clamp(1.25rem,2vw,1.875rem)]
        "
      >
        <!-- Título -->
        <h1
          class="
            fx-hero-title
            font-poppins
            font-bold
            uppercase
            whitespace-pre-line
            text-white

            text-[clamp(1.875rem,2.8vw,2.8125rem)]
            leading-[1.1]
          "
        >
          {{ $t('home.initial-text') }}
        </h1>
      </div>

      <!-- Contenedor de filtros y tarjetas de busqueda -->
      <div
        class="!flex !flex-col !items-center !justify-center
        2xl:!gap-[50px]
        xl:!gap-[40px]
        md:!gap-[30px]"
      >
        <div
          class="
          w-[min(90%,1400px)]
          flex
          flex-col
          items-center
          justify-center
          z-10

          pt-[clamp(1rem,2vw,1.25rem)]
          px-[clamp(1rem,2vw,2rem)]
          pb-[clamp(1rem,2vw,1.5rem)]

          fx-panel
          bg-white/30
          backdrop-blur-sm
          rounded-[clamp(.75rem,1vw,1rem)]
          "
        >
          <v-btn-toggle
            v-model="typeVehicle"
            color="#FF4338"
            rounded="10"
            group
            class="!bg-transparent"
          >
            <v-btn value="V">
              {{ $t('vehicle_types.V') }}
            </v-btn>

            <v-btn value="O">
              {{ $t('vehicle_types.O') }}
            </v-btn>

            <v-btn value="L">
              {{ $t('vehicle_types.L') }}
            </v-btn>

            <v-btn value="B">
              {{ $t('vehicle_types.B') }}
            </v-btn>
          </v-btn-toggle>
          <!-- Contenedor de filtros -->
          <div
            data-filtros-container
            class="
              flex
              flex-wrap
              items-center
              justify-center

              w-full

              min-h-[clamp(70px,8vw,100px)]

              px-[clamp(1rem,4vw,5rem)]

              py-[clamp(.5rem,1vw,1rem)]

              gap-[clamp(1rem,3vw,3.5rem)]

              relative
              z-10

              max-sm:flex-col
            "
          >
            <!-- Filtro de marca -->
            <SelectFiltros 
              ref="brandSelect"
              v-model="brand"
              customClass="
              !w-[clamp(90px,8vw,120px)]
              !h-[clamp(40px,4vw,58px)]

              max-sm:!w-[90%]
              "
              :outlinedBorder="false"
              :label="$t('filters.brand')"
              :itemsSelect="brandsArray"
              :loading="loading.brands"
              @update:modelValue="activateModel"
            />
  
            <!-- Filtro de modelo -->
            <SelectFiltros 
              v-model="model"
              customClass="
              !w-[clamp(90px,8vw,120px)]
              !h-[clamp(40px,4vw,58px)]

              max-sm:!w-[90%]
              "
              :outlinedBorder="false"
              :label="$t('filters.model')"
              :itemsSelect="modelsArray"
              :loading="loading.models"
              @update:modelValue="activateSpecificVehicle"
              :disabled="disabledModel"
            />
  
            <!-- Filtro de vehiculo especifico -->
            <SelectFiltros 
              v-model="modelSpecific"
              customClass="
              !w-[clamp(90px,8vw,120px)]
              !h-[clamp(40px,4vw,58px)]

              max-sm:!w-[90%]
              "
              :outlinedBorder="false"
              :label="$t('filters.model-specific')"
              :itemsSelect="modelsSpecificArray"
              :loading="loading.specific"
              @update:modelValue="navigate"
              :disabled="disabled"
            />
  
            <!-- Filtro de producto -->
            <SelectFiltros 
              ref="fabriSelect"
              v-model = "fabriProduct"
              customClass="
              !w-[clamp(90px,8vw,120px)]
              !h-[clamp(40px,4vw,58px)]

              max-sm:!w-[90%]
              "
              :outlinedBorder="false"
              :label="$t('filters.product')"
              :itemsSelect="fabricantes"
              :loading="loading.fabricantes"
            />
  
            <!-- Filtro de grupo -->
            <SelectFiltros 
              ref="groupSelect"
              v-model="group"
              customClass="
              !w-[clamp(90px,8vw,120px)]
              !h-[clamp(40px,4vw,58px)]

              max-sm:!w-[90%]
              "
              :outlinedBorder="false"
              :label="$t('filters.group')"
              :itemsSelect="assemblyGroups"
              :loading="loading.groups"
              itemText="group"
              itemValue="idGroup"
            />
          </div>
        </div>

        <!-- Contenedor de tarjetas de busqueda -->
        <!-- <div
          class="!flex !items-center !justify-center !relative !z-[10]
          2xl:!gap-[70px] 2xl:!flex-row
          xl:!gap-[70px] xl:!mb-[160px] xl:!flex-row
          md:!gap-[20px] md:!mb-[100px] md:!flex-row
          max-sm:!pt-[60px] max-sm:!pb-[150px] max-sm:!gap-[40px] max-sm:!flex-col" 
        >
          Tarjeta de busqueda por nombre de auto parte
          <CardSearch 
            :customText="$t('search-card.text-name')"
            customClassSearch="2xl:!w-[300px] xl:!w-[270px] md:!w-[240px] max-sm:!w-[200px]"
            :searchLabel="$t('search-card.label-name')"
          />

          Tarjeta de busqueda por VIN
          <CardSearch 
            :customText="$t('search-card.text-vin')"
            customClassSearch="2xl:!w-[300px] xl:!w-[270px] md:!w-[240px] max-sm:!w-[200px]"
            :searchLabel="$t('search-card.label-vin')"
          />
        </div> -->

      </div>
      
      <!-- Imagen formas decorativas -->
      <img 
        :src="Formas" 
        alt="Formas"
        class="
          absolute

          left-0

          -bottom-[clamp(2rem,8vw,12rem)]

          w-[clamp(160px,calc(120px+10vw),330px)]

          z-[2]
        "
      >
    </div>
  </section>

  <!-- Navegacion lateral -->
  <div
    class="
      fixed
      z-50

      hidden
      lg:flex

      flex-col

      right-[clamp(1rem,4vw,4rem)]
      top-[clamp(10rem,18vh,16rem)]

      gap-[clamp(.8rem,1.5vw,1.25rem)]
    "
  >
    <!-- Boton de navegacion - Buscar auto parte -->
    <ButtonsNav      
      :customClassButton="seccionClara
        ? '!bg-black !text-white !w-[clamp(95px,6vw,120px)] !h-[clamp(95px,6vw,120px)]'
        : '!bg-white !text-black !w-[clamp(95px,6vw,120px)] !h-[clamp(95px,6vw,120px)]'"
      :customClassIcon="seccionClara
        ? '!fill-white !text-white !w-[clamp(2rem,3vw,3.25rem)] !h-[clamp(2rem,3vw,3.25rem)]'
        : '!fill-black !text-black !w-[clamp(2rem,3vw,3.25rem)] !h-[clamp(2rem,3vw,3.25rem)]'"
      :label="$t('home.nav.search-auto-part')"
      :active="activeSection === 'buscar-auto-parte'"
      :icon_img="BuscarAutoparte"
      @click="scrollToSection('buscar-auto-parte')"
    />

    <!-- Boton de navegacion - Porque Fenix -->
    <ButtonsNav
      :customClassButton="seccionClara
        ? '!bg-black !text-white !w-[clamp(95px,6vw,120px)] !h-[clamp(95px,6vw,120px)]'
        : '!bg-white !text-black !w-[clamp(95px,6vw,120px)] !h-[clamp(95px,6vw,120px)]'"
      :customClassIcon="seccionClara
        ? '!fill-white !text-white !w-[clamp(2rem,3vw,3.25rem)] !h-[clamp(2rem,3vw,3.25rem)]'
        : '!fill-black !text-black !w-[clamp(2rem,3vw,3.25rem)] !h-[clamp(2rem,3vw,3.25rem)]'"
      :label="$t('home.nav.why-fenix')"
      :active="activeSection === 'why-fenix'"
      :colorBlack="activeSection === 'why-fenix' ? true : false"
      :icon_img="WhyFenix"
      @click="scrollToSection('why-fenix')"
    />

    <!-- Boton de navegacion - Oportunidades de venta -->
    <ButtonsNav
      :customClassButton="seccionClara
        ? '!bg-black !text-white !w-[clamp(95px,6vw,120px)] !h-[clamp(95px,6vw,120px)]'
        : '!bg-white !text-black !w-[clamp(95px,6vw,120px)] !h-[clamp(95px,6vw,120px)]'"
      :customClassIcon="seccionClara
        ? '!fill-white !text-white !w-[clamp(2rem,3vw,3.25rem)] !h-[clamp(2rem,3vw,3.25rem)]'
        : '!fill-black !text-black !w-[clamp(2rem,3vw,3.25rem)] !h-[clamp(2rem,3vw,3.25rem)]'"
      :label="$t('home.nav.sell-oportunities')"
      :active="activeSection === 'oportunities'"
      :colorBlack="activeSection === 'oportunities' ? true : false"
      :icon_img="Oportunidades"
      @click="scrollToSection('oportunities')"
    />
  </div>

  <!-- Contenido de debajo del hero: se muestra cuando llegan sus archivos (ver restoListo) -->
  <template v-if="restoListo">

  <!-- Slider de logos -->
  <SliderHome />

  <!-- Categorías, productos destacados y marca recomendada -->
  <HomeProductos />
  
  <!-- Seccion de porque Fenix -->
  <section
    id="why-fenix"
  >
    <div 
      class="!bg-[#FFFFFF] !relative !z-[10]"
    >
      <!-- Contenedor de titulo y subtítulo -->
      <div
        class="!flex !flex-col !items-center !justify-center !gap-[10px]
        2xl:!pt-[80px] 2xl:!pb-[40px]
        xl:!pt-[35px]
        md:!pt-[30px]
        max-sm:!pt-[30px]"
      >
        <!-- Subtitulo -->
        <h2
          class="!font-poppins !text-[#000000] !text-[16px] !font-regular !normal-case"
        >
          {{ $t('home.spare-parts') }}
        </h2>

        <!-- Titulo -->
        <h1
          class="!font-poppins !text-[#000000] !text-[30px] !font-bold !uppercase
          max-sm:!text-[20px]"
        >
          {{ $t('home.why-fenix') }}
        </h1>
      </div>

      <!-- Contenedor de tarjetas -->
      <div
        class="!flex !justify-center 
        2xl:!gap-[220px] 2xl:!mt-[180px] 2xl:!mb-[350px] 2xl:!flex-row
        xl:!gap-[180px] xl:!mt-[100px] xl:!mb-[300px] xl:!flex-row
        max-[1024px]:!gap-[120px] max-[1024px]:!mt-[120px] max-[1024px]:!mb-[330px] max-[1024px]:!flex-row
        max-[820px]:!gap-[700px] max-[820px]:!mt-[70px] max-[820px]:!mb-[-400px] max-[820px]:!flex-col
        max-[500px]:!gap-[700px] max-[500px]:!mt-[50px] max-[500px]:!mb-[-400px] max-[500px]:!flex-col"
      >
        <!-- Tarjeta 1 - Lista  -->
        <Card
          colorCard="!text-[#000000]  
          2xl:!w-[350px] 2xl:!pt-[0px]
          xl:!w-[350px] xl:!pt-[0px]
          md:!w-[300px] md:!pt-[0px]
          max-[500px]:!w-[290px] max-[500px]:!pt-[0px]"
          :textOption1="$t('home.why-fenix-cards.cardText1')"
          :textOption2="$t('home.why-fenix-cards.cardText2')"
          :textOption3="$t('home.why-fenix-cards.cardText3')"
          :textOption4="$t('home.why-fenix-cards.cardText4')"
          :textOption5="$t('home.why-fenix-cards.cardText5')"
          :textOption6="$t('home.why-fenix-cards.cardText6')"
          :textOption7="$t('home.why-fenix-cards.cardText7')"
          :haveButton="true"
          varianteButton="outlined"
          classButton="!font-poppins !font-normal !text-md !w-[300px]
          !h-[35px] !rounded-[8px] !normal-case !text-[#FF4338]"
          mostrarImagen="!hidden"
          :list="true"
          :labelButton="$t('buttons.why-fenix')"
        />

        <!-- Tarjeta 2 - Imagen -->
        <Card 
          :customText="$t('home.why-fenix-cards.card2')"
          colorCard="!text-[#000000]  
          2xl:!w-[350px] 2xl:!pt-[100px]
          xl:!w-[350px] xl:!pt-[100px]
          md:!w-[300px] md:!pt-[100px]
          max-[500px]:!w-[290px] max-[500px]:!pt-[100px]"
          :customImage="$i18n.locale === 'es' ? TacometroEspañol : TacometroIngles"
        />

        <!-- Tarjeta 3 - Valoraciones -->
        <Card 
          colorCard="!text-[#000000]  
          2xl:!w-[350px] 2xl:!pt-[0px]
          xl:!w-[350px] xl:!pt-[0px]
          md:!w-[300px] md:!pt-[0px]
          max-[820px]:!relative max-[820px]:!top-[-580px]
          max-[500px]:!w-[290px] max-[500px]:!pt-[0px]"
          :customText="$t('home.why-fenix-cards.card3')"
          :valoraciones="true"
          mostrarImagen="!hidden"
        />
      </div>
    </div>
  </section>

  <!-- Seccion intermedia -->
  <section
    id="intermadiate-section"
  >
    <!-- Imagen de fondo -->
    <div
      class="!bg-cover !bg-no-repeat !bg-center !z-[10] !relative
      2xl:!min-h-[50vh]
      xl:!min-h-[50vh]
      max-[1024px]:!min-h-[35vh]
      max-sm:!min-h-[40vh]"
      :style="{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.8), rgba(0,0,0,0.8)), url(${bgImage2})`
      }"
    >
      <!-- Contenedor de contenido -->
      <div
        class="!flex !flex-row !justify-center !items-center
        2xl:!gap-[100px] 2xl:!py-[80px]
        xl:!gap-[0px] xl:!py-[80px]
        md:!gap-[70px] md:!py-[40px]
        max-sm:!py-[40px] max-sm:!flex-col"
      >
        <!-- Imagen -->
        <img
          :src="CarHome"
          alt="Car Image"
          loading="lazy"
          class="!rounded-[20px]
          2xl:!w-[600px] 2xl:!h-[600px]
          xl:!w-[500px] xl:!h-[500px]
          md:!w-[280px] md:!h-[380px]
          max-[1024px]:!hidden
          max-[820px]:!hidden
          max-[500px]:!hidden
          max-[350px]:!hidden
          max-sm:!hidden"
        >

        <!-- Contenedor de texto -->
        <div
          class="!flex !flex-col
          max-[820px]:!justify-start max-[820px]:!items-center
          max-sm:!px-[20px]
          max-sm:!items-center max-sm:!justify-start max-sm:!text-center"
        >
          <!-- Contenedor de titulo -->
          <div
            class="!flex !flex-row !mt-[40px]
            max-sm:!mt-[0px]"
          >
            <!-- Titulo -->
            <h1
              class="!font-poppins !text-[#FFFFFF] !font-regular !normal-case
              2xl:!text-[50px]
              xl:!text-[50px]
              md:!text-[40px]
              max-sm:!text-[20px]"
              v-html="$t('home.intermediate-section.title')"
            >
            </h1>
          </div>

          <!-- Texto -->
          <p
            class="!font-poppins !text-[#FFFFFF] !font-regular !normal-case !mt-[20px]
            2xl:!text-[18px]
            xl:!text-[18px]
            md:!text-[16px]
            max-sm:!text-[12px]"
            v-html="$t('home.intermediate-section.subtitle')"
          >
          </p>

          <br>
          
          <!-- Lista de elementos -->
          <ul
            class="!font-poppins !text-[#FFFFFF] !flex !flex-col !gap-[10px]
            max-[820px]: !items-center max-[820px]:!text-[15px]
            max-[768px]:!text-[13px]"
          >
            <!-- Elemento 1 - Costos -->
            <li
              class="mdi mdi-list-box-outline !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.costs')"
            >
            </li>

            <!-- Elemento 2 - Gestión -->
            <li
              class="mdi mdi-laptop !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.gestion')"
            >
            </li>

            <!-- Elemento 3 - Recepción -->
            <li
              class="mdi mdi-car-hatchback !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.recepcion')"
            >
            </li>

            <!-- Elemento 4 - Diagnóstico -->
            <li
              class="mdi mdi-magnify !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.diagnostico')"
            >
            </li>

            <!-- Elemento 5 - Repuestos -->
            <li
              class="mdi mdi-cog-outline !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.repuestos')"
            >
            </li>

            <!-- Elemento 6 - Cotización -->
            <li
              class="mdi mdi-cash-multiple !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.cotizacion')"
            >
            </li>

            <!-- Elemento 7 - Seguimiento -->
            <li
              class="mdi mdi-wrench-outline !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.seguimiento')"
            >
            </li>

            <!-- Elemento 8 - Control -->
            <li
              class="mdi mdi-clipboard-list-outline !flex !flex-row !gap-[10px]"
              v-html="$t('home.intermediate-section.list.control')"
            >
            </li>
          </ul>

          <!-- Botones -->
          <div
            class="!flex !flex-row !gap-[50px] 
            2xl:!mt-[50px]
            xl:!mt-[50px]
            md:!mt-[35px]
            max-sm:!mt-[30px] max-sm:!flex-col max-sm:!gap-[30px] max-sm:!items-center"
          >
            <!-- Botón 1 -->
            <ButtonGeneral 
              variante="outlined"
              class="!font-poppins !font-normal !text-[15px] !w-[280px]
              !h-[55px] !rounded-[8px] !normal-case !text-[#FFFFFF]
              max-sm:!text-[12px] max-sm:!w-[230px] max-sm:!h-[45px]"
              :label="$t('home.button')"
              v-bind="appLink('home_principal')"
            />

            <!-- Botón 2 -->
            <ButtonGeneral 
              variante="tonal"
              class="!font-poppins !font-normal !text-[15px] !w-[280px]
              !h-[55px] !rounded-[8px] !normal-case !bg-[#FF4338] !text-[#000000]
              max-sm:!text-[12px] max-sm:!w-[230px] max-sm:!h-[45px]"
              :label="$t('home.button')"
              v-bind="appLink('home_principal')"
              />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Seccion Oportunidades -->
  <section
    id="oportunities"
    class="relative"
  >
    <!-- Contenedor de contenido -->
    <div
      class="!bg-[#FFFFFF]
      !flex !flex-col !items-center !justify-center !gap-[20px] 
      2xl:!px-[500px] 2xl:!py-[200px] 2xl:!h-[600px] 
      xl:!px-[250px] xl:!py-[200px] xl:!h-[600px] 
      md:!px-[150px] md:!py-[20px] md:!h-[550px] 
      max-sm:!px-[20px] max-sm:!py-[20px] max-sm:!h-[500px]"
    >
      <!-- Formas decorativas -->
      <img 
        :src="Formas" 
        alt="Formas"
        class="fx-formas-home"
      >

      <!-- Subtitulo -->
      <h2
        class="!font-poppins !text-[#FF4338] !text-[18px] !font-regular !normal-case
        max-sm:!text-[16px]"
      >
        ¡{{ $t('home.last-section.spare-parts') }}!
      </h2>

      <!-- Titulo -->
      <h1
        class="!font-poppins !text-[#000000] !text-[40px] !font-bold !uppercase !text-center !leading-10
        max-sm:!text-[20px] max-sm:!leading-6"
        style="white-space: pre-line;"
      >
        ¡{{ $t('home.last-section.sells') }}!
      </h1>

      <!-- Texto -->
      <p
        class="!font-poppins !text-[#000000] !text-[16px] 
        !font-regular !normal-case !text-center !relative !z-[10]
        max-sm:!text-[12px]"
        style="white-space: pre-line;"
        v-html="$t('home.last-section.text')"
      >
      </p>

      <!-- Boton -->
      <ButtonGeneral 
        variante="outlined"
        class="!font-poppins !font-normal !text-[15px] !w-[280px] !mt-[30px] !relative !z-[10]
        !h-[55px] !rounded-[8px] !normal-case !text-[#FF4338]
        max-sm:!text-[12px] max-sm:!w-[230px] max-sm:!h-[45px]"
        :label="$t('home.button')"
        v-bind="appLink('home_final')"
      />
    </div>
  </section>

  <!-- Footer -->
  <Footer />

  </template>

</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch, defineAsyncComponent } from 'vue'
import { tecdoc } from '../services/tecdoc'
import { trackEvent } from '../services/analytics'
import { clientConfig } from '../services/config'
import { useReveal } from '../composables/useReveal'

import { useRouter, useRoute } from 'vue-router'
const router = useRouter()
const route = useRoute()

import Formas from '../assets/images/formas-home.svg'
import Header from '../components/sections/Header.vue'

import SelectFiltros from '../components/SelectFiltros.vue'

import CardSearch from '../components/CardSearch.vue'

import ButtonsNav from '../components/ButtonNavLateral.vue'
import BuscarAutoparte from '../assets/icons/search-autopart.svg?component'
import Oportunidades from '../assets/icons/oportunidades.svg?component'
import WhyFenix from '../assets/icons/why-fenix.svg?component'

// Las secciones debajo del buscador van en su propio archivo: el JavaScript inicial pesa
// menos y el título del hero se pinta antes en el celular. Se descargan en cuanto monta
// el inicio, así que ya están listas cuando el usuario baja (PERF-01)
const cargas = []
const cargarDespues = (cargar) => {
  const carga = cargar()
  cargas.push(carga)
  return defineAsyncComponent(() => carga)
}

const SliderHome = cargarDespues(() => import('../components/SliderHome.vue'))
const HomeProductos = cargarDespues(() => import('../components/HomeProductos.vue'))

const Card = cargarDespues(() => import('../components/CardHome.vue'))

import TacometroEspañol from '../assets/images/tacometro_espanol.svg'
import TacometroIngles from '../assets/images/tacometro_ingles.svg'

const ButtonGeneral = cargarDespues(() => import('../components/ButtonGeneral.vue'))

const Footer = cargarDespues(() => import('../components/sections/Footer.vue'))

// Todo lo de debajo del hero se muestra de una vez, cuando ya llegaron sus archivos: si
// cada sección apareciera al llegar empujaría hacia abajo a las demás y la página saltaría
// en el celular (CLS)
const restoListo = ref(false)
Promise.all(cargas).then(() => {
  restoListo.value = true
  // Las secciones ya están en la página en el siguiente turno: la navegación lateral las sigue
  setTimeout(observarSecciones)
})

import bgImage from '../assets/images/background.png?w=1920&format=webp&quality=70'
import bgImage2 from '../assets/images/background-2.svg?w=1600&format=webp&quality=60'
import CarHome from '../assets/images/car_home.png?w=1200&format=webp&quality=75'
const activeSection = ref('buscar-auto-parte')

// Secciones de fondo claro: los botones laterales pasan a ser negros para verse sobre ellas
const SECCIONES_CLARAS = ['categorias', 'destacados', 'destacados-marca', 'why-fenix', 'oportunities']
const seccionClara = computed(() => SECCIONES_CLARAS.includes(activeSection.value))

// Efectos: las secciones aparecen suavemente al hacer scroll (ver assets/efectos.css)
useReveal([
  { selector: '#categorias .hp-encabezado > *', step: 0.1 },
  // Contenido del inicio que llega de la API (categorías y productos destacados)
  { selector: '#categorias .hp-cuadricula-cat > li.hp-cat', step: 0.06 },
  { selector: '#categorias .hp-cat-mas', step: 0 },
  { selector: '#destacados .rec-cabecera > *, #destacados-marca .rec-cabecera > *', step: 0.1 },
  { selector: '#destacados-marca .hp-banner', step: 0 },
  { selector: '#destacados .rec-contenedor, #destacados-marca .rec-contenedor', step: 0 },
  { selector: '#why-fenix > div > div:first-child > *', step: 0.12 },
  { selector: '#why-fenix .card-home', step: 0.15 },
  { selector: '#why-fenix .card-home li', step: 0.09 },
  { selector: '#intermadiate-section img', step: 0 },
  { selector: '#intermadiate-section h1, #intermadiate-section p', step: 0.12 },
  { selector: '#intermadiate-section ul li', step: 0.07 },
  { selector: '#intermadiate-section .v-btn', step: 0.12 },
  { selector: '#oportunities h2, #oportunities h1, #oportunities p, #oportunities .v-btn', step: 0.12 }
])

// Botones "Ver solicitudes de repuestos": abren la aplicación de solicitudes del
// cliente (FENIX_APP_URL) y miden el acceso (app_access) con el botón de origen.
// Si el cliente no tiene la aplicación configurada llevan al formulario de contacto.
const appLink = (location) => clientConfig.app_url
  ? {
      href: clientConfig.app_url,
      target: '_blank',
      rel: 'noopener',
      onClick: () => trackEvent('app_access', { location, link_url: clientConfig.app_url })
    }
  : { to: { name: 'contact' } }

// Función para ir al contenido de la sección
const scrollToSection = (id) => {
  const section = document.getElementById(id)
  if (section) {
    const rect = section.getBoundingClientRect()
    const scrollTop = window.scrollY || document.documentElement.scrollTop

    let valorDivision = id === 'why-fenix' ? window.innerHeight / 3.2 : id === 'oportunities' ? window.innerHeight / 2 : window.innerHeight

    const target = rect.top + scrollTop - (valorDivision) + (rect.height / 2)

    window.scrollTo({
      top: target,
      behavior: 'smooth'
    })
  }
}

// Variables globales y desde la ruta
const brand = ref(route.params.search || null)
const model = ref(null)
const modelSpecific = ref(null)
let disabled = ref(true)
let disabledModel = ref(true)
let typeVehicle = ref('V')
watch(typeVehicle, () => {
  brandsArray.value = []
  models.value = []
  getManufacturers();
  localStorage.setItem('typeVehicle', typeVehicle.value);
})

// Lista de marcas disponibles
let brandsArray = ref([])

// Listas que se están consultando: los selectores muestran "Cargando..." en vez de
// "Sin resultados" mientras llegan los datos. Las del montaje empiezan cargando.
const loading = reactive({ brands: true, models: false, specific: false, fabricantes: true, groups: true })

// Lista de fabricantes
const fabricantes = ref([])

// Lista de grupos de articulos
const assemblyGroups = ref([])

// Variable reactiva para el grupo de la búsqueda
const group = ref(null)

// Variable reactiva para el fabricante seleccionado
const fabriProduct = ref(null)

watch(fabriProduct, () => {
    if (fabriProduct.value) {
      localStorage.setItem('fabricante', fabriProduct.value)
    }
})

watch(group, () => {
    if (group.value) {
      localStorage.setItem('grupo', group.value.group)
    }
})

// Función para obtener las marcas desde la API
async function getManufacturers() {
    loading.brands = true

    try {
        let response = await tecdoc({
            "getManufacturers2": { 
                "country": localStorage.getItem('country'),
                "linkingTargetType": typeVehicle.value,
            }
        });
        brandsArray.value = response.data.data.array.map(item => ({ name: item.manuName, id: item.manuId }))
    } catch (error) {
        console.log(error);
    } finally {
        loading.brands = false
    }
}

// Variable reactivas para el modelo
const models = ref([])
const modelsSpecific = ref([])
const modelsArray = ref([])
const modelsSpecificArray = ref([])

// Función para obtener los modelos desde la API
async function getModels(id = null) {
  if (id === null) {
    id = brandsArray.value.find(item => item.name === brand.value).id
  }
  
  loading.models = true

  try {
    let response = await tecdoc({
      "getLinkageTargets": {
        "linkageTargetCountry": localStorage.getItem('country'),
        "linkageTargetType": localStorage.getItem('typeVehicle'),
        "mfrIds": id,
        "perPage": 0,
        "page": 1,
        "includeVehicleModelSeriesFacets": true
      }
    });

    modelsArray.value = response.data.vehicleModelSeriesFacets.counts
      .map(item => {
        let displayName = item.endYearMonth === undefined && item.beginYearMonth === undefined
          ? item.name
          : item.endYearMonth === undefined 
          ? item.name + ' ' + formatDate(item.beginYearMonth) + ' |' 
          : item.name + ' ' + formatDate(item.beginYearMonth) + ' | ' + formatDate(item.endYearMonth)

        return { name: displayName, id: item.id }
      })
      .sort((a, b) => a.name.localeCompare(b.name))

    models.value = response.data.vehicleModelSeriesFacets.counts
    idBrand = id
  } catch (error) {
      console.log(error);
  } finally {
    loading.models = false
  }
}

function formatDate(date) {
  let dateString = String(date)
  let dateParse = dateString.slice(0,4) + '-' + dateString.slice(4)
  return dateParse
}

async function getVehicleSpecific(idModel = null, idBrand = null) {
  if (idModel === null) {
    idModel = model.value.id
  }
  if (idBrand === null) {
    idBrand = brand.value.id
  }
  
  loading.specific = true

  try {
    let response = await tecdoc({
      "getLinkageTargets": {
          "linkageTargetCountry": localStorage.getItem('country'),
          "linkageTargetType": typeVehicle.value,
          "perPage": 100,
          "page": 1,
          "mfrIds": idBrand,
          "vehicleModelSeriesIds": idModel
      }
    });

    modelsSpecificArray.value = response.data.linkageTargets
      .map(item => {
        const hasValue = (val) => val !== undefined && val !== null && val !== '';

        const parts = [];

        if (hasValue(item.capacityLiters)) {
          parts.push(item.capacityLiters + ' L');
        }

        if (hasValue(item.kiloWattsTo)) {
          parts.push(item.kiloWattsTo + ' kW');
        }

        if (hasValue(item.horsePowerTo)) {
          parts.push(item.horsePowerTo + 'hp');
        }

        if (hasValue(item.description)) {
          parts.push(item.description);
        }

        if (hasValue(item.bodyStyle)) {
          parts.push(item.bodyStyle);
        }

        if (hasValue(item.driveType)) {
          parts.push(item.driveType);
        }

        // Cilindros y combustible son mutuamente relevantes según el tipo de motor
        if (item.fuelType === 'Eléctrico') {
          if (hasValue(item.fuelType)) {
            parts.push(item.fuelType);
          }
        } else if (hasValue(item.cylinders)) {
          parts.push(item.cylinders + ' cilindros');
        }

        if (hasValue(item.beginYearMonth) || hasValue(item.endYearMonth)) {
          parts.push(
            (hasValue(item.beginYearMonth) ? item.beginYearMonth : '?') +
            ' - ' +
            (hasValue(item.endYearMonth) ? item.endYearMonth : '?')
          );
        }

        const displayName = parts.join(' | ');

        return { name: displayName, id: item.linkageTargetId };
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    modelsSpecific.value = response.data.linkageTargets
  } catch (error) {
      console.log(error);
  } finally {
    loading.specific = false
  }
}

// Funcion para obtener los fabricantes
async function getFabricantes() {
    loading.fabricantes = true

    try {
        let response = await tecdoc({
            "getBrands": {
                "articleCountry": localStorage.getItem('country'),
            }
        });
        fabricantes.value = response.data.data.array
        .map(item => ({ name: item.mfrName, id: item.dataSupplierId }))
        .sort((a, b) => a.name.localeCompare(b.name))
    } catch (error) {
        console.log(error);
    } finally {
        loading.fabricantes = false
    }
}

// Funcion para obtener los groups
async function getGroups() {
    loading.groups = true

    try {
        let response = await tecdoc({
            "getArticles": {
                "articleCountry": localStorage.getItem('country'),
                "includeGenericArticleFacets": true,
            }
        });

        assemblyGroups.value = response.data.genericArticleFacets.counts.map(
          item => ({
            group: item.genericArticleDescription,
            idGroup: item.genericArticleId
          })
        );
    } catch (error) {
        console.log(error);
    } finally {
        loading.groups = false
    }
}

// Variable reactiva para el selector de marca
let idBrand
let idModel
const brandSelect = ref(null)
const modelSelect = ref(null)

// Función para activar el modelo
function activateModel() {
  if (brand.value === null) {
    disabledModel = true
    if (brandSelect.value && brandSelect.value.$el) {
      const input = brandSelect.value.$el.querySelector('input');
      if (input) input.blur();
    }
    return
  }
  idBrand = brandsArray.value.find(item => item.name === brand.value.name).id
  disabledModel = false
  getModels(idBrand);
}

function activateSpecificVehicle() {
  if (model.value === null) {
    disabled = true
    if (modelSelect.value && modelSelect.value.$el) {
      const input = modelSelect.value.$el.querySelector('input');
      if (input) input.blur();
    }
    return
  }

  idModel = model.value.id
  disabled = false
  getVehicleSpecific(idModel, idBrand);
}

// Funcion para ir al producto seleccionado
function navigate() {
  let idModelToUse = model.value.id
  let idVersion = modelSpecific.value.id

  router.push({ 
    name: 'vehicles-articles', 
    params: { 
      brand: brand.value.name, 
      idBrand: idBrand, 
      model: model.value.name, 
      idModel: idModelToUse, 
      car: modelSpecific.value.name, 
      idCar: idVersion 
    } 
  })
}

// Observer de intersección
let observer = null

// Sigue las secciones que ya están en la página (las que se cargan aparte llegan después)
function observarSecciones() {
  if (!observer) return
  document.querySelectorAll('section').forEach(section => observer.observe(section))
}

// Función para obtener las marcas y modelos al montar el componente
onMounted(async () => {
  // Las tres consultas son independientes: se piden a la vez y no una tras otra
  await Promise.all([getGroups(), getFabricantes(), getManufacturers()]);
  if (localStorage.getItem('typeVehicle') === null) {
    localStorage.setItem('typeVehicle', typeVehicle.value)
  } else {
    typeVehicle.value = localStorage.getItem('typeVehicle')
  }
  if (brand.value !== null) {
    disabled.value = false
    await getModels();
  }
  observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        activeSection.value = entry.target.id
      }
    })
  }, {
    threshold: 0.5
  })

  observarSecciones()
})

// Función para eliminar el observer al desmontar el componente
onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect()
    observer = null
  }
})

</script>

<style>
.v-btn-group {
  border-radius: 20px !important;
}
.v-btn-group .v-btn--variant-elevated, .v-btn--variant-flat {
  background: transparent;
  color: white !important;
  border-top: 1px solid #FF4338 !important;
  border-bottom: 1px solid #FF4338 !important;
  height: 40px !important;
}

/* Media query */
@media (max-width: 500px) {
  .v-btn-group .v-btn--variant-elevated, .v-btn--variant-flat {
    height: 40px !important;
    font-size: 12px !important;
  }
}
</style>