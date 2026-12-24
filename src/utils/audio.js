import { createBand } from './band.js'
import { CHORDS, midi, readBar, RHYTHMS } from './score.js'

/**
 * Plays the score. Everything is synthesised on the spot, so there are no
 * recordings to license or download, and any tempo sounds natural.
 */
let ctx = null
let band = null
let volume = 0.7

/** 0 to 1. Applies to the dances and exercises, not to the radio. */
export function setVolume(value) {
  volume = value
  if (band) band.out.gain.setTargetAtTime(volume * 1.15, ctx.currentTime, 0.02)
}

function ready() {
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return false
  if (!ctx) {
    ctx = new Context({ latencyHint: 'interactive' })
    band = createBand(ctx)
    band.out.gain.value = volume * 1.15
  }
  if (ctx.state !== 'running') ctx.resume()
  return true
}

const human = (spread) => (Math.random() - 0.5) * 2 * spread

/** Puts one bar of the score on the clock. */
export function playBar(players, rhythm, index, at, beat, { swell = 1 } = {}) {
  const r = RHYTHMS[rhythm]
  const n = index % r.chords.length
  const slot = (beat * r.steps) / r.slots
  const chord = CHORDS[r.chords[n]]
  const turn = r.turn.includes(n) ? 1 : 0
  const last = n === r.chords.length - 1
  const when = (i) => at + i * slot + human(0.004)

  let low = 0
  ;[...r.bass[turn]].forEach((mark, i) => {
    if (mark === '.') return
    const force = (mark === 'x' ? 1 : 0.62) * swell
    players.bass(midi(chord.bass[low++ % 2]), when(i), force, i === 0 && n % 4 === 0)
  })
  ;[...r.comp[turn]].forEach((mark, i) => {
    if (mark === '.') return
    const force = (mark === 'x' ? 1 : 0.6) * swell
    const length = Math.min(0.2, slot * 0.8)
    chord.notes.forEach((name) => {
      players.piano(midi(name), when(i), length, force * 0.8)
      players.bandoneon(midi(name), when(i), length * 0.8, force * 0.26, true)
    })
  })
  for (const { slot: i, length, note } of readBar(r.lead[n])) {
    const strong = i % (r.slots / 2) === 0
    players.bandoneon(
      note,
      when(i),
      slot * (length > 1 ? length * 0.94 : 0.62),
      strong ? 1.3 : 1.05,
    )
    // The left hand of the melody, an octave down, warms the tune.
    if (length > 1) players.bandoneon(note - 12, when(i), slot * length * 0.9, 0.4)
  }
  for (const { slot: i, length, note } of readBar(r.strings[n]))
    players.violins(note, when(i), slot * length * 0.98, note < 70 ? 0.7 : 1)
  return last
}

/** The two chords that end every tango: chan, chan. */
export function playEnding(players, at, beat) {
  const hit = (name, time, force) => {
    players.bass(midi(CHORDS[name].bass[0]), time, force)
    CHORDS[name].notes.forEach((note) => {
      players.piano(midi(note), time, 0.3, force)
      players.bandoneon(midi(note) + 12, time, 0.16, force * 0.6)
      players.violins(midi(note) + 12, time, 0.18, force * 0.7)
    })
  }
  hit('E7', at, 1.05)
  hit('Am', at + beat * 0.5, 0.7)
}

/**
 * For the rhythm game: `lead` steps of footfalls, then `beats` steps of tango.
 * Returns { offset, stop }: ms from now until the first footfall is heard.
 */
export function playTango({ bpm, lead, beats, sound }) {
  if (!sound || !ready()) return { offset: 350, stop() {} }
  const beat = 60 / bpm
  const start = ctx.currentTime + 0.3
  const stage = createBandOutput()
  for (let i = 0; i < lead; i++) {
    stage.shoe(start + i * beat, i % 2 ? 0.7 : 1)
    stage.bass(midi(i % 2 ? 'E3' : 'A2'), start + i * beat, 0.7)
  }
  const first = start + lead * beat
  for (let bar = 0; bar * 2 < beats; bar++)
    playBar(stage, 'tango', bar, first + bar * 2 * beat, beat)
  playEnding(stage, first + beats * beat, beat)
  return { offset: 300 + latency() * 1000, stop: stage.stop }
}

const latency = () => ctx?.outputLatency || ctx?.baseLatency || 0

/** A band that can be cut off in the middle of a phrase. */
function createBandOutput() {
  const own = createBand(ctx)
  own.out.gain.value = volume * 1.15
  return {
    ...own,
    stop() {
      own.out.gain.cancelScheduledValues(ctx.currentTime)
      own.out.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
      setTimeout(() => own.out.disconnect(), 500)
    },
  }
}

/** Chan, chan: the end of an exercise. */
export function ending(sound) {
  if (!sound || !ready()) return
  playEnding(band, ctx.currentTime + 0.35, 1)
}

/** One footfall with a bass note under it, for stepping through a chart by hand. */
export function step(sound, strong = false) {
  if (!sound || !ready()) return
  const at = ctx.currentTime + 0.01
  band.shoe(at, strong ? 1 : 0.75)
  band.bass(midi(strong ? 'A2' : 'E3'), at, 0.6)
}

/**
 * Endless music for practising. `onStep(n)` runs when step n is heard.
 * With the sound off it keeps the same time in silence.
 */
export function startPractice({ rhythm, bpm, sound, onStep }) {
  const audible = sound && ready()
  const now = () => (audible ? ctx.currentTime : performance.now() / 1000)
  const stage = audible ? createBandOutput() : null
  const r = RHYTHMS[rhythm]
  const COUNT_IN = 2 * r.steps

  let beat = 60 / (bpm * r.pace)
  let next = now() + 0.25
  let bar = 0
  let steps = -COUNT_IN
  let running = true
  let frame
  const heard = []

  function plan() {
    // A hidden tab wakes up rarely, so it plans further ahead.
    const horizon = now() + (document.hidden ? 2.6 : 0.35)
    while (next < horizon) {
      if (steps < 0) {
        stage?.shoe(next, 1)
        heard.push([next, steps++])
        next += beat
        continue
      }
      if (stage) playBar(stage, rhythm, bar, next, beat)
      for (let i = 0; i < r.steps; i++) {
        stage?.shoe(next + i * beat, i ? 0.22 : 0.34)
        heard.push([next + i * beat, steps++])
      }
      bar++
      next += beat * r.steps
    }
  }

  function listen() {
    if (!running) return
    const time = now() - (audible ? latency() : 0)
    while (heard.length && heard[0][0] <= time) onStep(heard.shift()[1])
    frame = requestAnimationFrame(listen)
  }

  plan()
  const timer = setInterval(plan, 60)
  frame = requestAnimationFrame(listen)

  return {
    setTempo(value) {
      beat = 60 / (value * r.pace)
    },
    stop() {
      running = false
      clearInterval(timer)
      cancelAnimationFrame(frame)
      stage?.stop()
    },
  }
}
