<script setup>
import { ref, useId, watch } from 'vue'
import { picture } from '@/utils/pictures.js'

const props = defineProps({
  name: { type: String, required: true },
  label: { type: String, default: '' },
})

// Our own SVG files from src/art, never anything typed by a visitor.
const drawing = ref('')
watch(
  () => props.name,
  async (name) => {
    const svg = await picture(name)
    if (name === props.name) drawing.value = svg
  },
  { immediate: true },
)

// Pattern ids must be unique when several pictures share a page.
const id = useId()
const dots = { '--dots-a': `url(#a-${id})`, '--dots-b': `url(#b-${id})` }
</script>

<template>
  <svg
    class="art"
    viewBox="0 0 600 600"
    preserveAspectRatio="xMidYMid slice"
    :style="dots"
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : true"
  >
    <defs>
      <pattern
        v-for="(turn, ink) in { a: 30, b: 60 }"
        :id="`${ink}-${id}`"
        :key="ink"
        width="14"
        height="14"
        patternUnits="userSpaceOnUse"
        :patternTransform="`rotate(${turn})`"
      >
        <circle cx="7" cy="7" r="3.6" :fill="`var(--ink-${ink})`" />
      </pattern>
    </defs>
    <!-- eslint-disable-next-line vue/no-v-html -->
    <g v-html="drawing" />
  </svg>
</template>
