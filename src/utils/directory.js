/**
 * Radio Browser, a free community directory of radio stations.
 * https://api.radio-browser.info: no key needed, station data is public domain.
 */
const FALLBACK = ['de1.api.radio-browser.info', 'fi1.api.radio-browser.info']
const LIMIT = 24

let hosts

const get = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(9000) })
  if (!response.ok) throw new Error(`${response.status} ${url}`)
  return response.json()
}

/** The directory asks apps to pick a random server and to move on if one is down. */
async function servers() {
  if (hosts) return hosts
  try {
    const list = await get('https://all.api.radio-browser.info/json/servers')
    const names = [...new Set(list.map((s) => s.name).filter(Boolean))]
    hosts = names.sort(() => Math.random() - 0.5)
  } catch {
    hosts = []
  }
  hosts = [...new Set([...hosts, ...FALLBACK])]
  return hosts
}

async function ask(path) {
  let failure
  for (const host of await servers()) {
    try {
      return await get(`https://${host}${path}`)
    } catch (error) {
      failure = error
    }
  }
  throw failure
}

/** Keeps stations this browser can play on this page. */
export function choose(list, { secure, hls }) {
  const seen = new Set()
  return list
    .filter((s) => {
      const url = s.url_resolved || s.url
      if (!url || !/\btango\b/i.test(`${s.tags} ${s.name}`)) return false
      if (secure && !url.startsWith('https:')) return false
      if (s.hls && !hls) return false
      const key = s.name.trim().toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, LIMIT)
    .map((s) => ({
      id: s.stationuuid,
      name: s.name.trim(),
      country: s.countrycode || '',
      bitrate: s.bitrate || 0,
      urls: [s.url_resolved || s.url],
      home: /^https?:/.test(s.homepage) ? s.homepage : '',
      listed: true,
    }))
}

export async function findTango() {
  const list = await ask(
    '/json/stations/search?tag=tango&hidebroken=true&order=votes&reverse=true&limit=120',
  )
  return choose(list, {
    secure: location.protocol === 'https:',
    hls: !!document.createElement('audio').canPlayType('application/vnd.apple.mpegurl'),
  })
}

/** Tells the directory a station was played, which is how it ranks them. */
export function countPlay(id) {
  ask(`/json/url/${id}`).catch(() => {})
}
