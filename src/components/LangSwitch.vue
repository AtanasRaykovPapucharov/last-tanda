<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
const langs = ['bg', 'en']
</script>

<template>
  <div class="lang" role="group" :aria-label="$t('lang.label')">
    <router-link
      v-for="l in langs"
      :key="l"
      replace
      :to="{ name: route.name, params: { ...route.params, lang: l } }"
      :lang="l"
      :aria-label="$t(`lang.${l}`)"
      :aria-current="route.params.lang === l ? 'true' : undefined"
    >
      {{ l.toUpperCase() }}
    </router-link>
  </div>
</template>

<style scoped lang="scss">
.lang {
  display: flex;
}
a {
  display: grid;
  place-items: center;
  min-width: 40px;
  min-height: 44px;
  font-weight: 600;
  text-decoration: none;
  color: var(--muted);
}
a[aria-current] {
  color: var(--ink);
  font-weight: 900;
  text-decoration: underline;
  text-decoration-thickness: 3px;
  text-underline-offset: 6px;
  text-decoration-color: var(--accent);
}
</style>
