import { createBand, createSpeaker } from './band.js'
import { createClock, createEar } from './ear.js'
import { CHORDS, midi, readBar, RHYTHMS } from './score.js'

/**
 * Plays the score. Everything is synthesised on the spot, so there are no
 * recordings to license or download, and any tempo sounds natural.
 */
let ctx = null
// The last knob before the speaker: the reader's volume, turned down under a voice.
let master = null
let band = null
// Knows which moment of the music is being heard, see ear.js.
let heard = null
let volume = 0.7
let ducked = false
// Everything that is playing now. When it is empty, the sound card can rest.
const stages = new Set()
let idle

const level = () => volume * 1.1 * (ducked ? 0.2 : 1)
const settle = (speed) => master?.gain.setTargetAtTime(level(), ctx.currentTime, speed)

/** 0 to 1. Applies to the dances and exercises, not to the radio. */
export function setVolume(value) {
  volume = value
  settle(0.02)
}

/** Turns the music down while a voice is reading. */
export function duck(on) {
  ducked = on
  settle(on ? 0.08 : 0.4)
}

/** On an iPhone the exercises should sound even when the ringer is off. */
function claim(type) {
  try {
    if (navigator.audioSession) navigator.audioSession.type = type
  } catch {
    // An older Safari decides by itself.
  }
}

function ready() {
  const Context = window.AudioContext || window.webkitAudioContext
  if (!Context) return false
  if (!ctx) {
    ctx = new Context({ latencyHint: 'interactive' })
    master = createSpeaker(ctx)
    master.gain.value = level()
    band = createBand(ctx, master)
    heard = createEar(ctx)
    // A phone call or a locked screen may have stopped the music.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && stages.size && ctx.state !== 'running') ctx.resume()
    })
  }
  clearTimeout(idle)
  claim('playback')
  if (ctx.state !== 'running') ctx.resume()
  return true
}

/** Switches the sound card off some seconds after the last note, to save the battery. */
function rest(seconds) {
  clearTimeout(idle)
  idle = setTimeout(() => {
    if (stages.size) return
    ctx.suspend()
    claim('auto')
  }, seconds * 1000)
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
 * Returns { zero, stop }. zero() is the moment, on the clock of performance.now(),
 * when the first step of the dance is heard. Ask on every frame: the sound card may
 * need a while to wake up, and headphones add a delay of their own.
 */
export function playTango({ bpm, lead, beats, sound }) {
  const beat = 60 / bpm
  if (!sound || !ready()) {
    const zero = performance.now() + (0.35 + lead * beat) * 1000
    return { zero: () => zero, stop() {} }
  }
  const start = ctx.currentTime + 0.3
  const stage = createStage()
  const clock = createClock(ctx, heard, stage.stop)
  for (let i = 0; i < lead; i++) {
    stage.shoe(start + i * beat, i % 2 ? 0.7 : 1)
    stage.bass(midi(i % 2 ? 'E3' : 'A2'), start + i * beat, 0.7)
  }
  const first = start + lead * beat
  for (let bar = 0; bar * 2 < beats; bar++)
    playBar(stage, 'tango', bar, first + bar * 2 * beat, beat)
  playEnding(stage, first + beats * beat, beat)
  return {
    zero: () => performance.now() + (first - clock()) * 1000,
    stop: stage.stop,
  }
}

/** A band that can be cut off in the middle of a phrase. */
function createStage() {
  const own = createBand(ctx, master)
  const stage = {
    ...own,
    stop() {
      if (!stages.delete(stage)) return
      own.out.gain.cancelScheduledValues(ctx.currentTime)
      own.out.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
      setTimeout(() => own.out.disconnect(), 500)
      rest(2)
    },
  }
  stages.add(stage)
  return stage
}

/** Chan, chan: the end of an exercise. */
export function ending(sound) {
  if (!sound || !ready()) return
  playEnding(band, ctx.currentTime + 0.35, 1)
  rest(4)
}

/** One footfall with a bass note under it, for stepping through a chart by hand. */
export function step(sound, strong = false) {
  if (!sound || !ready()) return
  const at = ctx.currentTime + 0.01
  band.shoe(at, strong ? 1 : 0.75)
  band.bass(midi(strong ? 'A2' : 'E3'), at, 0.6)
  rest(3)
}

/**
 * Endless music for practising. `onStep(n)` runs when step n is heard.
 * With the sound off it keeps the same time in silence.
 */
export function startPractice({ rhythm, bpm, sound, onStep }) {
  const audible = sound && ready()
  let stage = audible ? createStage() : null
  const clock = audible ? createClock(ctx, heard, silence) : () => performance.now() / 1000
  const now = () => (audible ? Math.max(ctx.currentTime, clock()) : clock())
  const r = RHYTHMS[rhythm]
  const COUNT_IN = 2 * r.steps

  let beat = 60 / (bpm * r.pace)
  let next = now() + 0.25
  let bar = 0
  let steps = -COUNT_IN
  let running = true
  let frame
  const due = []

  function silence() {
    stage?.stop()
    stage = null
  }

  function plan() {
    // A hidden tab wakes up rarely, so it plans further ahead.
    const horizon = now() + (document.hidden ? 2.6 : 0.35)
    while (next < horizon) {
      if (steps < 0) {
        stage?.shoe(next, 1)
        due.push([next, steps++])
        next += beat
        continue
      }
      if (stage) playBar(stage, rhythm, bar, next, beat)
      for (let i = 0; i < r.steps; i++) {
        stage?.shoe(next + i * beat, i ? 0.22 : 0.34)
        due.push([next + i * beat, steps++])
      }
      bar++
      next += beat * r.steps
    }
  }

  function listen() {
    if (!running) return
    const time = clock()
    while (due.length && due[0][0] <= time) onStep(due.shift()[1])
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
      silence()
    },
  }
}
