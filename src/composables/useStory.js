import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { textOf } from '@/utils/texts.js'

/** The prose of the book in the current language. */
export function useStory() {
  const { locale } = useI18n({ useScope: 'global' })
  return computed(() => textOf('story', locale.value))
}
