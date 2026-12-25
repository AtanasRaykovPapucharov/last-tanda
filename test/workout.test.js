import assert from 'node:assert/strict'
import { mock, test } from 'node:test'
import { effectScope, reactive, ref } from 'vue'
import { useWorkout } from '../src/composables/useWorkout.js'

/** A session of three exercises, on a clock that the test moves by hand. */
function start(run) {
  mock.timers.enable({ apis: ['setInterval', 'Date'], now: Date.UTC(2026, 11, 24, 18) })
  const store = reactive({
    session: null,
    finished: [],
    begin() {
      const items = ['caminata', 'ocho', 'giro'].map((slug, i) => ({ slug, minutes: i + 1 }))
      this.session = { items, index: 0 }
    },
    finish(slug) {
      this.finished.push(slug)
      this.session.index++
    },
    quit() {
      this.session = null
    },
  })
  const playing = ref(false)
  const music = {
    playing,
    // As in usePractice: playing again restarts the music without a pause in between.
    play: () => (playing.value = true),
    stop: () => (playing.value = false),
  }
  let ups = 0
  const scope = effectScope()
  const workout = scope.run(() => useWorkout({ store, music, onUp: () => ups++ }))
  const pass = (seconds) => mock.timers.tick(seconds * 1000)
  try {
    run({ store, music, workout, pass, ups: () => ups })
  } finally {
    scope.stop()
    mock.timers.reset()
  }
}

test('the clock runs in every exercise, not only in the first', () =>
  start(({ store, music, workout, pass }) => {
    workout.begin()
    for (const minutes of [1, 2, 3]) {
      assert.equal(workout.clock.value, `${minutes}:00`)
      pass(20)
      assert.equal(workout.left.value, minutes * 60 - 20)
      assert.ok(workout.running.value && music.playing.value, `exercise ${minutes}`)
      workout.next()
    }
    assert.ok(workout.done.value)
    assert.deepEqual(store.finished, ['caminata', 'ocho', 'giro'])
    assert.ok(!workout.running.value && !music.playing.value)
  }))

test('when the time is up the music stops, and the next exercise starts by itself', () =>
  start(({ music, workout, pass, ups }) => {
    workout.begin()
    pass(75)
    assert.equal(workout.left.value, 0)
    assert.equal(ups(), 1)
    assert.ok(!music.playing.value && !workout.running.value)
    workout.next()
    assert.equal(workout.item.value.slug, 'ocho')
    pass(120)
    assert.equal(ups(), 2)
  }))

test('a pause keeps the time, also when it is made with the button of the step chart', () =>
  start(({ store, music, workout, pass }) => {
    workout.begin()
    pass(10)
    music.stop()
    pass(300)
    assert.equal(workout.clock.value, '0:50')
    music.play()
    pass(10)
    assert.equal(workout.clock.value, '0:40')
    workout.pause()
    pass(300)
    workout.play()
    pass(5)
    assert.equal(workout.clock.value, '0:35')
    workout.quit()
    assert.equal(store.session, null)
    assert.ok(!workout.running.value && !music.playing.value)
  }))
