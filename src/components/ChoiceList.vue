<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { symRoundedLock } from '@quasar/extras/material-symbols-rounded'
import FootPrint from './FootPrint.vue'
import { useGameStore } from '@/stores/game.js'
import { useStory } from '@/composables/useStory.js'
import { useLessons } from '@/composables/useLessons.js'

const emit = defineEmits(['choose'])
const { t } = useI18n({ useScope: 'global' })
const game = useGameStore()
const story = useStory()
const lessons = useLessons()

const choices = computed(() =>
  game.current.choices
    .filter((c) => game.allowed(c.when))
    .map((c, i) => ({
      ...c,
      text: story.value.scenes[game.scene].choices[c.id],
      open: game.allowed(c.needs),
      foot: i % 2 ? 'r' : 'l',
    })),
)

function reason(need) {
  if (need.any)
    return t('book.needOr', { a: reason(need.any[0]), b: lowerFirst(reason(need.any[1])) })
  if (need.lesson) return t('book.needLesson', { lesson: lessons.value[need.lesson].name })
  if (need.stat) return t('book.needStat', { stat: t(`stats.${need.stat[0]}`), n: need.stat[1] })
  if (need.clue) return t('book.needClue', { clue: story.value.clues[need.clue].title })
  return t('book.needLed')
}
const lowerFirst = (s) => s[0].toLowerCase() + s.slice(1)
const lessonIn = (need) => need.lesson || need.any?.find((n) => n.lesson)?.lesson
</script>

<template>
  <section class="choices" :aria-label="$t('book.choices')">
    <ul>
      <li v-for="c in choices" :key="c.id">
        <button v-if="c.open" type="button" @click="emit('choose', c)">
          <svg viewBox="-9 -15 18 29" aria-hidden="true">
            <FootPrint :who="'L'" :foot="c.foot" />
          </svg>
          <span>
            {{ c.text }}
            <small v-if="c.check">{{
              $t('book.dances', { stat: $t(`stats.${c.check.stat}`) })
            }}</small>
          </span>
        </button>
        <div v-else class="locked">
          <q-icon :name="symRoundedLock" size="24px" aria-hidden="true" />
          <span>
            {{ c.text }}
            <small>
              {{ reason(c.needs) }}.
              <router-link
                v-if="lessonIn(c.needs)"
                :to="{ name: 'lesson', params: { slug: lessonIn(c.needs) } }"
                >{{ $t('book.openLesson') }}</router-link
              >
            </small>
          </span>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped lang="scss">
ul {
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 2px solid var(--ink);
}
li {
  border-bottom: 1px solid var(--rule);
}
button,
.locked {
  display: grid;
  grid-template-columns: 26px 1fr;
  gap: 16px;
  align-items: center;
  width: 100%;
  min-height: 66px;
  padding: 13px 8px;
  text-align: left;
  font: inherit;
  font-size: 1.14rem;
  font-weight: 700;
  line-height: 1.32;
  color: inherit;
}
button {
  border: 0;
  background: none;
  cursor: pointer;
  svg {
    width: 21px;
    fill: var(--accent);
    transition: transform 0.18s;
  }
  &:hover {
    background: var(--surface);
    svg {
      transform: translateY(-5px);
    }
  }
}
.locked {
  color: var(--muted);
  font-weight: 500;
}
small {
  display: block;
  padding-top: 3px;
  font-size: 1rem;
  font-weight: 450;
  color: var(--muted);
}
small a {
  color: var(--ink);
  font-weight: 700;
}
</style>
