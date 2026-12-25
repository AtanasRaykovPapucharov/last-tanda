import { defineRouter } from '#q-app'
import { createRouter, createWebHistory } from 'vue-router'
import { useGameStore } from '@/stores/game.js'
import { useSettingsStore } from '@/stores/settings.js'
import { device } from '@/utils/device.js'
import { loadTexts } from '@/utils/texts.js'
import routes from './routes.js'

/** Addresses from before version 2 looked like /#/bg/lessons/ocho. They still work. */
function straighten(base) {
  if (location.hash.startsWith('#/'))
    history.replaceState(history.state, '', base.replace(/\/$/, '') + location.hash.slice(1))
}

/** True the first time in a while, so that a page that never loads is not reloaded forever. */
function firstTry(path) {
  const key = 'last-tanda:reload'
  try {
    const last = JSON.parse(sessionStorage.getItem(key))
    if (last?.path === path && Date.now() - last.time < 30000) return false
    sessionStorage.setItem(key, JSON.stringify({ path, time: Date.now() }))
    return true
  } catch {
    return false
  }
}

export default defineRouter(({ store }) => {
  const base = import.meta.env.QUASAR_VUE_ROUTER_BASE
  straighten(base)

  const router = createRouter({
    scrollBehavior: (to, from, saved) => {
      // Switching language keeps the reader's place on the page.
      if (to.name === from.name && to.params.slug === from.params.slug) return false
      return saved || { left: 0, top: 0 }
    },
    routes,
    history: createWebHistory(base),
  })

  /**
   * A file of the next page did not arrive. Either there is no connection, or a new
   * edition has replaced the files while this page was open; then a fresh start helps.
   */
  function lost(to) {
    const { href } = router.resolve(to)
    if (navigator.onLine && firstTry(href)) location.assign(href)
    else device.trouble = true
  }
  router.onError((error, to) => lost(to))

  const settings = useSettingsStore(store)
  const game = useGameStore(store)
  router.beforeEach(async (to) => {
    const { lang } = to.params
    if (!lang) {
      // Even a door that leads nowhere speaks the language of its address.
      const spoken = to.path.match(/^\/(bg|en)(?:\/|$)/)
      if (spoken) settings.locale = spoken[1]
      return to.path === '/' ? `/${settings.locale}` : true
    }
    const parts = [...(to.meta.texts || [])]
    // The cover mentions the scene where the reader stopped.
    if (to.name === 'home' && game.started) parts.push('story')
    try {
      await loadTexts(lang, parts)
    } catch {
      lost(to)
      return false
    }
    device.trouble = false
    settings.locale = lang
    return true
  })

  return router
})
