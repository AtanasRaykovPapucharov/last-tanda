/**
 * Tells which moment of the audio clock is coming out of the speaker right now, so
 * that feet land on the beat as it is heard and not as it is computed.
 *
 * Browsers can say it exactly, headphones included, but not all of them tell the
 * truth. The exact answer counts only while it keeps pace with real time; until then,
 * and without it, the latency that the browser declares has to do.
 */
export function createEar(ctx, now = () => performance.now()) {
  let mark = null
  let honest = false

  return function heard() {
    const guess = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0)
    const stamp = ctx.state === 'running' && ctx.getOutputTimestamp?.()
    if (!stamp?.performanceTime) {
      mark = null
      honest = false
      return guess
    }
    mark ??= stamp
    const played = stamp.contextTime - mark.contextTime
    if (played >= 0.25) {
      const passed = (stamp.performanceTime - mark.performanceTime) / 1000
      honest = Math.abs(passed / played - 1) < 0.1
      mark = stamp
    }
    if (!honest) return guess
    const exact = stamp.contextTime + (now() - stamp.performanceTime) / 1000
    return Math.abs(exact - guess) < 0.6 ? exact : guess
  }
}

/**
 * The same clock with a safety net. If the sound card has not moved three seconds
 * after it was asked to (a phone call, no speakers), real time takes over and
 * `onSilence` runs: a dance goes on in silence instead of standing still.
 */
export function createClock(ctx, heard, onSilence, now = () => performance.now()) {
  const from = ctx.currentTime
  const asked = now()
  let own = null
  return () => {
    const moment = now()
    if (own === null) {
      if (ctx.currentTime !== from || moment - asked < 3000) return heard()
      own = moment
      onSilence()
    }
    return from + (moment - own) / 1000
  }
}
