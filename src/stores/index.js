import { defineStore } from '#q-app'
import { createPinia } from 'pinia'

const PREFIX = 'last-tanda:'

/**
 * Saves a store to localStorage.
 * persist: true, or { pick: [keys to save], restore(saved) -> state to load }
 */
function persist({ store, options }) {
  if (!options.persist) return
  const { pick, restore = (saved) => saved } = options.persist
  const key = PREFIX + store.$id

  const save = (state) => {
    const kept = pick ? Object.fromEntries(pick.map((k) => [k, state[k]])) : state
    try {
      localStorage.setItem(key, JSON.stringify(kept))
    } catch {
      // Private mode or full storage: the game still works, without saving.
    }
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (saved) store.$patch(restore(saved))
  } catch {
    // Unreadable or blocked storage: start fresh.
  }
  save(store.$state)
  store.$subscribe((_, state) => save(state), { flush: 'post' })
}

export default defineStore(() => {
  const pinia = createPinia()
  pinia.use(persist)
  return pinia
})
