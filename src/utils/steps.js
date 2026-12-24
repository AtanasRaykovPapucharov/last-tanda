/** Geometry of the step charts, kept apart from Vue so that it can be tested. */

/** Shoe prints are drawn 24 units long and scaled to fit the floor. */
export const SCALE = 0.7
const HALF = 12 * SCALE - 3.4
const WIDTH = 4 * SCALE

const rad = (deg) => (deg * Math.PI) / 180

/** A print as a line from heel to toe; its thickness is WIDTH on each side. */
function spine(p) {
  const dx = Math.sin(rad(p.rot)) * HALF
  const dy = -Math.cos(rad(p.rot)) * HALF
  return [p.x - dx, p.y - dy, p.x + dx, p.y + dy]
}

function pointToLine(x, y, [x1, y1, x2, y2]) {
  const length = (x2 - x1) ** 2 + (y2 - y1) ** 2
  const t = length
    ? Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length))
    : 0
  return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1))
}

/** Free space between two prints. Negative when they overlap. */
export function gap(a, b) {
  const [p, q] = [spine(a), spine(b)]
  let best = Infinity
  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    best = Math.min(
      best,
      pointToLine(p[0] + (p[2] - p[0]) * t, p[1] + (p[3] - p[1]) * t, q),
      pointToLine(q[0] + (q[2] - q[0]) * t, q[1] + (q[3] - q[1]) * t, p),
    )
  }
  return best - 2 * WIDTH
}

export const sameSpot = (a, b) =>
  a.w === b.w && Math.hypot(a.x - b.x, a.y - b.y) < 1 && Math.abs(a.rot - b.rot) < 1

const AROUND = [
  [1, 0],
  [-1, 0],
  [0.8, -0.8],
  [-0.8, -0.8],
  [0.8, 0.8],
  [-0.8, 0.8],
  [0, -1],
  [0, 1],
]

/** Finds a clear place beside each print for its step number. */
export function placeLabels(prints, floor = { w: 100, h: 120 }) {
  const labels = []
  for (const print of prints) {
    if (labels.some((l) => sameSpot(l.print, print))) continue
    let best = null
    for (const reach of [8, 10, 12.5]) {
      for (const [dx, dy] of AROUND) {
        // Away from the middle of the chart reads best.
        const side = print.x < floor.w / 2 ? -dx : dx
        const x = print.x + side * reach
        const y = print.y + dy * reach
        if (x < 4 || x > floor.w - 4 || y < 5 || y > floor.h - 4) continue
        const toPrints = Math.min(...prints.map((p) => pointToLine(x, y, spine(p)) - WIDTH))
        const toLabels = Math.min(20, ...labels.map((l) => Math.hypot(l.x - x, l.y - y) - 3))
        const room = Math.min(toPrints, toLabels)
        if (room >= 2.6) {
          best = { x, y, room, print }
          break
        }
        if (!best || room > best.room) best = { x, y, room, print }
      }
      if (best?.room >= 2.6) break
    }
    if (best) labels.push(best)
  }
  return labels
}
