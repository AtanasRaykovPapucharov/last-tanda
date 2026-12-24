// https://github.com/michael-ciniawsky/postcss-load-config
import autoprefixer from 'autoprefixer'
import postcss from 'postcss'
import { PurgeCSS } from 'purgecss'

// The Quasar components this app uses. Add a name here when you start using another one.
const USED = 'btn|checkbox|dialog|footer|header|icon|layout|page|ripple|slider|spinner|toggle'

/**
 * Quasar ships styles for every component. In a production build, only the ones in
 * use are kept, which cuts the stylesheet that blocks the first paint to a fraction.
 * The app's own styles are left alone.
 */
const trimQuasar = () => ({
  postcssPlugin: 'trim-quasar',
  async OnceExit(root) {
    const file = root.source?.input?.file || ''
    if (process.env.NODE_ENV !== 'production' || !file.includes('node_modules/quasar/')) return
    const quasar = './node_modules/quasar/src'
    const [result] = await new PurgeCSS().purge({
      css: [{ raw: root.toString() }],
      content: [
        './index.html',
        './src/**/*.{vue,js}',
        `${quasar}/components/{${USED.replaceAll('|', ',')}}/*.js`,
        `${quasar}/{composables,directives,plugins,utils}/**/*.js`,
      ],
      safelist: {
        standard: ['html', 'body', /^q-(anchor|body|drag|focus|hover|link|no|transition)/],
        deep: [new RegExp(`^q-(${USED})`), /^body--/, /^platform-/],
      },
    })
    root.removeAll()
    root.append(postcss.parse(result.css, { from: file }).nodes)
  },
})

export default {
  plugins: [autoprefixer({ overrideBrowserslist: ['baseline widely available'] }), trimQuasar()],
}
