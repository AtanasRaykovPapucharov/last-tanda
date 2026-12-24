<script setup>
defineProps({ mini: Boolean })
// A tanda, a cortina, a tanda: read from top to bottom, like a playlist.
const rows = [
  ...[0, 1, 2, 3].map((i) => ({ kind: 'song', ink: 'a', y: 4 + i * 11, w: [84, 78, 88, 74][i] })),
  { kind: 'cortina', ink: 'b', y: 53 },
  ...[0, 1, 2, 3].map((i) => ({ kind: 'song', ink: 'a', y: 73 + i * 11, w: [80, 88, 72, 86][i] })),
]
</script>

<template>
  <figure class="tanda">
    <svg class="chart" viewBox="0 0 100 120" role="img" :aria-label="$t('diagram.tanda')">
      <g v-for="r in rows" :key="r.y">
        <template v-if="r.kind === 'song'">
          <rect class="a" x="4" :y="r.y" :width="r.w" height="8" />
          <text v-if="!mini" class="on" x="8" :y="r.y + 5.8">{{ $t('diagram.song') }}</text>
        </template>
        <template v-else>
          <path
            class="b"
            d="M4 51H96V54L93 66 88 55 82 67 76 55 70 67 64 55 58 67 52 55 46 67 40 55 34 67 28 55 22 67 16 55 10 67 4 55Z"
          />
          <text v-if="!mini" class="ink" x="50" y="57" text-anchor="middle">
            {{ $t('diagram.cortina') }}
          </text>
        </template>
      </g>
    </svg>
  </figure>
</template>

<style scoped lang="scss">
.tanda {
  margin: 0;
}
.chart {
  width: 100%;
}
text {
  font-size: 5px;
  font-weight: 700;
}
.on {
  fill: var(--art-paper);
}
</style>
