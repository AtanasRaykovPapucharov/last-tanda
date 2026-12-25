import { defineStore } from '#q-app'
import { createPinia } from 'pinia'

const PREFIX = 'last-tanda:'

/**
 * Saves a store to localStorage.
 * persist: true, or {
 *   pick: [keys to save],
 *   restore(saved) -> state to load,
 *   follow(saved) -> state to take over when another tab saves, or false to ignore it,
 * }
 */
function persist({ store, options }) {
  if (!options.persist) return
  const { pick, restore = (saved) => saved, follow = restore } = options.persist
  const key = PREFIX + store.$id
  let listening = false

  const save = (state) => {
    if (listening) return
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

  if (!follow) return
  window.addEventListener('storage', (event) => {
    if (event.key !== key || !event.newValue) return
    // What another tab has just saved must not be saved again, or the two would never stop.
    listening = true
    try {
      store.$patch((state) => Object.assign(state, follow(JSON.parse(event.newValue))))
    } catch {
      // Not ours.
    }
    listening = false
  })
}

export default defineStore(() => {
  const pinia = createPinia()
  pinia.use(persist)
  return pinia
})
