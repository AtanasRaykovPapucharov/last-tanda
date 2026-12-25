import { device } from '@/utils/device.js'

/**
 * Runs in the page, not in the worker. The worker keeps the book, the lessons and
 * the pictures on the device. A new edition waits until the reader accepts it, so
 * that nothing changes in the middle of a scene.
 */
async function register() {
  const worker = navigator.serviceWorker
  // Without this the first visit would look like an update.
  let updating = false
  const registration = await worker.register(import.meta.env.QUASAR_SERVICE_WORKER_FILE)

  // Asks the browser not to clear the story when space runs short. Firefox would show
  // the reader a question about it, the others decide by themselves.
  if (!/firefox/i.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {})

  const offer = (waiting) => {
    if (!waiting || !worker.controller) return
    device.update = () => {
      updating = true
      waiting.postMessage({ type: 'SKIP_WAITING' })
    }
  }
  // The first worker activates once every file is saved.
  const watch = (fresh) =>
    fresh?.addEventListener('statechange', () => {
      if (fresh.state === 'installed') offer(fresh)
      if (fresh.state === 'activated') device.stored = true
    })
  device.stored = !!registration.active
  offer(registration.waiting)
  watch(registration.installing)
  registration.addEventListener('updatefound', () => watch(registration.installing))
  worker.addEventListener('controllerchange', () => {
    if (updating) location.reload()
  })

  // An installed app may stay open for days.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine)
      registration.update().catch(() => {})
  })
}

if ('serviceWorker' in navigator) {
  // After the page has loaded, so that saving the book does not slow it down.
  const start = () => register().catch(() => {})
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}
