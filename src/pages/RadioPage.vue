<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  symRoundedPlayArrow,
  symRoundedStar,
  symRoundedStop,
} from '@quasar/extras/material-symbols-rounded'
import LiveBars from '@/components/LiveBars.vue'
import RadioSet from '@/components/RadioSet.vue'
import { STATIONS } from '@/content/radio.js'
import { useRadioStore } from '@/stores/radio.js'
import { canSetVolume, device } from '@/utils/device.js'

const { t, te, locale } = useI18n({ useScope: 'global' })
const radio = useRadioStore()

const builtIn = new Set(STATIONS.map((s) => s.id))
const index = computed(() =>
  Math.max(
    0,
    radio.stations.findIndex((s) => s.id === radio.current?.id),
  ),
)
const chosen = computed(() => radio.stations[index.value])
const message = computed(() => t(`radio.status.${radio.status}`, { name: chosen.value?.name }))

const countries = computed(() => new Intl.DisplayNames([locale.value], { type: 'region' }))
function detail(s) {
  const parts = []
  try {
    if (s.country) parts.push(countries.value.of(s.country))
  } catch {
    // The directory sometimes holds an unknown country code.
  }
  if (builtIn.has(s.id) && te(`radio.notes.${s.id}`)) parts.push(t(`radio.notes.${s.id}`))
  else if (s.bitrate) parts.push(`${s.bitrate} kbps`)
  return parts.join(', ')
}
const isActive = (s) => radio.isOn && s.id === radio.current?.id
</script>

<template>
  <q-page class="sheet-w radio-page" data-inks="aurora">
    <div class="set">
      <RadioSet :count="radio.stations.length" :index="index" :status="radio.status" />
    </div>

    <header>
      <h1>{{ $t('radio.title') }}</h1>
      <p class="intro">{{ $t('radio.intro') }}</p>
      <div class="desk">
        <q-btn
          unelevated
          no-caps
          class="btn-main"
          :icon="radio.isOn ? symRoundedStop : symRoundedPlayArrow"
          :label="radio.isOn ? $t('radio.stop') : $t('radio.play')"
          @click="radio.toggle()"
        />
        <div v-if="canSetVolume" class="volume">
          <label id="radio-volume">{{ $t('radio.volume') }}</label>
          <q-slider
            :model-value="radio.volume"
            :min="0"
            :max="100"
            aria-labelledby="radio-volume"
            @update:model-value="radio.setVolume($event)"
          />
        </div>
      </div>
      <p class="status" aria-live="polite">{{ device.online ? message : $t('device.offline') }}</p>
    </header>

    <section class="list">
      <h2>{{ $t('radio.stations') }}</h2>
      <ul>
        <li v-for="s in radio.stations" :key="s.id" :class="{ active: s.id === radio.current?.id }">
          <button type="button" class="tune" @click="radio.toggle(s)">
            <span class="sign">
              <LiveBars v-if="isActive(s) && radio.status === 'playing'" />
              <q-icon
                v-else
                :name="isActive(s) ? symRoundedStop : symRoundedPlayArrow"
                size="26px"
              />
            </span>
            <span>
              <strong>{{ s.name }}</strong>
              <span class="muted">{{ detail(s) }}</span>
            </span>
          </button>
          <a v-if="s.home" :href="s.home" target="_blank" rel="noopener noreferrer">{{
            $t('radio.site')
          }}</a>
          <q-btn
            flat
            round
            :icon="symRoundedStar"
            :class="['star', { on: radio.isFavourite(s) }]"
            :aria-pressed="radio.isFavourite(s)"
            :aria-label="$t('radio.favourite', { name: s.name })"
            @click="radio.toggleFavourite(s)"
          />
        </li>
      </ul>

      <div class="more">
        <q-btn
          v-if="radio.search !== 'done'"
          flat
          no-caps
          class="btn-line"
          :loading="radio.search === 'loading'"
          :label="$t('radio.more')"
          @click="radio.findMore()"
        />
        <p v-if="radio.search === 'failed'" role="alert">{{ $t('radio.moreFailed') }}</p>
        <p v-if="radio.search === 'done'" role="status">
          {{ $t('radio.found', { n: radio.found.length }) }}
        </p>
        <p class="muted">{{ $t('radio.about') }}</p>
      </div>
    </section>
  </q-page>
</template>

<style scoped lang="scss">
.radio-page {
  padding-top: clamp(20px, 4vw, 56px);
  padding-bottom: 72px;
}
.set {
  width: min(100%, 290px);
  margin: 0 auto 18px;
}
.intro {
  max-width: 34em;
  padding: 10px 0 20px;
  font-size: 1.16rem;
}
.desk {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 24px;
  align-items: center;
}
.volume {
  max-width: 280px;
  padding-right: 10px;
  label {
    font-size: 1rem;
    color: var(--muted);
  }
}
.status {
  padding-top: 14px;
  font-weight: 650;
}
h2 {
  margin-top: 44px;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--ink);
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 4px;
  border-bottom: 1px solid var(--rule);
  a {
    display: grid;
    align-content: center;
    min-height: 44px;
    padding: 0 8px;
    font-weight: 600;
  }
}
.tune {
  display: grid;
  grid-template-columns: 30px 1fr;
  gap: 14px;
  align-items: center;
  min-height: 70px;
  padding: 10px 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  strong {
    display: block;
    font-size: 1.18rem;
    font-weight: 800;
    line-height: 1.2;
    overflow-wrap: anywhere;
  }
  .muted {
    font-size: 1rem;
  }
  &:hover strong {
    text-decoration: underline;
    text-decoration-thickness: 3px;
    text-decoration-color: var(--accent);
  }
}
.sign {
  display: grid;
  place-items: center;
  color: var(--accent);
}
.star {
  color: var(--muted);
}
.star.on {
  color: var(--accent);
  :deep(svg) {
    /* The filled star: same outline, painted in. */
    paint-order: stroke;
    stroke: currentColor;
    stroke-width: 90px;
    stroke-linejoin: round;
  }
}
.more {
  display: grid;
  justify-items: start;
  gap: 14px;
  max-width: 38em;
  padding-top: 24px;
}
@media (min-width: 1024px) {
  .radio-page {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
    column-gap: 72px;
    align-items: start;
  }
  .set {
    grid-row: 1 / 3;
    width: 100%;
    max-width: 440px;
    position: sticky;
    top: calc(var(--header) + 32px);
  }
  header {
    padding-top: 12px;
  }
}
</style>
