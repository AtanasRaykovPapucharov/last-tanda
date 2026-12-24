/** The illustrations in src/art. Each is fetched when it is first needed. */
const files = import.meta.glob('../art/*.svg', { query: '?raw', import: 'default' })
const shelf = new Map()

export function picture(name) {
  if (!shelf.has(name)) {
    const load = files[`../art/${name}.svg`]
    shelf.set(
      name,
      load().then(
        // Only the drawing itself: the frame around it comes from SceneArt.
        (svg) => svg.replace(/^[^>]*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, ''),
        () => {
          // Offline: leave the paper blank and try again next time.
          shelf.delete(name)
          return ''
        },
      ),
    )
  }
  return shelf.get(name)
}

/** Fetches the pictures of the next scenes while the reader is still reading. */
export function fetchAhead(names) {
  const later = window.requestIdleCallback || ((run) => setTimeout(run, 300))
  later(() => names.forEach(picture))
}
