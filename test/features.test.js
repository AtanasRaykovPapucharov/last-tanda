import assert from 'node:assert/strict'
import { test } from 'node:test'
import { existsSync, readFileSync } from 'node:fs'
import { door, fingerprint, nowhere, render, siteUrl } from '../scripts/pages.js'
import { LESSONS, TERMS } from '../src/content/lessons/structure.js'
import { SCENES } from '../src/content/story/structure.js'
import { isRoad, LINES, PLACES, retrace, ROADS } from '../src/utils/map.js'
import { buildPlan, dayKey, lastDays, MINUTES } from '../src/utils/plan.js'
import { addressOf, describe, endingId, LANGS, PAGES } from '../src/utils/site.js'
import { pieces, spoken } from '../src/utils/speech.js'

const today = '2026-12-24'
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

test('every scene has one place on the map, and roads only lead down or sideways', () => {
  assert.deepEqual(Object.keys(PLACES).sort(), Object.keys(SCENES).sort())
  for (const { from, to } of LINES)
    assert.ok(PLACES[to].y >= PLACES[from].y, `${from} > ${to} goes up`)
  const spots = Object.values(PLACES)
  for (const a of spots)
    for (const b of spots)
      if (a !== b && a.y === b.y) assert.ok(Math.abs(a.x - b.x) >= 26, `${a.id} and ${b.id}`)
})

test('an old saved game puts its walk on the map', () => {
  const step = (scene) => ({ scene, stats: {}, flags: [], clues: [] })
  const { seen, roads } = retrace({
    ...step('theatre'),
    trail: ['desk', 'reel', 'feet', 'poster'].map(step),
    started: true,
  })
  assert.deepEqual(Object.keys(seen), ['desk', 'reel', 'feet', 'poster', 'theatre'])
  assert.equal(roads.length, 4)
  assert.ok(roads.every(isRoad))
  assert.equal(new Set(ROADS.map((r) => r.key)).size, ROADS.length)
  assert.deepEqual(retrace(step('desk')), { seen: {}, roads: [] })
})

test('the daily practice fills the time with different exercises', () => {
  const all = LESSONS.filter((l) => l.drill).map((l) => l.slug)
  for (const minutes of MINUTES)
    for (const pair of [true, false])
      for (const practised of [[], ['ocho'], all.slice(0, 6), all]) {
        const plan = buildPlan({ practised, minutes, pair, today })
        assert.equal(
          plan.reduce((sum, p) => sum + p.minutes, 0),
          minutes,
        )
        assert.equal(new Set(plan.map((p) => p.slug)).size, plan.length)
        assert.equal(plan[0].why, 'warmup')
        for (const { slug } of plan) {
          const { drill } = LESSONS.find((l) => l.slug === slug)
          assert.ok(drill === 'solo' || (pair && drill === 'pair'), `${slug} pair: ${pair}`)
        }
      }
})

test('the exercise that has waited longest comes back first', () => {
  const practised = ['ocho', 'giro', 'pivote', 'boleo']
  const log = { ocho: '2026-12-23', giro: '2026-12-01', pivote: '2026-12-20', boleo: today }
  const plan = buildPlan({ practised, log, minutes: 10, today })
  assert.deepEqual(
    plan.map((p) => p.why),
    ['warmup', 'review', 'new'],
  )
  assert.equal(plan[1].slug, 'giro')
  // A second session on the same day does not repeat the first.
  const after = { ...log, [plan[0].slug]: today, giro: today, [plan[2].slug]: today }
  const known = [...new Set([...practised, ...plan.map((p) => p.slug)])]
  const second = buildPlan({ practised: known, log: after, today })
  assert.ok(second.every((p) => !plan.some((q) => q.slug === p.slug)))
})

test('the week ends today, also across a new year', () => {
  const week = lastDays(['2026-12-31', '2027-01-02'], '2027-01-02')
  assert.equal(week.length, 7)
  assert.equal(week[0].day, '2026-12-27')
  assert.deepEqual(week.at(-1), { day: '2027-01-02', danced: true })
  assert.equal(week.filter((d) => d.danced).length, 2)
  assert.equal(dayKey(new Date(2026, 0, 5, 0, 10)), '2026-01-05')
})

test('reading aloud drops the marks for the eye and keeps the pieces short', () => {
  assert.equal(spoken('Виж [[ocho|осмицата]] пак.'), 'Виж осмицата пак.')
  assert.equal(spoken('Режисьор | Нора'), 'Режисьор: Нора')
  const text = 'Първо изречение. Второ изречение, малко по-дълго. '.repeat(8)
  const parts = pieces(text, 'bg')
  assert.ok(parts.length > 1 && parts.every((p) => p.length <= 180))
  assert.equal(parts.join(' '), text.trim())
})

test('every address has a title, a description and a picture for sharing', async () => {
  for (const lang of LANGS) {
    const { default: ui } = await import(
      `../src/i18n/${lang === 'bg' ? 'bg-BG' : 'en-US'}/index.js`
    )
    const { default: story } = await import(`../src/content/story/${lang}.js`)
    const { default: lessons } = await import(`../src/content/lessons/${lang}.js`)
    const t = (key) => key.split('.').reduce((o, k) => o[k], ui)
    const titles = PAGES.map((p) => describe(p, { lang, t, story, lessons }))
    for (const { title, description, image } of titles) {
      assert.ok(title && description && !/undefined/.test(title + description), title)
      assert.ok(existsSync(new URL(`../public/${image}`, import.meta.url)), image)
    }
    assert.equal(new Set(titles.map((p) => p.title)).size, PAGES.length)
  }
  assert.equal(Object.keys(TERMS).length, LESSONS.length)
  assert.equal(endingId('zurda'), 'end_zurda')
  assert.equal(endingId('nope'), undefined)
})

test('a page is written with its own head, and full links only when the site is known', () => {
  const shell =
    '<!doctype html><html lang=bg><head><title>x</title><meta name="description" content="y"></head><body class=a><div id="q-app"></div></body></html>'
  const page = PAGES.find((p) => p.slug === 'ocho')
  const local = render(shell, 'en', page, { site: '', base: '/' })
  assert.match(local, /<html lang="en"/)
  assert.match(local, /<title>Ocho: /)
  assert.match(local, /og:image" content="\/share\/lesson-ocho\.jpg"/)
  assert.doesNotMatch(local, /canonical/)
  const live = render(shell, 'bg', page, { site: 'https://tanda.bg', base: '/' })
  assert.match(live, /rel="canonical" href="https:\/\/tanda\.bg\/bg\/lessons\/ocho"/)
  assert.match(live, /hreflang="en" href="https:\/\/tanda\.bg\/en\/lessons\/ocho"/)
  assert.equal(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'a.vercel.app' }), 'https://a.vercel.app')
  assert.equal(siteUrl({ SITE_URL: 'https://b.bg/' }), 'https://b.bg')
  assert.equal(siteUrl({}), '')
})

// As Quasar builds it.
const shell = read('index.html')
  .replace('<!-- quasar:entry-point -->', '<div id="q-app"></div>')
  .replace(/<%= (\w+) %>/g, (_, key) => JSON.parse(read('package.json'))[key] ?? 'x')

test('the bare address has the cover in both languages and a picture for sharing', () => {
  const html = door(shell, { site: 'https://tanda.bg', base: '/tango/' })
  assert.match(html, /<title>Последната танда \/ The Last Tanda<\/title>/)
  assert.match(html, /<div lang="bg"><div class="first first-home">/)
  assert.match(html, /<div lang="en"><div class="first first-home">/)
  assert.match(html, /rel="canonical" href="https:\/\/tanda\.bg\/tango\/"/)
  const image = html.match(/og:image" content="https:\/\/tanda\.bg\/tango\/([^"]+)"/)[1]
  assert.ok(existsSync(new URL(`../public/${image}`, import.meta.url)), image)
  assert.match(nowhere(shell, { base: '/tango/' }), /<noscript>.*href="\/tango\/bg".*\/tango\/en"/)
})

test('before the app arrives, every address can already be read', () => {
  const known = new Set(LANGS.flatMap((l) => PAGES.map((p) => `/${addressOf(l, p)}`)))
  for (const lang of LANGS)
    for (const page of PAGES) {
      const html = render(shell, lang, page, { site: '', base: '/' })
      const name = `${lang} ${page.name} ${page.slug || ''}`
      assert.equal(html.match(/<h1/g)?.length, 1, name)
      const body = html.slice(html.indexOf('<div id="q-app">'))
      assert.doesNotMatch(body, /undefined|\[object|\{\w+\}|\[\[/, name)
      const links = [...body.matchAll(/<a[^>]* href="([^"]+)"/g)].map((m) => m[1])
      assert.ok(links.length >= 5, name)
      for (const link of links) assert.ok(known.has(link), `${name}: ${link}`)
    }
})

test('the security policy lets the script at the top of the page run', () => {
  const { headers } = JSON.parse(read('vercel.json'))
  const policy = headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')
  assert.ok(
    policy.value.includes(`'${fingerprint(read('index.html'))}'`),
    fingerprint(read('index.html')),
  )
})
