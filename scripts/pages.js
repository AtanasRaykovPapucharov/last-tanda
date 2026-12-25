import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import uiBg from '../src/i18n/bg-BG/index.js'
import uiEn from '../src/i18n/en-US/index.js'
import lessonsBg from '../src/content/lessons/bg.js'
import lessonsEn from '../src/content/lessons/en.js'
import storyBg from '../src/content/story/bg.js'
import storyEn from '../src/content/story/en.js'
import { TERMS } from '../src/content/lessons/structure.js'
import { ENDINGS, SCENES } from '../src/content/story/structure.js'
import { addressOf, describe, endingId, LANGS, PAGES } from '../src/utils/site.js'

/** Looks up an interface text and fills in its {names}, as vue-i18n does in the app. */
const lookUp =
  (ui) =>
  (key, values = {}) =>
    key
      .split('.')
      .reduce((o, k) => o[k], ui)
      .replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '')
const texts = {
  bg: { lang: 'bg', t: lookUp(uiBg), lessons: lessonsBg, story: storyBg },
  en: { lang: 'en', t: lookUp(uiEn), lessons: lessonsEn, story: storyEn },
}

const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

/** The public address: SITE_URL, or the production domain that Vercel announces. */
export function siteUrl(env = process.env) {
  const url =
    env.SITE_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL && `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
    ''
  return url.replace(/\/+$/, '')
}

/** The drawing that opens a page, if it has one. */
const artOf = (page) =>
  ({ home: 'couple', ending: SCENES[endingId(page.slug)]?.art })[page.name] ?? null

/** A drawing in the same frame as in src/components/SceneArt.vue. */
function draw(name, id) {
  const svg = readFileSync(new URL(`../src/art/${name}.svg`, import.meta.url), 'utf8')
  const lines = svg.replace(/^[^>]*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  const dots = (ink, turn) =>
    `<pattern id="${ink}-${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><circle cx="7" cy="7" r="3.6" fill="var(--ink-${ink})"/></pattern>`
  return `<svg class="art first-pic" data-art="${name}" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" style="--dots-a:url(#a-${id});--dots-b:url(#b-${id})" aria-hidden="true"><defs>${dots('a', 30)}${dots('b', 60)}</defs>${lines}</svg>`
}

const TABS = ['book', 'lessons', 'radio', 'journal']

/**
 * The page before the app: what a reader sees while the app is on its way, a crawler
 * instead of it, and everybody if it never arrives. The headings stand where the app
 * will put them, see src/css/first.scss.
 */
function first(page, { lang, t, lessons, story }, meta, href) {
  const to = (name) =>
    href(
      lang,
      PAGES.find((p) => p.name === name),
    )
  const link = (url, label, name) =>
    `<a${name ? ` class="${name}"` : ''} href="${url}">${escape(label)}</a>`
  const say = (text, name) => `<p${name ? ` class="${name}"` : ''}>${escape(text)}</p>`
  const head = (text) => `<h1>${escape(text)}</h1>`
  const art = artOf(page)
  const picture = art ? draw(art, lang) : '<div class="first-pic"></div>'
  const acts = `<div class="first-acts">${link(to('book'), t('home.start'), 'main')}${link(to('lessons'), t('home.lessons'), 'line')}</div>`
  const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`

  const views = {
    home: () => `${head(t('app.title'))}${picture}${say(t('home.lead'), 'lead')}${acts}`,
    // The curtain or the scene where the reader stopped: only the app knows which.
    book: () => `<noscript>${head(t('nav.book'))}${say(meta.description)}</noscript>`,
    lessons: () =>
      head(t('lessons.title')) +
      say(t('lessons.intro'), 'intro') +
      list(
        PAGES.filter((p) => p.name === 'lesson').map((p) =>
          link(href(lang, p), `${TERMS[p.slug]}: ${lessons[p.slug].name}`),
        ),
      ),
    lesson: () => {
      const l = lessons[page.slug]
      return `${link(to('lessons'), t('lessons.all'), 'up')}<h1 lang="es">${TERMS[page.slug]}</h1>${say(l.name, 'sub')}<div class="first-main">${picture}<div>${say(l.what, 'what')}${list(l.keys.map(escape))}${[l.leader, l.follower, l.mistake, l.practice].map((x) => say(x)).join('')}</div></div>`
    },
    radio: () =>
      `<div class="first-main">${picture}<div>${head(t('radio.title'))}${say(t('radio.intro'), 'intro')}</div></div>`,
    practice: () =>
      link(to('lessons'), t('lessons.all'), 'up') +
      head(t('workout.title')) +
      say(t('workout.intro'), 'intro'),
    ending: () => {
      const id = endingId(page.slug)
      const n = t('book.ending', { n: ENDINGS.indexOf(id) + 1, total: ENDINGS.length })
      return `${picture}<div class="words">${say(t('ending.seen'))}${head(story.endings[id])}${say(n, 'muted')}${say(t('ending.invite'), 'invite')}${acts}</div>`
    },
    journal: () => head(t('journal.title')),
    map: () => link(to('journal'), t('nav.journal'), 'up') + head(t('map.title')),
    settings: () => head(t('settings.title')),
  }
  const chapter = page.name === 'home' ? 'stage' : SCENES[endingId(page.slug)]?.chapter
  const inks = chapter ? ` data-inks="${chapter}"` : ''
  return `<div class="first first-${page.name}"><header><div class="sheet-w">${link(to('home'), t('app.title'), 'brand')}<nav>${TABS.map((n) => link(to(n), t(`nav.${n}`))).join('')}</nav></div></header><main${inks}>${views[page.name]()}</main></div>`
}

const VIEWS = {
  home: ['HomePage', 'lessons'],
  book: ['BookPage', 'story', 'lessons'],
  lessons: ['LessonsPage', 'lessons'],
  lesson: ['LessonPage', 'lessons'],
  radio: ['RadioPage'],
  practice: ['PracticePage', 'lessons'],
  ending: ['EndingPage', 'story'],
  journal: ['JournalPage', 'story'],
  map: ['MapPage', 'story', 'lessons'],
  settings: ['SettingsPage', 'story'],
}

/**
 * Tags for the files a page needs, so the browser asks for all of them at once
 * instead of finding them one after another. Without a page: what every page needs.
 */
export function preload(manifest, page, lang, base, art = page && artOf(page)) {
  const [view, ...parts] = page ? VIEWS[page.name] : []
  const files = new Set()
  const styles = new Set()
  const walk = (key) => {
    const chunk = manifest[key]
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.css?.forEach((file) => styles.add(file))
    chunk.imports?.forEach(walk)
  }
  for (const boot of ['i18n', 'theme', 'first']) walk(`src/boot/${boot}.js`)
  walk('src/layouts/MainLayout.vue')
  if (view) walk(`src/pages/${view}.vue`)
  for (const part of parts) walk(`src/content/${part}/${lang}.js`)
  if (art) walk(`src/art/${art}.svg?raw`)
  return [
    ...[...files].map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}">`),
    // Only fetched here; the first paint needs nothing but the main stylesheet.
    ...[...styles].map((f) => `<link rel="preload" as="style" crossorigin href="${base}${f}">`),
  ].join('')
}

// Where the app will be mounted.
const EMPTY = /<div id="?q-app"?><\/div>/
const DESCRIPTION = /<meta name="?description"? content="([^"]*)"\s*\/?>/

const linkTo =
  ({ site, base }) =>
  (lang, page) =>
    `${site}${base}${addressOf(lang, page)}`

/** Puts a head and a body into the built index.html. `url` is the address of the page. */
function fill(shell, { lang, page, meta, url, body, extra = '' }, place) {
  const { site, base } = place
  const href = linkTo(place)
  const tags = [
    `<meta property="og:type" content="${page.name === 'lesson' ? 'article' : 'website'}">`,
    `<meta property="og:title" content="${escape(meta.title)}">`,
    `<meta property="og:description" content="${escape(meta.description)}">`,
    `<meta property="og:image" content="${site}${base}${meta.image}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:locale" content="${lang === 'bg' ? 'bg_BG' : 'en_GB'}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    page.own ? '<meta name="robots" content="noindex">' : '',
  ]
  // These need a full address, so they are left out until the site has one.
  if (site) {
    tags.push(`<meta property="og:url" content="${url}">`, `<link rel="canonical" href="${url}">`)
    for (const l of LANGS)
      tags.push(`<link rel="alternate" hreflang="${l}" href="${href(l, page)}">`)
    tags.push(
      `<link rel="alternate" hreflang="x-default" href="${page.name === 'home' ? `${site}${base}` : href('bg', page)}">`,
    )
  }
  return shell
    .replace(/<html lang="?[a-z]+"?/, `<html lang="${lang}"`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(meta.title)}</title>`)
    .replace(
      DESCRIPTION,
      () => `<meta name="description" content="${escape(meta.description)}">${tags.join('')}`,
    )
    .replace('</head>', () => `${extra}</head>`)
    .replace(EMPTY, () => `<div id="q-app">${body}</div>`)
}
/** One page in one language. */
export function render(shell, lang, page, { extra, ...place }) {
  const meta = describe(page, texts[lang])
  const href = linkTo(place)
  const body = first(page, texts[lang], meta, href)
  return fill(shell, { lang, page, meta, url: href(lang, page), body, extra }, place)
}

/**
 * The bare address of the site. Which language the visitor reads is known only in the
 * browser, so the cover waits here in both, and the script at the top shows one of them.
 */
export function door(shell, { extra, ...place }) {
  const page = PAGES.find((p) => p.name === 'home')
  const covers = LANGS.map((l) => ({ l, meta: describe(page, texts[l]) }))
  const body = covers
    .map(({ l, meta }) => `<div lang="${l}">${first(page, texts[l], meta, linkTo(place))}</div>`)
    .join('')
  const meta = {
    title: LANGS.map((l) => texts[l].t('app.title')).join(' / '),
    // From package.json, where it is written in both languages.
    description: shell.match(DESCRIPTION)[1],
    image: covers[0].meta.image,
  }
  const url = `${place.site}${place.base}`
  return fill(
    shell,
    { lang: 'bg', page, meta, url, body: `<div class="first-door">${body}</div>`, extra },
    place,
  )
}

/** Static hosts serve this for unknown addresses, and the app shows its own message. */
export function nowhere(shell, { base }) {
  const ways = LANGS.map((l) => {
    const { t } = texts[l]
    return `<p lang="${l}">${t('notFound.title')}. <a href="${base}${l}">${t('notFound.back')}</a></p>`
  })
  return shell.replace(EMPTY, () => `<div id="q-app"><noscript>${ways.join('')}</noscript></div>`)
}

/** The fingerprint by which vercel.json allows the script at the top of index.html. */
export function fingerprint(html) {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1].trim() ?? ''
  return `sha256-${createHash('sha256').update(script).digest('base64')}`
}

/** Runs after every build, see quasar.config.js. */
export async function writePages(dist, base, site = siteUrl()) {
  const shell = await readFile(join(dist, 'index.html'), 'utf8')
  const map = join(dist, 'manifest.build.json')
  const manifest = JSON.parse(await readFile(map, 'utf8'))
  await rm(map)
  const save = async (file, text) => {
    await mkdir(dirname(join(dist, file)), { recursive: true })
    await writeFile(join(dist, file), text)
  }
  // The bare address first, then every page in both languages.
  const urls = ['']
  for (const lang of LANGS)
    for (const page of PAGES) {
      const address = addressOf(lang, page)
      await save(
        `${address}/index.html`,
        render(shell, lang, page, { site, base, extra: preload(manifest, page, lang, base) }),
      )
      if (!page.own) urls.push(address)
    }
  // Offline this file opens every address, so it asks only for what all of them need.
  const extra = preload(manifest, null, null, base, 'couple')
  await save('index.html', door(shell, { site, base, extra }))
  await save('404.html', nowhere(shell, { base }))
  await save(
    'robots.txt',
    `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}${base}sitemap.xml\n` : ''}`,
  )
  if (site)
    await save(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `<url><loc>${site}${base}${u}</loc></url>`)
        .join('\n')}\n</urlset>\n`,
    )
  return { count: urls.length, site }
}
