<script setup>
import { computed } from 'vue'
import { parseLinks } from '@/utils/engine.js'

const props = defineProps({ text: { type: String, required: true } })
const parts = computed(() => parseLinks(props.text))
</script>

<template>
  <p>
    <template v-for="(part, i) in parts" :key="i">
      <router-link v-if="part.slug" :to="{ name: 'lesson', params: { slug: part.slug } }">{{
        part.text
      }}</router-link>
      <template v-else>{{ part.text }}</template>
    </template>
  </p>
</template>

<style scoped>
a {
  text-decoration-line: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 4px;
  text-decoration-color: var(--accent);
}
</style>
