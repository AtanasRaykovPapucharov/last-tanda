import { computed, onBeforeUnmount, ref } from 'vue'

/** Counts minutes down by the clock, so a sleeping tab does not lose time. */
export function useCountdown(onUp) {
  const left = ref(0)
  const running = ref(false)
  let end = 0
  let timer

  function halt() {
    clearInterval(timer)
    running.value = false
  }
  function tick() {
    left.value = Math.max(0, Math.ceil((end - Date.now()) / 1000))
    if (left.value) return
    halt()
    onUp()
  }
  function run() {
    if (!left.value) return
    clearInterval(timer)
    end = Date.now() + left.value * 1000
    running.value = true
    timer = setInterval(tick, 250)
  }
  function set(minutes) {
    halt()
    left.value = minutes * 60
  }
  onBeforeUnmount(halt)

  const clock = computed(
    () => `${Math.floor(left.value / 60)}:${String(left.value % 60).padStart(2, '0')}`,
  )
  return { left, clock, running, set, run, halt }
}
