import { defineBoot } from '#q-app'
import { device } from '@/utils/device.js'
import { picture } from '@/utils/pictures.js'

/**
 * The app takes over the screen only when its first page is complete. Until then the
 * reader has the plain page that scripts/pages.js wrote into the HTML, not a blank one.
 */
export default defineBoot(async ({ router }) => {
  // When a file is missing, the router first tries again by itself, see lost() there.
  await router.push(router.options.history.location).catch(() => {})
  if (router.currentRoute.value.matched.length) {
    // The drawing on the cover is already there and must not blink when the app draws its own.
    const drawn = document.querySelector('.first-pic[data-art]')
    if (drawn?.checkVisibility?.()) await picture(drawn.dataset.art)
    return
  }
  // Not mounting keeps the plain page, and its links work without the app.
  if (device.trouble) document.body.dataset.trouble = ''
  throw new Error('The files of the first page did not arrive')
})
