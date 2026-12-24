<script setup>
import { useId } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'
import { TEMPO } from '@/utils/score.js'

const settings = useSettingsStore()
const id = useId()
</script>

<template>
  <div class="tempo">
    <label :id="id">{{ $t('practice.tempo') }}</label>
    <q-slider
      v-model="settings.tempo"
      :min="TEMPO.min"
      :max="TEMPO.max"
      :step="2"
      :aria-labelledby="id"
      :aria-valuetext="$t('practice.steps', { n: settings.tempo })"
    />
    <span class="muted">{{ $t('practice.steps', { n: settings.tempo }) }}</span>
  </div>
</template>

<style scoped lang="scss">
.tempo {
  display: grid;
  grid-template-columns: auto minmax(80px, 1fr) auto;
  gap: 4px 18px;
  align-items: center;
  max-width: 460px;
}
label {
  font-weight: 700;
}
.muted {
  font-size: 0.98rem;
  font-variant-numeric: tabular-nums;
}
</style>
