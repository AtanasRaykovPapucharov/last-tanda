import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRadioStore } from '@/stores/radio.js'
import { useSettingsStore } from '@/stores/settings.js'
import { duck } from '@/utils/audio.js'
import { canSpeak, onVoices, read, voicesFor } from '@/utils/speech.js'

/** One reader for the whole app, so two pages never talk at once. */
const now = reactive({
  // idle, reading, paused
  status: 'idle',
  // Who asked for the reading, and which of its paragraphs is being read.
  owner: null,
  part: null,
  // The text that the device refused to read.
  failed: null,
})
// Counts the arrivals of new voices, to refresh whatever depends on them.
const voices = ref(0)
let session = null

export const RATES = { slow: 0.8, normal: 1, fast: 1.2 }

/** `owner` is any value that identifies the text, such as a scene id. */
export function useNarrator() {
  const settings = useSettingsStore()
  const radio = useRadioStore()

  function stop() {
    if (now.status === 'idle') return
    session?.stop()
    session = null
    Object.assign(now, { status: 'idle', owner: null, part: null })
    duck(false)
    radio.unhush('voice')
  }

  function start(owner, parts) {
    const locale = settings.locale
    const own = voicesFor(locale)
    session?.stop()
    radio.hush('voice')
    // The music of an exercise goes on, quietly, under the voice.
    duck(true)
    Object.assign(now, { status: 'reading', owner, part: null, failed: null })
    session = read(parts, {
      locale,
      voice: own.find((v) => v.voiceURI === settings.voices[locale]) || own[0],
      rate: RATES[settings.voiceRate] || 1,
      onPart: (part) => (now.part = part),
      onEnd: stop,
      onError: () => {
        stop()
        now.failed = owner
      },
    })
  }

  function pause() {
    session?.pause()
    now.status = 'paused'
    duck(false)
  }
  function resume() {
    now.status = 'reading'
    duck(true)
    session?.resume()
  }

  /** The button: start, pause, go on. */
  function toggle(owner, parts) {
    if (now.owner !== owner || now.status === 'idle') start(owner, parts)
    else if (now.status === 'reading') pause()
    else resume()
  }

  // In another language the words on the page are no longer the ones being read.
  watch(() => settings.locale, stop)

  let forget
  onMounted(() => (forget = onVoices(() => voices.value++)))
  onBeforeUnmount(() => forget?.())

  return {
    now,
    start,
    stop,
    toggle,
    /** The voices of the current language, best first. */
    list: () => (voices.value, voicesFor(settings.locale)),
    can: () => (voices.value, canSpeak(settings.locale)),
  }
}
