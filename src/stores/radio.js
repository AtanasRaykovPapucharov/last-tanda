import { defineStore } from 'pinia'
import { markRaw } from 'vue'
import { STATIONS } from '@/content/radio.js'
import { countPlay, findTango } from '@/utils/directory.js'

let audio
let attempt = 0
// Who needs silence right now: a dance, an exercise, a voice, a video.
const quiet = new Set()
// The chosen station has been heard, so it is worth coming back to when it breaks off.
let heard = false
// Trying the addresses of a station; its errors are expected and handled there.
let busy = false
let losses = 0
let timer

const playable = (s) => location.protocol !== 'https:' || s.urls.some((u) => u.startsWith('https:'))

export const useRadioStore = defineStore('radio', {
  // Each tab has a radio of its own.
  persist: { pick: ['volume', 'favourites', 'current'], follow: false },
  state: () => ({
    volume: 60,
    // Whole stations, so favourites from the directory work without it.
    favourites: [],
    current: null,
    // off, tuning, playing, failed
    status: 'off',
    found: [],
    // idle, loading, done, failed
    search: 'idle',
    // Silenced for a while; it comes back when nobody needs silence any more.
    hushed: false,
  }),
  getters: {
    isOn: (s) => s.status === 'playing' || s.status === 'tuning',
    /** Favourites first, then the built-in stations, then what the directory found. */
    stations: (s) => {
      const seen = new Set()
      return [...s.favourites, ...STATIONS.filter(playable), ...s.found].filter(
        (st) => !seen.has(st.name.toLowerCase()) && seen.add(st.name.toLowerCase()),
      )
    },
    isFavourite: (s) => (station) => s.favourites.some((f) => f.id === station.id),
  },
  actions: {
    element() {
      if (audio) return audio
      audio = markRaw(new Audio())
      audio.preload = 'none'
      audio.addEventListener('playing', () => {
        clearTimeout(timer)
        heard = true
        this.status = 'playing'
        // A stream that holds for a while has earned a new set of retries.
        timer = setTimeout(() => (losses = 0), 20000)
      })
      audio.addEventListener('waiting', () => {
        if (busy || !this.isOn) return
        this.status = 'tuning'
        clearTimeout(timer)
        timer = setTimeout(() => this.lost(), 12000)
      })
      // The phone or a headset may pause it. A stream that has ended is another matter.
      audio.addEventListener('pause', () => {
        if (this.status === 'playing' && !audio.ended) this.stop()
      })
      audio.addEventListener('error', () => this.lost())
      audio.addEventListener('ended', () => this.lost())
      // Out of the tunnel: go on with the station that was playing.
      window.addEventListener('online', () => {
        if (this.status !== 'failed' || !heard || quiet.size) return
        losses = 0
        this.play(this.current, true)
      })
      return audio
    },
    /** `again` means the app is coming back to a broken stream by itself. */
    async play(station = this.current || this.stations[0], again = false) {
      const mine = ++attempt
      const el = this.element()
      clearTimeout(timer)
      if (!again) {
        losses = 0
        heard = false
        if (station.listed) countPlay(station.id)
      }
      this.current = station
      this.status = 'tuning'
      this.hushed = false
      el.volume = this.volume / 100
      busy = true
      for (const url of station.urls) {
        try {
          el.src = url
          await el.play()
          if (mine !== attempt) return
          busy = false
          this.announce(station)
          return
        } catch {
          // Another station was chosen, or the radio was switched off meanwhile.
          if (mine !== attempt) return
        }
      }
      busy = false
      if (again) this.lost()
      else this.status = 'failed'
    },
    /** A stream that was playing has broken off. Tries again, each time a little later. */
    lost() {
      if (busy || !heard || !this.isOn) return
      clearTimeout(timer)
      if (losses < 3 && navigator.onLine) {
        this.status = 'tuning'
        timer = setTimeout(() => this.play(this.current, true), 1000 * 2 ** losses++)
        return
      }
      this.drop()
      this.status = 'failed'
    },
    /** A live stream must be dropped, not paused, or it resumes minutes behind. */
    drop() {
      attempt++
      busy = false
      clearTimeout(timer)
      if (!audio) return
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      if ('mediaSession' in navigator) navigator.mediaSession.metadata = null
    },
    stop() {
      this.status = 'off'
      this.hushed = false
      heard = false
      this.drop()
    },
    toggle(station) {
      if (this.isOn && (!station || station.id === this.current?.id)) this.stop()
      else this.play(station)
    },
    setVolume(value) {
      this.volume = value
      if (audio) audio.volume = value / 100
    },
    /** Falls silent for as long as anybody needs it, and comes back afterwards. */
    hush(who) {
      quiet.add(who)
      if (!this.isOn) return
      this.stop()
      this.hushed = true
    },
    unhush(who) {
      quiet.delete(who)
      // The next scene may start reading at once, so the radio waits a moment.
      setTimeout(() => {
        if (this.hushed && !quiet.size) this.play(this.current)
      }, 500)
    },
    toggleFavourite(station) {
      this.favourites = this.isFavourite(station)
        ? this.favourites.filter((f) => f.id !== station.id)
        : [...this.favourites, station]
    },
    async findMore() {
      this.search = 'loading'
      try {
        this.found = await findTango()
        this.search = 'done'
      } catch {
        this.search = 'failed'
      }
    },
    /** Shows the station on the lock screen, with a working stop button. */
    announce(station) {
      if (!('mediaSession' in navigator)) return
      navigator.mediaSession.metadata = new MediaMetadata({ title: station.name, artist: 'Tango' })
      navigator.mediaSession.setActionHandler('play', () => this.play())
      navigator.mediaSession.setActionHandler('pause', () => this.stop())
      navigator.mediaSession.setActionHandler('stop', () => this.stop())
    },
  },
})
