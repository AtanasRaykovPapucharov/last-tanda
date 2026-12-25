/**
 * Reading aloud with the voices of the device. Nothing is sent or downloaded by
 * the app, and voices that live on the device work offline.
 */
const engine = typeof window === 'undefined' ? undefined : window.speechSynthesis
const TAGS = { bg: 'bg-BG', en: 'en-GB' }

const langOf = (voice) => voice.lang.replace('_', '-').toLowerCase()

/** The better voices announce themselves by name. */
function rank(voice, locale) {
  let points = 0
  if (/natural|premium|enhanced|neural|siri/i.test(voice.name)) points += 4
  if (/google/i.test(voice.name)) points += 2
  if (langOf(voice) === TAGS[locale].toLowerCase()) points += 1
  if (/compact|espeak/i.test(voice.name)) points -= 3
  // A voice from the network falls silent without one.
  if (!navigator.onLine && !voice.localService) points -= 10
  return points
}

export const voicesFor = (locale, all = engine?.getVoices() ?? []) =>
  all
    .filter((v) => langOf(v).split('-')[0] === locale)
    .sort((a, b) => rank(b, locale) - rank(a, locale))

/**
 * 'yes', 'no', or 'maybe' for phones that do not list their voices until asked.
 */
export function canSpeak(locale) {
  if (!engine || typeof SpeechSynthesisUtterance === 'undefined') return 'no'
  if (!engine.getVoices().length) return 'maybe'
  return voicesFor(locale).length ? 'yes' : 'no'
}

/** Voices arrive some time after the page. Returns a function that stops listening. */
export function onVoices(run) {
  engine?.addEventListener?.('voiceschanged', run)
  return () => engine?.removeEventListener?.('voiceschanged', run)
}

/** Drops the marks that are for the eye: lesson links and the bar in the credits. */
export const spoken = (text) =>
  text
    .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')
    .replace(' | ', ': ')
    .trim()

/** Short pieces, because some browsers cut a long one off after 15 seconds. */
export function pieces(text, locale, limit = 180) {
  const sentences = [
    ...new Intl.Segmenter(TAGS[locale], { granularity: 'sentence' }).segment(spoken(text)),
  ].map((s) => s.segment)
  const out = []
  for (const sentence of sentences) {
    const last = out.at(-1)
    if (last !== undefined && last.length + sentence.length <= limit)
      out[out.length - 1] += sentence
    else out.push(sentence)
  }
  return out.map((s) => s.trim()).filter(Boolean)
}

/**
 * Reads a list of paragraphs. `onPart(i)` runs when paragraph i begins, `onEnd`
 * after the last one, and `onError` when the device refuses.
 * Pausing stops at the current piece and resuming repeats it: the browser's own
 * pause does not work on Android.
 */
export function read(parts, { locale, voice, rate = 1, onPart, onEnd, onError }) {
  const queue = parts.flatMap((text, part) =>
    pieces(text, locale).map((piece) => ({ piece, part })),
  )
  let at = 0
  let turn = 0
  let patience

  function next() {
    if (at >= queue.length) return onEnd()
    const mine = ++turn
    const { piece, part } = queue[at]
    const words = new SpeechSynthesisUtterance(piece)
    words.lang = voice?.lang || TAGS[locale]
    if (voice) words.voice = voice
    words.rate = rate
    words.onstart = () => clearTimeout(patience)
    words.onend = () => {
      if (mine !== turn) return
      clearTimeout(patience)
      at++
      next()
    }
    words.onerror = (event) => {
      if (mine !== turn || ['canceled', 'interrupted'].includes(event.error)) return
      halt()
      onError?.(event.error)
    }
    onPart(part)
    engine.speak(words)
    // A phone without a voice for the language says nothing, not even that it failed.
    clearTimeout(patience)
    patience = setTimeout(() => {
      if (mine !== turn) return
      halt()
      onError?.('silent')
    }, 8000)
    // Chrome may be left paused by an earlier page.
    engine.resume()
  }

  function halt() {
    turn++
    clearTimeout(patience)
    engine.cancel()
  }

  if (engine.speaking || engine.pending) {
    // Safari swallows a sentence that comes right after cancelling another.
    halt()
    const mine = turn
    setTimeout(() => mine === turn && next(), 80)
  } else next()
  return { pause: halt, resume: next, stop: halt }
}
