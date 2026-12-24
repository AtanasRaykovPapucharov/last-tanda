import { LESSONS } from '../content/lessons/structure.js'

/** Puts together the daily practice. Pure rules, tested in Node. */

export const MINUTES = [5, 10, 15]
const SLOTS = { 5: [2, 3], 10: [2, 4, 4], 15: [3, 4, 4, 4] }
// Every session opens with one of these, in turn.
const WARMUPS = ['cambio-de-peso', 'caminata', 'pausa']

/** The local date, "2026-12-24". A session after midnight belongs to the new day. */
export function dayKey(date = new Date()) {
  const two = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

const dayNumber = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 86400000)

/** The last `count` days, oldest first: [{ day, danced }]. */
export function lastDays(days, today, count = 7) {
  return Array.from({ length: count }, (_, i) => {
    const day = new Date((dayNumber(today) - count + 1 + i) * 86400000).toISOString().slice(0, 10)
    return { day, danced: days.includes(day) }
  })
}

/**
 * A warm-up, then the exercises that have waited longest, then one new lesson.
 * Returns [{ slug, minutes, why: 'warmup' | 'review' | 'new' }].
 */
export function buildPlan({ practised, log = {}, minutes = 10, pair = false, today }) {
  const slots = SLOTS[minutes] || SLOTS[10]
  const pool = LESSONS.filter((l) => l.drill === 'solo' || (pair && l.drill === 'pair')).map(
    (l) => l.slug,
  )
  // Done today goes to the back of the queue, so a second session brings something else.
  const waiting = (slugs) =>
    [...slugs].sort((a, b) => (log[a] || '').localeCompare(log[b] || '') || 0)
  const turn = dayNumber(today) % WARMUPS.length
  const warmup = waiting([...WARMUPS.slice(turn), ...WARMUPS.slice(0, turn)]).sort(
    (a, b) => (log[a] === today) - (log[b] === today),
  )[0]
  const rest = pool.filter((slug) => slug !== warmup)
  const reviews = waiting(rest.filter((slug) => practised.includes(slug)))
  const fresh = rest.filter((slug) => !practised.includes(slug))

  const places = slots.length - 1
  const news = fresh.slice(0, Math.max(1, places - reviews.length))
  const olds = reviews.slice(0, places - news.length)
  return [
    { slug: warmup, why: 'warmup' },
    ...olds.map((slug) => ({ slug, why: 'review' })),
    ...news.map((slug) => ({ slug, why: 'new' })),
  ].map((item, i) => ({ ...item, minutes: slots[i] }))
}
