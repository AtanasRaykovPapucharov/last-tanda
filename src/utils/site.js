import { LESSONS, TERMS } from '../content/lessons/structure.js'
import { ENDINGS } from '../content/story/structure.js'

/**
 * Titles, descriptions and sharing pictures of the pages. No Vue here: the app
 * uses it for the window title, and scripts/pages.js to write one HTML file per
 * address, so that links look right in search results and in messages.
 */
export const LANGS = ['bg', 'en']

export const endingSlug = (id) => id.replace('end_', '')
export const endingId = (slug) => ENDINGS.find((id) => endingSlug(id) === slug)

/** Every address under /bg and /en. `own` pages show the reader's own progress. */
export const PAGES = [
  { name: 'home', path: '' },
  { name: 'book', path: 'book' },
  { name: 'lessons', path: 'lessons' },
  ...LESSONS.map(({ slug }) => ({ name: 'lesson', path: `lessons/${slug}`, slug })),
  { name: 'radio', path: 'radio' },
  { name: 'practice', path: 'practice' },
  ...ENDINGS.map((id) => ({
    name: 'ending',
    path: `ending/${endingSlug(id)}`,
    slug: endingSlug(id),
  })),
  { name: 'journal', path: 'journal', own: true },
  { name: 'map', path: 'map', own: true },
  { name: 'settings', path: 'settings', own: true },
]

export const addressOf = (lang, page) => [lang, page.path].filter(Boolean).join('/')

/**
 * `t` looks up an interface text, `lessons` and `story` hold the content in one
 * language. Content may be missing in the app, where it is loaded on demand.
 */
export function describe({ name, slug }, { t, lessons, story, lang }) {
  const app = t('app.title')
  const cover = `share/home-${lang}.jpg`
  const page = (title, description, image = cover) => ({
    title: title ? `${title} | ${app}` : `${app}: ${t('app.tagline')}`,
    description,
    image,
  })
  if (name === 'lesson' && TERMS[slug]) {
    const text = lessons?.[slug]
    const title = text ? `${TERMS[slug]}: ${text.name}` : TERMS[slug]
    return page(title, text?.what, `share/lesson-${slug}.jpg`)
  }
  if (name === 'ending' && endingId(slug)) {
    const title = story?.endings[endingId(slug)]
    return page(
      title && `${t('ending.short')}: ${title}`,
      t('ending.invite'),
      `share/ending-${slug}-${lang}.jpg`,
    )
  }
  const pages = {
    book: [t('nav.book'), t('home.how1')],
    lessons: [t('lessons.title'), t('home.lessonsText')],
    radio: [t('radio.title'), t('radio.intro')],
    practice: [t('workout.title'), t('workout.intro')],
    journal: [t('nav.journal'), t('home.lead')],
    map: [t('map.title'), t('home.lead')],
    settings: [t('nav.settings'), t('home.lead')],
  }
  return pages[name] ? page(...pages[name]) : page('', t('home.lead'))
}
