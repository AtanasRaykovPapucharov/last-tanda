<script setup>
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import {
  symRoundedArrowBack,
  symRoundedAutoStories,
  symRoundedCheckCircle,
  symRoundedTimer,
} from '@quasar/extras/material-symbols-rounded'
import LessonDiagram from '@/components/LessonDiagram.vue'
import ListenButton from '@/components/ListenButton.vue'
import PracticePlayer from '@/components/PracticePlayer.vue'
import VideoEmbed from '@/components/VideoEmbed.vue'
import { LESSONS, TERMS } from '@/content/lessons/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useLessonsStore } from '@/stores/lessons.js'
import { useLessons } from '@/composables/useLessons.js'
import { usePracticeSession } from '@/composables/usePractice.js'
import { device } from '@/utils/device.js'

const { t } = useI18n({ useScope: 'global' })
const route = useRoute()
const game = useGameStore()
const store = useLessonsStore()
const lessons = useLessons()

const index = computed(() => LESSONS.findIndex((l) => l.slug === route.params.slug))
const lesson = computed(() => LESSONS[index.value])
const text = computed(() => lessons.value[route.params.slug])
/** The whole lesson in the order of the page, headings included. */
const aloud = computed(() => {
  const l = text.value
  return [
    l.what,
    `${t('lessons.keys')}: ${l.keys.join(' ')}`,
    `${t('lessons.leader')}: ${l.leader}`,
    `${t('lessons.follower')}: ${l.follower}`,
    `${t('lessons.mistake')}: ${l.mistake}`,
    `${t('lessons.practice')}: ${l.practice}`,
  ]
})
const inks = { basic: 'paris', middle: 'bargain', advanced: 'stage', codes: 'aurora' }
// Lessons that open a choice in the story.
const KEYS = ['abrazo', 'cabeceo', 'pausa', 'intercambio']
const practised = computed(() => store.isPractised(route.params.slug))

const practice = usePracticeSession()
watch(() => route.params.slug, practice.stop)
</script>

<template>
  <q-page class="sheet-w lesson">
    <div v-if="!lesson" class="none">
      <h1>{{ $t('lessons.notFound') }}</h1>
      <q-btn
        unelevated
        no-caps
        class="btn-main"
        :to="{ name: 'lessons' }"
        :label="$t('lessons.all')"
      />
    </div>

    <article v-else :key="lesson.slug" :data-inks="inks[lesson.level]">
      <div class="up">
        <q-btn
          flat
          no-caps
          class="btn-quiet"
          :icon="symRoundedArrowBack"
          :to="{ name: 'lessons' }"
          :label="$t('lessons.all')"
        />
        <q-btn
          v-if="store.underWay"
          flat
          no-caps
          class="btn-quiet"
          :icon="symRoundedTimer"
          :to="{ name: 'practice' }"
          :label="$t('workout.link')"
        />
        <q-btn
          v-else-if="game.started"
          flat
          no-caps
          class="btn-quiet"
          :icon="symRoundedAutoStories"
          :to="{ name: 'book' }"
          :label="$t('lessons.backToStory')"
        />
      </div>

      <header>
        <h1 lang="es">{{ TERMS[lesson.slug] }}</h1>
        <p class="sub">{{ text.name }}</p>
      </header>

      <!-- The chart may stick only inside this block, so it can never cover the pager below. -->
      <div class="main">
        <div class="chart-side">
          <LessonDiagram :diagram="lesson.diagram" />
          <p v-if="lesson.level !== 'codes'" class="legend">
            <span><i class="ia" />{{ $t('diagram.leader') }}</span>
            <span><i class="ib" />{{ $t('diagram.follower') }}</span>
          </p>
        </div>

        <div class="body">
          <p class="what">{{ text.what }}</p>
          <ListenButton
            :owner="`lesson-${lesson.slug}`"
            :parts="aloud"
            :label="$t('listen.lesson')"
          />

          <h2>{{ $t('lessons.keys') }}</h2>
          <ul>
            <li v-for="k in text.keys" :key="k">{{ k }}</li>
          </ul>

          <div class="roles">
            <section class="lead">
              <h3>{{ $t('lessons.leader') }}</h3>
              <p>{{ text.leader }}</p>
            </section>
            <section class="follow">
              <h3>{{ $t('lessons.follower') }}</h3>
              <p>{{ text.follower }}</p>
            </section>
          </div>

          <h2>{{ $t('lessons.mistake') }}</h2>
          <p>{{ text.mistake }}</p>

          <h2>{{ $t('lessons.practice') }}</h2>
          <p>{{ text.practice }}</p>
          <PracticePlayer />

          <div class="mark">
            <q-btn
              :unelevated="!practised"
              :flat="practised"
              no-caps
              :class="practised ? 'btn-line' : 'btn-main'"
              :icon="practised ? symRoundedCheckCircle : undefined"
              :label="practised ? $t('lessons.practised') : $t('lessons.mark')"
              :aria-pressed="practised"
              @click="store.toggle(lesson.slug)"
            />
            <p v-if="KEYS.includes(lesson.slug)" class="muted">{{ $t('lessons.unlocks') }}</p>
          </div>

          <template v-if="lesson.videos.length">
            <h2>{{ $t('lessons.video') }}</h2>
            <div class="videos">
              <VideoEmbed
                v-for="(id, i) in lesson.videos"
                :id="id"
                :key="id"
                :n="i + 1"
                :title="`${TERMS[lesson.slug]} ${i + 1}`"
              />
            </div>
            <p class="muted small">
              {{ device.online ? $t('lessons.videoNote') : $t('device.offline') }}
            </p>
          </template>
        </div>
      </div>

      <nav class="pager" :aria-label="$t('nav.lessons')">
        <router-link
          v-if="LESSONS[index - 1]"
          :to="{ name: 'lesson', params: { slug: LESSONS[index - 1].slug } }"
        >
          <span class="muted">{{ $t('lessons.prev') }}</span>
          <strong lang="es">{{ TERMS[LESSONS[index - 1].slug] }}</strong>
        </router-link>
        <router-link
          v-if="LESSONS[index + 1]"
          class="next"
          :to="{ name: 'lesson', params: { slug: LESSONS[index + 1].slug } }"
        >
          <span class="muted">{{ $t('lessons.next') }}</span>
          <strong lang="es">{{ TERMS[LESSONS[index + 1].slug] }}</strong>
        </router-link>
      </nav>
    </article>
  </q-page>
</template>

<style scoped lang="scss">
.lesson {
  padding-top: 14px;
  padding-bottom: 64px;
}
.none {
  display: grid;
  justify-items: start;
  gap: 20px;
  padding-top: 40px;
}
.up {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  margin: 0 -10px;
}
header {
  padding: 12px 0 18px;
}
h1 {
  font-size: clamp(3rem, 2rem + 5vw, 6rem);
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 0.95;
}
.sub {
  padding-top: 6px;
  font-size: 1.4rem;
  font-weight: 500;
}
/* The whole chart and its buttons fit between the bars of a phone. */
.chart-side {
  --chart: clamp(240px, calc((100svh - 390px) * 0.833), 460px);
  :deep(.chart) {
    max-width: var(--chart);
  }
}
.legend {
  display: flex;
  gap: 22px;
  padding-top: 12px;
  span {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  i {
    width: 18px;
    height: 18px;
  }
  .ia {
    background: var(--ink-a);
  }
  .ib {
    background: var(--ink-b);
  }
}
.body {
  max-width: 41rem;
  padding-top: 30px;
  h2 {
    padding: 34px 0 10px;
  }
}
.what {
  font-size: 1.24rem;
  line-height: 1.5;
}
ul {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  padding-left: 18px;
  border-left: 3px solid var(--rule);
}
.roles {
  display: grid;
  gap: 24px 32px;
  padding-top: 34px;
  h3 {
    padding: 10px 0 6px;
  }
}
.lead {
  border-top: 8px solid var(--ink-a);
}
.follow {
  border-top: 8px solid var(--ink-b);
}
.mark {
  display: grid;
  justify-items: start;
  gap: 10px;
  padding-top: 32px;
}
.videos {
  display: grid;
  gap: 14px;
}
.small {
  padding-top: 10px;
  font-size: 0.98rem;
}
.pager {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin-top: 48px;
  padding-top: 18px;
  border-top: 2px solid var(--ink);
  a {
    display: grid;
    text-decoration: none;
  }
  strong {
    font-size: 1.35rem;
    font-weight: 850;
  }
  .next {
    margin-left: auto;
    text-align: right;
  }
}
@media (min-width: 640px) {
  .roles,
  .videos {
    grid-template-columns: 1fr 1fr;
  }
}
@mixin beside {
  .main {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    column-gap: clamp(28px, 5vw, 72px);
  }
  .chart-side {
    position: sticky;
    align-self: start;
  }
  .body {
    padding-top: 0;
  }
}
/* The chart shrinks until it fits on the screen together with its controls. */
@media (max-height: 480px) and (min-width: 640px) {
  @include beside;
  .chart-side {
    top: 56px;
    --chart: min(460px, calc((100svh - 190px) * 0.833));
    :deep(.play) {
      padding: 6px 12px;
      min-height: 44px;
    }
  }
}
@media (min-width: 1024px) {
  @include beside;
  .chart-side {
    top: calc(var(--header) + 20px);
    --chart: min(460px, calc((100svh - 310px) * 0.833));
  }
}
</style>
