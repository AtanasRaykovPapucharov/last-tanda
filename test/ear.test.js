import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createClock, createEar } from '../src/utils/ear.js'

/**
 * A sound card on a clock that the test moves. `delay` is what the headphones really
 * add, `pace` is how fast the browser believes that time goes.
 */
function card({ delay = 0, pace = 1, declared = 0, stamps = true } = {}) {
  const real = { ms: 5000 }
  const ctx = {
    state: 'running',
    currentTime: 0,
    baseLatency: 0.005,
    outputLatency: declared,
    getOutputTimestamp: stamps
      ? () => ({
          contextTime: Math.max(0, ctx.currentTime - delay),
          performanceTime: 5000 + (real.ms - 5000) * pace,
        })
      : undefined,
  }
  const pass = (ms) => {
    real.ms += ms
    if (ctx.state === 'running') ctx.currentTime += ms / 1000
  }
  return { ctx, real, pass, ear: createEar(ctx, () => real.ms) }
}
const close = (a, b, message) => assert.ok(Math.abs(a - b) < 0.012, `${message}: ${a}, not ${b}`)

test('the delay of wireless headphones is heard, even if the browser does not declare it', () => {
  const { ctx, pass, ear } = card({ delay: 0.2 })
  for (let i = 0; i < 120; i++) {
    pass(16)
    ear()
  }
  close(ear(), ctx.currentTime - 0.2, 'heard')
})

test('a browser whose time runs twice as fast is not believed', () => {
  const { ctx, pass, ear } = card({ pace: 2, declared: 0.03 })
  for (let i = 0; i < 200; i++) {
    pass(16)
    close(ear(), ctx.currentTime - 0.03, `frame ${i}`)
  }
})

test('after a rest the ear finds its pace again', () => {
  const { ctx, pass, ear } = card({ delay: 0.15 })
  for (let i = 0; i < 60; i++) pass(16) || ear()
  ctx.state = 'suspended'
  pass(9000)
  ear()
  ctx.state = 'running'
  for (let i = 0; i < 60; i++) pass(16) || ear()
  close(ear(), ctx.currentTime - 0.15, 'heard')
})

test('without exact answers the declared delay is enough', () => {
  const { ctx, pass, ear } = card({ stamps: false, declared: 0.04 })
  pass(700)
  close(ear(), ctx.currentTime - 0.04, 'heard')
})

test('a sound card that never wakes up does not stop the dance', () => {
  const { ctx, real, pass, ear } = card({ stamps: false })
  ctx.state = 'suspended'
  let silent = 0
  const clock = createClock(
    ctx,
    ear,
    () => silent++,
    () => real.ms,
  )
  pass(2900)
  clock()
  assert.equal(silent, 0)
  pass(200)
  const start = clock()
  assert.equal(silent, 1)
  pass(1500)
  close(clock() - start, 1.5, 'silent time')
  assert.equal(silent, 1)
})

test('a sound card that wakes up late keeps the lead', () => {
  const { ctx, real, pass, ear } = card({ stamps: false })
  ctx.state = 'suspended'
  const clock = createClock(
    ctx,
    ear,
    () => assert.fail('silenced'),
    () => real.ms,
  )
  pass(1800)
  clock()
  ctx.state = 'running'
  pass(6000)
  close(clock(), 6, 'heard')
})
