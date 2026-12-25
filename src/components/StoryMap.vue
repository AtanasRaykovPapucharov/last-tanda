<script setup>
import { computed } from 'vue'
import FootPrint from './FootPrint.vue'
import { CHAPTERS, ENDINGS, SCENES } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useStory } from '@/composables/useStory.js'
import { LINES, PLACES, ROWS } from '@/utils/map.js'

/** The whole book as one long floor: every scene a footprint, every choice a line. */
const emit = defineEmits(['pick'])
const game = useGameStore()
const story = useStory()

const ROW = 92
const HEAD = 74

// Each chapter starts with room for its title.
const chapterOf = (row) => SCENES[row[0][0]].chapter
const tops = []
const heads = []
ROWS.forEach((row, i) => {
  const from = i ? tops[i - 1] + ROW : 0
  // An early ending belongs to its own chapter, but stands beside the next one.
  const chapter = chapterOf(row)
  const isNew = !heads.some((h) => h.chapter === chapter)
  if (isNew) heads.push({ chapter, top: from })
  tops.push(from + (isNew ? HEAD : 0))
})
const height = tops.at(-1) + ROW
const spot = (id) => ({ x: PLACES[id].x, y: tops[PLACES[id].y] + 20 })

const lines = computed(() =>
  LINES.map(({ from, to, keys }) => {
    const [a, b] = [spot(from), spot(to)]
    const bend = Math.min(70, Math.abs(b.y - a.y) / 2)
    return {
      key: `${from}>${to}`,
      chapter: SCENES[from].chapter,
      taken: keys.some((k) => game.roads.includes(k)),
      d: `M${a.x} ${a.y}C${a.x} ${a.y + bend} ${b.x} ${b.y - bend} ${b.x} ${b.y}`,
    }
    // Walked roads are printed last, on top.
  }).sort((a, b) => a.taken - b.taken),
)

const scenes = computed(() =>
  Object.keys(PLACES).map((id, i) => ({
    id,
    ...spot(id),
    chapter: SCENES[id].chapter,
    ending: !!SCENES[id].ending,
    number: ENDINGS.indexOf(id) + 1,
    seen: !!game.seen[id] || game.endings.includes(id),
    here: game.started && game.scene === id,
    foot: i % 2 ? 'r' : 'l',
  })),
)
const titleOf = (id) => (SCENES[id].ending ? story.value.endings[id] : story.value.scenes[id].title)
const visited = (chapter) => scenes.value.some((s) => s.seen && s.chapter === chapter)
</script>

<template>
  <div class="map" :style="{ height: `${height}px` }">
    <svg :viewBox="`0 0 100 ${height}`" preserveAspectRatio="none" aria-hidden="true">
      <g v-for="l in lines" :key="l.key" :data-inks="l.chapter">
        <path :d="l.d" :class="{ taken: l.taken }" vector-effect="non-scaling-stroke" />
      </g>
    </svg>

    <h2
      v-for="h in heads"
      :key="h.chapter"
      :class="{ muted: !visited(h.chapter) }"
      :style="{ top: `${h.top}px` }"
    >
      <span>{{
        visited(h.chapter)
          ? story.chapters[h.chapter].title
          : $t('book.tanda', { n: CHAPTERS.indexOf(h.chapter) + 1, total: CHAPTERS.length })
      }}</span>
    </h2>

    <button
      v-for="s in scenes"
      :key="s.id"
      type="button"
      :data-inks="s.chapter"
      :class="{ seen: s.seen, here: s.here, ending: s.ending }"
      :style="{ left: `${s.x}%`, top: `${s.y - 20}px` }"
      @click="emit('pick', s.id)"
    >
      <span v-if="s.ending" class="seal" aria-hidden="true">{{ s.number }}</span>
      <svg v-else viewBox="-9 -15 18 30" aria-hidden="true"><FootPrint :foot="s.foot" /></svg>
      <span v-if="s.seen" class="name"
        ><span>{{ titleOf(s.id) }}</span></span
      >
      <span v-else class="sr">{{ $t('map.unseen') }}</span>
      <span v-if="s.here" class="sr">{{ $t('map.current') }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
/* Paper behind the words, so that the roads do not run through them. Each line has a
   strip of its own, a little higher than the line, from the top of the capital letters:
   if it began any higher, it would hide the tails of the letters in the line above. */
@mixin strip($line) {
  background: linear-gradient(var(--bg) 0 0) 0 var(--caps) / 100% $line no-repeat;
  // The font's box ends before the next strip begins.
  padding-bottom: 0.2em;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.map {
  position: relative;
  max-width: 720px;
  margin: 0 auto;
  > svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
  }
  path {
    fill: none;
  }
  > svg path {
    stroke: var(--muted);
    stroke-width: 1.6;
    stroke-dasharray: 0.1 6;
    stroke-linecap: round;
  }
  > svg .taken {
    stroke: var(--ink-a);
    stroke-width: 3;
    stroke-dasharray: none;
  }
}
h2 {
  position: absolute;
  left: 0;
  right: 0;
  padding-top: 22px;
  font-size: 1.3rem;
  line-height: 1.1;
  span {
    padding-right: 10px;
    @include strip(1.15em);
  }
}
.muted {
  font-weight: 600;
}
button {
  position: absolute;
  display: grid;
  justify-items: center;
  gap: 3px;
  width: 116px;
  min-height: 48px;
  margin-left: -58px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: pointer;
  svg {
    width: 25px;
    height: 42px;
    fill: var(--bg);
    stroke: var(--muted);
    stroke-width: 1;
    stroke-dasharray: 2 1.4;
  }
}
.name {
  max-width: 100%;
  font-size: 0.93rem;
  font-weight: 650;
  line-height: 1.12;
  text-align: center;
  text-wrap: balance;
  span {
    padding: 0 4px;
    @include strip(1.17em);
  }
}
.seen svg {
  fill: var(--ink-a);
  stroke: var(--bg);
  stroke-width: 1.4;
  stroke-dasharray: none;
}
.here {
  svg {
    fill: var(--accent);
  }
  .name {
    text-decoration: underline;
    text-decoration-thickness: 3px;
    text-decoration-color: var(--accent);
    text-underline-offset: 3px;
  }
}
.seal {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  margin: 2px 0;
  border-radius: 50%;
  background: var(--bg);
  box-shadow: inset 0 0 0 1.5px var(--muted);
  color: var(--muted);
  font-weight: 700;
}
.seen .seal {
  background: var(--ink-a);
  box-shadow: 0 0 0 2px var(--bg);
  color: #fff;
  font-weight: 850;
}
button:hover .name {
  text-decoration: underline;
}
/* On a phone the names break sooner, so that neighbours keep their distance. */
@media (max-width: 480px) {
  button {
    width: 92px;
    margin-left: -46px;
  }
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
