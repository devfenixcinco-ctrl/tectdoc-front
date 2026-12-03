<template>
    <!-- Selector de cantidad compacto: − número + -->
    <div class="stepper" role="group" :aria-label="label">
        <button
            type="button"
            class="stepper__btn"
            :disabled="modelValue <= min"
            :aria-label="$t('cart.decrease')"
            @click="update(modelValue - 1)"
        >
            <i class="mdi mdi-minus" aria-hidden="true" />
        </button>

        <input
            class="stepper__input"
            type="number"
            inputmode="numeric"
            :min="min"
            :max="max"
            :value="modelValue"
            :aria-label="label"
            @change="update($event.target.value, $event)"
        >

        <button
            type="button"
            class="stepper__btn"
            :disabled="modelValue >= max"
            :aria-label="$t('cart.increase')"
            @click="update(modelValue + 1)"
        >
            <i class="mdi mdi-plus" aria-hidden="true" />
        </button>
    </div>
</template>

<script setup>
const props = defineProps({
    modelValue: {
        type: Number,
        default: 1
    },
    min: {
        type: Number,
        default: 1
    },
    max: {
        type: Number,
        default: 999
    },
    label: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['update:modelValue'])

// Mantiene la cantidad entre el mínimo y el máximo, también si se escribe a mano
function update(value, event) {
    const number = Math.min(props.max, Math.max(props.min, Math.round(Number(value) || props.min)))

    if (event) {
        event.target.value = number
    }

    if (number !== props.modelValue) {
        emit('update:modelValue', number)
    }
}
</script>

<style scoped>
.stepper {
    display: inline-flex;
    flex: none;
    align-items: stretch;
    height: 44px;
    border: 1px solid #D0D0D0;
    border-radius: 6px;
    background: #FFFFFF;
    overflow: hidden;
}

.stepper__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    color: #1A1A1A;
    font-size: 18px;
    transition: background 0.15s ease;
}

.stepper__btn:hover:not(:disabled) {
    background: #F2F2F2;
}

.stepper__btn:disabled {
    color: #BBBBBB;
    cursor: not-allowed;
}

.stepper__input {
    width: 36px;
    border: none;
    text-align: center;
    font-family: 'Poppins', sans-serif;
    font-size: 15px;
    font-weight: 600;
    color: #1A1A1A;
    background: transparent;
    outline: none;
    -moz-appearance: textfield;
    appearance: textfield;
}

.stepper__input::-webkit-outer-spin-button,
.stepper__input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

.stepper:focus-within {
    border-color: #FF4338;
}

/* Versión pequeña para las filas del carrito */
.stepper--sm {
    height: 36px;
}

.stepper--sm .stepper__btn {
    width: 30px;
    font-size: 16px;
}

.stepper--sm .stepper__input {
    width: 34px;
    font-size: 14px;
}
</style>
