import assert from 'node:assert/strict'
import { test } from 'node:test'
import bg from '../src/content/story/bg.js'
import en from '../src/content/story/en.js'
import lessonsBg from '../src/content/lessons/bg.js'
import lessonsEn from '../src/content/lessons/en.js'
import { LESSONS } from '../src/content/lessons/structure.js'
import { CHAPTERS, CLUES, ENDINGS, SCENES, START } from '../src/content/story/structure.js'
import uiBg from '../src/i18n/bg-BG/index.js'
import uiEn from '../src/i18n/en-US/index.js'
import {
  applyOutcome,
  freshState,
  isReadable,
  judgeDance,
  meets,
  parseLinks,
} from '../src/utils/engine.js'

const ids = Object.keys(SCENES)
const slugs = LESSONS.map((l) => l.slug)
const outcomes = (c) => (c.check ? [c.pass, c.fail] : [c])
const targets = (o) => (Array.isArray(o.to) ? o.to.map((r) => r.to) : [o.to])
const paragraphs = (s) => s.text.map((p) => p.text || p)

for (const [name, text] of Object.entries({ bg, en })) {
  test(`${name}: every scene, choice, clue, chapter and ending has text`, () => {
    assert.deepEqual(Object.keys(text.scenes).sort(), [...ids].sort())
    for (const id of ids) {
      assert.ok(text.scenes[id].title, id)
      assert.deepEqual(
        Object.keys(text.scenes[id].choices || {}).sort(),
        SCENES[id].choices.map((c) => c.id).sort(),
        id,
      )
    }
    assert.deepEqual(Object.keys(text.clues).sort(), [...CLUES].sort())
    assert.deepEqual(Object.keys(text.endings).sort(), [...ENDINGS].sort())
    assert.deepEqual(Object.keys(text.chapters), CHAPTERS)
  })

  test(`${name}: links in the prose lead to real lessons`, () => {
    for (const id of ids)
      for (const p of paragraphs(text.scenes[id]))
        for (const part of parseLinks(p))
          if (part.slug) assert.ok(slugs.includes(part.slug), `${id}: ${part.slug}`)
  })
}

test('both languages have the same paragraphs, conditions and links', () => {
  for (const id of ids) {
    const shape = (s) =>
      s.text.map((p) => [
        p.when || null,
        parseLinks(p.text || p)
          .filter((x) => x.slug)
          .map((x) => x.slug),
      ])
    assert.deepEqual(shape(bg.scenes[id]), shape(en.scenes[id]), id)
  }
})

test('interface messages have the same keys in both languages', () => {
  const keys = (o, path = '') =>
    Object.entries(o).flatMap(([k, v]) =>
      typeof v === 'object' ? keys(v, `${path}${k}.`) : `${path}${k}`,
    )
  assert.deepEqual(keys(uiBg), keys(uiEn))
})

test('every lesson is translated', () => {
  const shape = (l) => [Object.keys(l), l.keys.length]
  assert.deepEqual(Object.keys(lessonsBg).sort(), [...slugs].sort())
  for (const s of slugs) assert.deepEqual(shape(lessonsBg[s]), shape(lessonsEn[s]), s)
})

test('every link in the graph exists and every scene can be reached', () => {
  const seen = new Set([START])
  const queue = [START]
  while (queue.length) {
    const scene = SCENES[queue.pop()]
    for (const c of scene.choices)
      for (const o of outcomes(c))
        for (const to of targets(o)) {
          assert.ok(SCENES[to], `missing scene ${to}`)
          if (!seen.has(to)) {
            seen.add(to)
            queue.push(to)
          }
        }
  }
  assert.deepEqual([...seen].sort(), [...ids].sort())
})

test('there are no dead ends: some choice is always open, even with no lessons practised', () => {
  for (const id of ids) {
    if (SCENES[id].ending) continue
    assert.ok(
      SCENES[id].choices.some((c) => !c.when && !c.needs),
      `${id} may lock the reader in`,
    )
  }
})

test('random playthroughs always finish, and every ending happens', () => {
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const found = {}
  for (let run = 0; run < 60000; run++) {
    const practised = random() < 0.5 ? slugs : []
    let state = freshState()
    let steps = 0
    while (!SCENES[state.scene].ending) {
      const open = SCENES[state.scene].choices.filter(
        (c) => meets(c.when, state, practised) && meets(c.needs, state, practised),
      )
      const choice = open[Math.floor(random() * open.length)]
      const outcome = choice.check ? (random() < 0.5 ? choice.pass : choice.fail) : choice
      state = applyOutcome(state, outcome, practised).next
      assert.ok(++steps < 60, 'endless loop')
    }
    found[state.scene] = (found[state.scene] || 0) + 1
  }
  assert.deepEqual(Object.keys(found).sort(), [...ENDINGS].sort())
})

test('a dance is judged by its hits', () => {
  assert.equal(judgeDance([0, 20, -50, null, 400], 5, 1).hits, 3)
  assert.equal(judgeDance([0, 20, -50, null, 400], 5, 1).passed, true)
  assert.equal(judgeDance([0, null, null, null, null], 5, 9).passed, false)
})

test('the hidden ending needs all nine clues', () => {
  const state = { ...freshState(), clues: CLUES.slice(1) }
  assert.equal(meets({ allClues: true }, state), false)
  assert.equal(meets({ allClues: true }, { ...state, clues: CLUES }), true)
})

test('a save from an older edition is recognised', () => {
  assert.equal(isReadable({ ...freshState(), trail: [{ scene: START }] }), true)
  assert.equal(isReadable({ scene: 'no-such-scene', trail: [] }), false)
  assert.equal(isReadable({ ...freshState(), trail: [{ scene: 'gone' }] }), false)
})

test('a forgiving rhythm accepts what a strict one refuses', () => {
  const errors = [180, -180, 180, -180]
  assert.equal(judgeDance(errors, 4, 1, 'easy').passed, true)
  assert.equal(judgeDance(errors, 4, 1, 'strict').passed, false)
})
