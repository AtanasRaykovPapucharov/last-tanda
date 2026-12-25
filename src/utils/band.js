/**
 * A small orquesta tipica made of oscillators: bandoneon, violins, piano and
 * double bass in a dance hall. It works on any audio context, live or offline,
 * and always plays at the same level: the volume is turned after it.
 */
const hz = (note) => 440 * 2 ** ((note - 69) / 12)

/**
 * The volume knob and the speaker behind it. Loud peaks are rounded off gently
 * where they would otherwise crackle; everything quieter passes untouched.
 */
export function createSpeaker(ctx) {
  const REACH = 1.8
  const SAFE = 0.78
  const knob = ctx.createGain()
  const fold = ctx.createGain()
  fold.gain.value = 1 / REACH
  const round = ctx.createWaveShaper()
  round.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = (i / 2048 - 1) * REACH
    const over = Math.abs(x) - SAFE
    return over <= 0 ? x : Math.sign(x) * (SAFE + (1 - SAFE) * Math.tanh(over / (1 - SAFE)))
  })
  knob.connect(fold).connect(round).connect(ctx.destination)
  return knob
}

/** What every band on one audio context can share, so that a new one starts at once. */
const shelf = new WeakMap()
function supplies(ctx) {
  if (shelf.has(ctx)) return shelf.get(ctx)

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const grain = noise.getChannelData(0)
  for (let i = 0; i < grain.length; i++) grain[i] = Math.random() * 2 - 1

  // The hall: a good second of soft, darkening echo.
  const echo = ctx.createBuffer(2, ctx.sampleRate * 1.2, ctx.sampleRate)
  for (const channel of [0, 1]) {
    const data = echo.getChannelData(channel)
    let soft = 0
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length
      const damp = 0.35 + 0.6 * t
      soft = soft * damp + (Math.random() * 2 - 1) * (1 - damp)
      data[i] = soft * (1 - t) ** 3.2
    }
  }

  const wave = (amounts) =>
    ctx.createPeriodicWave(new Float32Array(amounts.length + 1), new Float32Array([0, ...amounts]))
  const set = {
    noise,
    echo,
    reedWave: wave([1, 0.7, 0.62, 0.4, 0.36, 0.24, 0.2, 0.14, 0.12, 0.08, 0.06, 0.05, 0.03]),
    stringWave: wave([1, 0.5, 0.36, 0.26, 0.2, 0.16, 0.13, 0.11, 0.09, 0.08, 0.06, 0.05]),
    hammerWave: wave([1, 0.42, 0.2, 0.16, 0.08, 0.06, 0.03, 0.02]),
    deepWave: wave([1, 0.5, 0.22, 0.1, 0.05]),
  }
  shelf.set(ctx, set)
  return set
}

export function createBand(ctx, destination = ctx.destination) {
  const out = ctx.createGain()
  const squeeze = ctx.createDynamicsCompressor()
  squeeze.threshold.value = -16
  squeeze.ratio.value = 3
  squeeze.attack.value = 0.004
  squeeze.release.value = 0.16
  out.connect(squeeze).connect(destination)

  const { noise, echo, reedWave, stringWave, hammerWave, deepWave } = supplies(ctx)

  const hall = ctx.createConvolver()
  hall.buffer = echo
  const wet = ctx.createGain()
  wet.gain.value = 0.55
  hall.connect(wet).connect(out)

  /** A section of the band: its own tone, seat and share of the echo. */
  function section(filters, pan, send, level = 1) {
    const input = ctx.createGain()
    let node = input
    for (const [type, frequency, gain = 0, q = 1] of filters) {
      const f = ctx.createBiquadFilter()
      f.type = type
      f.frequency.value = frequency
      f.gain.value = gain
      f.Q.value = q
      node = node.connect(f)
    }
    const seat = ctx.createStereoPanner()
    seat.pan.value = pan
    const fader = ctx.createGain()
    fader.gain.value = level
    node.connect(seat).connect(fader).connect(out)
    const toHall = ctx.createGain()
    toHall.gain.value = send
    fader.connect(toHall).connect(hall)
    return input
  }

  const seats = {
    bandoneon: section(
      [
        ['highpass', 150],
        ['peaking', 480, 4, 1],
        ['peaking', 1150, 5, 1.3],
        ['peaking', 2700, 3, 1.4],
        ['lowpass', 5200],
      ],
      -0.22,
      0.3,
      0.95,
    ),
    violins: section(
      [
        ['highpass', 200],
        ['peaking', 520, 3, 1],
        ['peaking', 1400, -3, 1],
        ['peaking', 2900, 4, 1.2],
        ['lowpass', 6000],
      ],
      0.32,
      0.55,
      0.8,
    ),
    piano: section(
      [
        ['highpass', 90],
        ['lowpass', 3400],
      ],
      0.12,
      0.22,
    ),
    bass: section(
      [
        ['lowpass', 950],
        ['peaking', 110, 4, 1],
      ],
      -0.05,
      0.08,
      1.05,
    ),
    floor: section([['highpass', 60]], 0, 0.3),
  }

  function tone(seat, shape, frequency, detune, at, stop) {
    const osc = ctx.createOscillator()
    osc.setPeriodicWave(shape)
    osc.frequency.value = frequency
    osc.detune.value = detune
    osc.connect(seat)
    osc.start(at)
    osc.stop(stop)
    return osc
  }

  function hiss(seat, at, length, level, frequency, q) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = frequency
    band.Q.value = q
    const env = ctx.createGain()
    env.gain.setValueAtTime(level, at)
    env.gain.exponentialRampToValueAtTime(0.0008, at + length)
    source.connect(band).connect(env).connect(seat)
    source.start(at, Math.random() * 0.5, length + 0.02)
  }

  return {
    out,

    /**
     * Two reeds, one an octave higher, and a bellows that leans into the note.
     * `chord` is the lighter left hand: one reed, no key noise, less work for a phone.
     */
    bandoneon(note, at, length, force = 1, chord = false) {
      const env = ctx.createGain()
      const level = 0.19 * force
      const short = length < 0.3
      env.gain.setValueAtTime(0, at)
      env.gain.linearRampToValueAtTime(level, at + 0.014)
      if (short) env.gain.setTargetAtTime(level * 0.7, at + 0.02, 0.05)
      else {
        env.gain.linearRampToValueAtTime(level * 0.72, at + 0.09)
        env.gain.linearRampToValueAtTime(level * 0.95, at + length * 0.6)
      }
      env.gain.setTargetAtTime(0, at + length, short ? 0.018 : 0.04)
      env.connect(seats.bandoneon)
      const end = at + length + 0.3
      tone(env, reedWave, hz(note), -2, at, end)
      if (chord) return
      const upper = ctx.createGain()
      upper.gain.value = 0.3
      upper.connect(env)
      tone(upper, reedWave, hz(note + 12), 3, at, end)
      hiss(seats.bandoneon, at, 0.02, 0.05 * force, 2400, 0.8)
    },

    /** Two players, never quite together, with vibrato that arrives late. */
    violins(note, at, length, force = 1) {
      const env = ctx.createGain()
      const level = 0.12 * force
      env.gain.setValueAtTime(0, at)
      env.gain.linearRampToValueAtTime(level, at + Math.min(0.09, length * 0.4))
      env.gain.setTargetAtTime(level * 0.8, at + length * 0.5, 0.2)
      env.gain.setTargetAtTime(0, at + length, 0.07)
      env.connect(seats.violins)
      const end = at + length + 0.5
      const vibrato = ctx.createOscillator()
      vibrato.frequency.value = 5.4
      const depth = ctx.createGain()
      depth.gain.setValueAtTime(0, at)
      depth.gain.linearRampToValueAtTime(length > 0.35 ? 13 : 4, at + Math.min(0.45, length))
      vibrato.connect(depth)
      vibrato.start(at)
      vibrato.stop(end)
      for (const detune of [-6, 5])
        depth.connect(tone(env, stringWave, hz(note), detune, at, end).detune)
    },

    piano(note, at, length, force = 1) {
      const env = ctx.createGain()
      const level = 0.15 * force
      env.gain.setValueAtTime(0, at)
      env.gain.linearRampToValueAtTime(level, at + 0.004)
      env.gain.exponentialRampToValueAtTime(level * 0.25, at + 0.22)
      env.gain.setTargetAtTime(0, at + length, 0.05)
      env.connect(seats.piano)
      tone(env, hammerWave, hz(note), 1, at, at + length + 0.25)
    },

    /** Plucked, with the finger on the string. `drag` slides up into the beat. */
    bass(note, at, force = 1, drag = false) {
      const env = ctx.createGain()
      const level = 0.4 * force
      env.gain.setValueAtTime(0, at)
      env.gain.linearRampToValueAtTime(level, at + 0.008)
      env.gain.exponentialRampToValueAtTime(level * 0.3, at + 0.2)
      env.gain.exponentialRampToValueAtTime(0.001, at + 0.62)
      env.connect(seats.bass)
      const osc = tone(env, deepWave, hz(note), 0, at, at + 0.65)
      osc.detune.setValueAtTime(18, at)
      osc.detune.linearRampToValueAtTime(0, at + 0.05)
      hiss(seats.bass, at, 0.03, 0.22 * force, 700, 0.9)
      if (!drag) return
      const slide = ctx.createGain()
      slide.gain.setValueAtTime(0.001, at - 0.17)
      slide.gain.exponentialRampToValueAtTime(level * 0.42, at - 0.01)
      slide.gain.linearRampToValueAtTime(0, at + 0.02)
      slide.connect(seats.bass)
      const glide = tone(slide, deepWave, hz(note - 5), 0, at - 0.17, at + 0.03)
      glide.frequency.setValueAtTime(hz(note - 5), at - 0.17)
      glide.frequency.exponentialRampToValueAtTime(hz(note), at)
    },

    /** A leather sole on parquet. */
    shoe(at, force = 1) {
      hiss(seats.floor, at, 0.05, 0.5 * force, 1500, 0.7)
      hiss(seats.floor, at + 0.012, 0.03, 0.2 * force, 3600, 1.2)
      const env = ctx.createGain()
      env.gain.setValueAtTime(0.42 * force, at)
      env.gain.exponentialRampToValueAtTime(0.001, at + 0.09)
      env.connect(seats.floor)
      const knock = ctx.createOscillator()
      knock.frequency.setValueAtTime(165, at)
      knock.frequency.exponentialRampToValueAtTime(74, at + 0.07)
      knock.connect(env)
      knock.start(at)
      knock.stop(at + 0.1)
    },
  }
}
