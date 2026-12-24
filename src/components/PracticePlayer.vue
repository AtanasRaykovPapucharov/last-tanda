<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { symRoundedPlayArrow, symRoundedStop } from '@quasar/extras/material-symbols-rounded'
import FootPrint from './FootPrint.vue'
import SettingChoice from './SettingChoice.vue'
import TempoSlider from './TempoSlider.vue'
import { usePractice } from '@/composables/usePractice.js'
import { useSettingsStore } from '@/stores/settings.js'
import { RHYTHMS } from '@/utils/score.js'

/** Music to practise to: a rhythm, a tempo, and two feet that show the beat. */
const { t } = useI18n({ useScope: 'global' })
const settings = useSettingsStore()
const { playing, beat, toggle } = usePractice()

const rhythms = computed(() =>
  Object.keys(RHYTHMS).map((value) => ({ value, label: t(`practice.rhythms.${value}`) })),
)
const side = computed(() => (beat.value === null ? '' : beat.value % 2 ? 'r' : 'l'))
</script>

<template>
  <div class="player">
    <div class="top">
      <q-btn
        unelevated
        no-caps
        class="btn-main"
        :icon="playing ? symRoundedStop : symRoundedPlayArrow"
        :label="playing ? $t('practice.stop') : $t('practice.play')"
        @click="toggle"
      />
      <svg class="feet" viewBox="-17 -15 34 29" aria-hidden="true">
        <g transform="translate(-8 0)" :class="{ on: side === 'l' }"><FootPrint foot="l" /></g>
        <g transform="translate(8 0)" :class="{ on: side === 'r' }"><FootPrint foot="r" /></g>
      </svg>
      <span v-if="beat !== null && beat < 0" class="muted">{{ $t('practice.ready') }}</span>
    </div>
    <SettingChoice v-model="settings.practice" :legend="$t('practice.rhythm')" :options="rhythms" />
    <TempoSlider />
    <p v-if="!settings.sound" class="muted">
      {{ $t('practice.silent') }}
      <router-link :to="{ name: 'settings' }">{{ $t('nav.settings') }}</router-link>
    </p>
  </div>
</template>

<style scoped lang="scss">
.player {
  display: grid;
  gap: 18px;
  margin-top: 16px;
  padding: 18px;
  background: var(--surface);
}
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
}
.feet {
  width: 58px;
  fill: var(--accent);
  g {
    opacity: 0.32;
    transition: opacity 0.12s;
  }
  .on {
    opacity: 1;
    transition: none;
  }
}
</style>
