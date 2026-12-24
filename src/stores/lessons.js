import { defineStore } from 'pinia'
import { buildPlan, dayKey } from '@/utils/plan.js'

export const useLessonsStore = defineStore('lessons', {
  persist: { pick: ['practised', 'log', 'days', 'minutes', 'pair'] },
  state: () => ({
    practised: [],
    // Daily practice: the last day of each exercise, and every day with any practice.
    log: {},
    days: [],
    minutes: 10,
    pair: false,
    // The session under way: { items, index }. It survives a look at another page.
    session: null,
  }),
  getters: {
    isPractised: (s) => (slug) => s.practised.includes(slug),
    plan: (s) => buildPlan({ ...s, today: dayKey() }),
  },
  actions: {
    toggle(slug) {
      this.practised = this.practised.includes(slug)
        ? this.practised.filter((s) => s !== slug)
        : [...this.practised, slug]
    },
    begin() {
      this.session = { items: this.plan, index: 0 }
    },
    /** Notes the exercise and moves on. True when that was the last one. */
    finish(slug) {
      const today = dayKey()
      this.log[slug] = today
      if (!this.practised.includes(slug)) this.practised.push(slug)
      if (!this.days.includes(today)) this.days = [...this.days, today].slice(-60)
      this.session.index++
      return this.session.index >= this.session.items.length
    },
    quit() {
      this.session = null
    },
  },
})
