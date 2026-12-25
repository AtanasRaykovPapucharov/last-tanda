<script setup>
import { computed, onBeforeUnmount, watch } from 'vue'
import {
  symRoundedHeadphones,
  symRoundedPause,
  symRoundedPlayArrow,
  symRoundedStop,
} from '@quasar/extras/material-symbols-rounded'
import { useNarrator } from '@/composables/useNarrator.js'

/** Reads `parts` aloud. Hidden when the device has no voice for the language. */
const props = defineProps({
  // Identifies the text. A new one stops the reading.
  owner: { type: String, required: true },
  parts: { type: Array, required: true },
  label: { type: String, required: true },
})
const { now, can, stop, toggle } = useNarrator()

const mine = computed(() => now.owner === props.owner && now.status !== 'idle')
const view = computed(() => {
  if (!mine.value) return { icon: symRoundedHeadphones, text: props.label }
  return now.status === 'reading'
    ? { icon: symRoundedPause, key: 'listen.pause' }
    : { icon: symRoundedPlayArrow, key: 'listen.resume' }
})

watch(
  () => props.owner,
  (_, before) => now.owner === before && stop(),
)
onBeforeUnmount(() => mine.value && stop())
</script>

<template>
  <div v-if="can() !== 'no'" class="listen">
    <q-btn
      flat
      no-caps
      class="btn-quiet"
      :icon="view.icon"
      :label="view.text || $t(view.key)"
      @click="toggle(owner, parts)"
    />
    <q-btn
      v-if="mine"
      flat
      round
      :icon="symRoundedStop"
      :aria-label="$t('listen.stop')"
      @click="stop()"
    />
    <p v-if="now.failed === owner" class="muted" role="alert">{{ $t('listen.failed') }}</p>
  </div>
</template>

<style scoped>
.listen {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  margin-left: -10px;
}
</style>
