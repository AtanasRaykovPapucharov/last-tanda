import { defineStore } from 'pinia'

export const useLessonsStore = defineStore('lessons', {
  persist: true,
  state: () => ({ practised: [] }),
  getters: {
    isPractised: (s) => (slug) => s.practised.includes(slug),
  },
  actions: {
    toggle(slug) {
      this.practised = this.practised.includes(slug)
        ? this.practised.filter((s) => s !== slug)
        : [...this.practised, slug]
    },
  },
})
