import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pack, unite, unpack } from '../src/utils/backup.js'
import { freshState } from '../src/utils/engine.js'

const stats = { axis: 3, embrace: 2, ear: 1 }
const step = (scene) => ({ scene, stats, flags: ['can'], clues: ['sign'] })
const station = { id: 'x', name: 'Tango X', country: 'AR', urls: ['https://x.org/a'], home: '' }
const device = (over = {}) => ({
  game: {
    ...freshState(),
    started: false,
    curtain: true,
    trail: [],
    endings: [],
    seen: {},
    roads: [],
    ...over.game,
  },
  lessons: { practised: [], log: {}, days: [], ...over.lessons },
  radio: { favourites: [], ...over.radio },
})
const phone = device({
  game: {
    ...step('walk'),
    started: true,
    curtain: false,
    gained: { stats: { ear: 1 }, clues: [] },
    trail: [step('desk'), step('reel')],
    endings: ['end_glass'],
    seen: { desk: step('desk'), reel: step('reel') },
    roads: ['desk.parcel>reel'],
  },
  lessons: { practised: ['ocho'], log: { ocho: '2026-12-20' }, days: ['2026-12-20'] },
  radio: { favourites: [station] },
})

test('a copy brings everything over to an empty device', () => {
  const copy = unpack(pack(phone, new Date('2026-12-24T19:10:00Z')))
  assert.equal(copy.saved.toISOString(), '2026-12-24T19:10:00.000Z')
  const { game, lessons, radio } = unite(device(), copy)
  assert.deepEqual(game, { ...phone.game, gained: null })
  assert.deepEqual(lessons, phone.lessons)
  assert.equal(radio.favourites[0].urls[0], station.urls[0])
})

test('a copy never takes away what is already on the device', () => {
  const laptop = device({
    game: {
      ...step('phone'),
      started: true,
      endings: ['end_axis', 'end_glass'],
      seen: { phone: step('phone') },
    },
    lessons: {
      practised: ['giro', 'ocho'],
      log: { giro: '2026-12-22', ocho: '2026-12-23' },
      days: ['2026-12-22', '2026-12-23'],
    },
    radio: { favourites: [{ ...station, name: 'Mine' }] },
  })
  const { game, lessons, radio } = unite(laptop, unpack(pack(phone)))
  assert.equal(game.scene, 'walk')
  assert.deepEqual(game.endings, ['end_axis', 'end_glass'])
  assert.deepEqual(Object.keys(game.seen), ['phone', 'desk', 'reel'])
  assert.deepEqual(lessons.practised, ['giro', 'ocho'])
  assert.equal(lessons.log.ocho, '2026-12-23')
  assert.deepEqual(lessons.days, ['2026-12-20', '2026-12-22', '2026-12-23'])
  assert.deepEqual(
    radio.favourites.map((s) => s.name),
    ['Mine'],
  )
})

test('a copy without a started story leaves the place in the book alone', () => {
  const { game } = unite(phone, unpack(pack(device())))
  assert.ok(!('scene' in game) && !('trail' in game))
  assert.deepEqual(game.endings, ['end_glass'])
})

test('foreign and damaged files are refused or cleaned', () => {
  for (const text of [
    '',
    'null',
    '[]',
    '{}',
    '{"app":"other","game":{},"lessons":{}}',
    '{"app":"last-tanda"}',
  ])
    assert.equal(unpack(text), null, text)
  const wild = {
    app: 'last-tanda',
    saved: 'yesterday',
    game: {
      ...step('walk'),
      started: true,
      stats: { axis: 1e9, embrace: 'x', luck: 5 },
      flags: 'can',
      clues: ['sign', 'nothing', 7],
      trail: [step('desk'), step('constructor')],
      endings: ['end_glass', 'end_everything', null],
      seen: { desk: null, walk: 3, __proto__x: step('desk'), nowhere: step('nowhere') },
      roads: ['desk.parcel>reel', 'desk.parcel>moon'],
    },
    lessons: {
      practised: ['ocho', 'moonwalk'],
      log: { ocho: 'soon', giro: '2026-12-01' },
      days: [5, '2026-12-01'],
    },
    favourites: [
      { id: 'a', name: 'Bad', urls: ['javascript:alert(1)'] },
      { id: 'b', name: 'Good', urls: ['https://b.org'], home: 'javascript:alert(1)' },
      null,
    ],
  }
  const copy = unpack(JSON.stringify(wild))
  assert.equal(copy.saved.getTime(), 0)
  assert.deepEqual(copy.place.stats, { axis: 99, embrace: 0, ear: 0 })
  assert.deepEqual([copy.place.flags, copy.place.clues, copy.place.trail], [[], ['sign'], []])
  assert.deepEqual([copy.endings, copy.roads], [['end_glass'], ['desk.parcel>reel']])
  assert.deepEqual(Object.keys(copy.seen), ['desk', 'walk'])
  assert.deepEqual(
    [copy.practised, copy.log, copy.days],
    [['ocho'], { giro: '2026-12-01' }, ['2026-12-01']],
  )
  assert.deepEqual(
    copy.favourites.map((s) => [s.name, s.home]),
    [['Good', '']],
  )
  // A scene that is gone from the book does not bring the reader to a blank page.
  assert.equal(
    unpack(JSON.stringify({ ...wild, game: { ...wild.game, scene: 'gone' } })).place,
    null,
  )
})
