<script setup>
defineProps({ label: { type: String, required: true }, help: { type: String, default: '' } })
const model = defineModel({ type: Boolean })
</script>

<template>
  <div>
    <q-toggle v-model="model" :label="label" left-label class="toggle" />
    <p v-if="help" class="muted">{{ help }}</p>
  </div>
</template>

<style scoped lang="scss">
.toggle {
  width: 100%;
  min-height: 44px;
  justify-content: space-between;
  font-weight: 750;
}
.muted {
  font-size: 0.98rem;
}
</style>
