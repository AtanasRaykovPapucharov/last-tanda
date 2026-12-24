<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ data: { type: Object, required: true }, mini: Boolean })

const lean = ref(60)
const angle = computed(() => (lean.value / 100) * 20 * (props.data.lean === 'in' ? 1 : -1))
// Feet move apart for a volcada and together for a colgada.
const gap = computed(() =>
  props.data.lean === 'in' ? 11 + lean.value * 0.21 : 14 - lean.value * 0.035,
)

/** Where a point of a leaning figure ends up; the figures lean from the ankles. */
function at(x, y, side) {
  const a = (angle.value * side * Math.PI) / 180
  const foot = 50 - gap.value * side
  return [
    foot + x * Math.cos(a) - (y + 4) * Math.sin(a),
    100 + x * Math.sin(a) + (y + 4) * Math.cos(a),
  ]
}

// Close, his arm goes round her back. Leaning out, their hands hold them both.
const arm = computed(() => {
  const close = props.data.lean === 'in'
  const [x1, y1] = at(close ? 1.5 : 3, -58, 1)
  const [x2, y2] = close ? at(6.4, -53, -1) : at(-2, -55, -1)
  const sag = close ? 1 : 7
  return `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}`
})
</script>

<template>
  <figure class="axis">
    <svg class="chart" viewBox="0 0 100 120" role="img" :aria-label="$t('diagram.axis')">
      <path class="ground" d="M4 104H96" />
      <path class="plumb" d="M50 12V104" />
      <g :transform="`translate(${50 - gap} 104)`">
        <g class="a">
          <path
            :transform="`rotate(${angle} 0 -4)`"
            d="M-1.5-69C-6.5-70-8.6-75-8-79.5-7.2-84.5-3-87 1-86.4 5-85.8 6.8-82.6 6.9-79.6L8.8-76.6C8.9-75.8 8-75.6 7.3-75.4L7.1-72.6C6.7-70.6 4.6-70 2.6-70L2.4-66.6C6.6-65.4 8.4-60 8.6-53 8.8-46 8-40 7.8-34.5H-8.6C-8.8-42-9.6-50-9.2-57-8.8-63-6-66.4-1.8-67.4Z"
          />
          <path
            :transform="`rotate(${angle} 0 -4)`"
            d="M-8.6-33.6H7.8L6.4-1.6H.8L-.6-28-2-1.6H-7.6Z"
          />
          <path
            d="M-8.4-4.6H-1.4C-.8-2.6 1-1.7 3.4-1.2V0H-8.4ZM.2-4.6H7.2C7.8-2.6 9.6-1.7 12-1.2V0H.2Z"
          />
        </g>
        <path
          class="cut"
          :transform="`rotate(${angle} 0 -4)`"
          d="M-7.8-77C-5-78.6-1.6-79.4.2-81.8 2-83 4.4-83 6-82M-.6-66.4C1.6-64.8 4-64.4 5.6-64.6M2.4-64L4.4-35"
        />
      </g>
      <g :transform="`translate(${50 + gap} 104)`">
        <g class="b">
          <circle :transform="`rotate(${-angle} 0 -4)`" cx="8.4" cy="-79.6" r="3" />
          <path
            :transform="`rotate(${-angle} 0 -4)`"
            d="M1.2-66C-.8-66.6-2.4-66.4-4-67-5.4-67.6-5.6-69-5.6-70.4L-6.4-71C-6.8-71.6-6.6-72-6.4-72.6L-7.6-74 -6-77C-5.2-80.4-2-82.4 1.4-82 5.4-81.4 7.6-78.4 7-74.4 6.6-71 5-68.8 4.4-66.6 7.4-65 8.8-61 8.4-56 8-51.6 6.2-48.6 5.8-45.6 9.4-39 11.6-31 12.8-22.4 7-24.8-3.4-24.4-9-22.4-8-30-6.4-38-6.2-45.6-6.4-50-8-54.6-7.4-59.6-6.8-63-3.6-65.6 1.2-66Z"
          />
          <path
            :transform="`rotate(${-angle} 0 -4)`"
            d="M-4.6-24H-.4L-1.3-4.4H-4.3ZM2.6-24H7L5.3-4.4H2.5Z"
          />
          <path
            d="M-4.6-6.6H-1.2L-.4 0H-1.6L-2.2-3.6C-4-1.4-6-.2-8.6 0-9.6 0-9.6-1.2-8.6-1.6-6.6-2.4-5-4.2-4.6-6.6ZM2.2-6.6H5.6L6.4 0H5.2L4.6-3.6C2.8-1.4.8-.2-1.8 0-2.8 0-2.8-1.2-1.8-1.6.2-2.4 1.8-4.2 2.2-6.6Z"
          />
        </g>
        <path
          class="cut"
          :transform="`rotate(${-angle} 0 -4)`"
          d="M-4.4-77.6C-1-78.6 3-76.4 4.6-71.6M-6.2-45.4C-2-44.2 3-44.2 5.8-45.4M1.4-42C3.8-36 6-30 7.4-24"
        />
      </g>
      <path class="hands" :d="arm" />
    </svg>
    <figcaption v-if="!mini" class="controls">
      <label id="lean" class="muted">{{ $t('diagram.lean') }}</label>
      <q-slider v-model="lean" :min="0" :max="100" aria-labelledby="lean" color="primary" />
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
.axis {
  margin: 0;
}
.chart {
  width: 100%;
}
.ground {
  stroke: var(--ink);
  stroke-width: 1;
}
.plumb {
  stroke: var(--muted);
  stroke-width: 0.6;
  stroke-dasharray: 2 2;
}
.cut {
  fill: none;
  stroke: var(--bg);
  stroke-width: 0.55;
  stroke-linecap: round;
}
.hands {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2;
  stroke-linecap: round;
}
.controls {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 18px;
  align-items: center;
  padding: 14px 10px 0 0;
}
</style>
