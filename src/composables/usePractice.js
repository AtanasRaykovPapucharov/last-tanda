import { onBeforeUnmount, ref, watch } from 'vue'
import { useRadioStore } from '@/stores/radio.js'
import { useSettingsStore } from '@/stores/settings.js'
import { startPractice } from '@/utils/audio.js'

/**
 * One practice at a time, shared by the step chart and the music player of a
 * lesson, so that the feet on the chart always land on the beat.
 */
const playing = ref(false)
// Steps heard so far. Negative while the count-in runs, null when silent.
const beat = ref(null)
let session = null

export function usePractice() {
  const settings = useSettingsStore()
  const radio = useRadioStore()

  function stop() {
    session?.stop()
    session = null
    if (playing.value) radio.unhush()
    playing.value = false
    beat.value = null
  }

  function play() {
    session?.stop()
    if (!playing.value) radio.hush()
    playing.value = true
    beat.value = null
    session = startPractice({
      rhythm: settings.practice,
      bpm: settings.tempo,
      sound: settings.sound,
      onStep: (n) => (beat.value = n),
    })
  }

  return { playing, beat, play, stop, toggle: () => (playing.value ? stop() : play()) }
}

/** Call once per lesson page: follows the settings and falls silent on leaving. */
export function usePracticeSession() {
  const settings = useSettingsStore()
  const practice = usePractice()
  watch(
    () => settings.tempo,
    (tempo) => session?.setTempo(tempo),
  )
  watch(
    () => [settings.practice, settings.sound],
    () => practice.playing.value && practice.play(),
  )
  onBeforeUnmount(practice.stop)
  return practice
}
