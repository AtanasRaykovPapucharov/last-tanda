<script setup>
import { ref, watch } from 'vue'
import { symRoundedPlayArrow } from '@quasar/extras/material-symbols-rounded'

const props = defineProps({
  id: { type: String, required: true },
  n: { type: Number, default: 1 },
  title: { type: String, default: '' },
})
const loaded = ref(false)
watch(
  () => props.id,
  () => (loaded.value = false),
)
</script>

<template>
  <div class="video">
    <iframe
      v-if="loaded"
      :src="`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`"
      :title="title"
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen
    />
    <q-btn
      v-else
      flat
      no-caps
      class="load"
      :icon="symRoundedPlayArrow"
      :label="$t('lessons.videoLoad', { n })"
      @click="loaded = true"
    />
  </div>
</template>

<style scoped lang="scss">
.video {
  display: grid;
  aspect-ratio: 16 / 9;
  background: var(--ink-a);
}
iframe {
  width: 100%;
  height: 100%;
  border: 0;
}
.load {
  color: #fff;
  background: rgb(10 16 34 / 0.38);
}
</style>
