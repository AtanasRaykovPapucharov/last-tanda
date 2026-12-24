<script setup>
import { computed, ref } from 'vue'
import { CHAPTERS } from '@/content/story/structure.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useStory } from '@/composables/useStory.js'

/** The curtain between two tandas: one full-screen poster per chapter. */
const props = defineProps({ chapter: { type: String, required: true } })
const emit = defineEmits(['raised'])

const settings = useSettingsStore()
const story = useStory()
const text = computed(() => story.value.chapters[props.chapter])
const number = computed(() => CHAPTERS.indexOf(props.chapter) + 1)
const opening = ref(false)
const folds = 7

function raise() {
  if (opening.value) return
  opening.value = true
  setTimeout(() => emit('raised'), settings.isStill() ? 0 : 620)
}
</script>

<template>
  <div :class="['cortina', { opening }]" :data-inks="chapter">
    <div v-for="side in ['left', 'right']" :key="side" :class="['half', side]" aria-hidden="true">
      <i v-for="n in folds" :key="n" />
    </div>
    <div class="words">
      <p class="num">{{ $t('book.tanda', { n: number, total: CHAPTERS.length }) }}</p>
      <h1>{{ text.title }}</h1>
      <p class="place">{{ text.place }}</p>
      <!-- The missing eleven seconds of the film, dealt out one curtain at a time. -->
      <blockquote>
        <p class="seconds">{{ text.seconds }}</p>
        <p>{{ text.fragment }}</p>
      </blockquote>
      <q-btn unelevated no-caps class="raise" :label="$t('book.raise')" @click="raise" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.cortina {
  position: relative;
  display: grid;
  align-items: center;
  min-height: inherit;
  overflow: hidden;
  isolation: isolate;
}
.half {
  position: absolute;
  inset: 0 50% 0 0;
  z-index: -1;
  display: flex;
  background: color-mix(in srgb, var(--ink-a) 80%, #0a1022);
  transition: transform 0.62s cubic-bezier(0.7, 0, 0.3, 1);
  i {
    flex: 1;
    background: linear-gradient(90deg, rgb(10 16 34 / 0.34), transparent 38%, rgb(10 16 34 / 0.12));
  }
}
.right {
  inset: 0 0 0 50%;
}
.opening .left {
  transform: translateX(-101%);
}
.opening .right {
  transform: translateX(101%);
}
.words {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 40px clamp(22px, 5vw, 48px);
  color: #fff;
  transition: opacity 0.2s;
}
.opening .words {
  opacity: 0;
}
h1 {
  max-width: 11ch;
  margin: 8px 0 0.26em;
  font-size: clamp(2.9rem, 1.5rem + 7.4vw, 7rem);
  font-weight: 900;
  line-height: 0.92;
  letter-spacing: -0.035em;
}
.num,
.place {
  font-size: 1.25rem;
  font-weight: 600;
}
blockquote {
  max-width: 33em;
  margin: clamp(26px, 5vh, 48px) 0 0;
  font-size: 1.2rem;
  line-height: 1.5;
}
.seconds {
  opacity: 0.86;
}
.raise {
  margin-top: 34px;
  min-height: 56px;
  padding: 10px 26px;
  background: #fff;
  color: #16233a;
}
/* A phone held sideways: the button stays in view without scrolling. */
@media (max-height: 480px) {
  .words {
    padding-block: 18px;
  }
  h1 {
    max-width: none;
    margin: 2px 0 6px;
    font-size: 2.7rem;
  }
  .num,
  .place,
  blockquote {
    font-size: 1.04rem;
  }
  blockquote {
    max-width: 40em;
    margin-top: 10px;
  }
  .raise {
    margin-top: 12px;
    min-height: 46px;
  }
}
</style>
