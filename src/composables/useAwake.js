import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'

/**
 * Keeps the screen on while a page is open: if the reader asked for it in the
 * settings, or whenever `needed` returns true.
 */
export function useAwake(needed) {
  const settings = useSettingsStore()
  const wish = needed || (() => settings.awake)
  let lock = null
  let left = false

  async function update() {
    const wanted = wish() && !left && document.visibilityState === 'visible'
    if (!wanted) {
      lock?.release()
      lock = null
      return
    }
    if (lock && !lock.released) return
    try {
      const fresh = await navigator.wakeLock?.request('screen')
      if (left || !wish()) fresh?.release()
      else lock = fresh
    } catch {
      // Low battery or no support: the screen follows the phone's own rules.
    }
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', update)
    update()
  })
  onBeforeUnmount(() => {
    left = true
    document.removeEventListener('visibilitychange', update)
    update()
  })
  watch(wish, update)
}
