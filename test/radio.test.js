import assert from 'node:assert/strict'
import { test } from 'node:test'
import { STATIONS } from '../src/content/radio.js'
import uiBg from '../src/i18n/bg-BG/index.js'
import { choose } from '../src/utils/directory.js'
import { FACES, INKS, LEADINGS, PAPERS, PICTURES } from '../src/utils/looks.js'

const station = (over) => ({
  stationuuid: over.name,
  tags: 'tango',
  url: 'https://example.org/a',
  hls: 0,
  ...over,
})

test('the directory list keeps only playable tango stations, once each', () => {
  const list = [
    station({ name: 'Good' }),
    station({ name: ' good ' }),
    station({ name: 'Insecure', url: 'http://example.org/b' }),
    station({ name: 'Playlist', hls: 1 }),
    station({ name: 'Fandango FM', tags: 'fandango' }),
    station({ name: 'No stream', url: '' }),
  ]
  assert.deepEqual(
    choose(list, { secure: true, hls: false }).map((s) => s.name),
    ['Good'],
  )
  assert.deepEqual(
    choose(list, { secure: false, hls: true }).map((s) => s.name),
    ['Good', 'Insecure', 'Playlist'],
  )
})

test('a station cannot smuggle a script in as its website', () => {
  const [s] = choose([station({ name: 'X', homepage: 'javascript:alert(1)' })], { secure: true })
  assert.equal(s.home, '')
})

test('built-in stations and design options are all translated', () => {
  for (const s of STATIONS) assert.ok(uiBg.radio.notes[s.id], s.id)
  assert.deepEqual(Object.keys(uiBg.settings.papers), PAPERS)
  assert.deepEqual(Object.keys(uiBg.settings.inks), INKS)
  assert.deepEqual(Object.keys(uiBg.settings.faces), FACES)
  assert.deepEqual(Object.keys(uiBg.settings.pictureSizes), PICTURES)
  assert.equal(uiBg.settings.leadings.length, LEADINGS.length)
})
