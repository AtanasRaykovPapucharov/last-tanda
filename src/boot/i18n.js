import { defineBoot } from '#q-app'
import { watch } from 'vue'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'
import { useSettingsStore } from '@/stores/settings.js'

export default defineBoot(({ app, store }) => {
  const settings = useSettingsStore(store)
  if (!messages[settings.locale]) settings.locale = 'bg'
  const i18n = createI18n({
    legacy: false,
    globalInjection: true,
    locale: settings.locale,
    fallbackLocale: 'en',
    messages,
  })
  app.use(i18n)

  // `lang` matters: Piazzolla switches to Bulgarian letterforms for lang="bg".
  watch(
    () => settings.locale,
    (locale) => {
      i18n.global.locale.value = locale
      document.documentElement.lang = locale
    },
    { immediate: true },
  )
})
