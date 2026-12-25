<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { symRoundedDownload, symRoundedFolderOpen } from '@quasar/extras/material-symbols-rounded'
import { LESSONS } from '@/content/lessons/structure.js'
import { ENDINGS } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useLessonsStore } from '@/stores/lessons.js'
import { useRadioStore } from '@/stores/radio.js'
import { useStory } from '@/composables/useStory.js'
import { pack, unite, unpack } from '@/utils/backup.js'
import { dayKey } from '@/utils/plan.js'

/** Progress lives only in this browser. A small file takes it to another one. */
const { t, locale } = useI18n({ useScope: 'global' })
const story = useStory()
const stores = { game: useGameStore(), lessons: useLessonsStore(), radio: useRadioStore() }

const picker = ref(null)
// The copy that was opened, and what became of it: '', bad, done.
const found = ref(null)
const outcome = ref('')

const contents = computed(() => {
  const { saved, place, endings, practised } = found.value
  const date = new Intl.DateTimeFormat(locale.value === 'bg' ? 'bg' : 'en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
  })
  return {
    title: t('settings.copy.from', { date: date.format(saved) }),
    lines: [
      place && t('settings.copy.place', { title: story.value.scenes[place.scene].title }),
      t('settings.copy.endings', { n: endings.length, total: ENDINGS.length }),
      t('settings.copy.lessons', { n: practised.length, total: LESSONS.length }),
    ].filter(Boolean),
  }
})

function save() {
  const url = URL.createObjectURL(new Blob([pack(stores)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `last-tanda-${dayKey()}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

async function open({ target }) {
  const [file] = target.files
  if (!file) return
  found.value = file.size < 4e6 ? unpack(await file.text().catch(() => '')) : null
  outcome.value = found.value ? '' : 'bad'
  // So that the same file can be chosen again.
  target.value = ''
}

function use() {
  const next = unite(stores, found.value)
  for (const [name, store] of Object.entries(stores))
    store.$patch((state) => Object.assign(state, next[name]))
  found.value = null
  outcome.value = 'done'
}
</script>

<template>
  <div>
    <h3>{{ $t('settings.copy.label') }}</h3>
    <p class="muted">{{ $t('settings.copy.help') }}</p>

    <div v-if="found" class="found" role="status">
      <strong>{{ contents.title }}</strong>
      <span v-for="line in contents.lines" :key="line">{{ line }}</span>
      <p>{{ $t(found.place ? 'settings.copy.effect' : 'settings.copy.added') }}</p>
      <div class="acts">
        <q-btn unelevated no-caps class="btn-main" :label="$t('settings.copy.use')" @click="use" />
        <q-btn
          flat
          no-caps
          class="btn-quiet"
          :label="$t('settings.cancel')"
          @click="found = null"
        />
      </div>
    </div>
    <div v-else class="acts">
      <q-btn
        flat
        no-caps
        class="btn-line"
        :icon="symRoundedDownload"
        :label="$t('settings.copy.save')"
        @click="save"
      />
      <q-btn
        flat
        no-caps
        class="btn-line"
        :icon="symRoundedFolderOpen"
        :label="$t('settings.copy.open')"
        @click="picker.click()"
      />
    </div>
    <input ref="picker" type="file" accept=".json,application/json" hidden @change="open" />

    <p v-if="outcome === 'bad'" role="alert">{{ $t('settings.copy.bad') }}</p>
    <p v-if="outcome === 'done'" role="status">
      {{ $t('settings.copy.done') }}
      <router-link :to="{ name: 'book' }">{{ $t('map.toBook') }}</router-link>
    </p>
  </div>
</template>

<style scoped lang="scss">
h3 {
  font-size: inherit;
  font-weight: 750;
}
.muted {
  padding: 4px 0 14px;
  font-size: 0.98rem;
}
.found {
  display: grid;
  gap: 4px;
  padding: 18px;
  background: var(--surface);
  p {
    padding: 8px 0 12px;
  }
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
[role='alert'],
.acts + input + [role='status'] {
  padding-top: 12px;
  font-weight: 650;
}
</style>
