<script setup>
defineProps({ mini: Boolean })
const men = [18, 34, 50, 66, 82, 98]
</script>

<template>
  <figure class="cabeceo">
    <svg class="chart" viewBox="0 0 100 120" role="img" :aria-label="$t('diagram.cabeceo')">
      <rect class="room" x="22" y="10" width="56" height="98" />
      <g v-for="(y, i) in men" :key="y">
        <circle :class="['a', { rest: i !== 4 }]" cx="11" :cy="y" r="5.4" />
        <circle :class="['b', { rest: i !== 1 }]" cx="89" :cy="y" r="5.4" />
        <circle class="table" cx="18.5" :cy="y + 8" r="2.4" />
        <circle class="table" cx="81.5" :cy="y + 8" r="2.4" />
      </g>
      <path class="look sa" d="M17 80 50 58" />
      <path class="look sb" d="M83 36 50 58" />
      <circle class="a" cx="48.6" cy="58" r="3.6" />
      <circle class="b" cx="51.4" cy="58" r="3.6" />
    </svg>
  </figure>
</template>

<style scoped lang="scss">
.cabeceo {
  margin: 0;
}
.chart {
  width: 100%;
}
.room {
  fill: none;
  stroke: var(--rule);
  stroke-width: 0.8;
}
.rest {
  opacity: 0.3;
}
.table {
  fill: var(--rule);
}
.look {
  stroke-width: 1.3 !important;
  stroke-dasharray: 3 2.4;
  animation: look 1.6s linear infinite;
}
@keyframes look {
  to {
    stroke-dashoffset: -10.8;
  }
}
</style>
