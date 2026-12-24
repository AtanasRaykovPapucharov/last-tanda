import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync, readdirSync } from 'node:fs'
import { LESSONS } from '../src/content/lessons/structure.js'
import { SCENES } from '../src/content/story/structure.js'
import { CHORDS, midi, readBar, RHYTHMS } from '../src/utils/score.js'
import { gap, placeLabels, sameSpot } from '../src/utils/steps.js'

const charts = LESSONS.filter((l) => l.diagram.type === 'floor')
const feet = (l) => l.diagram.steps.flatMap((step, i) => step.map((f) => ({ ...f, n: i + 1 })))

test('prints on a step chart never cover each other', () => {
  for (const l of charts) {
    const prints = feet(l)
    prints.forEach((a, i) =>
      prints.slice(i + 1).forEach((b) => {
        // A foot that pivots, or returns to its place, prints on the same spot.
        if (sameSpot(a, b) || (l.diagram.turning && a.f === b.f && a.x === b.x)) return
        assert.ok(
          gap(a, b) > -0.6,
          `${l.slug}: ${a.n}${a.w}${a.f} and ${b.n}${b.w}${b.f}, ${gap(a, b)}`,
        )
      }),
    )
  }
})

test('every print fits on the floor and has a readable number', () => {
  for (const l of charts) {
    const prints = feet(l)
    for (const p of [...prints, ...l.diagram.start])
      assert.ok(p.x > 6 && p.x < 94 && p.y > 8 && p.y < 112, `${l.slug} ${p.x},${p.y}`)
    if (l.diagram.start.length > 1)
      for (const label of placeLabels(prints))
        assert.ok(label.room > 1.6, `${l.slug} ${label.print.n}: ${label.room}`)
  }
})

test('a pair of partners never steps with the same foot of the same person twice in a row', () => {
  for (const slug of ['caminata', 'salida', 'cruzada', 'ocho', 'giro', 'media-luna']) {
    const steps = LESSONS.find((l) => l.slug === slug).diagram.steps
    for (const who of ['L', 'F']) {
      const order = steps.flatMap((s) => s.filter((f) => f.w === who).map((f) => f.f))
      order.slice(1).forEach((f, i) => assert.notEqual(f, order[i], `${slug} ${who} step ${i + 2}`))
    }
  }
})

test('the score is complete: every bar fills its slots with real notes', () => {
  for (const [name, r] of Object.entries(RHYTHMS)) {
    for (const part of ['lead', 'strings']) {
      assert.equal(r[part].length, r.chords.length, `${name} ${part}`)
      r[part].forEach((bar, i) => {
        assert.equal(bar.split(' ').length, r.slots, `${name} ${part} bar ${i + 1}`)
        for (const n of readBar(bar))
          assert.ok(n.note >= 60 && n.note <= 88, `${name} bar ${i + 1}`)
      })
    }
    for (const pattern of [...r.bass, ...r.comp]) assert.equal(pattern.length, r.slots)
  }
})

test('the melody agrees with the harmony on the first beat of a bar', () => {
  for (const [name, r] of Object.entries(RHYTHMS))
    r.chords.forEach((chord, i) => {
      const tones = [...CHORDS[chord].notes, ...CHORDS[chord].bass].map((n) => midi(n) % 12)
      // The flat ninth, F over E7, is the sigh of a minor tango.
      if (chord === 'E7') tones.push(5)
      const first = readBar(r.lead[i]).find((n) => n.slot === 0)
      if (first) assert.ok(tones.includes(first.note % 12), `${name} bar ${i + 1} over ${chord}`)
    })
})

test('every scene has its picture, and no picture is left over', () => {
  const used = new Set(Object.values(SCENES).map((s) => s.art))
  for (const art of used)
    assert.ok(existsSync(new URL(`../src/art/${art}.svg`, import.meta.url)), art)
  const files = readdirSync(new URL('../src/art/', import.meta.url)).map((f) =>
    f.replace('.svg', ''),
  )
  assert.deepEqual(files.sort(), [...used].sort())
})
