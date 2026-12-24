import { defineStore } from 'pinia'

const matches = (query) => typeof window !== 'undefined' && window.matchMedia?.(query).matches

/** How the book looks and behaves, apart from language and mode. */
const defaults = () => ({
  // Look
  paper: 'fog',
  ink: 'chapters',
  face: 'serif',
  pictures: 'large',
  // Reading
  textSize: 1,
  leading: 1,
  paragraphs: 'indent',
  showStats: true,
  motion: true,
  awake: false,
  // Reading aloud: speed, one chosen voice per language, and every scene by itself.
  voiceRate: 'normal',
  voices: { bg: '', en: '' },
  readScenes: false,
  // Dance and sound. `rhythm` is how strict the game is, `practice` which music plays.
  practice: 'tango',
  tempo: 54,
  rhythm: 'normal',
  skipDances: false,
  sound: true,
  volume: 70,
  vibrate: true,
})

export const useSettingsStore = defineStore('settings', {
  persist: true,
  state: () => ({
    locale: 'bg',
    // Two modes only. The system preference decides just the first visit.
    theme: matches('(prefers-color-scheme: dark)') ? 'dark' : 'light',
    ...defaults(),
  }),
  getters: {
    isDark: (s) => s.theme === 'dark',
  },
  actions: {
    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark'
    },
    /** True when animations should be left out. */
    isStill() {
      return !this.motion || matches('(prefers-reduced-motion: reduce)')
    },
    reset() {
      this.$patch(defaults())
    },
  },
})
