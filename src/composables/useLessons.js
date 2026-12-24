import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { textOf } from '@/utils/texts.js'

/** Spanish terms are the same in every language, as on a real dance floor. */
export const TERMS = {
  abrazo: 'Abrazo',
  'cambio-de-peso': 'Cambio de peso',
  caminata: 'Caminata',
  pausa: 'Pausa',
  salida: 'Salida',
  cruzada: 'Cruzada',
  pivote: 'Pivote',
  ocho: 'Ocho',
  'media-luna': 'Media luna',
  sacada: 'Sacada',
  giro: 'Giro',
  boleo: 'Boleo',
  gancho: 'Gancho',
  volcada: 'Volcada',
  colgada: 'Colgada',
  intercambio: 'Intercambio',
  cabeceo: 'Cabeceo',
  ronda: 'Ronda',
  tanda: 'Tanda',
}

export function useLessons() {
  const { locale } = useI18n({ useScope: 'global' })
  return computed(() => textOf('lessons', locale.value))
}
