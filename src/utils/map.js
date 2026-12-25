import { SCENES } from '../content/story/structure.js'

/**
 * The map of the book. Every row is one step down the page, and every scene has
 * a place across it, from 0 to 100. The tests check that nothing is left out.
 */
export const ROWS = [
  [['desk', 50]],
  [
    ['gordon', 26],
    ['table', 74],
  ],
  [['reel', 50]],
  [
    ['sign', 26],
    ['feet', 74],
  ],
  [['poster', 50]],
  [
    ['theatre', 34],
    ['end_glass', 82],
  ],
  [['stagedoor', 66]],
  [['quay', 34]],
  [['quaydance', 16]],
  [['lesson', 50]],
  [['walk', 50]],
  [
    ['walkgood', 26],
    ['walkfall', 74],
  ],
  [['mirror', 50]],
  [['photo', 80]],
  [
    ['shown', 24],
    ['silent', 62],
  ],
  [['sunday', 50]],
  [
    ['parcels', 26],
    ['saintdenis', 74],
  ],
  [['cecile', 50]],
  [['trunk', 22]],
  [['offer', 50]],
  [['rehearsal', 28]],
  [['wings', 24]],
  [
    ['applause', 10],
    ['stumble', 40],
  ],
  [['bridge', 24]],
  [['bridgesign', 11]],
  [['phone', 58]],
  [['arrival', 58]],
  [['levi', 28]],
  [['salon', 50]],
  [
    ['milonguero', 20],
    ['waiting', 80],
  ],
  [['coatcheck', 50]],
  [['letter', 22]],
  [['delfina', 50]],
  [
    ['leading', 26],
    ['following', 74],
  ],
  [['tin', 50]],
  [['fax', 50]],
  [
    ['returns', 34],
    ['absent', 74],
  ],
  [['end_legend', 90]],
  [
    ['lasttanda', 28],
    ['lastalone', 66],
  ],
  [
    ['lost', 9],
    ['end_axis', 91],
  ],
  [
    ['end_exchange', 16],
    ['end_credits', 50],
    ['end_camera', 84],
  ],
  [
    ['end_embrace', 32],
    ['end_zurda', 68],
  ],
]

export const PLACES = Object.fromEntries(
  ROWS.flatMap((row, y) => row.map(([id, x]) => [id, { id, x, y }])),
)

export const roadOf = (from, choice, to) => `${from}.${choice}>${to}`

const targets = (outcome) =>
  Array.isArray(outcome.to) ? outcome.to.map((o) => o.to) : [outcome.to]

/** Every road in the book: { from, choice, to, key }. */
export const ROADS = Object.entries(SCENES).flatMap(([from, scene]) =>
  scene.choices.flatMap((c) =>
    [...new Set((c.check ? [c.pass, c.fail] : [c]).flatMap(targets))].map((to) => ({
      from,
      choice: c.id,
      to,
      key: roadOf(from, c.id, to),
    })),
  ),
)
const KEYS = new Set(ROADS.map((r) => r.key))
export const isRoad = (key) => KEYS.has(key)

/** Lines on the map: several choices may share one. */
export const LINES = [...new Set(ROADS.map((r) => `${r.from}>${r.to}`))].map((line) => {
  const [from, to] = line.split('>')
  return { from, to, keys: ROADS.filter((r) => r.from === from && r.to === to).map((r) => r.key) }
})

/** Rebuilds `seen` and `roads` from the steps that a saved game still remembers. */
export function retrace({ trail = [], scene, stats, flags, clues, started }) {
  const steps = [...trail, { scene, stats, flags, clues }]
  if (!started) return { seen: {}, roads: [] }
  return {
    seen: Object.fromEntries(
      steps.map((s) => [
        s.scene,
        { scene: s.scene, stats: s.stats, flags: s.flags, clues: s.clues },
      ]),
    ),
    roads: steps
      .slice(1)
      .map((s, i) => ROADS.find((r) => r.from === steps[i].scene && r.to === s.scene)?.key)
      .filter(Boolean),
  }
}
