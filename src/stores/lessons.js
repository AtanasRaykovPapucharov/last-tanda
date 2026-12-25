import { defineStore } from 'pinia'
import { buildPlan, dayKey, lastDays } from '@/utils/plan.js'

export const useLessonsStore = defineStore('lessons', {
  persist: { pick: ['practised', 'log', 'days', 'minutes', 'pair'] },
  state: () => ({
    practised: [],
    // Daily practice: the last day of each exercise, and every day with any practice.
    log: {},
    days: [],
    minutes: 10,
    pair: false,
    today: dayKey(),
    // The session under way: { items, index }. It survives a look at another page.
    session: null,
  }),
  getters: {
    isPractised: (s) => (slug) => s.practised.includes(slug),
    plan: (s) => buildPlan(s),
    /** The last seven days, today included. */
    week: (s) => lastDays(s.days, s.today),
    /** A session has been started and not finished. */
    underWay: (s) => !!s.session && s.session.index < s.session.items.length,
  },
  actions: {
    toggle(slug) {
      this.practised = this.practised.includes(slug)
        ? this.practised.filter((s) => s !== slug)
        : [...this.practised, slug]
    },
    /** An installed app may stay open overnight. */
    wake() {
      this.today = dayKey()
    },
    begin() {
      this.wake()
      this.session = { items: this.plan, index: 0 }
    },
    /** Notes the exercise and moves on to the next one. */
    finish(slug) {
      this.wake()
      this.log[slug] = this.today
      if (!this.practised.includes(slug)) this.practised.push(slug)
      if (!this.days.includes(this.today)) this.days = [...this.days, this.today].slice(-60)
      this.session.index++
    },
    quit() {
      this.session = null
    },
  },
})
