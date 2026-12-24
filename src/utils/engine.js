import { CLUES, SCENES, START } from '../content/story/structure.js'

/** Pure rules of the book. No Vue here, so the graph can be tested in Node. */

export const freshState = () => ({
  scene: START,
  stats: { axis: 1, embrace: 1, ear: 1 },
  flags: [],
  clues: [],
})

export function meets(cond, state, practised = []) {
  if (!cond) return true
  if (cond.any) return cond.any.some((c) => meets(c, state, practised))
  if (cond.all) return cond.all.every((c) => meets(c, state, practised))
  if (cond.allClues) return CLUES.every((c) => state.clues.includes(c))
  if (cond.flag) return state.flags.includes(cond.flag)
  if (cond.noFlag) return !state.flags.includes(cond.noFlag)
  if (cond.clue) return state.clues.includes(cond.clue)
  if (cond.noClue) return !state.clues.includes(cond.noClue)
  if (cond.lesson) return practised.includes(cond.lesson)
  if (cond.stat) return state.stats[cond.stat[0]] >= cond.stat[1]
  return true
}

const union = (a, b = []) => [...new Set([...a, ...b])]

/** Returns the next state plus what changed, so the page can tell the reader. */
export function applyOutcome(state, outcome, practised = []) {
  const { fx = {}, to } = outcome
  const stats = { ...state.stats }
  const gained = {}
  for (const key of Object.keys(stats)) {
    if (fx[key]) {
      stats[key] = Math.max(0, stats[key] + fx[key])
      gained[key] = fx[key]
    }
  }
  const next = {
    scene: state.scene,
    stats,
    flags: union(state.flags, fx.flags),
    clues: union(state.clues, fx.clues),
  }
  next.scene = Array.isArray(to) ? to.find((r) => meets(r.when, next, practised)).to : to
  const clues = (fx.clues || []).filter((c) => !state.clues.includes(c))
  return { next, gained: { stats: gained, clues } }
}

/** A saved game may come from an older edition of the book. */
export const isReadable = (state) =>
  !!SCENES[state.scene] && (state.trail || []).every((s) => SCENES[s.scene])

/** How forgiving the dances are. The reader picks one in the settings. */
export const RHYTHMS = { easy: 1.5, normal: 1, strict: 0.6 }

/** Tap tolerance in ms: a stronger quality makes the dance more forgiving. */
export const tapWindow = (stat, rhythm = 'normal') =>
  Math.min(230, 140 + stat * 12) * (RHYTHMS[rhythm] || 1)

export function judgeDance(errors, beats, stat, rhythm) {
  const ok = tapWindow(stat, rhythm)
  const hits = errors.filter((e) => e !== null && Math.abs(e) <= ok).length
  return { hits, passed: hits >= Math.ceil(beats * 0.6) }
}

/** Splits "text [[slug|word]] text" into plain and link parts. */
export function parseLinks(text) {
  return text
    .split(/(\[\[[^\]]+\]\])/)
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^\[\[([^|]+)\|([^\]]+)\]\]$/)
      return m ? { slug: m[1], text: m[2] } : { text: part }
    })
}
