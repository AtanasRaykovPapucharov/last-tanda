import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import uiBg from '../src/i18n/bg-BG/index.js'
import uiEn from '../src/i18n/en-US/index.js'
import lessonsBg from '../src/content/lessons/bg.js'
import lessonsEn from '../src/content/lessons/en.js'
import storyBg from '../src/content/story/bg.js'
import storyEn from '../src/content/story/en.js'
import { addressOf, describe, LANGS, PAGES } from '../src/utils/site.js'

const lookUp = (ui) => (key) => key.split('.').reduce((o, k) => o[k], ui)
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

/** What a browser without JavaScript, or a simple crawler, can read. */
function plain(page, { lang, lessons }, meta, href) {
  const text = page.name === 'lesson' && lessons[page.slug]
  const body = text
    ? [text.what, ...text.keys, text.leader, text.follower, text.mistake, text.practice]
    : [meta.description]
  const links = PAGES.filter((p) =>
    page.name === 'lessons' ? p.name === 'lesson' : ['home', 'book', 'lessons'].includes(p.name),
  )
  return [
    `<h1>${escape(meta.title)}</h1>`,
    ...body.map((p) => `<p>${escape(p)}</p>`),
    `<ul>${links
      .map((p) => {
        const name = describe(p, texts[lang]).title.split(' | ')[0]
        return `<li><a href="${href(lang, p)}">${escape(name)}</a></li>`
      })
      .join('')}</ul>`,
  ].join('')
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
 * instead of finding them one after another.
 */
export function preload(manifest, page, lang, base) {
  const [view, ...parts] = VIEWS[page.name]
  const files = new Set()
  const styles = new Set()
  const walk = (key) => {
    const chunk = manifest[key]
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.css?.forEach((file) => styles.add(file))
    chunk.imports?.forEach(walk)
  }
  walk('src/layouts/MainLayout.vue')
  walk(`src/pages/${view}.vue`)
  for (const part of parts) walk(`src/content/${part}/${lang}.js`)
  return [
    ...[...files].map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}">`),
    ...[...styles].map((f) => `<link rel="stylesheet" crossorigin href="${base}${f}">`),
  ].join('')
}

/** Fills the head of the built index.html for one page. */
export function render(shell, lang, page, { site, base, extra = '' }) {
  const meta = describe(page, texts[lang])
  const href = (l, p) => `${site}${base}${addressOf(l, p)}`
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
    tags.push(`<meta property="og:url" content="${href(lang, page)}">`)
    tags.push(`<link rel="canonical" href="${href(lang, page)}">`)
    for (const l of LANGS)
      tags.push(`<link rel="alternate" hreflang="${l}" href="${href(l, page)}">`)
    tags.push(`<link rel="alternate" hreflang="x-default" href="${href('bg', page)}">`)
  }
  return shell
    .replace(/<html lang="?[a-z]+"?/, `<html lang="${lang}"`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escape(meta.title)}</title>`)
    .replace(
      /<meta name="?description"? content="[^"]*"\s*\/?>/,
      () => `<meta name="description" content="${escape(meta.description)}">${tags.join('')}`,
    )
    .replace('</head>', () => `${extra}</head>`)
    .replace(
      /<body([^>]*)>/,
      (body) => `${body}<noscript>${plain(page, texts[lang], meta, href)}</noscript>`,
    )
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
  const urls = []
  for (const lang of LANGS)
    for (const page of PAGES) {
      const address = addressOf(lang, page)
      await save(
        `${address}/index.html`,
        render(shell, lang, page, { site, base, extra: preload(manifest, page, lang, base) }),
      )
      if (!page.own) urls.push(address)
    }
  // Static hosts serve this for unknown addresses, and the app shows its own message.
  await save('404.html', shell)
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
