<script setup>
import { ref } from 'vue'
import { device } from '@/utils/device.js'

/** A quiet line above the tabs: a new edition of the book is ready. */
const later = ref(false)
</script>

<template>
  <div v-if="device.update && !later" class="notice" role="status">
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
  position: fixed;
  z-index: 3000;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  padding: 12px clamp(18px, 4.5vw, 48px) calc(12px + env(safe-area-inset-bottom));
  background: var(--surface);
  border-top: 2px solid var(--accent);
}
p {
  flex: 1 1 200px;
  font-weight: 650;
}
.btn-main {
  min-height: 46px;
}
</style>
