import { defineStore } from 'pinia'
import { ENDINGS, SCENES } from '@/content/story/structure.js'
import { applyOutcome, freshState, isReadable, meets } from '@/utils/engine.js'
import { useLessonsStore } from './lessons.js'

export const useGameStore = defineStore('game', {
  persist: {
    // Scenes can be renamed between editions. Found endings always survive.
    restore: (saved) =>
      isReadable(saved)
        ? saved
        : { endings: (saved.endings || []).filter((e) => ENDINGS.includes(e)) },
  },
  state: () => ({
    ...freshState(),
    started: false,
    // The curtain is down whenever a new chapter begins.
    curtain: true,
    gained: null,
    // One snapshot per visited scene, so the reader can step back.
    trail: [],
    // Kept between playthroughs.
    endings: [],
  }),
  getters: {
    current: (s) => SCENES[s.scene],
    chapter: (s) => SCENES[s.scene].chapter,
    canStepBack: (s) => s.trail.length > 0,
  },
  actions: {
    allowed(cond) {
      return meets(cond, this, useLessonsStore().practised)
    },
    take(outcome) {
      const from = {
        scene: this.scene,
        stats: { ...this.stats },
        flags: [...this.flags],
        clues: [...this.clues],
        gained: this.gained,
      }
      const { next, gained } = applyOutcome(from, outcome, useLessonsStore().practised)
      const chapterBefore = this.chapter
      this.trail.push(from)
      Object.assign(this, next, { gained })
      this.curtain = this.chapter !== chapterBefore
      if (this.current.ending && !this.endings.includes(this.scene)) this.endings.push(this.scene)
    },
    raiseCurtain() {
      this.started = true
      this.curtain = false
    },
    /** Returns to a scene already on the trail (the last one by default). */
    stepBack(index = this.trail.length - 1) {
      const snapshot = this.trail[index]
      if (!snapshot) return
      Object.assign(this, snapshot, { curtain: false, trail: this.trail.slice(0, index) })
    },
    restart() {
      Object.assign(this, freshState(), { started: false, curtain: true, gained: null, trail: [] })
    },
  },
})
