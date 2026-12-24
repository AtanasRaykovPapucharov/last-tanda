// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '#q-app'

export default defineConfig((ctx) => {
  return {
    boot: ['i18n', 'theme'],
    css: ['app.scss'],
    extras: [],

    build: {
      target: {
        browser: ['es2022', 'chrome111', 'edge111', 'firefox114', 'safari16.4'],
      },
      // Hash routing: the built app works from any static host or subfolder.
      vueRouterMode: 'hash',
      publicPath: './',
      vitePlugins: [
        [
          '@intlify/unplugin-vue-i18n/vite',
          {
            ssr: ctx.mode.ssr || ctx.mode.ssg,
            include: [ctx.appPaths.resolve.app('src/i18n')],
          },
        ],
      ],
    },

    devServer: { open: true },

    framework: {
      config: {
        brand: {},
      },
      iconSet: 'svg-material-symbols-rounded',
      plugins: ['Dark', 'Notify', 'Meta'],
    },

    animations: [],
  }
})
