<template>
  <span class="bars" aria-hidden="true"><i /><i /><i /><i /></span>
</template>

<style scoped lang="scss">
.bars {
  display: inline-flex;
  align-items: flex-end;
  gap: 2px;
  height: 18px;
}
i {
  width: 4px;
  height: 100%;
  background: var(--accent);
  transform-origin: bottom;
  animation: bar 0.9s ease-in-out infinite alternate;
}
i:nth-child(2) {
  animation-duration: 0.62s;
}
i:nth-child(3) {
  animation-duration: 1.15s;
}
i:nth-child(4) {
  animation-duration: 0.78s;
}
@keyframes bar {
  from {
    transform: scaleY(0.25);
  }
}
</style>
