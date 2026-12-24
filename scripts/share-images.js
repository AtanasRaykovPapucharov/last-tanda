/**
 * Draws the pictures that messengers and social networks show beside a link, into
 * public/share. Run it after changing an illustration, a title or a step chart:
 *
 *   npm run dev                                   (in one terminal)
 *   npm install --no-save playwright-core
 *   node scripts/share-images.js                  (in another; uses your Chrome)
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { TERMS } from '../src/content/lessons/structure.js'
import { SCENES } from '../src/content/story/structure.js'
import { endingId, PAGES } from '../src/utils/site.js'

const site = process.env.DEV_URL || 'http://localhost:9000'
const out = new URL('../public/share/', import.meta.url)
await mkdir(out, { recursive: true })

const browser = await chromium.launch(
  process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' },
)
const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } })

/** Runs in the page: draws one card with the app's own code and returns it as base64. */
async function draw({ lang, title, kicker, brand, art, inks }) {
  const { coloursOf, drawCard, sheet } = await import('/src/utils/card.js')
  const { picture } = await import('/src/utils/pictures.js')
  let svg
  let colours
  if (art) {
    const probe = document.createElement('div')
    probe.dataset.inks = inks
    document.body.append(probe)
    colours = coloursOf(probe)
    svg = sheet(await picture(art), colours)
  } else {
    // A step chart, with its colours written into every shape.
    const chart = document.querySelector('.chart-side svg.chart')
    colours = coloursOf(chart)
    const copy = chart.cloneNode(true)
    const [from, to] = [chart, copy].map((el) => [...el.querySelectorAll('*')])
    from.forEach((el, i) => {
      const css = getComputedStyle(el)
      const keep = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap']
      keep.push('opacity', 'mix-blend-mode', 'transform')
      to[i].removeAttribute('class')
      to[i].style.cssText = keep.map((k) => `${k}:${css.getPropertyValue(k)}`).join(';')
      if (css.transform === 'none') to[i].style.removeProperty('transform')
    })
    // The numbers would come out in another typeface, and the words in one language.
    copy.querySelectorAll('text').forEach((el) => el.remove())
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    copy.setAttribute('preserveAspectRatio', 'xMidYMid slice')
    copy.removeAttribute('class')
    copy.style.isolation = 'isolate'
    svg = new XMLSerializer().serializeToString(copy)
  }
  const blob = await drawCard({
    svg,
    colours,
    title,
    kicker,
    brand,
    lang,
    wide: true,
    type: 'image/jpeg',
  })
  const bytes = new Uint8Array(await blob.arrayBuffer())
  return btoa(bytes.reduce((s, b) => s + String.fromCharCode(b), ''))
}

const save = async (file, card) =>
  writeFile(new URL(file, out), Buffer.from(await page.evaluate(draw, card), 'base64'))

for (const lang of ['bg', 'en']) {
  const { default: ui } = await import(`../src/i18n/${lang === 'bg' ? 'bg-BG' : 'en-US'}/index.js`)
  const { default: story } = await import(`../src/content/story/${lang}.js`)
  const brand = ui.app.title
  await page.goto(`${site}/${lang}`)
  await page.waitForSelector('h1')
  await save(`home-${lang}.jpg`, {
    lang,
    title: brand,
    brand: ui.app.tagline,
    art: 'couple',
    inks: 'stage',
  })
  for (const { slug } of PAGES.filter((p) => p.name === 'ending')) {
    const scene = SCENES[endingId(slug)]
    await save(`ending-${slug}-${lang}.jpg`, {
      lang,
      kicker: ui.ending.short,
      title: story.endings[endingId(slug)],
      brand,
      art: scene.art,
      inks: scene.chapter,
    })
  }
}
// The terms are Spanish in both languages, so one picture serves both.
for (const { slug } of PAGES.filter((p) => p.name === 'lesson')) {
  await page.goto(`${site}/bg/lessons/${slug}`)
  await page.waitForSelector('.chart-side svg.chart')
  await page.waitForTimeout(300)
  await save(`lesson-${slug}.jpg`, { lang: 'es', title: TERMS[slug], brand: 'tango argentino' })
}
await browser.close()
