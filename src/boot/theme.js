import { defineBoot } from '#q-app'
import { Dark } from 'quasar'
import { watchEffect } from 'vue'
import { useSettingsStore } from '@/stores/settings.js'
import { setVolume } from '@/utils/audio.js'
import { LEADINGS, TEXT_SIZES } from '@/utils/looks.js'

/** The first lines of index.html do the same before the app has loaded. Keep them alike. */
export default defineBoot(({ store }) => {
  const settings = useSettingsStore(store)
  const { body, documentElement } = document

  watchEffect(() => {
    Dark.set(settings.isDark)
    documentElement.style.colorScheme = settings.theme
    Object.assign(body.dataset, {
      mode: settings.theme,
      paper: settings.paper,
      ink: settings.ink,
      face: settings.face,
      paragraphs: settings.paragraphs,
      pictures: settings.pictures,
    })
    // The colour of the browser bar on phones follows the paper.
    const colour = getComputedStyle(body).getPropertyValue('--bg').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colour)
  })

  watchEffect(() => {
    body.style.setProperty('--reading', `${TEXT_SIZES[settings.textSize] ?? TEXT_SIZES[1]}rem`)
    body.style.setProperty('--leading', LEADINGS[settings.leading] ?? LEADINGS[1])
    body.classList.toggle('still', !settings.motion)
  })

  watchEffect(() => setVolume(settings.volume / 100))
})
