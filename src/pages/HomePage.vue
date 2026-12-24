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

@media (max-width: 1023px) {
  .words {
    display: contents;
  }
  .cover {
    padding: 22px 20px 34px;
    grid-template-columns: 100%;
  }
  h1 {
    grid-row: 1;
    position: relative;
    z-index: 1;
    mix-blend-mode: var(--overprint);
    color: var(--ink-a);
  }
  .pic {
    grid-row: 2;
    height: min(94vw, 46svh);
    min-height: 260px;
    margin-top: clamp(-120px, -14vw, 0px);
  }
  .lead {
    padding-top: 18px;
  }
}

@media (min-width: 1024px) {
  .cover {
    min-height: calc(100svh - var(--header));
  }
  .pic {
    position: absolute;
    inset: 0 0 0 auto;
    width: 56%;
    height: 100%;
  }
  .words {
    position: relative;
    align-content: center;
    gap: 26px;
  }
  h1 {
    font-size: clamp(6rem, 11.4vw, 11.5rem);
    color: var(--ink-a);
    mix-blend-mode: var(--overprint);
  }
  .lead {
    max-width: 26em;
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
