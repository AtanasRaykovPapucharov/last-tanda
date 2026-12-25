<script setup>
import { computed, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMeta } from 'quasar'
import { useI18n } from 'vue-i18n'
import {
  symRoundedAutoStories,
  symRoundedRadio,
  symRoundedSteps,
  symRoundedStop,
  symRoundedTheaters,
  symRoundedTune,
} from '@quasar/extras/material-symbols-rounded'
import DeviceNotice from '@/components/DeviceNotice.vue'
import LangSwitch from '@/components/LangSwitch.vue'
import LiveBars from '@/components/LiveBars.vue'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useRadioStore } from '@/stores/radio.js'
import { describe } from '@/utils/site.js'
import { textOf } from '@/utils/texts.js'

const { t, locale } = useI18n({ useScope: 'global' })
const route = useRoute()
const radio = useRadioStore()

const links = [
  { name: 'book', icon: symRoundedAutoStories },
  { name: 'lessons', icon: symRoundedSteps },
  { name: 'radio', icon: symRoundedRadio },
  { name: 'journal', icon: symRoundedTheaters },
]
const PARENT = { lesson: 'lessons', practice: 'lessons', map: 'journal' }
const active = computed(() => PARENT[route.name] || route.name)

/** Moves the keyboard and the screen reader to the heading of the page. */
function toHeading() {
  const heading = document.querySelector('main h1')
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}
// A new page announces itself. The book does this by itself, scene by scene.
watch(
  () => [route.name, route.params.slug],
  async () => {
    await nextTick()
    if (route.name !== 'book') toHeading()
  },
)

useMeta(() => {
  const lang = locale.value
  const content = { lang, t }
  for (const part of ['lessons', 'story']) content[part] = textOf(part, lang)
  return { title: describe({ name: route.name, slug: route.params.slug }, content).title }
})
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <button type="button" class="skip" @click="toHeading">{{ $t('nav.skip') }}</button>
    <q-header :reveal="$q.screen.lt.md" class="bar">
      <div class="sheet-w bar-in">
        <router-link class="brand" :to="{ name: 'home' }">{{ $t('app.title') }}</router-link>
        <nav v-if="$q.screen.gt.sm" class="top-nav" :aria-label="$t('nav.main')">
          <router-link
            v-for="l in links"
            :key="l.name"
            :to="{ name: l.name }"
            :aria-current="active === l.name ? 'page' : undefined"
          >
            {{ $t(`nav.${l.name}`) }}
          </router-link>
          <span v-if="radio.isOn" class="on-air">
            <LiveBars />
            <q-btn
              flat
              round
              :icon="symRoundedStop"
              :aria-label="$t('radio.stop')"
              @click="radio.stop()"
            />
          </span>
        </nav>
        <div class="tools">
          <LangSwitch />
          <ThemeToggle />
          <q-btn
            flat
            round
            :icon="symRoundedTune"
            :aria-label="$t('nav.settings')"
            :to="{ name: 'settings' }"
          />
        </div>
      </div>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

    <DeviceNotice v-if="$q.screen.gt.sm" />
    <!-- Hides while scrolling down, so it never sits on top of a picture or a step chart. -->
    <q-footer v-else reveal class="tabs">
      <DeviceNotice />
      <nav :aria-label="$t('nav.main')">
        <router-link
          v-for="l in links"
          :key="l.name"
          :to="{ name: l.name }"
          :aria-current="active === l.name ? 'page' : undefined"
        >
          <LiveBars v-if="l.name === 'radio' && radio.isOn" class="live" />
          <q-icon v-else :name="l.icon" size="25px" />
          <span>{{ $t(`nav.${l.name}`) }}</span>
        </router-link>
      </nav>
    </q-footer>
  </q-layout>
</template>

<style scoped lang="scss">
.skip {
  position: fixed;
  z-index: 4000;
  top: 8px;
  left: 8px;
  padding: 10px 18px;
  border: 0;
  background: var(--accent);
  color: var(--on-accent);
  font: inherit;
  font-weight: 700;
  transform: translateY(-200%);
}
.skip:focus-visible {
  transform: none;
}
.bar {
  background: var(--bg);
  color: var(--ink);
}
.bar-in {
  display: flex;
  align-items: center;
  gap: 28px;
  min-height: var(--header);
}
.brand {
  font-weight: 900;
  font-size: 1.16rem;
  letter-spacing: -0.01em;
  text-decoration: none;
  white-space: nowrap;
}
.top-nav {
  display: flex;
  gap: 4px;
  a {
    display: grid;
    place-items: center;
    min-height: 44px;
    padding: 0 12px;
    font-weight: 600;
    text-decoration: none;
  }
  a:hover,
  a[aria-current] {
    text-decoration: underline;
    text-decoration-thickness: 3px;
    text-underline-offset: 7px;
    text-decoration-color: var(--accent);
  }
}
.tools {
  display: flex;
  align-items: center;
  margin-left: auto;
  margin-right: -10px;
}
.on-air {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: 8px;
}
.live {
  margin: 4px 0 3px;
}
.tabs {
  background: var(--surface);
  color: var(--ink);
  border-top: 1px solid var(--rule);
  padding-bottom: env(safe-area-inset-bottom);
  nav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
  }
  a {
    display: grid;
    justify-items: center;
    align-content: center;
    gap: 1px;
    min-height: 60px;
    font-size: 0.92rem;
    font-weight: 600;
    line-height: 1.1;
    text-decoration: none;
    color: var(--muted);
  }
  a[aria-current] {
    color: var(--ink);
    font-weight: 800;
    box-shadow: inset 0 4px 0 var(--accent);
  }
}
@media (max-width: 480px) {
  .brand {
    font-size: 1.04rem;
  }
  .bar-in {
    gap: 8px;
  }
  .tools :deep(.q-btn) {
    min-width: 44px;
    min-height: 44px;
  }
}
/* A phone held sideways: one slim line instead of icon over label. */
@media (max-height: 480px) {
  .tabs a {
    grid-auto-flow: column;
    gap: 8px;
    align-items: center;
    justify-content: center;
    min-height: 44px;
  }
}
@media (max-width: 359px) {
  .brand {
    font-size: 0.9rem;
  }
  .tools :deep(.lang a) {
    min-width: 36px;
  }
}
</style>
