import { LESSONS } from '../content/lessons/structure.js'
import { CLUES, ENDINGS, SCENES, STATS } from '../content/story/structure.js'
import { isRoad } from './map.js'

/**
 * A copy of the reader's progress in a small file, for another device or just in case.
 * Pure rules, tested in Node; src/components/SavedCopy.vue does the rest.
 */
const APP = 'last-tanda'
const DAYS = 60

/** What goes into the file. The settings stay behind: they belong to the device. */
export function pack({ game, lessons, radio }, now = new Date()) {
  const { scene, stats, flags, clues, started, curtain, trail, endings, seen, roads } = game
  const { practised, log, days } = lessons
  return JSON.stringify({
    app: APP,
    saved: now.toISOString(),
    game: { scene, stats, flags, clues, started, curtain, trail, endings, seen, roads },
    lessons: { practised, log, days },
    favourites: radio.favourites,
  })
}

// A file can come from anywhere, so only what the book knows is let in.
const list = (x) => (Array.isArray(x) ? x : [])
const entries = (x) => (x && typeof x === 'object' ? Object.entries(x) : [])
const words = (x) => list(x).filter((w) => typeof w === 'string')
const points = (x) => (Number.isFinite(x) ? Math.min(99, Math.max(0, Math.round(x))) : 0)
const isDay = (x) => /^\d{4}-\d\d-\d\d$/.test(x)
const isLesson = (slug) => LESSONS.some((l) => l.slug === slug)
const isWeb = (url) => typeof url === 'string' && /^https?:\/\//.test(url)

/** The reader's state on entering a scene, or null for a scene that is not in the book. */
const moment = (s) =>
  Object.hasOwn(SCENES, s?.scene)
    ? {
        scene: s.scene,
        stats: Object.fromEntries(STATS.map((key) => [key, points(s.stats?.[key])])),
        flags: words(s.flags),
        clues: words(s.clues).filter((c) => CLUES.includes(c)),
      }
    : null

const station = (s) => ({
  id: String(s.id),
  name: String(s.name),
  country: String(s.country || ''),
  bitrate: points(s.bitrate / 10) * 10,
  urls: list(s.urls).filter(isWeb),
  home: isWeb(s.home) ? s.home : '',
  ...(s.listed && { listed: true }),
})

/** Reads a file back. Returns null if it is not a copy of this book. */
export function unpack(text) {
  let file
  try {
    file = JSON.parse(text)
  } catch {
    return null
  }
  if (file?.app !== APP || !file.game || !file.lessons) return null
  const { game, lessons } = file
  const now = game.started ? moment(game) : null
  const trail = list(game.trail).map(moment)
  return {
    saved: new Date(Number.isNaN(Date.parse(file.saved)) ? 0 : file.saved),
    // Where the reader stopped; null when the story has not begun.
    place: now && {
      ...now,
      started: true,
      curtain: !!game.curtain,
      gained: null,
      trail: trail.every(Boolean) ? trail : [],
    },
    endings: words(game.endings).filter((id) => ENDINGS.includes(id)),
    roads: words(game.roads).filter(isRoad),
    seen: Object.fromEntries(
      entries(game.seen)
        .map(([id, s]) => [id, moment({ ...s, scene: id })])
        .filter(([, s]) => s),
    ),
    practised: words(lessons.practised).filter(isLesson),
    log: Object.fromEntries(entries(lessons.log).filter(([s, day]) => isLesson(s) && isDay(day))),
    days: words(lessons.days).filter(isDay),
    favourites: list(file.favourites)
      .filter((s) => s?.id && s.name && list(s.urls).some(isWeb))
      .map(station),
  }
}

const both = (a, b) => [...new Set([...a, ...b])]

/**
 * Joins a copy with what is already on this device. The place in the story comes from
 * the copy; endings, map, lessons and stations are added up, so nothing is ever lost.
 */
export function unite({ game, lessons, radio }, copy) {
  const later = (slug) => [lessons.log[slug], copy.log[slug]].filter(Boolean).sort().at(-1)
  return {
    game: {
      ...copy.place,
      endings: both(game.endings, copy.endings),
      roads: both(game.roads, copy.roads),
      seen: { ...game.seen, ...copy.seen },
    },
    lessons: {
      practised: both(lessons.practised, copy.practised),
      log: Object.fromEntries(
        both(Object.keys(lessons.log), Object.keys(copy.log)).map((slug) => [slug, later(slug)]),
      ),
      days: both(lessons.days, copy.days).sort().slice(-DAYS),
    },
    radio: {
      favourites: [
        ...radio.favourites,
        ...copy.favourites.filter((s) => !radio.favourites.some((f) => f.id === s.id)),
      ],
    },
  }
}
