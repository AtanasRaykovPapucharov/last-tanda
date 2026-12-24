/**
 * Lessons: order, level, diagram and videos. Texts are in ./bg.js and ./en.js.
 *
 * Floor diagrams use a 100 x 120 floor, seen from above. `rot` is the direction
 * the toes point, clockwise from "up". Each step lists the feet that land on
 * that beat: w = 'L' (leader) or 'F' (follower), f = 'l' or 'r'.
 *
 * Videos were chosen in the reference project quasar-app-tango.
 */

const rad = (deg) => (deg * Math.PI) / 180

/** Follower's foot on a circle around the leader. angle 0 = in front of the leader. */
const orbit = (f, angle, turn, r = 31) => {
  const a = rad(angle)
  return { w: 'F', f, x: 50 - Math.sin(a) * r, y: 60 - Math.cos(a) * r, rot: 180 - angle + turn }
}

const L = (f, x, y, rot = 0) => ({ w: 'L', f, x, y, rot })
const F = (f, x, y, rot = 180) => ({ w: 'F', f, x, y, rot })

const standing = [L('l', 45, 77), L('r', 55, 77), F('r', 45, 51), F('l', 55, 51)]

export const LEVELS = ['basic', 'middle', 'advanced', 'codes']

export const LESSONS = [
  {
    slug: 'abrazo',
    level: 'basic',
    diagram: { type: 'embrace' },
    videos: ['emd2WDidlbc'],
  },
  {
    slug: 'cambio-de-peso',
    level: 'basic',
    diagram: {
      type: 'floor',
      start: standing,
      steps: [
        [L('l', 45, 77), F('r', 45, 51)],
        [L('r', 55, 77), F('l', 55, 51)],
        [L('l', 45, 77), F('r', 45, 51)],
        [L('r', 55, 77), F('l', 55, 51)],
      ],
    },
    videos: ['OH_s0SShOg8'],
  },
  {
    slug: 'caminata',
    level: 'basic',
    diagram: {
      type: 'floor',
      // Stride and distance are equal, so the leader steps where the follower has just been.
      start: [L('l', 45, 109), L('r', 55, 109), F('r', 45, 91), F('l', 55, 91)],
      steps: [
        [L('l', 45, 91), F('r', 45, 73)],
        [L('r', 55, 73), F('l', 55, 55)],
        [L('l', 45, 55), F('r', 45, 37)],
        [L('r', 55, 37), F('l', 55, 19)],
      ],
    },
    videos: ['SEt8wHQjWZk', 'jqrLD8zs7R4'],
  },
  {
    slug: 'pausa',
    level: 'basic',
    diagram: {
      type: 'floor',
      start: [L('l', 45, 105), L('r', 55, 105), F('r', 45, 87), F('l', 55, 87)],
      steps: [
        [L('l', 45, 87), F('r', 45, 69)],
        [L('r', 55, 69), F('l', 55, 51)],
        // Two beats of music without a step.
        [],
        [],
        [L('l', 45, 51), F('r', 45, 33)],
      ],
    },
    videos: ['FyuvHEA3i74'],
  },
  {
    slug: 'salida',
    level: 'basic',
    diagram: {
      type: 'floor',
      start: [L('l', 62, 98), L('r', 72, 98), F('r', 62, 78), F('l', 72, 78)],
      steps: [
        [L('l', 34, 98), F('r', 34, 78)],
        [L('r', 45, 80), F('l', 54, 59)],
        [L('l', 33, 58), F('r', 44, 38)],
      ],
    },
    videos: ['ty77oMI-kIY'],
  },
  {
    slug: 'cruzada',
    level: 'basic',
    diagram: {
      type: 'floor',
      start: [L('l', 66, 107), L('r', 76, 107), F('r', 66, 88), F('l', 76, 88)],
      steps: [
        [L('l', 37, 107), F('r', 37, 88)],
        [L('r', 48, 89), F('l', 58, 70)],
        [L('l', 32, 69), F('r', 51, 50)],
        // The left foot crosses in front of the right, on the leader's side.
        [L('r', 41.5, 69), F('l', 42.5, 48.5, 168)],
      ],
    },
    videos: ['wvewX55VADs'],
  },

  {
    slug: 'pivote',
    level: 'middle',
    diagram: {
      type: 'floor',
      // One foot, turning on the ball. Only the current direction is inked.
      turning: true,
      start: [F('r', 50, 60, 270)],
      steps: [
        [F('r', 50, 60, 225)],
        [F('r', 50, 60, 180)],
        [F('r', 50, 60, 135)],
        [F('r', 50, 60, 90)],
      ],
      paths: [{ w: 'F', d: 'M27 60A23 23 0 0 0 73 60', tip: 'M68.5 64.5L73 59 77 65' }],
    },
    videos: ['E50d5qFvzOI', 'LcadAJo9m90'],
  },
  {
    slug: 'ocho',
    level: 'middle',
    diagram: {
      type: 'floor',
      start: [L('l', 45, 98), L('r', 55, 98), F('r', 45, 66), F('l', 55, 66)],
      steps: [
        [F('r', 73, 55, 105)],
        [F('l', 27, 55, 255)],
        [F('r', 73, 35, 105)],
        [F('l', 27, 35, 255)],
      ],
      paths: [
        {
          w: 'F',
          d: 'M50 58C62 68 88 66 86 53 84 42 62 44 50 45 38 46 14 48 14 34 14 22 38 22 50 34',
        },
      ],
    },
    videos: ['y_87AEw7sXs', 'EVcn8N-YxtI', 'uE6_kwnfDCQ'],
  },
  {
    slug: 'media-luna',
    level: 'middle',
    diagram: {
      type: 'floor',
      start: [L('l', 45, 62), L('r', 55, 62), F('r', 52, 25), F('l', 62, 25)],
      steps: [[orbit('l', 26, 80)], [orbit('r', 68, 0)], [orbit('l', 110, -80)]],
      paths: [{ w: 'F', d: 'M57 15A45 45 0 0 0 11 84', tip: 'M7 78L11.5 85 13.5 77' }],
    },
    videos: ['fppnCJuw5cY'],
  },
  {
    slug: 'sacada',
    level: 'middle',
    diagram: {
      type: 'floor',
      start: [L('l', 42, 104), L('r', 52, 104), F('r', 34, 62), F('l', 44, 62)],
      steps: [
        [F('l', 76, 62, 172)],
        // The leader steps into the space the follower is leaving.
        [L('r', 55, 66, 14)],
        [F('r', 84, 44, 225)],
        [L('l', 47, 45, 26)],
      ],
      paths: [{ w: 'L', d: 'M54 92C56 86 56 82 55.5 78', tip: 'M52.5 81L55.4 76.5 58.6 81' }],
    },
    videos: ['zsiG6syustM', 'rSB6Uw31F30'],
  },
  {
    slug: 'giro',
    level: 'middle',
    diagram: {
      type: 'floor',
      start: [L('l', 45, 62), L('r', 55, 62)],
      steps: [
        [orbit('l', 0, 80)],
        [orbit('r', 58, 0)],
        [orbit('l', 118, -80)],
        [orbit('r', 180, 0)],
        [orbit('l', 238, 80)],
        [orbit('r', 298, 0)],
      ],
      paths: [{ w: 'F', d: 'M56 16A45 45 0 1 0 92 45', tip: 'M95.5 51L91.5 43.5 88 50.5' }],
    },
    videos: ['bnkO0slLSyw'],
  },

  {
    slug: 'boleo',
    level: 'advanced',
    diagram: {
      type: 'floor',
      start: [L('l', 45, 98), L('r', 55, 98), F('l', 54, 62, 180)],
      steps: [
        [F('l', 54, 62, 150)],
        [F('r', 80, 34, 50)],
        [F('l', 54, 62, 205)],
        [F('r', 34, 46, 190)],
      ],
      paths: [{ w: 'F', d: 'M46 52C46 30 64 16 80 22 94 28 84 46 62 42 52 40 46 36 40 40' }],
      turning: true,
    },
    videos: ['xOYbtIQ2tSA'],
  },
  {
    slug: 'gancho',
    level: 'advanced',
    diagram: {
      type: 'floor',
      start: [L('l', 34, 90, 10), F('r', 64, 40, 190)],
      steps: [
        [L('r', 52, 66, 24)],
        [F('l', 76, 62, 200)],
        // The hook: in behind the leader's leg and out by the same path.
        [F('l', 41, 76, 100)],
        [F('l', 80, 36, 190)],
      ],
      paths: [{ w: 'F', d: 'M76 72C74 88 54 92 44 85 36 79 38 70 46 70' }],
    },
    videos: ['zB_3pDRI-FU'],
  },
  {
    slug: 'volcada',
    level: 'advanced',
    diagram: { type: 'axis', lean: 'in' },
    videos: ['76-r6RiGufQ'],
  },
  {
    slug: 'colgada',
    level: 'advanced',
    diagram: { type: 'axis', lean: 'out' },
    videos: ['0rWh4Z9mVHQ'],
  },
  {
    slug: 'intercambio',
    level: 'advanced',
    diagram: { type: 'embrace', swap: true },
    videos: [],
  },

  { slug: 'cabeceo', level: 'codes', diagram: { type: 'cabeceo' }, videos: [] },
  { slug: 'ronda', level: 'codes', diagram: { type: 'ronda' }, videos: [] },
  { slug: 'tanda', level: 'codes', diagram: { type: 'tanda' }, videos: [] },
]

export const findLesson = (slug) => LESSONS.find((l) => l.slug === slug)
