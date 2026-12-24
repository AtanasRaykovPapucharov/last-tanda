<script setup>
/** One shoe print, toes up, centred on 0,0. Leader: broad sole. Follower: pointed toe, small heel. */
defineProps({
  who: { type: String, default: 'L' },
  foot: { type: String, default: 'r' },
})
</script>

<template>
  <g :transform="foot === 'l' ? 'scale(-1 1)' : undefined">
    <template v-if="who === 'L'">
      <path
        d="M-4.1 2.7C-5.5-2.2-5.7-7.8-2.4-10.8.8-13.2 5-11 5.5-5.8 5.8-1.8 4.7 1.2 4.1 3.7 1.4 4.8-1.9 4.3-4.1 2.7Z"
      />
      <path d="M-3.7 5.1C-1.4 6.2 1.6 6.6 3.9 6V9.4C3.8 12.6-3.5 12.4-3.7 9Z" />
    </template>
    <template v-else>
      <path d="M-2.8 3.6C-4.9-1-4.6-6.4.9-12.6 5-8.4 5.1-3.2 3.3 3.2 1.7 5.2-1.5 5.4-2.8 3.6Z" />
      <path d="M-2 7.2C-2 5.9 2.3 5.9 2.3 7.2V9C2.3 11.6-2 11.6-2 9Z" />
    </template>
  </g>
</template>
