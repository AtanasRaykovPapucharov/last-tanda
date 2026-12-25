<script setup>
import { ref } from 'vue'
import { device } from '@/utils/device.js'

/**
 * A quiet line at the bottom, on a phone above the tabs: a page that would not open, or
 * a new edition of the book.
 */
const later = ref(false)
</script>

<template>
  <div v-if="device.trouble" class="notice" role="alert">
    <p>{{ $t('device.trouble') }}</p>
    <q-btn
      flat
      no-caps
      class="btn-quiet"
      :label="$t('device.ok')"
      @click="device.trouble = false"
    />
  </div>
  <div v-else-if="device.update && !later" class="notice" role="status">
    <p>{{ $t('device.update') }}</p>
    <q-btn
      unelevated
      no-caps
      class="btn-main"
      :label="$t('device.updateNow')"
      @click="device.update()"
    />
    <q-btn flat no-caps class="btn-quiet" :label="$t('device.later')" @click="later = true" />
  </div>
</template>

<style scoped lang="scss">
.notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  padding: 12px clamp(18px, 4.5vw, 48px);
  background: var(--surface);
  border-top: 2px solid var(--accent);
  border-bottom: 1px solid var(--rule);
}
@media (min-width: 1024px) {
  .notice {
    position: fixed;
    z-index: 3000;
    right: 0;
    bottom: 0;
    left: 0;
    padding-bottom: calc(12px + env(safe-area-inset-bottom));
    border-bottom: 0;
  }
}
p {
  flex: 1 1 100%;
  font-weight: 650;
}
@media (min-width: 600px) {
  p {
    flex-basis: 200px;
  }
}
.btn-main {
  min-height: 46px;
}
</style>
