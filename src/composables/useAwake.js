import { onBeforeUnmount, onMounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'

/** Keeps the screen on while a page is open: always, or if the reader asked for it. */
export function useAwake({ always = false } = {}) {
  const settings = useSettingsStore()
  let lock = null
  let left = false

  async function update() {
    const wanted = (always || settings.awake) && !left && document.visibilityState === 'visible'
    if (!wanted) {
      lock?.release()
      lock = null
      return
    }
    if (lock && !lock.released) return
    try {
      const fresh = await navigator.wakeLock?.request('screen')
      if (left) fresh?.release()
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
  watch(() => settings.awake, update)
}
