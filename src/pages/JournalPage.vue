<script setup>
import { useRouter } from 'vue-router'
import { symRoundedMap } from '@quasar/extras/material-symbols-rounded'
import FootPrint from '@/components/FootPrint.vue'
import SceneArt from '@/components/SceneArt.vue'
import StatMeters from '@/components/StatMeters.vue'
import { CLUES, ENDINGS, SCENES } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useStory } from '@/composables/useStory.js'

const router = useRouter()
const game = useGameStore()
const story = useStory()

const clueArt = {
  sign: 'reel',
  breath: 'feet',
  photo: 'photo',
  soles: 'mate',
  ticket: 'theatre',
  letter: 'shoes',
  scissors: 'tin',
  tune: 'bandoneon',
  pupil: 'coats',
}

function jump(i) {
  game.stepBack(i)
  router.push({ name: 'book' })
}
</script>

<template>
  <q-page class="sheet-w journal">
    <h1>{{ $t('journal.title') }}</h1>

    <section>
      <h2>{{ $t('journal.you') }}</h2>
      <StatMeters help />
    </section>

    <section data-inks="london">
      <h2 id="clues">{{ $t('journal.clues') }}</h2>
      <p class="muted">{{ $t('journal.cluesText') }}</p>
      <ol class="film" tabindex="0" aria-labelledby="clues">
        <li v-for="c in CLUES" :key="c" :class="{ found: game.clues.includes(c) }">
          <template v-if="game.clues.includes(c)">
            <SceneArt :name="clueArt[c]" class="frame" />
            <h3>{{ story.clues[c].title }}</h3>
            <p>{{ story.clues[c].text }}</p>
          </template>
          <template v-else>
            <div class="frame blank" />
            <h3 class="muted">{{ $t('journal.empty') }}</h3>
          </template>
        </li>
      </ol>
    </section>

    <section>
      <h2>{{ $t('journal.endings') }}</h2>
      <ol class="ends">
        <li v-for="e in ENDINGS" :key="e" :class="{ got: game.endings.includes(e) }">
          {{ game.endings.includes(e) ? story.endings[e] : $t('journal.unknown') }}
        </li>
      </ol>
    </section>

    <section>
      <h2>{{ $t('map.title') }}</h2>
      <p class="muted">{{ game.endings.length ? $t('map.intro') : $t('map.locked') }}</p>
      <q-btn
        v-if="game.endings.length"
        flat
        no-caps
        class="btn-line to-map"
        :icon="symRoundedMap"
        :to="{ name: 'map' }"
        :label="$t('book.map')"
      />
    </section>

    <section>
      <h2>{{ $t('journal.path') }}</h2>
      <p v-if="!game.trail.length" class="muted">{{ $t('journal.noPath') }}</p>
      <template v-else>
        <p class="muted">{{ $t('journal.pathText') }}</p>
        <ol class="path">
          <li v-for="(s, i) in game.trail" :key="i" :data-inks="SCENES[s.scene].chapter">
            <button type="button" @click="jump(i)">
              <svg viewBox="-9 -15 18 29" aria-hidden="true">
                <FootPrint :foot="i % 2 ? 'r' : 'l'" />
              </svg>
              {{ story.scenes[s.scene].title }}
            </button>
          </li>
          <li class="here" :data-inks="game.chapter">
            <router-link :to="{ name: 'book' }">
              <svg viewBox="-9 -15 18 29" aria-hidden="true">
                <FootPrint :foot="game.trail.length % 2 ? 'r' : 'l'" />
              </svg>
              <span>
                {{ story.scenes[game.scene].title }}
                <small class="muted">{{ $t('journal.here') }}</small>
              </span>
            </router-link>
          </li>
        </ol>
      </template>
    </section>
  </q-page>
</template>

<style scoped lang="scss">
.journal {
  padding-top: clamp(26px, 5vw, 64px);
  padding-bottom: 72px;
}
section {
  padding-top: clamp(38px, 5vw, 60px);
}
h2 {
  padding-bottom: 10px;
}
.to-map {
  margin-top: 16px;
}
.film {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(216px, 1fr);
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  margin: 18px calc(clamp(18px, 4.5vw, 48px) * -1) 0;
  padding: 0 clamp(18px, 4.5vw, 48px) 16px;
  list-style: none;
  li {
    scroll-snap-align: center;
  }
  h3 {
    padding: 12px 0 4px;
  }
  p {
    font-size: 1rem;
    line-height: 1.42;
  }
}
/* Sprocket holes above and below each frame */
.frame {
  width: 100%;
  aspect-ratio: 4 / 3;
  height: auto;
  background-color: var(--art-paper);
  border-block: 20px solid transparent;
  border-image: repeating-linear-gradient(
      90deg,
      var(--ink-a) 0 7px,
      var(--bg) 7px 17px,
      var(--ink-a) 17px 24px
    )
    20 / 20px 0 stretch;
  outline: 5px solid var(--ink-a);
  outline-offset: -1px;
}
.blank {
  opacity: 0.4;
}
.ends {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 0 40px;
  margin: 0;
  padding: 0 0 0 1.5em;
  li {
    padding: 9px 0;
    color: var(--muted);
  }
  .got {
    color: var(--ink);
    font-size: 1.24rem;
    font-weight: 850;
  }
}
.path {
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  columns: 280px 3;
  column-gap: 40px;
  li {
    break-inside: avoid;
  }
  button,
  a {
    display: grid;
    grid-template-columns: 20px 1fr;
    gap: 14px;
    align-items: center;
    width: 100%;
    min-height: 48px;
    padding: 6px 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 600;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  button:hover {
    text-decoration: underline;
    text-decoration-thickness: 2px;
  }
  svg {
    width: 18px;
    fill: var(--ink-a);
  }
  .here {
    font-weight: 850;
  }
  small {
    display: block;
    font-size: 0.96rem;
    font-weight: 450;
  }
}
</style>
