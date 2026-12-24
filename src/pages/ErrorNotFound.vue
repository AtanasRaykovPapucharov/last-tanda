<script setup>
import SceneArt from '@/components/SceneArt.vue'
</script>

<template>
  <main class="lost" data-inks="aurora">
    <SceneArt name="salon" />
    <h1>{{ $t('notFound.title') }}</h1>
    <q-btn unelevated no-caps class="btn-main" to="/" :label="$t('notFound.back')" />
  </main>
</template>

<style scoped lang="scss">
.lost {
  display: grid;
  gap: 22px;
  justify-items: center;
  align-content: center;
  min-height: 100svh;
  padding: 24px;
  text-align: center;
}
.art {
  width: min(320px, 70vw);
  aspect-ratio: 1;
}
</style>
