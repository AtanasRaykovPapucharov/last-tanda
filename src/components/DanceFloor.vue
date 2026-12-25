<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { symRoundedClose, symRoundedPlayArrow } from '@quasar/extras/material-symbols-rounded'
import FootPrint from './FootPrint.vue'
import { useGameStore } from '@/stores/game.js'
import { useRadioStore } from '@/stores/radio.js'
import { useSettingsStore } from '@/stores/settings.js'
import { playTango } from '@/utils/audio.js'
import { judgeDance, tapWindow } from '@/utils/engine.js'

/**
 * The rhythm game. Every print has two inks; tapping early or late prints the
 * second one out of register, so the reader can see how far off the beat they were.
 */
const props = defineProps({
  check: { type: Object, required: true },
  title: { type: String, default: '' },
})
const emit = defineEmits(['done', 'close'])

const LEAD = 4
const game = useGameStore()
const settings = useSettingsStore()
const radio = useRadioStore()

const stage = ref('ready') // ready, lead, dance, result
const errors = ref([])
const position = ref(-LEAD)
const result = ref(null)
// Hands still tapping when the music ends must not press the next button by accident.
const settled = ref(true)
const heading = ref(null)
const beatMs = computed(() => 60000 / props.check.bpm)
const stat = computed(() => game.stats[props.check.stat])

let music
let frame
let pauseAfter
let lastBeat

// Footprints climb the floor in a gentle S, left foot, right foot.
const spot = (i) => {
  const n = props.check.beats
  const t = (i + 0.5) / n
  const y = 150 - t * 140
  const x = 50 + Math.sin(t * Math.PI * 2) * 24
  const slope = (Math.cos(t * Math.PI * 2) * 24 * Math.PI * 2) / 140
  return {
    x: x + (i % 2 ? 6 : -6),
    y,
    rot: (Math.atan(slope) * 180) / Math.PI,
    foot: i % 2 ? 'r' : 'l',
  }
}
const prints = computed(() => Array.from({ length: props.check.beats }, (_, i) => spot(i)))

const dot = computed(() => {
  const p = position.value
  const i = Math.floor(p)
  const f = p - i
  const from = spot(Math.max(-1, Math.min(i, props.check.beats)))
  const to = spot(Math.max(-1, Math.min(i + 1, props.check.beats)))
  const ease = f * f * (3 - 2 * f)
  return {
    x: from.x + (to.x - from.x) * ease,
    y: from.y + (to.y - from.y) * ease,
    r: 2.2 + Math.sin(f * Math.PI) * 1.8,
  }
})

const tolerance = computed(() => tapWindow(stat.value, settings.rhythm))
const shift = (e) => Math.max(-9, Math.min(9, (e / tolerance.value) * 4))
const hit = (e) => e !== null && e !== undefined && Math.abs(e) <= tolerance.value

/** How many beats have passed at a moment of performance.now(), by what the ear hears. */
const beatAt = (moment) => (moment - music.zero()) / beatMs.value

function start() {
  radio.hush('dance')
  lastBeat = -LEAD - 1
  errors.value = Array(props.check.beats).fill(null)
  result.value = null
  stage.value = 'lead'
  music?.stop()
  music = playTango({
    bpm: props.check.bpm,
    lead: LEAD,
    beats: props.check.beats,
    sound: settings.sound,
  })
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(tick)
}

function tick() {
  position.value = beatAt(performance.now())
  const beat = Math.floor(position.value)
  if (beat > lastBeat && beat >= -LEAD && beat < props.check.beats) {
    lastBeat = beat
    if (settings.vibrate) navigator.vibrate?.(beat < 0 ? 12 : 24)
  }
  if (stage.value === 'lead' && position.value > -0.5) stage.value = 'dance'
  if (position.value > props.check.beats - 0.25) {
    finish()
    return
  }
  frame = requestAnimationFrame(tick)
}

async function finish() {
  result.value = judgeDance(errors.value, props.check.beats, stat.value, settings.rhythm)
  stage.value = 'result'
  settled.value = false
  pauseAfter = setTimeout(() => (settled.value = true), 700)
  // The button that had the focus is gone; the result is what matters now.
  await nextTick()
  heading.value?.focus({ preventScroll: true })
}

function tap(event) {
  if (stage.value !== 'dance') return
  // The moment of the touch itself, not of the code that hears about it.
  const now = performance.now()
  const moment = Math.abs(now - event.timeStamp) < 250 ? event.timeStamp : now
  const exact = beatAt(moment)
  const i = Math.round(exact)
  if (i < 0 || i >= props.check.beats) return
  const error = (exact - i) * beatMs.value
  const before = errors.value[i]
  if (before === null || Math.abs(error) < Math.abs(before)) errors.value[i] = error
}

/** While the music plays, the whole dance is one big drum, except for the close button. */
function press(event) {
  if (stage.value !== 'dance' && stage.value !== 'lead') return
  if (event.target.closest('.x')) return
  event.preventDefault()
  tap(event)
}

function onKey(event) {
  if (event.code === 'Escape') return emit('close')
  if (event.code !== 'Space' && event.code !== 'Enter') return
  if (stage.value === 'dance' || stage.value === 'lead' || !settled.value) {
    event.preventDefault()
    if (!event.repeat) tap(event)
  }
}

/** A phone call in the middle of the dance: begin again when the reader is back. */
function onHide() {
  if (!document.hidden || (stage.value !== 'dance' && stage.value !== 'lead')) return
  cancelAnimationFrame(frame)
  music?.stop()
  stage.value = 'ready'
}

function skip() {
  emit('done', stat.value >= props.check.min)
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  document.addEventListener('visibilitychange', onHide)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('visibilitychange', onHide)
  clearTimeout(pauseAfter)
  cancelAnimationFrame(frame)
  music?.stop()
  radio.unhush('dance')
})
</script>

<template>
  <section
    :class="['dance', { live: stage === 'lead' || stage === 'dance' }]"
    :data-inks="game.chapter"
    :aria-label="$t('dance.title')"
    @pointerdown="press"
  >
    <q-btn
      flat
      round
      class="x"
      :icon="symRoundedClose"
      :aria-label="$t('dance.close')"
      @click="emit('close')"
    />

    <div class="floor">
      <svg class="chart" viewBox="0 0 100 160" aria-hidden="true">
        <path
          class="boards"
          d="M0 20H100M0 40H100M0 60H100M0 80H100M0 100H100M0 120H100M0 140H100"
        />
        <g
          v-for="(p, i) in prints"
          :key="i"
          :transform="`translate(${p.x} ${p.y}) rotate(${p.rot})`"
        >
          <g :class="['a', { ghost: errors[i] == null }]"><FootPrint :foot="p.foot" /></g>
          <g
            v-if="errors[i] != null"
            :class="['b', { off: !hit(errors[i]) }]"
            :transform="`translate(${shift(errors[i]) * 0.4} ${-shift(errors[i])})`"
          >
            <FootPrint :foot="p.foot" />
          </g>
        </g>
        <circle
          v-if="stage === 'lead' || stage === 'dance'"
          class="dot"
          :cx="dot.x"
          :cy="dot.y"
          :r="dot.r"
        />
      </svg>
    </div>

    <div class="talk" aria-live="polite">
      <template v-if="stage === 'ready'">
        <h2>{{ title || $t('dance.title') }}</h2>
        <p>
          {{ $t('dance.how') }}
          <template v-if="$q.platform.is.desktop">{{ $t('dance.keys') }}</template>
        </p>
        <q-btn
          unelevated
          no-caps
          class="btn-main"
          :icon="symRoundedPlayArrow"
          :label="$t('dance.start')"
          @click="start"
        />
        <q-btn
          flat
          no-caps
          class="btn-quiet"
          :label="$t('dance.skip', { stat: $t(`stats.${check.stat}`) })"
          @click="skip"
        />
      </template>
      <h2 v-else-if="stage === 'lead'" class="big">{{ $t('dance.count') }}</h2>
      <h2 v-else-if="stage === 'dance'" class="big">{{ $t('dance.tap') }}</h2>
      <template v-else>
        <h2 ref="heading" tabindex="-1">
          {{ result.passed ? $t('dance.passed') : $t('dance.failed') }}
        </h2>
        <p>{{ $t('dance.hits', { hits: result.hits, beats: check.beats }) }}</p>
        <q-btn
          unelevated
          no-caps
          class="btn-main"
          :label="$t('dance.go')"
          :disable="!settled"
          @click="emit('done', result.passed)"
        />
        <q-btn
          flat
          no-caps
          class="btn-quiet"
          :label="$t('dance.retry')"
          :disable="!settled"
          @click="start"
        />
      </template>
    </div>
  </section>
</template>

<style scoped lang="scss">
.dance {
  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  height: 100%;
  background: var(--surface);
  color: var(--ink);
}
.x {
  position: absolute;
  top: calc(8px + env(safe-area-inset-top));
  right: 8px;
  z-index: 1;
}
.floor {
  min-height: 0;
}
.live {
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: pointer;
}
.chart {
  width: 100%;
  height: 100%;
}
.boards {
  stroke: var(--rule);
  stroke-width: 0.35;
}
.ghost {
  opacity: 0.22;
}
.off {
  opacity: 0.55;
}
.dot {
  fill: var(--accent);
}
.talk {
  display: grid;
  gap: 12px;
  align-content: start;
  min-height: 236px;
  padding: 18px 24px calc(20px + env(safe-area-inset-bottom));
  border-top: 1px solid var(--rule);
  h2 {
    font-size: 1.7rem;
    outline: none;
  }
}
@media (min-width: 900px), (max-height: 480px) and (min-width: 560px) {
  .dance {
    grid-template: 1fr / 1.1fr 1fr;
  }
  .talk {
    align-content: center;
    justify-items: start;
    gap: 16px;
    border: 0;
    border-left: 1px solid var(--rule);
    padding: 40px 48px;
    h2 {
      font-size: 2.6rem;
    }
  }
}
@media (max-height: 480px) and (min-width: 560px) {
  .talk {
    padding: 16px 24px;
    h2 {
      font-size: 1.6rem;
    }
  }
}
</style>
