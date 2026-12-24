<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  symRoundedArrowBack,
  symRoundedPause,
  symRoundedPlayArrow,
} from '@quasar/extras/material-symbols-rounded'
import FootPrint from '@/components/FootPrint.vue'
import LessonDiagram from '@/components/LessonDiagram.vue'
import ListenButton from '@/components/ListenButton.vue'
import PracticePlayer from '@/components/PracticePlayer.vue'
import SettingChoice from '@/components/SettingChoice.vue'
import { findLesson, TERMS } from '@/content/lessons/structure.js'
import { useLessonsStore } from '@/stores/lessons.js'
import { useSettingsStore } from '@/stores/settings.js'
import { useAwake } from '@/composables/useAwake.js'
import { useCountdown } from '@/composables/useCountdown.js'
import { useLessons } from '@/composables/useLessons.js'
import { usePracticeSession } from '@/composables/usePractice.js'
import { ending } from '@/utils/audio.js'
import { dayKey, lastDays, MINUTES } from '@/utils/plan.js'

const { t, locale } = useI18n({ useScope: 'global' })
const store = useLessonsStore()
const settings = useSettingsStore()
const lessons = useLessons()
const practice = usePracticeSession()
// The phone lies on a chair while the reader dances.
useAwake({ always: true })

const inks = { basic: 'paris', middle: 'bargain', advanced: 'stage', codes: 'aurora' }
const minutes = computed(() => MINUTES.map((n) => ({ value: n, label: t('workout.min', { n }) })))
const company = computed(() => [
  { value: false, label: t('workout.companies.solo') },
  { value: true, label: t('workout.companies.pair') },
])
const week = computed(() =>
  lastDays(store.days, dayKey()).map(({ day, danced }) => ({
    day,
    danced,
    name: new Intl.DateTimeFormat(locale.value, { weekday: 'short', timeZone: 'UTC' }).format(
      new Date(day),
    ),
  })),
)

const session = computed(() => store.session)
const done = computed(() => session.value && session.value.index >= session.value.items.length)
const item = computed(() => (done.value ? null : session.value?.items[session.value.index]))
const lesson = computed(() => item.value && findLesson(item.value.slug))
const isLast = computed(() => session.value?.index === session.value?.items.length - 1)

const { left, clock, running, set, run, halt } = useCountdown(() => {
  practice.stop()
  ending(settings.sound)
})
const heading = ref(null)

function play() {
  run()
  practice.play()
}
function pause() {
  halt()
  practice.stop()
}
// Whoever stops the music stops the clock too, and the other way round.
watch(practice.playing, (on) => {
  if (on && left.value && !running.value) run()
  if (!on && running.value) halt()
})

watch(item, (now) => now && set(now.minutes), { immediate: true })
watch(
  () => [session.value?.index, !session.value],
  async () => {
    await nextTick()
    window.scrollTo(0, 0)
    heading.value?.focus({ preventScroll: true })
  },
)

function begin() {
  store.begin()
  play()
}
function next() {
  pause()
  if (!store.finish(item.value.slug)) play()
}
function quit() {
  pause()
  store.quit()
}
</script>

<template>
  <q-page class="sheet-w practice" :data-inks="lesson ? inks[lesson.level] : 'paris'">
    <!-- One exercise at a time -->
    <article v-if="item" :key="item.slug" class="run">
      <div class="top">
        <p class="muted">
          {{ $t('workout.of', { n: session.index + 1, total: session.items.length }) }}
        </p>
        <q-btn flat no-caps class="btn-quiet" :label="$t('workout.quit')" @click="quit" />
      </div>
      <header>
        <p>{{ $t(`workout.why.${item.why}`) }}</p>
        <h1 ref="heading" lang="es" tabindex="-1">{{ TERMS[item.slug] }}</h1>
        <p class="sub">{{ lessons[item.slug].name }}</p>
      </header>

      <div class="task">
        <p class="text">{{ lessons[item.slug].practice }}</p>
        <ListenButton
          :owner="`drill-${item.slug}`"
          :parts="[lessons[item.slug].practice]"
          :label="$t('listen.drill')"
        />

        <div class="clock">
          <p class="time" role="timer" :aria-label="$t('workout.left', { time: clock })">
            {{ left ? clock : $t('workout.up') }}
          </p>
          <div class="bar" aria-hidden="true">
            <i :style="{ transform: `scaleX(${left / (item.minutes * 60)})` }" />
          </div>
          <div class="acts">
            <q-btn
              v-if="left"
              flat
              no-caps
              class="btn-line"
              :icon="running ? symRoundedPause : symRoundedPlayArrow"
              :label="running ? $t('workout.pause') : $t('workout.resume')"
              @click="running ? pause() : play()"
            />
            <q-btn
              unelevated
              no-caps
              class="btn-main"
              :label="isLast ? $t('workout.finish') : $t('workout.next')"
              @click="next"
            />
          </div>
        </div>
      </div>

      <div class="chart-side">
        <LessonDiagram :diagram="lesson.diagram" />
        <PracticePlayer v-if="lesson.diagram.type !== 'floor'" />
        <router-link :to="{ name: 'lesson', params: { slug: item.slug } }" class="whole">
          {{ $t('workout.lesson') }}
        </router-link>
      </div>
    </article>

    <!-- The plan for the day, or the end of a session -->
    <template v-else>
      <q-btn
        flat
        no-caps
        class="btn-quiet up"
        :icon="symRoundedArrowBack"
        :to="{ name: 'lessons' }"
        :label="$t('lessons.all')"
      />
      <header>
        <h1 ref="heading" tabindex="-1">{{ done ? $t('workout.done') : $t('workout.title') }}</h1>
        <p class="intro">{{ done ? $t('workout.doneText') : $t('workout.intro') }}</p>
      </header>

      <section class="week" :aria-label="$t('workout.week')">
        <h2>{{ $t('workout.week') }}</h2>
        <ol>
          <li v-for="(d, i) in week" :key="d.day" :class="{ danced: d.danced }">
            <svg viewBox="-9 -15 18 30" aria-hidden="true">
              <FootPrint :foot="i % 2 ? 'r' : 'l'" />
            </svg>
            <span>{{ d.name }}</span>
            <span class="sr">{{ $t(d.danced ? 'workout.danced' : 'workout.rest') }}</span>
          </li>
        </ol>
      </section>

      <section class="choose">
        <SettingChoice v-model="store.minutes" :legend="$t('workout.minutes')" :options="minutes" />
        <SettingChoice v-model="store.pair" :legend="$t('workout.company')" :options="company" />
      </section>

      <section>
        <h2>{{ $t('workout.today') }}</h2>
        <ol class="plan">
          <li v-for="p in store.plan" :key="p.slug">
            <LessonDiagram :diagram="findLesson(p.slug).diagram" mini class="mini" />
            <span>
              <strong lang="es">{{ TERMS[p.slug] }}</strong>
              <span class="muted">{{ lessons[p.slug].name }}</span>
            </span>
            <span class="muted facts">
              {{ $t(`workout.why.${p.why}`) }}<br />{{ $t('workout.min', { n: p.minutes }) }}
            </span>
          </li>
        </ol>
        <q-btn
          unelevated
          no-caps
          class="btn-main"
          :icon="symRoundedPlayArrow"
          :label="done ? $t('workout.again') : $t('workout.start')"
          @click="begin"
        />
      </section>
    </template>
  </q-page>
</template>

<style scoped lang="scss">
.practice {
  padding-top: 14px;
  padding-bottom: 72px;
}
.up {
  margin-left: -10px;
}
h1 {
  outline: none;
}
header h1 {
  padding: 12px 0;
}
.intro {
  max-width: 36em;
  font-size: 1.16rem;
}
section {
  padding-top: 40px;
}
section h2 {
  padding-bottom: 12px;
}
.week ol {
  display: flex;
  gap: clamp(8px, 3vw, 26px);
  margin: 0;
  padding: 0;
  list-style: none;
}
.week li {
  display: grid;
  justify-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 0.98rem;
  svg {
    width: 24px;
    fill: none;
    stroke: var(--muted);
    stroke-width: 0.9;
    stroke-dasharray: 2 1.4;
  }
}
.week .danced {
  color: var(--ink);
  font-weight: 700;
  svg {
    fill: var(--ink-a);
    stroke: none;
  }
}
.choose {
  display: grid;
  gap: 24px;
}
.plan {
  margin: 0 0 24px;
  padding: 0;
  list-style: none;
  border-top: 2px solid var(--ink);
  li {
    display: grid;
    grid-template-columns: 62px 1fr auto;
    gap: 16px;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid var(--rule);
  }
  strong {
    display: block;
    font-size: 1.3rem;
    font-weight: 850;
    line-height: 1.12;
  }
}
.facts {
  text-align: right;
  font-size: 0.98rem;
}

.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.run header h1 {
  padding: 2px 0 4px;
  font-size: clamp(2.8rem, 2rem + 4vw, 5rem);
  font-weight: 900;
  line-height: 0.95;
  letter-spacing: -0.035em;
}
.sub {
  font-size: 1.3rem;
  font-weight: 500;
}
.text {
  max-width: 32em;
  padding: 18px 0 6px;
  font-size: 1.3rem;
  line-height: 1.45;
}
.time {
  font-size: clamp(3.2rem, 16vw, 6rem);
  font-weight: 900;
  line-height: 1.05;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums lining-nums;
}
.bar {
  height: 8px;
  margin: 6px 0 18px;
  background: var(--rule);
  i {
    display: block;
    height: 100%;
    background: var(--accent);
    transform-origin: left;
    transition: transform 0.25s linear;
  }
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.chart-side {
  padding-top: 34px;
  :deep(.chart) {
    max-width: 380px;
  }
}
.whole {
  display: inline-block;
  padding: 14px 0;
  font-weight: 650;
}
@media (min-width: 1024px), (max-height: 480px) and (min-width: 640px) {
  .run {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    grid-template-rows: auto auto 1fr;
    column-gap: clamp(28px, 6vw, 90px);
  }
  .top {
    grid-column: 1 / -1;
  }
  .chart-side {
    grid-column: 2;
    grid-row: 2 / span 2;
    padding-top: 0;
  }
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
