<script setup>
import { useId } from 'vue'

/** A labelled row of radio buttons. The slot can draw a swatch for each value. */
defineProps({
  legend: { type: String, required: true },
  help: { type: String, default: '' },
  options: { type: Array, required: true }, // [{ value, label }]
  swatches: Boolean,
})
const model = defineModel({ type: [String, Number, Boolean], required: true })
const name = useId()
</script>

<template>
  <fieldset>
    <legend>{{ legend }}</legend>
    <p v-if="help" class="muted">{{ help }}</p>
    <div :class="['options', { swatches }]">
      <label v-for="o in options" :key="o.value" :class="{ on: model === o.value }">
        <input v-model="model" type="radio" :name="name" :value="o.value" />
        <slot :option="o" />
        <span>{{ o.label }}</span>
      </label>
    </div>
  </fieldset>
</template>

<style scoped lang="scss">
fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
legend {
  padding: 0;
  font-weight: 750;
}
.muted {
  padding-top: 2px;
  font-size: 0.98rem;
}
.options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 10px;
}
label {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 46px;
  padding: 6px 16px;
  box-shadow: inset 0 0 0 1px var(--rule);
  cursor: pointer;
}
label:hover {
  box-shadow: inset 0 0 0 2px var(--muted);
}
label.on {
  box-shadow: inset 0 0 0 3px var(--accent);
  font-weight: 750;
}
input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
label:has(:focus-visible) {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}
.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  label {
    display: grid;
    justify-items: start;
    align-content: start;
    gap: 6px;
    padding: 8px 8px 9px;
    font-size: 1rem;
    line-height: 1.2;
  }
}
</style>
