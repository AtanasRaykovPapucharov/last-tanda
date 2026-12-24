<script setup>
import { computed, ref, watch } from 'vue'
import {
  symRoundedPlayArrow,
  symRoundedSkipNext,
  symRoundedSkipPrevious,
  symRoundedStop,
} from '@quasar/extras/material-symbols-rounded'
import FootPrint from '@/components/FootPrint.vue'
import TempoSlider from '@/components/TempoSlider.vue'
import { usePractice } from '@/composables/usePractice.js'
import { useSettingsStore } from '@/stores/settings.js'
import { step as footfall } from '@/utils/audio.js'
import { gap, placeLabels, sameSpot, SCALE } from '@/utils/steps.js'

const props = defineProps({
  data: { type: Object, required: true },
  mini: Boolean,
})

const settings = useSettingsStore()
const practice = usePractice()
const total = computed(() => props.data.steps.length)
// null: the whole chart is printed. A number: that step has just landed.
const at = ref(null)

const prints = computed(() =>
  props.data.steps.flatMap((feet, i) =>
    feet.map((foot, j) => ({ ...foot, n: i + 1, key: `${i}-${j}` })),
  ),
)
const isHold = computed(() => at.value > 0 && props.data.steps[at.value - 1].length === 0)

/** The same foot may land twice on one spot, or turn there. Only one print of it is inked. */
const isSame = (a, b) =>
  props.data.turning ? a.w === b.w && a.f === b.f && a.x === b.x && a.y === b.y : sameSpot(a, b)
const inked = computed(() =>
  prints.value.filter((p) => {
    const here = prints.value.filter((q) => isSame(p, q))
    const landed = at.value === null ? here : here.filter((q) => q.n <= at.value)
    const shown = landed.length
      ? landed.at(at.value === null && !props.data.turning ? 0 : -1)
      : here[0]
    return shown === p
  }),
)

/** Starting feet are dashed, unless a print has already covered them. */
const start = computed(() =>
  props.data.start.filter(
    (foot) => !inked.value.some((p) => tone(p) !== 'later' && gap(foot, p) < 0) || at.value === 0,
  ),
)

// While turning on the spot the numbers would pile up, so the arrow tells the order.
const labels = computed(() =>
  props.mini || props.data.start.length === 1 ? [] : placeLabels(inked.value),
)

const place = (p) => `translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${SCALE})`

function tone(p) {
  if (at.value === null) return 'done'
  if (p.n === at.value) return 'now'
  return p.n < at.value ? 'done' : 'later'
}

// The chart follows the music: count-in, the steps, one beat of rest, and again.
watch(practice.beat, (beat) => {
  if (props.mini) return
  if (beat === null) at.value = null
  else if (beat < 0) at.value = 0
  else at.value = Math.min((beat % (total.value + 1)) + 1, total.value)
})

function nudge(by) {
  const from = at.value ?? (by > 0 ? 0 : total.value + 1)
  practice.stop()
  at.value = Math.max(0, Math.min(total.value, from + by))
  if (at.value > 0 && !isHold.value) footfall(settings.sound, at.value % 2 === 1)
}
</script>

<template>
  <figure class="floor">
    <svg class="chart" viewBox="0 0 100 120" role="img" :aria-label="$t('diagram.floor')">
      <path
        class="boards"
        d="M0 20H100M0 40H100M0 60H100M0 80H100M0 100H100M18 0V20M64 0V20M40 20V40M84 20V40M12 40V60M56 40V60M34 60V80M78 60V80M20 80V100M66 80V100M46 100V120M90 100V120"
      />
      <path
        v-for="(p, i) in data.paths"
        :key="i"
        :class="['trace', p.w === 'L' ? 'sa' : 'sb']"
        :d="p.d"
      />
      <template v-for="(p, i) in data.paths" :key="`t${i}`">
        <path v-if="p.tip" :class="['tip', p.w === 'L' ? 'sa' : 'sb']" :d="p.tip" />
      </template>
      <g v-if="!mini">
        <g v-for="(p, i) in start" :key="`s${i}`" :class="['start', p.w === 'L' ? 'la' : 'lb']">
          <g :transform="place(p)"><FootPrint :who="p.w" :foot="p.f" /></g>
        </g>
      </g>
      <g v-for="p in inked" :key="p.key" :class="[p.w === 'L' ? 'a' : 'b', 'print', tone(p)]">
        <g :transform="place(p)"><FootPrint :who="p.w" :foot="p.f" /></g>
      </g>
      <text
        v-for="l in labels"
        :key="`n${l.print.key}`"
        :x="l.x"
        :y="l.y + 1.7"
        text-anchor="middle"
        :class="['num', l.print.w === 'L' ? 'nl' : 'nf', { on: l.print.n === at }]"
      >
        {{ l.print.n }}
      </text>
    </svg>

    <figcaption v-if="!mini">
      <div class="controls">
        <q-btn
          unelevated
          no-caps
          class="btn-main play"
          :icon="practice.playing.value ? symRoundedStop : symRoundedPlayArrow"
          :label="practice.playing.value ? $t('diagram.stop') : $t('diagram.play')"
          @click="practice.toggle"
        />
        <q-btn
          flat
          round
          size="md"
          :icon="symRoundedSkipPrevious"
          :aria-label="$t('diagram.prev')"
          @click="nudge(-1)"
        />
        <q-btn
          flat
          round
          size="md"
          :icon="symRoundedSkipNext"
          :aria-label="$t('diagram.next')"
          @click="nudge(1)"
        />
      </div>
      <TempoSlider class="tempo" />
      <!-- Announced only when stepping by hand, not on every beat. -->
      <p class="count muted" :aria-live="practice.playing.value ? 'off' : 'polite'">
        <template v-if="at === null">{{ $t('diagram.whole') }}</template>
        <template v-else-if="isHold">{{ $t('diagram.hold') }}</template>
        <template v-else-if="at">{{ $t('diagram.step', { n: at, total }) }}</template>
        <template v-else>{{ $t('practice.ready') }}</template>
      </p>
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
.floor {
  margin: 0;
}
.chart {
  width: 100%;
}
.boards {
  fill: none;
  stroke: var(--rule);
  stroke-width: 0.35;
}
.trace {
  stroke-width: 0.8 !important;
  stroke-dasharray: 0.1 2.4;
  opacity: 0.85;
}
.tip {
  stroke-width: 1.1 !important;
  stroke-linejoin: round;
}
.print {
  transition: opacity 0.12s;
}
.later {
  opacity: 0.16;
}
.start :deep(path) {
  fill: none;
  stroke-width: 0.7;
  stroke-dasharray: 1.8 1.2;
}
.la :deep(path) {
  stroke: var(--ink-a);
}
.lb :deep(path) {
  stroke: var(--ink-b);
}
.num {
  fill: var(--muted);
  font-size: 5px;
  font-weight: 750;
}
.num.on {
  fill: var(--ink);
  font-weight: 900;
}
.controls {
  display: flex;
  align-items: center;
  gap: 4px;
  padding-top: 14px;
}
.play {
  min-width: 0;
}
.tempo {
  padding: 10px 10px 0 0;
}
.count {
  padding-top: 4px;
}
</style>
