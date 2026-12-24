<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import {
  symRoundedCheck,
  symRoundedClose,
  symRoundedContentCopy,
  symRoundedDownload,
  symRoundedShare,
} from '@quasar/extras/material-symbols-rounded'
import { CLUES, ENDINGS, SCENES, STATS } from '@/content/story/structure.js'
import { useGameStore } from '@/stores/game.js'
import { useStory } from '@/composables/useStory.js'
import { coloursOf, drawCard, sheet } from '@/utils/card.js'
import { picture } from '@/utils/pictures.js'
import { endingSlug } from '@/utils/site.js'

/** The ending the reader has just reached, as a picture to keep or send. */
const emit = defineEmits(['close'])
const { t, locale } = useI18n({ useScope: 'global' })
const router = useRouter()
const game = useGameStore()
const story = useStory()

const frame = ref(null)
const url = ref('')
const failed = ref(false)
const copied = ref(false)
let file = null

const id = game.scene
const title = computed(() => story.value.endings[id])
const address = computed(
  () =>
    new URL(
      router.resolve({
        name: 'ending',
        params: { lang: locale.value, slug: endingSlug(id) },
      }).href,
      location.origin,
    ).href,
)
const message = computed(() => t('ending.message', { title: title.value }))
const canSend = ref(false)

onMounted(async () => {
  try {
    const colours = coloursOf(frame.value)
    const blob = await drawCard({
      svg: sheet(await picture(SCENES[id].art), colours),
      colours,
      title: title.value,
      kicker: t('book.ending', { n: ENDINGS.indexOf(id) + 1, total: ENDINGS.length }),
      lines: [
        STATS.map((s) => `${t(`stats.${s}`)} ${game.stats[s]}`).join('   '),
        t('ending.clues', { n: game.clues.length, total: CLUES.length }),
      ],
      brand: t('app.title'),
      lang: locale.value,
    })
    file = new File([blob], `${endingSlug(id)}.png`, { type: 'image/png' })
    url.value = URL.createObjectURL(blob)
    canSend.value = !!navigator.canShare?.({ files: [file] })
  } catch {
    failed.value = true
  }
})
onBeforeUnmount(() => url.value && URL.revokeObjectURL(url.value))

async function send() {
  try {
    await navigator.share({ files: [file], text: `${message.value}\n${address.value}` })
  } catch {
    // The reader closed the share sheet.
  }
}
async function copy() {
  try {
    await navigator.clipboard.writeText(`${message.value} ${address.value}`)
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div ref="frame" class="sheet" :data-inks="SCENES[id].chapter">
    <div class="head">
      <h2>{{ $t('ending.card') }}</h2>
      <q-btn
        flat
        round
        :icon="symRoundedClose"
        :aria-label="$t('ending.close')"
        @click="emit('close')"
      />
    </div>
    <p class="muted">{{ failed ? $t('ending.failed') : $t('ending.cardText') }}</p>
    <div v-if="!failed" class="card">
      <img v-if="url" :src="url" :alt="$t('ending.cardAlt', { title })" />
    </div>
    <div class="acts">
      <q-btn
        v-if="canSend"
        unelevated
        no-caps
        class="btn-main"
        :icon="symRoundedShare"
        :label="$t('ending.send')"
        @click="send"
      />
      <q-btn
        v-if="url"
        :flat="canSend"
        :unelevated="!canSend"
        no-caps
        :class="canSend ? 'btn-line' : 'btn-main'"
        :icon="symRoundedDownload"
        :href="url"
        :download="`${endingSlug(id)}.png`"
        :label="$t('ending.save')"
      />
      <q-btn
        flat
        no-caps
        class="btn-quiet"
        :icon="copied ? symRoundedCheck : symRoundedContentCopy"
        :label="copied ? $t('ending.copied') : $t('ending.copy')"
        aria-live="polite"
        @click="copy"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.sheet {
  width: min(460px, 100vw);
  max-height: 100svh;
  overflow-y: auto;
  padding: 20px 22px 24px;
  background: var(--bg);
  color: var(--ink);
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.card {
  width: min(100%, 44svh);
  min-height: 200px;
  margin: 16px 0;
  background: var(--surface);
  img {
    display: block;
    width: 100%;
  }
}
.acts {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
