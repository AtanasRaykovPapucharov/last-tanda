<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { symRoundedDownload } from '@quasar/extras/material-symbols-rounded'
import InkSwatch from '@/components/InkSwatch.vue'
import ListenButton from '@/components/ListenButton.vue'
import SavedCopy from '@/components/SavedCopy.vue'
import SceneArt from '@/components/SceneArt.vue'
import SettingChoice from '@/components/SettingChoice.vue'
import SettingToggle from '@/components/SettingToggle.vue'
import { useGameStore } from '@/stores/game.js'
import { useSettingsStore } from '@/stores/settings.js'
import { RATES, useNarrator } from '@/composables/useNarrator.js'
import { useStory } from '@/composables/useStory.js'
import { device, isApple } from '@/utils/device.js'
import { FACES, INKS, LEADINGS, PAPERS, PICTURES, TEXT_SIZES } from '@/utils/looks.js'
import { step } from '@/utils/audio.js'

const { t } = useI18n({ useScope: 'global' })
const settings = useSettingsStore()
const game = useGameStore()
const story = useStory()

const options = (group, values) => values.map((value) => ({ value, label: t(`${group}.${value}`) }))
const papers = computed(() => options('settings.papers', PAPERS))
const inks = computed(() => options('settings.inks', INKS))
const faces = computed(() => options('settings.faces', FACES))
const pictures = computed(() => options('settings.pictureSizes', PICTURES))
const rhythms = computed(() => options('settings.rhythms', ['easy', 'normal', 'strict']))
const paragraphs = computed(() => options('settings.paragraphStyles', ['indent', 'space']))
const leadings = computed(() =>
  LEADINGS.map((_, value) => ({ value, label: t(`settings.leadings.${value}`) })),
)
const modes = computed(() => options('settings.modes', ['light', 'dark']))

const narrator = useNarrator()
const voices = computed(narrator.list)
const rates = computed(() => options('settings.voiceRates', Object.keys(RATES)))

const sample = computed(() => story.value.scenes.walkgood.text.slice(0, 2))
const canStayAwake = 'wakeLock' in navigator
const canVibrate = 'vibrate' in navigator

const asking = ref(false)
function restart() {
  game.restart()
  asking.value = false
}
</script>

<template>
  <q-page class="sheet-w settings">
    <h1>{{ $t('settings.title') }}</h1>

    <aside :aria-label="$t('settings.preview')" data-inks="paris">
      <SceneArt v-if="settings.pictures !== 'none'" name="couple" :class="settings.pictures" />
      <div class="prose">
        <p v-for="p in sample" :key="p">{{ p }}</p>
      </div>
    </aside>

    <div class="groups">
      <section>
        <h2>{{ $t('settings.look') }}</h2>
        <SettingChoice v-model="settings.theme" :legend="$t('settings.mode')" :options="modes" />
        <SettingChoice
          v-model="settings.paper"
          #default="{ option }"
          swatches
          :legend="$t('settings.paper')"
          :options="papers"
        >
          <InkSwatch :paper="option.value" />
        </SettingChoice>
        <SettingChoice
          v-model="settings.ink"
          #default="{ option }"
          swatches
          :legend="$t('settings.ink')"
          :help="$t('settings.inkHelp')"
          :options="inks"
        >
          <InkSwatch :ink="option.value" />
        </SettingChoice>
        <SettingChoice
          v-model="settings.pictures"
          :legend="$t('settings.pictures')"
          :options="pictures"
        />
        <SettingToggle
          v-model="settings.motion"
          :label="$t('settings.motion')"
          :help="$t('settings.motionHelp')"
        />
      </section>

      <section>
        <h2>{{ $t('settings.reading') }}</h2>
        <SettingChoice v-model="settings.face" :legend="$t('settings.face')" :options="faces" />
        <div>
          <label id="size-label" class="label">{{ $t('settings.text') }}</label>
          <q-slider
            v-model="settings.textSize"
            :min="0"
            :max="TEXT_SIZES.length - 1"
            :step="1"
            snap
            markers
            aria-labelledby="size-label"
          />
        </div>
        <SettingChoice
          v-model="settings.leading"
          :legend="$t('settings.leading')"
          :options="leadings"
        />
        <SettingChoice
          v-model="settings.paragraphs"
          :legend="$t('settings.paragraphs')"
          :options="paragraphs"
        />
        <SettingToggle
          v-model="settings.showStats"
          :label="$t('settings.showStats')"
          :help="$t('settings.showStatsHelp')"
        />
        <SettingToggle
          v-if="canStayAwake"
          v-model="settings.awake"
          :label="$t('settings.awake')"
          :help="$t('settings.awakeHelp')"
        />
      </section>

      <section>
        <h2>{{ $t('settings.voice') }}</h2>
        <p v-if="narrator.can() === 'no'">{{ $t('settings.voiceNone') }}</p>
        <template v-else>
          <p class="muted">{{ $t('settings.voiceText') }}</p>
          <div v-if="voices.length > 1">
            <label for="voice" class="label">{{ $t('settings.voicePick') }}</label>
            <select id="voice" v-model="settings.voices[settings.locale]">
              <option value="">{{ $t('settings.voiceAuto') }}</option>
              <option v-for="v in voices" :key="v.voiceURI" :value="v.voiceURI">
                {{ v.name }}
              </option>
            </select>
          </div>
          <SettingChoice
            v-model="settings.voiceRate"
            :legend="$t('settings.voiceRate')"
            :options="rates"
          />
          <SettingToggle
            v-model="settings.readScenes"
            :label="$t('settings.voiceEvery')"
            :help="$t('settings.voiceEveryHelp')"
          />
          <ListenButton
            :owner="`sample-${settings.voiceRate}-${settings.voices[settings.locale]}`"
            :parts="sample"
            :label="$t('settings.voiceTry')"
          />
        </template>
      </section>

      <section>
        <h2>{{ $t('settings.dance') }}</h2>
        <SettingToggle
          v-model="settings.skipDances"
          :label="$t('settings.skipDances')"
          :help="$t('settings.skipDancesHelp')"
        />
        <SettingChoice
          v-if="!settings.skipDances"
          v-model="settings.rhythm"
          :legend="$t('settings.rhythm')"
          :help="$t('settings.rhythmHelp')"
          :options="rhythms"
        />
        <SettingToggle
          v-if="canVibrate && !settings.skipDances"
          v-model="settings.vibrate"
          :label="$t('settings.vibrate')"
        />
        <SettingToggle
          v-model="settings.sound"
          :label="$t('settings.sound')"
          :help="$t('settings.soundHelp')"
        />
        <div v-if="settings.sound">
          <label id="volume-label" class="label">{{ $t('settings.volume') }}</label>
          <q-slider
            v-model="settings.volume"
            :min="0"
            :max="100"
            :step="5"
            aria-labelledby="volume-label"
            @change="step(true, true)"
          />
        </div>
      </section>

      <section>
        <h2>{{ $t('settings.device') }}</h2>
        <p v-if="device.installed">{{ $t('settings.installed') }}</p>
        <div v-else-if="device.install">
          <q-btn
            unelevated
            no-caps
            class="btn-main"
            :icon="symRoundedDownload"
            :label="$t('settings.install')"
            @click="device.install()"
          />
          <p class="muted note">{{ $t('settings.installHelp') }}</p>
        </div>
        <p v-else-if="isApple">{{ $t('settings.installApple') }}</p>
        <p class="muted">{{ $t(device.stored ? 'settings.stored' : 'settings.notStored') }}</p>
      </section>

      <section>
        <h2>{{ $t('settings.book') }}</h2>
        <div>
          <q-btn
            v-if="!asking"
            flat
            no-caps
            class="btn-line"
            :label="$t('settings.restart')"
            :disable="!game.started"
            @click="asking = true"
          />
          <div v-else class="confirm">
            <q-btn
              unelevated
              no-caps
              class="btn-main"
              :label="$t('settings.confirm')"
              @click="restart"
            />
            <q-btn
              flat
              no-caps
              class="btn-quiet"
              :label="$t('settings.cancel')"
              @click="asking = false"
            />
          </div>
          <p class="muted note">{{ $t('settings.restartHelp') }}</p>
        </div>
        <div>
          <q-btn
            flat
            no-caps
            class="btn-line"
            :label="$t('settings.defaults')"
            @click="settings.reset()"
          />
          <p class="muted note">{{ $t('settings.defaultsHelp') }}</p>
        </div>
        <SavedCopy />
      </section>
    </div>
  </q-page>
</template>

<style scoped lang="scss">
.settings {
  padding-top: clamp(26px, 5vw, 56px);
  padding-bottom: 72px;
}
aside {
  margin-top: 24px;
  padding: 18px;
  background: var(--surface);
}
.art {
  float: right;
  width: 34%;
  margin: 0 0 8px 16px;
  aspect-ratio: 1;
}
.art.small {
  width: 20%;
}
section {
  display: grid;
  gap: 26px;
  padding-top: 44px;
}
h2 {
  padding-bottom: 10px;
  border-bottom: 2px solid var(--ink);
}
.label {
  font-weight: 750;
}
select {
  display: block;
  width: 100%;
  max-width: 420px;
  min-height: 48px;
  margin-top: 10px;
  padding: 0 12px;
  border: 1px solid var(--rule);
  border-radius: 0;
  background: var(--surface);
  color: inherit;
  font: inherit;
}
.confirm {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.note {
  padding-top: 8px;
  font-size: 0.98rem;
}
@media (min-width: 1024px) {
  .settings {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    column-gap: 72px;
    align-items: start;
  }
  h1 {
    grid-column: 1 / -1;
  }
  .groups {
    grid-row: 2;
  }
  aside {
    grid-column: 2;
    grid-row: 2;
    position: sticky;
    top: calc(var(--header) + 24px);
    margin-top: 44px;
    padding: 28px;
  }
}
</style>
