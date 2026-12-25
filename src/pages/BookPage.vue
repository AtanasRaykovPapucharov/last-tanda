<script setup>
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { symRoundedShare, symRoundedUndo } from '@quasar/extras/material-symbols-rounded'
import ChoiceList from '@/components/ChoiceList.vue'
import CortinaScreen from '@/components/CortinaScreen.vue'
import DanceFloor from '@/components/DanceFloor.vue'
import LinkedText from '@/components/LinkedText.vue'
import ListenButton from '@/components/ListenButton.vue'
import SceneArt from '@/components/SceneArt.vue'
import StatMeters from '@/components/StatMeters.vue'
import { CHAPTERS, ENDINGS, SCENES } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useAwake } from '@/composables/useAwake.js'
import { useNarrator } from '@/composables/useNarrator.js'
import { useStory } from '@/composables/useStory.js'
import { fetchAhead } from '@/utils/pictures.js'

const game = useGameStore()
const settings = useSettingsStore()
useAwake()
const story = useStory()

const prose = computed(() => story.value.scenes[game.scene])
const paragraphs = computed(() =>
  prose.value.text
    .filter((p) => typeof p === 'string' || game.allowed(p.when))
    .map((p) => p.text || p)
    .map((p) => (p.includes(' | ') ? { credit: p.split(' | ') } : { text: p })),
)
const gainedStats = computed(() =>
  settings.showStats ? Object.entries(game.gained?.stats || {}) : [],
)
const gainedClues = computed(() => game.gained?.clues || [])

// Reading aloud: the title, the paragraphs, then the choices that are open.
const { t } = useI18n({ useScope: 'global' })
const narrator = useNarrator()
const LEAD = 1
const aloud = computed(() => {
  const options = game.current.choices
    .filter((c) => game.allowed(c.when) && game.allowed(c.needs))
    .map((c) => prose.value.choices[c.id])
  return [
    `${prose.value.title}.`,
    ...paragraphs.value.map((p) => p.text || p.credit.join(': ')),
    ...(options.length ? [`${t('listen.choices')} ${options.join(`. ${t('listen.or')}: `)}.`] : []),
  ]
})
/** The paragraph being read, or -1. */
const spokenAt = computed(() =>
  narrator.now.owner === game.scene && narrator.now.part !== null ? narrator.now.part - LEAD : -1,
)
const lines = ref(null)
watch(spokenAt, (i) => {
  const box = lines.value?.children[i]?.getBoundingClientRect()
  if (!box || (box.top > 70 && box.bottom < window.innerHeight - 80)) return
  lines.value.children[i].scrollIntoView({
    block: 'center',
    behavior: settings.isStill() ? 'auto' : 'smooth',
  })
})
/** What the curtain says between two chapters. */
const curtain = computed(() => {
  const { title, place, seconds, fragment } = story.value.chapters[game.chapter]
  const number = t('book.tanda', {
    n: CHAPTERS.indexOf(game.chapter) + 1,
    total: CHAPTERS.length,
  })
  return [`${number}. ${title}. ${place}.`, `${seconds}. ${fragment}`, `${t('book.raise')}.`]
})
function readAlong() {
  if (!settings.readScenes || narrator.can() === 'no') return
  if (game.curtain) narrator.start(`curtain-${game.chapter}`, curtain.value)
  else narrator.start(game.scene, aloud.value)
}
function raise() {
  narrator.stop()
  game.raiseCurtain()
}
onBeforeUnmount(narrator.stop)

const EndingCard = defineAsyncComponent(() => import('@/components/EndingCard.vue'))
const sharing = ref(false)
const heading = ref(null)
const dancing = ref(null)
const danceOpen = ref(false)

function choose(choice) {
  narrator.stop()
  if (!choice.check) game.take(choice)
  else if (settings.skipDances) settle(choice, game.stats[choice.check.stat] >= choice.check.min)
  else {
    dancing.value = choice
    danceOpen.value = true
  }
}

function settle(choice, passed) {
  game.take(passed ? choice.pass : choice.fail, choice)
}

function danced(passed) {
  danceOpen.value = false
  settle(dancing.value, passed)
}

/** Every scene one step away, so that its picture is ready before it is needed. */
function nextScenes() {
  const outcomes = game.current.choices.flatMap((c) => (c.check ? [c.pass, c.fail] : [c]))
  return outcomes.flatMap((o) => (Array.isArray(o.to) ? o.to.map((r) => r.to) : [o.to]))
}
watch(
  () => game.scene,
  () => fetchAhead([...new Set(nextScenes().map((id) => SCENES[id].art))]),
  { immediate: true },
)

// A new scene starts at the top, and screen readers hear its title.
watch(
  () => [game.scene, game.curtain],
  async () => {
    await nextTick()
    window.scrollTo(0, 0)
    heading.value?.focus({ preventScroll: true })
    readAlong()
  },
)
</script>

<template>
  <q-page class="book">
    <CortinaScreen v-if="game.curtain" :chapter="game.chapter" @raised="raise" />

    <article v-else class="scene" :data-inks="game.chapter">
      <div v-if="settings.pictures !== 'none'" :class="['picture', settings.pictures]">
        <Transition name="print">
          <SceneArt :key="game.scene" :name="game.current.art" />
        </Transition>
      </div>

      <div class="page">
        <div class="text">
          <p v-if="game.current.ending" class="muted">
            {{ $t('book.ending', { n: ENDINGS.indexOf(game.scene) + 1, total: ENDINGS.length }) }}
          </p>
          <StatMeters v-else-if="settings.showStats" />

          <h1 ref="heading" tabindex="-1">{{ prose.title }}</h1>

          <ListenButton :owner="game.scene" :parts="aloud" :label="$t('listen.scene')" />

          <p v-if="gainedStats.length || gainedClues.length" class="gained">
            <span v-for="[s, n] in gainedStats" :key="s">{{ $t(`stats.${s}`) }} +{{ n }}</span>
            <router-link v-for="c in gainedClues" :key="c" :to="{ name: 'journal' }">
              {{ $t('book.clue', { title: story.clues[c].title }) }}
            </router-link>
          </p>

          <div ref="lines" class="prose">
            <template v-for="(p, i) in paragraphs" :key="`${game.scene}-${i}`">
              <dl v-if="p.credit" :class="['credit', { spoken: i === spokenAt }]">
                <dt>{{ p.credit[0] }}</dt>
                <dd>{{ p.credit[1] }}</dd>
              </dl>
              <LinkedText v-else :text="p.text" :class="{ spoken: i === spokenAt }" />
            </template>
          </div>

          <ChoiceList v-if="!game.current.ending" @choose="choose" />

          <div v-else class="after">
            <q-btn
              unelevated
              no-caps
              class="btn-main"
              :icon="symRoundedShare"
              :label="$t('book.share')"
              @click="sharing = true"
            />
            <q-btn flat no-caps class="btn-line" :to="{ name: 'map' }" :label="$t('book.map')" />
            <q-btn
              v-if="game.canStepBack"
              flat
              no-caps
              class="btn-quiet"
              :label="$t('book.lastChoice')"
              @click="game.stepBack()"
            />
            <q-btn
              flat
              no-caps
              class="btn-quiet"
              :label="$t('book.again')"
              @click="game.restart()"
            />
            <q-btn
              flat
              no-caps
              class="btn-quiet"
              :to="{ name: 'journal' }"
              :label="$t('book.journal')"
            />
          </div>

          <q-btn
            v-if="game.canStepBack && !game.current.ending"
            flat
            no-caps
            class="btn-quiet undo"
            :icon="symRoundedUndo"
            :label="$t('book.back')"
            @click="game.stepBack()"
          />
        </div>
      </div>
    </article>

    <q-dialog v-model="sharing" :aria-label="$t('ending.card')">
      <EndingCard @close="sharing = false" />
    </q-dialog>

    <q-dialog
      v-model="danceOpen"
      :maximized="$q.screen.lt.md"
      :aria-label="$t('dance.title')"
      persistent
    >
      <div class="dance-frame">
        <DanceFloor
          :check="dancing.check"
          :title="prose.title"
          @done="danced"
          @close="danceOpen = false"
        />
      </div>
    </q-dialog>
  </q-page>
</template>

<style scoped lang="scss">
.book {
  display: grid;
}
.scene {
  min-width: 0;
}
.picture {
  position: relative;
  overflow: hidden;
  background: var(--art-paper);
  :deep(.art) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
}
.page {
  min-width: 0;
  padding: 22px clamp(18px, 5vw, 64px) 40px;
}
.text {
  max-width: 41rem;
}
h1 {
  padding: 14px 0 16px;
  outline: none;
}
.gained {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 18px;
  margin-bottom: 18px;
  padding: 9px 0 9px 14px;
  border-left: 5px solid var(--ink-b);
  font-weight: 650;
}
.prose {
  padding-bottom: 34px;
}
/* The paragraph being read aloud */
.spoken {
  background: color-mix(in srgb, var(--ink-b) 26%, transparent);
  box-shadow: 0 0 0 6px color-mix(in srgb, var(--ink-b) 26%, transparent);
}
/* Closing credits, set the way they roll: role on the left, name on the right. */
.credit {
  display: grid;
  grid-template-columns: 1fr 1.25fr;
  gap: 18px;
  margin: 0;
  line-height: 1.3;
  padding: 0.28em 0;
  dt {
    text-align: right;
    color: var(--muted);
  }
  dd {
    margin: 0;
    font-weight: 750;
  }
}
.prose > p + .credit {
  padding-top: 1.6em;
}
.prose > .credit + p {
  padding-top: 1.4em;
}
.after {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 4px;
}
.undo {
  margin: 14px 0 0 -4px;
}

/* One column: the picture above the text. */
.picture {
  height: 40svh;
  min-height: 240px;
  max-height: 440px;
}
.picture.small {
  height: 22svh;
  min-height: 150px;
}

/* Two columns: on a desktop, and on a phone held sideways. */
@mixin spread {
  .scene:has(.picture) {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  }
  .scene:has(.picture.small) {
    grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
  }
  .picture,
  .picture.small {
    position: sticky;
    top: 0;
    height: 100svh;
    min-height: 0;
    max-height: none;
  }
}
@media (max-height: 480px) and (min-width: 640px) {
  @include spread;
}
@media (min-width: 1024px) {
  @include spread;
  .picture,
  .picture.small {
    top: var(--header);
    height: calc(100svh - var(--header));
  }
  .page {
    padding-top: clamp(32px, 6vh, 76px);
    padding-bottom: 80px;
  }
  .scene:not(:has(.picture)) .text {
    margin: 0 auto;
  }
}

.print-enter-active {
  transition: opacity 0.45s;
}
.print-leave-active {
  transition: opacity 0.3s;
}
.print-enter-from,
.print-leave-to {
  opacity: 0;
}

.dance-frame {
  width: 100%;
  height: 100%;
}
@media (min-width: 1024px) {
  .dance-frame {
    width: min(1000px, 92vw);
    max-width: none;
    height: min(720px, 88vh);
    max-height: none;
  }
}
</style>
