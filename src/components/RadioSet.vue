<script setup>
import { computed } from 'vue'

/** An old valve radio. The needle stands at the chosen station and the dial lights up. */
const props = defineProps({
  count: { type: Number, default: 4 },
  index: { type: Number, default: 0 },
  status: { type: String, default: 'off' },
})

const LEFT = 176
const WIDTH = 248
const spot = (i) => LEFT + ((i + 0.5) / Math.max(1, props.count)) * WIDTH
const needle = computed(() => spot(Math.max(0, props.index)))
const lit = computed(() => props.status === 'playing' || props.status === 'tuning')
</script>

<template>
  <svg :class="['chart', 'radio', status]" viewBox="40 30 520 470" aria-hidden="true">
    <circle class="b soft" cx="300" cy="264" r="232" />
    <path class="a" d="M92 470V236C92 120 178 52 300 52S508 120 508 236V470Z" />
    <path class="a" d="M72 458H528V486H72Z" />
    <path class="p" d="M150 304V230C150 150 212 104 300 104S450 150 450 230V304Z" />
    <g class="grille">
      <path class="b" d="M178 304V236C178 212 184 192 196 176V304Z" />
      <path class="b" d="M218 304V154C224 148 230 143 238 139V304Z" />
      <path class="b" d="M260 304V131C268 129 274 128 280 127V304Z" />
      <path class="b" d="M340 304V131C332 129 326 128 320 127V304Z" />
      <path class="b" d="M382 304V154C376 148 370 143 362 139V304Z" />
      <path class="b" d="M422 304V236C422 212 416 192 404 176V304Z" />
    </g>
    <rect class="p" x="160" y="330" width="280" height="56" />
    <rect :class="['b', 'glow', { lit }]" x="160" y="330" width="280" height="56" />
    <path v-for="i in count" :key="i" class="tick" :d="`M${spot(i - 1)} 340V356`" />
    <path class="tick thin" d="M176 366H424" />
    <path class="needle" :style="{ transform: `translateX(${needle}px)` }" d="M0 334V382" />
    <circle class="p" cx="196" cy="424" r="19" />
    <circle class="p" cx="404" cy="424" r="19" />
    <path class="tick" d="M196 424V410" />
    <path
      class="tick knob"
      :style="{ transform: `rotate(${(needle - 300) * 0.9}deg)` }"
      d="M404 424V410"
    />
  </svg>
</template>

<style scoped lang="scss">
.radio {
  width: 100%;
}
.tick,
.needle {
  fill: none;
  stroke: var(--ink);
  stroke-width: 4;
  stroke-linecap: round;
}
.thin {
  stroke-width: 2;
  opacity: 0.5;
}
.needle {
  stroke: var(--accent);
  stroke-width: 6;
  transition: transform 0.7s cubic-bezier(0.3, 1.3, 0.5, 1);
}
.knob {
  transform-origin: 404px 424px;
  transition: transform 0.7s;
}
.glow {
  opacity: 0.12;
  transition: opacity 0.4s;
}
.glow.lit {
  opacity: 0.85;
}
.playing .grille path {
  animation: hum 1.9s ease-in-out infinite alternate;
}
.playing .grille path:nth-child(even) {
  animation-duration: 1.3s;
}
.tuning .glow {
  animation: seek 0.6s ease-in-out infinite alternate;
}
@keyframes hum {
  to {
    opacity: 0.55;
  }
}
@keyframes seek {
  to {
    opacity: 0.35;
  }
}
</style>
