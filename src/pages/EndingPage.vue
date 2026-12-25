<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SceneArt from '@/components/SceneArt.vue'
import { ENDINGS, SCENES } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useStory } from '@/composables/useStory.js'
import { endingId } from '@/utils/site.js'

/** Where a shared ending leads: its name and picture, but not how the story gets there. */
const route = useRoute()
const game = useGameStore()
const story = useStory()
const id = computed(() => endingId(route.params.slug))
</script>

<template>
  <q-page class="ending" :data-inks="id && SCENES[id].chapter">
    <SceneArt v-if="id" :name="SCENES[id].art" class="pic" />
    <div class="sheet-w words">
      <template v-if="id">
        <p>{{ $t('ending.seen') }}</p>
        <h1>{{ story.endings[id] }}</h1>
        <p class="muted">
          {{ $t('book.ending', { n: ENDINGS.indexOf(id) + 1, total: ENDINGS.length }) }}
        </p>
      </template>
      <h1 v-else>{{ $t('ending.unknown') }}</h1>
      <p class="invite">{{ $t('ending.invite') }}</p>
      <div class="acts">
        <q-btn
          unelevated
          no-caps
          class="btn-main"
          :to="{ name: 'book' }"
          :label="game.started ? $t('map.toBook') : $t('home.start')"
        />
        <q-btn
          flat
          no-caps
          class="btn-line"
          :to="{ name: 'lessons' }"
          :label="$t('home.lessons')"
        />
      </div>
    </div>
  </q-page>
</template>

<style scoped lang="scss">
.ending {
  display: grid;
  align-content: start;
}
.pic {
  width: 100%;
  height: 44svh;
  min-height: 220px;
  background: var(--art-paper);
}
.words {
  display: grid;
  gap: 8px;
  align-content: center;
  padding-top: 26px;
  padding-bottom: 48px;
}
h1 {
  font-size: clamp(2.1rem, 11.5vw, 6rem);
  overflow-wrap: anywhere;
  font-weight: 900;
  line-height: 0.94;
  letter-spacing: -0.03em;
}
.invite {
  max-width: 32em;
  padding-top: 14px;
  font-size: 1.16rem;
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 18px;
}
/* A tablet has room for nearly the whole drawing. */
@media (min-width: 600px) and (min-height: 900px) {
  .pic {
    height: 60svh;
  }
}
@media (max-width: 420px) {
  .acts {
    display: grid;
    justify-items: start;
  }
}
@media (min-width: 1024px), (max-height: 480px) and (min-width: 640px) {
  .ending {
    grid-template-columns: 1fr 1fr;
    align-content: stretch;
  }
  .pic {
    height: 100%;
    min-height: 0;
  }
}
</style>
