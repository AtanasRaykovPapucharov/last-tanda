<script setup>
/** Two overlapping prints on paper: what a paper and a pair of inks look like. */
defineProps({
  paper: { type: String, default: undefined },
  ink: { type: String, default: undefined },
})
const chapters = ['london', 'bargain', 'aurora', 'last']
</script>

<template>
  <span class="swatch" :data-paper="paper" :data-ink="ink" aria-hidden="true">
    <span v-if="ink === 'chapters'" class="four" data-ink="chapters">
      <svg v-for="c in chapters" :key="c" class="chart" :data-inks="c" viewBox="0 0 40 30">
        <circle class="a" cx="15" cy="15" r="10" />
        <circle class="b" cx="25" cy="15" r="10" />
      </svg>
    </span>
    <svg v-else class="chart" viewBox="0 0 80 48">
      <circle class="a" cx="31" cy="24" r="17" />
      <circle class="b" cx="49" cy="24" r="17" />
      <rect v-if="ink" class="mark" x="0" y="43" width="80" height="5" />
    </svg>
  </span>
</template>

<style scoped lang="scss">
.swatch {
  display: block;
  width: 100%;
  background: var(--surface);
  box-shadow: inset 0 0 0 1px var(--rule);
}
svg {
  display: block;
  width: 100%;
}
.four {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 2px 6px;
}
.mark {
  fill: var(--accent);
}
</style>
