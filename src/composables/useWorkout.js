import { computed, watch } from 'vue'
import { useCountdown } from './useCountdown.js'

/**
 * Leads the reader through a daily session: one exercise after another, each with
 * its clock and its music.
 *
 * store   the lessons store, which keeps the session
 * music   { playing, play, stop }, the practice music
 * onUp    runs when the time of an exercise is over
 *
 * Nothing here touches the page, so the tests can run a whole session in Node.
 */
export function useWorkout({ store, music, onUp }) {
  const session = computed(() => store.session)
  const item = computed(() => session.value?.items[session.value.index] ?? null)
  const done = computed(() => !!session.value && !item.value)
  const isLast = computed(() => session.value?.index === session.value?.items.length - 1)

  const { left, clock, running, set, run, halt } = useCountdown(() => {
    music.stop()
    onUp?.()
  })

  function play() {
    run()
    music.play()
  }
  function pause() {
    halt()
    music.stop()
  }
  // The step chart has a music button of its own, and the clock follows it.
  watch(music.playing, (on) => (on ? run() : halt()), { flush: 'sync' })

  /** Puts the time of the current exercise on the clock. */
  const wind = () => item.value && set(item.value.minutes)
  // Coming back from another page: the exercise waits, with all of its time.
  wind()

  function begin() {
    store.begin()
    wind()
    play()
  }
  function next() {
    pause()
    store.finish(item.value.slug)
    if (!item.value) return
    wind()
    play()
  }
  function quit() {
    pause()
    store.quit()
  }

  return { session, item, done, isLast, left, clock, running, play, pause, begin, next, quit }
}
