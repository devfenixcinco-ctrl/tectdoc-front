<template>
    <div class="fl">
        <!-- En pantallas pequeñas los filtros se abren y se cierran con este botón -->
        <button
            type="button"
            class="fl-boton"
            :aria-expanded="abierto"
            @click="abierto = !abierto"
        >
            <i class="mdi mdi-filter-variant" aria-hidden="true" />
            {{ $t('filters-side.title') }}
            <span v-if="activos > 0" class="fl-boton-n">{{ activos }}</span>
            <i :class="abierto ? 'mdi mdi-chevron-up' : 'mdi mdi-chevron-down'" aria-hidden="true" class="fl-boton-flecha" />
        </button>

        <aside class="fl-lateral" :class="{ 'fl-abierto': abierto }" :aria-label="$t('filters-side.title')">
            <!-- Título de la búsqueda y total de resultados -->
            <div class="fl-cabecera">
                <h2 class="fl-titulo">{{ titulo }}</h2>
                <p class="fl-conteo">{{ $t('products.results', { n: total }) }}</p>
            </div>

            <!-- Solo con foto -->
            <button
                type="button"
                role="switch"
                class="fl-interruptor"
                :aria-checked="soloFoto"
                @click="$emit('update:soloFoto', !soloFoto)"
            >
                <span class="fl-interruptor-textos">
                    <span class="fl-interruptor-titulo">{{ $t('filters-side.photo') }}</span>
                    <span class="fl-interruptor-ayuda">{{ $t('filters-side.photo-help') }}</span>
                </span>
                <span class="fl-pastilla" :class="{ 'fl-pastilla-on': soloFoto }" aria-hidden="true" />
            </button>

            <!-- Marca del producto -->
            <section v-if="marcas.length > 0" class="fl-grupo">
                <h3 class="fl-grupo-titulo">{{ $t('filters-side.brand') }}</h3>
                <ul class="fl-lista">
                    <li v-for="opcion in verMarcas" :key="opcion.id">
                        <button
                            type="button"
                            class="fl-opcion"
                            :class="{ 'fl-opcion-activa': opcion.id === marca }"
                            :aria-pressed="opcion.id === marca"
                            @click="$emit('update:marca', opcion.id === marca ? null : opcion.id)"
                        >
                            <span class="fl-opcion-nombre">{{ opcion.nombre }}</span>
                            <span class="fl-opcion-n">{{ opcion.cantidad }}</span>
                            <i v-if="opcion.id === marca" class="mdi mdi-close" aria-hidden="true" />
                        </button>
                    </li>
                </ul>
                <button v-if="marcas.length > LIMITE" type="button" class="fl-mas" @click="todasMarcas = !todasMarcas">
                    {{ todasMarcas ? $t('filters-side.less') : $t('filters-side.more', { n: marcas.length - LIMITE }) }}
                </button>
            </section>

            <!-- Grupo -->
            <section v-if="grupos.length > 0" class="fl-grupo">
                <h3 class="fl-grupo-titulo">{{ $t('filters-side.group') }}</h3>
                <ul class="fl-lista">
                    <li v-for="opcion in verGrupos" :key="opcion.id || opcion.nombre">
                        <button
                            type="button"
                            class="fl-opcion"
                            :class="{ 'fl-opcion-activa': esGrupoActivo(opcion) }"
                            :aria-pressed="esGrupoActivo(opcion)"
                            @click="$emit('update:grupo', esGrupoActivo(opcion) ? null : opcion)"
                        >
                            <span class="fl-opcion-nombre">{{ opcion.nombre }}</span>
                            <span class="fl-opcion-n">{{ opcion.cantidad }}</span>
                            <i v-if="esGrupoActivo(opcion)" class="mdi mdi-close" aria-hidden="true" />
                        </button>
                    </li>
                </ul>
                <button v-if="grupos.length > LIMITE" type="button" class="fl-mas" @click="todosGrupos = !todosGrupos">
                    {{ todosGrupos ? $t('filters-side.less') : $t('filters-side.more', { n: grupos.length - LIMITE }) }}
                </button>
            </section>

            <button v-if="activos > 0" type="button" class="fl-limpiar" @click="limpiar">
                <i class="mdi mdi-filter-remove-outline" aria-hidden="true" />
                {{ $t('filters-side.clear') }}
            </button>
        </aside>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
    titulo: { type: String, default: '' },
    total: { type: Number, default: 0 },
    // Opciones: { id, nombre, cantidad }
    marcas: { type: Array, default: () => [] },
    grupos: { type: Array, default: () => [] },
    // Selección actual: nombre de la marca, id o nombre del grupo, y si se piden solo productos con foto
    marca: { type: String, default: null },
    grupo: { type: [String, Number], default: null },
    soloFoto: { type: Boolean, default: false }
})

const emit = defineEmits(['update:marca', 'update:grupo', 'update:soloFoto'])

// Cuántas opciones se ven antes de "Ver más"
const LIMITE = 6

const abierto = ref(false)
const todasMarcas = ref(false)
const todosGrupos = ref(false)

const verMarcas = computed(() => (todasMarcas.value ? props.marcas : props.marcas.slice(0, LIMITE)))

// La opción elegida siempre debe verse, aunque no esté entre las primeras
const verGrupos = computed(() => {
    if (todosGrupos.value) return props.grupos
    const primeras = props.grupos.slice(0, LIMITE)
    const elegida = props.grupos.find(esGrupoActivo)
    return elegida && !primeras.includes(elegida) ? [elegida, ...primeras.slice(0, LIMITE - 1)] : primeras
})

function esGrupoActivo(opcion) {
    if (props.grupo === null || props.grupo === '') return false
    return opcion.id === props.grupo || opcion.nombre === props.grupo
}

// Cantidad de filtros aplicados (para el botón de pantallas pequeñas)
const activos = computed(() => (props.marca ? 1 : 0) + (props.grupo ? 1 : 0) + (props.soloFoto ? 1 : 0))

function limpiar() {
    emit('update:marca', null)
    emit('update:grupo', null)
    emit('update:soloFoto', false)
}
</script>

<style scoped>
.fl {
    font-family: 'Poppins', sans-serif;
    color: #1A1A1A;
}

.fl-boton {
    display: none;
    width: 100%;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    border: 0;
    border-radius: 12px;
    background: #FFFFFF;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    color: #1A1A1A;
    cursor: pointer;
}

.fl-boton-n {
    min-width: 22px;
    padding: 0 6px;
    border-radius: 999px;
    background: #FF4338;
    color: #FFFFFF;
    font-size: 12px;
    line-height: 22px;
    text-align: center;
}

.fl-boton-flecha {
    margin-left: auto;
    font-size: 20px;
}

.fl-lateral {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 20px;
    border-radius: 12px;
    background: #FFFFFF;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .12);
}

.fl-titulo {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: anywhere;
}

.fl-conteo {
    margin: 4px 0 0;
    font-size: 13px;
    color: #666666;
}

/* Interruptor "Solo con foto" */
.fl-interruptor {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    padding: 12px 14px;
    border: 1px solid #E4E4E4;
    border-radius: 8px;
    background: #FFFFFF;
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    transition: border-color .2s;
}

.fl-interruptor:hover {
    border-color: #0080BB;
}

.fl-interruptor-textos {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.fl-interruptor-titulo {
    font-size: 14px;
    font-weight: 600;
}

.fl-interruptor-ayuda {
    font-size: 12px;
    color: #666666;
}

.fl-pastilla {
    position: relative;
    flex: none;
    width: 38px;
    height: 22px;
    border-radius: 999px;
    background: #CFCFCF;
    transition: background-color .25s;
}

.fl-pastilla::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #FFFFFF;
    box-shadow: 0 1px 3px rgba(0, 0, 0, .3);
    transition: transform .25s;
}

.fl-pastilla-on {
    background: #0080BB;
}

.fl-pastilla-on::after {
    transform: translateX(16px);
}

/* Listas de opciones */
.fl-grupo-titulo {
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 600;
}

.fl-lista {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.fl-opcion {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 6px 8px;
    margin: 0 -8px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    font-family: inherit;
    font-size: 14px;
    color: #555555;
    text-align: left;
    cursor: pointer;
    transition: background-color .2s, color .2s;
}

.fl-opcion:hover {
    background: #F3F4F7;
    color: #0080BB;
}

.fl-opcion-activa {
    color: #0080BB;
    font-weight: 600;
}

.fl-opcion-nombre {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
}

.fl-opcion-n {
    font-size: 12px;
    color: #999999;
}

.fl-mas {
    margin-top: 6px;
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    font-size: 14px;
    font-weight: 500;
    color: #0080BB;
    cursor: pointer;
}

.fl-mas:hover {
    text-decoration: underline;
}

.fl-limpiar {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 14px;
    border: 1px solid #1A1A1A;
    border-radius: 999px;
    background: transparent;
    font-family: inherit;
    font-size: 14px;
    font-weight: 500;
    color: #1A1A1A;
    cursor: pointer;
    transition: background-color .25s, color .25s;
}

.fl-limpiar:hover {
    background: #1A1A1A;
    color: #FFFFFF;
}

/* Pantallas pequeñas: los filtros quedan plegados detrás del botón */
@media (max-width: 1023px) {
    .fl-boton {
        display: flex;
    }

    .fl-lateral {
        display: none;
        margin-top: 10px;
    }

    .fl-lateral.fl-abierto {
        display: flex;
    }
}
</style>
