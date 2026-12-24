import { defineRouter } from '#q-app'
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { useGameStore } from '@/stores/game.js'
import { useSettingsStore } from '@/stores/settings.js'
import { loadTexts } from '@/utils/texts.js'
import routes from './routes.js'

export default defineRouter(({ store }) => {
  const createHistory =
    import.meta.env.QUASAR_VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory

  const router = createRouter({
    scrollBehavior: (to, from, saved) => {
      // Switching language keeps the reader's place on the page.
      if (to.name === from.name && to.params.slug === from.params.slug) return false
      return saved || { left: 0, top: 0 }
    },
    routes,
    history: createHistory(import.meta.env.QUASAR_VUE_ROUTER_BASE),
  })

  const settings = useSettingsStore(store)
  const game = useGameStore(store)
  router.beforeEach(async (to) => {
    const { lang } = to.params
    if (!lang) return to.path === '/' ? `/${settings.locale}` : true
    try {
      const parts = [...(to.meta.texts || [])]
      // The cover mentions the scene where the reader stopped.
      if (to.name === 'home' && game.started) parts.push('story')
      await loadTexts(lang, parts)
    } catch {
      // Offline: stay in the language that is already here.
      return lang === settings.locale
        ? true
        : { ...to, params: { ...to.params, lang: settings.locale } }
    }
    settings.locale = lang
    return true
  })

  return router
})
