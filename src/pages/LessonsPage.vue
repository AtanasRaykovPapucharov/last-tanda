<script setup>
import { computed } from 'vue'
import { symRoundedCheckCircle, symRoundedTimer } from '@quasar/extras/material-symbols-rounded'
import LessonDiagram from '@/components/LessonDiagram.vue'
import { LESSONS, LEVELS, TERMS } from '@/content/lessons/structure.js'
import { useLessonsStore } from '@/stores/lessons.js'
import { useLessons } from '@/composables/useLessons.js'

const store = useLessonsStore()
const lessons = useLessons()
const groups = computed(() =>
  LEVELS.map((level) => ({ level, items: LESSONS.filter((l) => l.level === level) })),
)
// Every level is printed in its own pair of inks.
const inks = { basic: 'paris', middle: 'bargain', advanced: 'stage', codes: 'aurora' }
</script>

<template>
  <q-page class="sheet-w lessons">
    <header>
      <h1>{{ $t('lessons.title') }}</h1>
      <p class="intro">{{ $t('lessons.intro') }}</p>
      <p class="muted">
        {{ $t('lessons.progress', { n: store.practised.length, total: LESSONS.length }) }}
      </p>
      <q-btn
        unelevated
        no-caps
        class="btn-main to-practice"
        :icon="symRoundedTimer"
        :to="{ name: 'practice' }"
        :label="$t('nav.practice')"
      />
    </header>

    <section v-for="g in groups" :key="g.level" :data-inks="inks[g.level]">
      <h2>{{ $t(`lessons.${g.level}`) }}</h2>
      <ul>
        <li v-for="l in g.items" :key="l.slug">
          <router-link :to="{ name: 'lesson', params: { slug: l.slug } }">
            <LessonDiagram :diagram="l.diagram" mini class="mini" />
            <span class="names">
              <strong lang="es">{{ TERMS[l.slug] }}</strong>
              <span class="muted">{{ lessons[l.slug].name }}</span>
              <span v-if="store.isPractised(l.slug)" class="done">
                <q-icon :name="symRoundedCheckCircle" size="20px" />
                {{ $t('lessons.practised') }}
              </span>
            </span>
          </router-link>
        </li>
      </ul>
    </section>
  </q-page>
</template>

<style scoped lang="scss">
.lessons {
  padding-top: clamp(26px, 5vw, 64px);
  padding-bottom: 72px;
}
header {
  display: grid;
  gap: 12px;
}
.to-practice {
  justify-self: start;
  margin-top: 8px;
}
.intro {
  max-width: 38em;
  font-size: 1.16rem;
}
section {
  padding-top: clamp(40px, 6vw, 68px);
}
h2 {
  padding-bottom: 12px;
  border-bottom: 2px solid var(--ink);
}
ul {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}
ul a {
  display: grid;
  grid-template-columns: 92px 1fr;
  gap: 18px;
  align-items: center;
  padding: 14px 0;
  border-bottom: 1px solid var(--rule);
  text-decoration: none;
}
.names {
  display: grid;
  gap: 2px;
}
strong {
  font-size: 1.45rem;
  font-weight: 850;
  line-height: 1.12;
  letter-spacing: -0.012em;
}
ul a:hover strong {
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-decoration-color: var(--accent);
}
.done {
  display: flex;
  gap: 6px;
  align-items: center;
  padding-top: 4px;
  font-weight: 650;
}
@media (min-width: 700px) {
  ul {
    grid-template-columns: repeat(auto-fill, minmax(148px, 1fr));
    gap: 34px 30px;
    padding-top: 28px;
  }
  ul a {
    grid-template-columns: 1fr;
    align-items: start;
    gap: 12px;
    padding: 0;
    border: 0;
  }
}
</style>
