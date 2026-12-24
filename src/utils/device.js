import { shallowReactive } from 'vue'

/** What the device can do for the book right now. */
export const device = shallowReactive({
  online: navigator.onLine,
  // The book is saved and opens without a connection.
  stored: false,
  // A function when a new edition is waiting; calling it installs the edition.
  update: null,
  // A function when the browser can add the app to the home screen.
  install: null,
  installed:
    window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
})

/** iPhone and iPad have no install button, only the Share menu. */
export const isApple =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

window.addEventListener('online', () => (device.online = true))
window.addEventListener('offline', () => (device.online = false))
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  device.install = async () => {
    await event.prompt()
    // The browser allows each prompt only once.
    device.install = null
  }
})
window.addEventListener('appinstalled', () => {
  device.install = null
  device.installed = true
})
