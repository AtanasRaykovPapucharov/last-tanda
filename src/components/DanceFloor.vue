<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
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
const beatMs = computed(() => 60000 / props.check.bpm)
const stat = computed(() => game.stats[props.check.stat])

let music
let zero = 0
let frame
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

function start() {
  radio.hush()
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
  zero = performance.now() + music.offset + LEAD * beatMs.value
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(tick)
}

function tick() {
  position.value = (performance.now() - zero) / beatMs.value
  const beat = Math.floor(position.value)
  if (beat > lastBeat && beat >= -LEAD && beat < props.check.beats) {
    lastBeat = beat
    if (settings.vibrate) navigator.vibrate?.(beat < 0 ? 12 : 24)
  }
  if (stage.value === 'lead' && position.value > -0.5) stage.value = 'dance'
  if (position.value > props.check.beats - 0.25) {
    result.value = judgeDance(errors.value, props.check.beats, stat.value, settings.rhythm)
    stage.value = 'result'
    return
  }
  frame = requestAnimationFrame(tick)
}

function tap() {
  if (stage.value !== 'dance') return
  const exact = (performance.now() - zero) / beatMs.value
  const i = Math.round(exact)
  if (i < 0 || i >= props.check.beats) return
  const error = (exact - i) * beatMs.value
  const before = errors.value[i]
  if (before === null || Math.abs(error) < Math.abs(before)) errors.value[i] = error
}

function onKey(e) {
  if (e.repeat || (e.code !== 'Space' && e.code !== 'Enter')) return
  if (stage.value === 'dance' || stage.value === 'lead') {
    e.preventDefault()
    tap()
  }
}

function skip() {
  emit('done', stat.value >= props.check.min)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  cancelAnimationFrame(frame)
  music?.stop()
  radio.unhush()
})
</script>

<template>
  <section class="dance" :data-inks="game.chapter" :aria-label="$t('dance.title')">
    <q-btn
      flat
      round
      class="x"
      :icon="symRoundedClose"
      :aria-label="$t('dance.close')"
      @click="emit('close')"
    />

    <div class="floor" @pointerdown.prevent="tap">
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
        <p>{{ $t('dance.how') }}</p>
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
        <h2>{{ result.passed ? $t('dance.passed') : $t('dance.failed') }}</h2>
        <p>{{ $t('dance.hits', { hits: result.hits, beats: check.beats }) }}</p>
        <q-btn
          unelevated
          no-caps
          class="btn-main"
          :label="$t('dance.go')"
          @click="emit('done', result.passed)"
        />
        <q-btn flat no-caps class="btn-quiet" :label="$t('dance.retry')" @click="start" />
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
  touch-action: none;
  user-select: none;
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
