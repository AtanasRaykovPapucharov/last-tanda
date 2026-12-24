<script setup>
import { ref, watch } from 'vue'
import { useGameStore } from '@/stores/game.js'
import { useSettingsStore } from '@/stores/settings.js'

const open = defineModel({ type: Boolean })
const settings = useSettingsStore()
const game = useGameStore()
const asking = ref(false)

watch(open, () => (asking.value = false))

function reset() {
  game.restart()
  open.value = false
}
</script>

<template>
  <q-dialog v-model="open" :position="$q.screen.lt.sm ? 'bottom' : 'standard'">
    <section class="sheet" aria-labelledby="settings-title">
      <h2 id="settings-title">{{ $t('settings.title') }}</h2>

      <div class="row-item">
        <label id="size-label">{{ $t('settings.text') }}</label>
        <q-slider
          v-model="settings.textSize"
          :min="0"
          :max="3"
          :step="1"
          snap
          markers
          aria-labelledby="size-label"
        />
        <p class="sample">{{ $t('settings.sample') }}</p>
      </div>

      <div class="row-item">
        <q-toggle
          v-model="settings.sound"
          :label="$t('settings.sound')"
          left-label
          class="toggle"
        />
        <p class="muted">{{ $t('settings.soundHelp') }}</p>
      </div>

      <div class="row-item">
        <template v-if="!asking">
          <q-btn
            flat
            no-caps
            class="btn-line"
            :label="$t('settings.reset')"
            :disable="!game.started"
            @click="asking = true"
          />
        </template>
        <div v-else class="confirm">
          <q-btn
            unelevated
            no-caps
            class="btn-main"
            :label="$t('settings.confirm')"
            @click="reset"
          />
          <q-btn
            flat
            no-caps
            class="btn-quiet"
            :label="$t('settings.cancel')"
            @click="asking = false"
          />
        </div>
        <p class="muted">{{ $t('settings.resetHelp') }}</p>
      </div>

      <q-btn v-close-popup flat no-caps class="btn-quiet close" :label="$t('settings.close')" />
    </section>
  </q-dialog>
</template>

<style scoped lang="scss">
.sheet {
  width: 460px;
  max-width: 100%;
  padding: 26px 24px calc(18px + env(safe-area-inset-bottom));
  background: var(--surface);
  color: var(--ink);
}
.row-item {
  padding: 18px 0;
  border-bottom: 1px solid var(--rule);
}
label {
  font-weight: 700;
}
.sample {
  font-size: var(--reading);
}
.toggle {
  width: 100%;
  justify-content: space-between;
  font-weight: 700;
}
.row-item .muted {
  font-size: 0.98rem;
  padding-top: 6px;
}
.confirm {
  display: flex;
  gap: 8px;
}
.close {
  margin-top: 12px;
}
</style>
