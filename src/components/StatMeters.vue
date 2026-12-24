<script setup>
import { STATS } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'

defineProps({ help: Boolean })
const game = useGameStore()
const MAX = 10
</script>

<template>
  <dl :class="['stats', { help }]">
    <div v-for="s in STATS" :key="s">
      <dt>{{ $t(`stats.${s}`) }}</dt>
      <dd>{{ game.stats[s] }}</dd>
      <dd v-if="help" class="track" aria-hidden="true">
        <i v-for="n in MAX" :key="n" :class="{ on: n <= game.stats[s] }" />
      </dd>
      <dd v-if="help" class="muted note">{{ $t(`stats.${s}Help`) }}</dd>
    </div>
  </dl>
</template>

<style scoped lang="scss">
.stats {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 22px;
  margin: 0;
  > div {
    display: flex;
    align-items: baseline;
    gap: 7px;
  }
  dt {
    color: var(--muted);
    font-size: 1rem;
  }
  dd {
    margin: 0;
    font-weight: 850;
  }
}
.stats.help {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 24px 40px;
  > div {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
  }
  dt {
    color: var(--ink);
    font-size: 1.4rem;
    font-weight: 850;
  }
  dd {
    font-size: 1.4rem;
  }
  .track,
  .note {
    grid-column: 1 / -1;
    font-size: 1rem;
    font-weight: 400;
  }
}
.track {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 3px;
  i {
    height: 12px;
    background: var(--rule);
  }
  .on {
    background: var(--accent);
  }
}
</style>
