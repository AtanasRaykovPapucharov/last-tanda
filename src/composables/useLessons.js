import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { textOf } from '@/utils/texts.js'

export function useLessons() {
  const { locale } = useI18n({ useScope: 'global' })
  return computed(() => textOf('lessons', locale.value))
}
