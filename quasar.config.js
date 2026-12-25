// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file
import { defineConfig } from '#q-app'
import { writePages } from './scripts/pages.js'

// Set BASE_PATH=/tango/ when the site lives in a subfolder.
const base = `/${(process.env.BASE_PATH || '').replace(/^\/|\/$/g, '')}/`.replace('//', '/')

export default defineConfig((ctx) => {
  return {
    boot: ['i18n', 'theme', 'first'],
    css: ['app.scss'],
    extras: [],

    build: {
      target: {
        browser: ['es2022', 'chrome111', 'edge111', 'firefox114', 'safari16.4'],
      },
      vueRouterMode: 'history',
      publicPath: base,
      vitePlugins: [
        [
          '@intlify/unplugin-vue-i18n/vite',
          {
            ssr: ctx.mode.ssr || ctx.mode.ssg,
            // Compiled during the build, so the compiler itself stays out of the app.
            include: [ctx.appPaths.resolve.app('src/i18n/*/index.js')],
            dropMessageCompiler: ctx.prod,
            fullInstall: false,
          },
        ],
      ],
      extendViteConf(conf) {
        // scripts/pages.js reads it to preload what each address needs, then deletes it.
        conf.build.manifest = 'manifest.build.json'
      },
      /** One HTML file per address, with its own title, description and picture. */
      async afterBuild({ quasarConf }) {
        const { count, site } = await writePages(quasarConf.build.distDir, base)
        console.log(
          site
            ? ` Pages: ${count} addresses under ${site}${base}`
            : ' Pages: SITE_URL is not set, so sitemap.xml and full sharing links are left out',
        )
      },
    },

    devServer: { open: true },

    framework: {
      config: {
        brand: {},
      },
      plugins: ['Dark', 'Meta'],
    },

    animations: [],

    pwa: {
      workboxMode: 'GenerateSW',
      injectPWAMetaTags: false,
      extendPWAGenerateSWOptions(cfg) {
        // A new edition waits for the reader, see src-pwa/register-sw.js.
        cfg.skipWaiting = false
        cfg.sourcemap = false
        cfg.globPatterns = ['index.html', 'assets/**/*.{js,css,svg}', 'icons/*.{svg,png}']
        // Only the alphabets the book is written in.
        cfg.globPatterns.push('assets/*-{cyrillic,latin}-*.woff2')
        // Real files, such as the sitemap, still come from the server.
        cfg.navigateFallbackDenylist.push(/\/[^/?]+\.[^/]+$/)
      },
    },
  }
})
