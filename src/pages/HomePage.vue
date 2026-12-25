<script setup>
import { computed } from 'vue'
import { symRoundedTimer } from '@quasar/extras/material-symbols-rounded'
import SceneArt from '@/components/SceneArt.vue'
import LessonDiagram from '@/components/LessonDiagram.vue'
import RadioSet from '@/components/RadioSet.vue'
import { STATIONS } from '@/content/radio.js'
import { findLesson, TERMS } from '@/content/lessons/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useRadioStore } from '@/stores/radio.js'
import { useStory } from '@/composables/useStory.js'
import { useLessons } from '@/composables/useLessons.js'

const game = useGameStore()
const radio = useRadioStore()
const story = useStory()
const lessons = useLessons()
const sceneTitle = computed(() => story.value.scenes[game.scene].title)
const shown = ['abrazo', 'caminata', 'ocho', 'giro'].map(findLesson)
</script>

<template>
  <q-page>
    <section class="cover" data-inks="stage">
      <SceneArt name="couple" class="pic" />
      <div class="sheet-w words">
        <h1>{{ $t('app.title') }}</h1>
        <p class="lead">{{ $t('home.lead') }}</p>
        <div class="acts">
          <q-btn
            unelevated
            no-caps
            class="btn-main"
            :to="{ name: 'book' }"
            :label="game.started ? $t('home.resume', { title: sceneTitle }) : $t('home.start')"
          />
          <q-btn
            flat
            no-caps
            class="btn-line"
            :to="{ name: 'lessons' }"
            :label="$t('home.lessons')"
          />
        </div>
      </div>
    </section>

    <section class="sheet-w how">
      <h2>{{ $t('home.howTitle') }}</h2>
      <div class="cols">
        <p>{{ $t('home.how1') }}</p>
        <p>{{ $t('home.how2') }}</p>
        <p>{{ $t('home.how3') }}</p>
      </div>
    </section>

    <section class="sheet-w teach" data-inks="paris">
      <div class="teach-head">
        <h2>{{ $t('home.lessonsTitle') }}</h2>
        <p class="muted">{{ $t('home.lessonsText') }}</p>
      </div>
      <div class="strip">
        <router-link
          v-for="l in shown"
          :key="l.slug"
          :to="{ name: 'lesson', params: { slug: l.slug } }"
        >
          <LessonDiagram :diagram="l.diagram" mini />
          <strong lang="es">{{ TERMS[l.slug] }}</strong>
          <span class="muted">{{ lessons[l.slug].name }}</span>
        </router-link>
      </div>
      <q-btn
        flat
        no-caps
        class="btn-line daily"
        :icon="symRoundedTimer"
        :to="{ name: 'practice' }"
        :label="$t('nav.practice')"
      />
    </section>

    <section class="sheet-w air" data-inks="aurora">
      <RadioSet :count="STATIONS.length" :index="1" :status="radio.status" />
      <div>
        <h2>{{ $t('radio.title') }}</h2>
        <p class="muted">{{ $t('home.radioText') }}</p>
        <q-btn flat no-caps class="btn-line" :to="{ name: 'radio' }" :label="$t('home.radio')" />
      </div>
    </section>
  </q-page>
</template>

<style scoped lang="scss">
/* The cover is printed like sheet music: the title is a third pass of ink over the picture. */
.cover {
  position: relative;
  display: grid;
  overflow: hidden;
  isolation: isolate;
  background: var(--surface);
}
.words {
  display: grid;
  align-content: end;
  padding-top: 26px;
  padding-bottom: 34px;
}
h1 {
  order: 0;
  max-width: 7ch;
  font-weight: 900;
  font-size: clamp(3rem, 16vw, 8rem);
  padding-bottom: 0.1em;
  line-height: 0.86;
  letter-spacing: -0.035em;
}
.lead {
  max-width: 34em;
  font-size: 1.2rem;
  line-height: 1.46;
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 22px;
}
.pic {
  width: 100%;
  overflow: visible;
  clip-path: inset(0 -100vw);
}

@media (max-width: 639px), (max-width: 1023px) and (min-height: 481px) {
  .words {
    display: contents;
  }
  .cover {
    padding: 22px clamp(18px, 4.5vw, 48px) 34px;
    grid-template-columns: 100%;
  }
  h1 {
    grid-row: 1;
    position: relative;
    z-index: 1;
    mix-blend-mode: var(--overprint);
    color: var(--ink-a);
  }
  /* A square, so that the drawing is never cropped at the hats and the shoes. */
  .pic {
    grid-row: 2;
    justify-self: center;
    width: max(260px, min(94vw, 46svh));
    height: max(260px, min(94vw, 46svh));
    margin-top: clamp(-120px, -14vw, 0px);
  }
  .lead {
    padding-top: 18px;
  }
}
/* One under the other, whatever the font: nothing moves when the font arrives. */
@media (max-width: 420px) {
  .acts {
    display: grid;
    justify-items: start;
  }
}
/* On a wider sheet the couple stands beside the last word of the title, not under it. */
@media (min-width: 480px) and (max-width: 1023px) and (min-height: 481px) {
  .pic {
    justify-self: end;
    margin-right: 3vw;
  }
}

@media (min-width: 1024px), (min-width: 640px) and (max-height: 480px) {
  .cover {
    min-height: calc(100svh - var(--header));
  }
  /* As large as the sheet allows with both heads and all four shoes on it. */
  .pic {
    position: absolute;
    top: 0;
    right: max(0px, calc(28vw - (100svh - var(--header)) / 2));
    width: min(56vw, calc(100svh - var(--header)));
    height: 100%;
  }
  /* The title may run over the dancers, but below the chin, never across a face. */
  .words {
    position: relative;
    align-content: end;
    gap: 20px;
    padding-bottom: min(12svh, 110px);
  }
  h1 {
    font-size: clamp(5.4rem, min(9.9vw, 18svh), 10.4rem);
    color: var(--ink-a);
    mix-blend-mode: var(--overprint);
  }
  .lead {
    max-width: 26em;
  }
  .acts {
    padding-top: 10px;
  }
}
/* A phone held sideways: the same spread, small enough to be seen whole. */
@media (min-width: 640px) and (max-width: 1023px) and (max-height: 480px) {
  .cover {
    min-height: calc(100svh - var(--header) - 45px);
  }
  .pic {
    right: 5vw;
    width: calc(100svh - var(--header) - 45px);
  }
  .words {
    align-content: center;
    gap: 10px;
    padding-block: 12px;
  }
  h1 {
    font-size: clamp(3.2rem, 7.4vw, 4.6rem);
  }
  .lead {
    max-width: min(29em, calc(90vw - 76svh + 73px));
    font-size: 1rem;
    line-height: 1.4;
  }
  .acts {
    padding-top: 0;
    .q-btn {
      min-height: 46px;
    }
  }
}

.how {
  padding-top: clamp(48px, 8vw, 96px);
  .cols {
    display: grid;
    gap: 20px 44px;
    padding-top: 20px;
  }
}
.teach {
  padding-top: clamp(48px, 8vw, 96px);
  padding-bottom: clamp(56px, 8vw, 110px);
}
.teach-head {
  display: grid;
  gap: 8px;
}
.daily {
  margin-top: 30px;
}
.strip {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px 22px;
  padding-top: 28px;
  a {
    display: grid;
    align-content: start;
    text-decoration: none;
  }
  strong {
    padding-top: 10px;
    font-size: 1.3rem;
    font-weight: 850;
    line-height: 1.15;
  }
  a:hover strong {
    text-decoration: underline;
    text-decoration-thickness: 3px;
    text-decoration-color: var(--accent);
  }
}
.teach {
  padding-bottom: 0;
}
.air {
  display: grid;
  grid-template-columns: minmax(110px, 260px) 1fr;
  gap: clamp(20px, 5vw, 64px);
  align-items: center;
  padding-top: clamp(48px, 8vw, 96px);
  padding-bottom: clamp(56px, 8vw, 110px);
  h2 {
    padding-bottom: 8px;
  }
  .q-btn {
    margin-top: 18px;
  }
}
@media (min-width: 760px) {
  .how .cols {
    grid-template-columns: repeat(3, 1fr);
  }
  .strip {
    grid-template-columns: repeat(4, 1fr);
    gap: 40px;
  }
}
</style>
