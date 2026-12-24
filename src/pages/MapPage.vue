<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import {
  symRoundedArrowBack,
  symRoundedCheck,
  symRoundedClose,
} from '@quasar/extras/material-symbols-rounded'
import SceneArt from '@/components/SceneArt.vue'
import StoryMap from '@/components/StoryMap.vue'
import { SCENES } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useStory } from '@/composables/useStory.js'
import { PLACES, ROADS } from '@/utils/map.js'

const { t } = useI18n({ useScope: 'global' })
const router = useRouter()
const game = useGameStore()
const story = useStory()

const total = Object.keys(PLACES).length
const found = computed(
  () => Object.keys(PLACES).filter((id) => game.seen[id] || game.endings.includes(id)).length,
)

const open = ref(false)
const id = ref('desk')
function pick(scene) {
  id.value = scene
  open.value = true
}

const seen = computed(() => !!game.seen[id.value] || game.endings.includes(id.value))
const name = computed(() => {
  if (!seen.value) return t('map.unseen')
  return SCENES[id.value].ending
    ? story.value.endings[id.value]
    : story.value.scenes[id.value].title
})
const choices = computed(() =>
  SCENES[id.value].choices
    .map((c) => ({
      id: c.id,
      text: story.value.scenes[id.value].choices[c.id],
      hidden: !!c.when,
      taken: game.roads.some((r) => r.startsWith(`${id.value}.${c.id}>`)),
    }))
    // A choice that appears only sometimes stays a secret until it is taken.
    .filter((c) => c.taken || !c.hidden),
)
/** For a scene not seen yet: a known scene next door. */
const door = computed(() => ROADS.find((r) => r.to === id.value && game.seen[r.from])?.from)

function replay() {
  game.replay(id.value)
  router.push({ name: 'book' })
}
</script>

<template>
  <q-page class="sheet-w page">
    <q-btn
      flat
      no-caps
      class="btn-quiet up"
      :icon="symRoundedArrowBack"
      :to="{ name: 'journal' }"
      :label="$t('nav.journal')"
    />
    <h1>{{ $t('map.title') }}</h1>

    <template v-if="game.endings.length">
      <p class="intro">{{ $t('map.intro') }}</p>
      <p class="counts muted">
        <span>{{ $t('map.scenes', { n: found, total }) }}</span>
        <span>{{ $t('map.roads', { n: game.roads.length, total: ROADS.length }) }}</span>
      </p>
      <StoryMap @pick="pick" />
    </template>
    <template v-else>
      <p class="intro">{{ $t('map.locked') }}</p>
      <q-btn unelevated no-caps class="btn-main" :to="{ name: 'book' }" :label="$t('map.toBook')" />
    </template>

    <q-dialog v-model="open" :position="$q.screen.lt.md ? 'bottom' : 'standard'" :aria-label="name">
      <div class="scene" :data-inks="SCENES[id].chapter">
        <SceneArt v-if="seen" :name="SCENES[id].art" class="pic" />
        <div class="words">
          <div class="head">
            <h2>
              {{ name }}
            </h2>
            <q-btn
              flat
              round
              :icon="symRoundedClose"
              :aria-label="$t('map.close')"
              @click="open = false"
            />
          </div>

          <p v-if="!seen">
            {{ $t('map.unseenText') }}
            <template v-if="door">{{
              $t('map.near', { title: story.scenes[door].title })
            }}</template>
          </p>
          <template v-else>
            <p v-if="game.started && game.scene === id" class="muted">{{ $t('map.current') }}</p>
            <template v-if="choices.length">
              <h3>{{ $t('map.choices') }}</h3>
              <ul>
                <li v-for="c in choices" :key="c.id" :class="{ taken: c.taken }">
                  <q-icon :name="c.taken ? symRoundedCheck : undefined" size="20px" />
                  <span>
                    {{ c.text }}
                    <small class="muted">{{ $t(c.taken ? 'map.taken' : 'map.open') }}</small>
                  </span>
                </li>
              </ul>
            </template>
            <template v-if="game.seen[id] && !SCENES[id].ending">
              <q-btn
                unelevated
                no-caps
                class="btn-main"
                :label="$t('map.replay')"
                @click="replay"
              />
              <p class="muted note">{{ $t('map.replayText') }}</p>
            </template>
          </template>
        </div>
      </div>
    </q-dialog>
  </q-page>
</template>

<style scoped lang="scss">
.page {
  padding-top: 14px;
  padding-bottom: 72px;
}
.up {
  margin-left: -10px;
}
h1 {
  padding-top: 12px;
}
.intro {
  max-width: 36em;
  padding: 14px 0 18px;
  font-size: 1.16rem;
}
.counts {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 24px;
  font-variant-numeric: tabular-nums;
}
.scene {
  width: min(560px, 100vw);
  max-height: 86svh;
  overflow-y: auto;
  background: var(--bg);
  color: var(--ink);
}
.pic {
  width: 100%;
  height: clamp(110px, 24svh, 210px);
  background: var(--art-paper);
}
.words {
  display: grid;
  justify-items: start;
  gap: 10px;
  padding: 16px 22px calc(24px + env(safe-area-inset-bottom));
}
.head {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  .q-btn {
    margin: -6px -10px 0 0;
  }
}
ul {
  width: 100%;
  margin: 0 0 8px;
  padding: 0;
  list-style: none;
}
li {
  display: grid;
  grid-template-columns: 20px 1fr;
  gap: 12px;
  align-items: start;
  padding: 10px 0;
  border-bottom: 1px solid var(--rule);
  font-weight: 600;
  line-height: 1.3;
}
small {
  display: block;
  font-size: 0.95rem;
  font-weight: 450;
}
.note {
  font-size: 0.98rem;
}
</style>
