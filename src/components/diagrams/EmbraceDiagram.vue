<script setup>
import { ref } from 'vue'
import { symRoundedSwapHoriz } from '@quasar/extras/material-symbols-rounded'

defineProps({ data: { type: Object, required: true }, mini: Boolean })

// Turning the arms by 180 degrees is exactly what an exchange of roles does.
const swapped = ref(false)
</script>

<template>
  <figure class="embrace">
    <svg class="chart" viewBox="0 0 100 120" role="img" :aria-label="$t('diagram.embrace')">
      <g :class="['arms', { swapped }]">
        <!-- leading arm round the back, open arm to the side -->
        <path :class="swapped ? 'sb' : 'sa'" d="M66 76C84 68 82 40 58 38" />
        <path :class="swapped ? 'sb' : 'sa'" d="M34 76C24 72 18 66 14 60" />
        <path :class="swapped ? 'sa' : 'sb'" d="M34 44C24 48 18 54 14 60" />
        <path :class="swapped ? 'sa' : 'sb'" d="M66 44C78 52 78 72 62 84" />
      </g>
      <g class="a">
        <path d="M28 78C28 66 72 66 72 78 72 88 28 88 28 78Z" />
        <path
          d="M50 60.6L53 64.6C57.6 65.8 60.6 69.6 60.6 74.4 60.6 80.4 56 85 50 85S39.4 80.4 39.4 74.4C39.4 69.6 42.4 65.8 47 64.6Z"
        />
      </g>
      <g class="b">
        <path d="M30 42C30 54 70 54 70 42 70 33 30 33 30 42Z" />
        <path
          d="M50 59.4L47.2 55.8C43.2 54.8 40.4 51.2 40.4 46.8 40.4 41.2 44.6 37 50 37S59.6 41.2 59.6 46.8C59.6 51.2 56.8 54.8 52.8 55.8Z"
        />
        <circle cx="50" cy="33.4" r="4.6" />
      </g>
      <path class="cut" d="M40.6 71C44 77 56 77 59.4 71M41.6 50C45 44.6 55 44.6 58.4 50" />
      <template v-if="!mini">
        <text :x="swapped ? 97 : 3" y="30" :text-anchor="swapped ? 'end' : 'start'">
          {{ $t('diagram.open') }}
        </text>
        <text :x="swapped ? 3 : 97" y="30" :text-anchor="swapped ? 'start' : 'end'">
          {{ $t('diagram.closed') }}
        </text>
        <text x="50" y="102" text-anchor="middle">
          {{ swapped ? $t('diagram.follower') : $t('diagram.leader') }}
        </text>
        <text x="50" y="20" text-anchor="middle">
          {{ swapped ? $t('diagram.leader') : $t('diagram.follower') }}
        </text>
      </template>
    </svg>
    <figcaption v-if="!mini && data.swap" class="controls">
      <q-btn
        unelevated
        no-caps
        class="btn-main"
        :icon="symRoundedSwapHoriz"
        :label="$t('diagram.swap')"
        @click="swapped = !swapped"
      />
    </figcaption>
  </figure>
</template>

<style scoped lang="scss">
.embrace {
  margin: 0;
}
.chart {
  width: 100%;
}
.cut {
  fill: none;
  stroke: var(--bg);
  stroke-width: 0.8;
  stroke-linecap: round;
}
.arms {
  transform-origin: 50px 60px;
  transition: transform 0.7s cubic-bezier(0.6, 0, 0.2, 1);
}
.arms.swapped {
  transform: rotate(180deg);
}
.arms path {
  stroke-width: 6.5;
}
text {
  fill: var(--muted);
  font-size: 4.4px;
  font-weight: 600;
}
.controls {
  padding-top: 14px;
}
</style>
