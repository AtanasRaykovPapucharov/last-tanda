<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { symRoundedPlayArrow } from '@quasar/extras/material-symbols-rounded'
import { useNarrator } from '@/composables/useNarrator.js'
import { usePractice } from '@/composables/usePractice.js'
import { useRadioStore } from '@/stores/radio.js'

const props = defineProps({
  id: { type: String, required: true },
  n: { type: Number, default: 1 },
  title: { type: String, default: '' },
})
const radio = useRadioStore()
const practice = usePractice()
const narrator = useNarrator()
const loaded = ref(false)
const who = `video-${props.id}`

/** The video has music and words of its own. */
function load() {
  practice.stop()
  narrator.stop()
  radio.hush(who)
  loaded.value = true
}
onBeforeUnmount(() => loaded.value && radio.unhush(who))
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
      @click="load"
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
