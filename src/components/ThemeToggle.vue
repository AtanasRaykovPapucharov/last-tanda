<script setup>
import { symRoundedDarkMode, symRoundedLightMode } from '@quasar/extras/material-symbols-rounded'
import { useSettingsStore } from '@/stores/settings.js'

const settings = useSettingsStore()
</script>

<template>
  <q-btn
    flat
    round
    :icon="settings.isDark ? symRoundedLightMode : symRoundedDarkMode"
    :aria-label="settings.isDark ? $t('theme.toLight') : $t('theme.toDark')"
    @click="settings.toggleTheme()"
  />
</template>
