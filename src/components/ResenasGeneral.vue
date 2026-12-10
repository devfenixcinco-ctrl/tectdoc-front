<template>
    <!-- Contenedor de la reseña general -->
    <div
        class="fx-resena !bg-[#000000] !shadow-xl !h-[80px] !w-[300px] !p-[12px] !flex !gap-[10px]
        !rounded-tl-[40px] !rounded-tr-[10px] !rounded-br-[40px] !rounded-bl-[10px]
        max-[1024px]:!h-[80px] max-[1024px]:!w-[250px] max-[1024px]:!p-[12px]"
    >
        <!-- Imagen de usuario -->
        <img 
            :src="UserImage" 
            alt="user"
            class="!w-[40px] !h-[40px]"
            loading="lazy"
        >
        <!-- Contenedor de la información de la reseña -->
        <div
            class="!flex !flex-col !h-[80px] !transition-all !relative"
        >
            <!-- Nombre de la persona que hace la reseña -->
            <!-- Nombre y fecha son textos de la tarjeta, no títulos de la página: con h1 y h3
                 rompían el orden de los encabezados (accesibilidad). Se ven igual -->
            <p
                class="!font-poppins !text-[#FFFFFF] !font-bold !text-[16px]
                max-[1024px]:!text-[14px]"
            >
                {{ resena.nombre }}
            </p>

            <!-- Contenedor de las estrellas -->
            <div
                class="!flex !flex-row"
            >
                <i class="mdi mdi-star !text-[#FF4338] !text-[15px]"/>
                <i class="mdi mdi-star !text-[#FF4338] !text-[15px]"/>
                <i class="mdi mdi-star !text-[#FF4338] !text-[15px]"/>
                <i class="mdi mdi-star !text-[#FF4338] !text-[15px]"/>
                <i class="mdi mdi-star !text-[#FF4338] !text-[15px]"/>
            </div>

            <!-- Fecha y ubicación de la reseña -->
            <p
                class="!font-poppins !text-[#C5C5C5] !font-normal !text-[8px] !mt-[6px] !ml-[-40px]
                max-[1024px]:!mt-[7px]"
            >
                {{ day }}-{{ month }}-{{ year }} {{ city }}, {{ state }}, Colombia
            </p>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'

import UserImage from '../assets/images/user.png?w=96&format=webp&quality=80'

// Varible global para la fecha actual
const date = new Date()

// Obtener el año, mes y día actual - 2 días
const year = date.getFullYear()
const month = ('0' + (date.getMonth() + 1)).slice(-2);
const day = date.getDate() - 2

// Obtener una ciudad y un estado aleatorio de Colombia. La lista (solo nombre y
// departamento, ~50 KB) se carga aparte para no hacer más pesado el paquete inicial
const city = ref('')
const state = ref('')

import('../assets/javascript/ciudades-colombia.js').then(({ default: CiudadesColombia }) => {
    city.value = CiudadesColombia[Math.floor(Math.random() * CiudadesColombia.length)].name
    state.value = CiudadesColombia[Math.floor(Math.random() * CiudadesColombia.length)].state_name
})

// Definir las props que recibe el componente
defineProps({
    resena: {
        type: Object
    }
})

</script>