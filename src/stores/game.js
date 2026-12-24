import { defineStore } from 'pinia'
import { toRaw } from 'vue'
import { ENDINGS, SCENES } from '@/content/story/structure.js'
import { applyOutcome, freshState, isReadable, meets } from '@/utils/engine.js'
import { isRoad, roadOf, retrace } from '@/utils/map.js'
import { useLessonsStore } from './lessons.js'

export const useGameStore = defineStore('game', {
  persist: {
    // Scenes can be renamed between editions. Found endings always survive.
    restore: (saved) => {
      const kept = {
        endings: (saved.endings || []).filter((e) => ENDINGS.includes(e)),
        roads: (saved.roads || []).filter(isRoad),
        seen: Object.fromEntries(Object.entries(saved.seen || {}).filter(([id]) => SCENES[id])),
      }
      if (!isReadable(saved)) return kept
      // Saves from before the map: what the current walk still remembers goes on it.
      if (!saved.seen) Object.assign(kept, retrace(saved))
      return { ...saved, ...kept }
    },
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
    // For the map: the reader's state on entering each scene, and the choices taken.
    seen: {},
    roads: [],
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
    snapshot() {
      const { scene, stats, flags, clues } = this
      return { scene, stats: { ...stats }, flags: [...flags], clues: [...clues] }
    },
    /** `outcome` is the choice itself or, after a dance, its pass or fail. */
    take(outcome, choice = outcome) {
      const from = { ...this.snapshot(), gained: this.gained }
      const { next, gained } = applyOutcome(from, outcome, useLessonsStore().practised)
      const chapterBefore = this.chapter
      this.trail.push(from)
      Object.assign(this, next, { gained })
      this.curtain = this.chapter !== chapterBefore
      const road = roadOf(from.scene, choice.id, this.scene)
      if (!this.roads.includes(road)) this.roads.push(road)
      this.seen[this.scene] = this.snapshot()
      if (this.current.ending && !this.endings.includes(this.scene)) this.endings.push(this.scene)
    },
    raiseCurtain() {
      this.started = true
      this.curtain = false
      this.seen[this.scene] ??= this.snapshot()
    },
    /** Returns to a scene already on the trail (the last one by default). */
    stepBack(index = this.trail.length - 1) {
      const snapshot = this.trail[index]
      if (!snapshot) return
      Object.assign(this, snapshot, { curtain: false, trail: this.trail.slice(0, index) })
    },
    /** Goes back to a scene from any earlier playthrough, with the qualities of that time. */
    replay(id) {
      const past = this.seen[id]
      if (!past) return
      Object.assign(this, structuredClone(toRaw(past)), {
        started: true,
        curtain: false,
        gained: null,
        trail: [],
      })
    },
    restart() {
      Object.assign(this, freshState(), { started: false, curtain: true, gained: null, trail: [] })
    },
  },
})
