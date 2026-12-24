<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'

const props = defineProps({ mini: Boolean })

const settings = useSettingsStore()
const turn = ref(0)
const lanes = [
  { rx: 38, ry: 48, n: 9 },
  { rx: 22, ry: 32, n: 5 },
]

/** Anticlockwise on screen, seen from above. */
function couple(lane, i) {
  const t = -(i / lane.n) * Math.PI * 2 - turn.value
  const x = 50 + Math.cos(t) * lane.rx
  const y = 60 + Math.sin(t) * lane.ry
  const heading = (Math.atan2(-Math.cos(t) * lane.ry, Math.sin(t) * lane.rx) * 180) / Math.PI
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${heading.toFixed(1)})`
}

let frame
let last
function tick(now) {
  if (last) turn.value += Math.min(now - last, 50) * 0.00011
  last = now
  frame = requestAnimationFrame(tick)
}
onMounted(() => {
  if (!settings.isStill() && !props.mini) frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <figure class="ronda">
    <svg class="chart" viewBox="0 0 100 120" role="img" :aria-label="$t('diagram.ronda')">
      <ellipse v-for="l in lanes" :key="l.n" class="lane" cx="50" cy="60" :rx="l.rx" :ry="l.ry" />
      <template v-for="l in lanes" :key="`c${l.n}`">
        <g v-for="i in l.n" :key="i" :transform="couple(l, i)">
          <ellipse class="a" cx="-2" rx="3.4" ry="5.6" />
          <ellipse class="b" cx="2.4" rx="3.2" ry="5" />
        </g>
      </template>
      <path class="arrow" d="M62 60A12 12 0 1 0 50 72M50 72l-4.8-3.2M50 72l-4 4.4" />
    </svg>
  </figure>
</template>

<style scoped lang="scss">
.ronda {
  margin: 0;
}
.chart {
  width: 100%;
}
.lane {
  fill: none;
  stroke: var(--rule);
  stroke-width: 0.6;
}
.arrow {
  fill: none;
  stroke: var(--muted);
  stroke-width: 1.2;
  stroke-linecap: round;
}
</style>
