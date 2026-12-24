import { shallowReactive } from 'vue'

/**
 * The prose is large, so a reader downloads only the language and the part they
 * are about to read. The router asks for it before it opens a page.
 */
const sources = {
  story: {
    bg: () => import('@/content/story/bg.js'),
    en: () => import('@/content/story/en.js'),
  },
  lessons: {
    bg: () => import('@/content/lessons/bg.js'),
    en: () => import('@/content/lessons/en.js'),
  },
}

/** Loaded texts by key, such as "story:bg". */
const shelf = shallowReactive({})

export const textOf = (part, locale) => shelf[`${part}:${locale}`]

export async function loadTexts(locale, parts) {
  await Promise.all(
    parts.map(async (part) => {
      const key = `${part}:${locale}`
      if (!shelf[key]) shelf[key] = (await sources[part][locale]()).default
    }),
  )
}
