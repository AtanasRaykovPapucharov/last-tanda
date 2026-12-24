import { defineStore } from 'pinia'
import { markRaw } from 'vue'
import { STATIONS } from '@/content/radio.js'
import { countPlay, findTango } from '@/utils/directory.js'

let audio
let attempt = 0

const playable = (s) => location.protocol !== 'https:' || s.urls.some((u) => u.startsWith('https:'))

export const useRadioStore = defineStore('radio', {
  persist: { pick: ['volume', 'favourites', 'current'] },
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
      audio.addEventListener('playing', () => (this.status = 'playing'))
      audio.addEventListener('waiting', () => this.isOn && (this.status = 'tuning'))
      // The phone or a headset may pause it.
      audio.addEventListener('pause', () => this.status === 'playing' && (this.status = 'off'))
      audio.addEventListener('error', () => this.status === 'playing' && (this.status = 'failed'))
      return audio
    },
    async play(station = this.current || this.stations[0]) {
      const mine = ++attempt
      const el = this.element()
      this.current = station
      this.status = 'tuning'
      this.hushed = false
      el.volume = this.volume / 100
      if (station.listed) countPlay(station.id)
      for (const url of station.urls) {
        try {
          el.src = url
          await el.play()
          if (mine === attempt) this.announce(station)
          return
        } catch {
          // Another station was chosen, or the radio was switched off meanwhile.
          if (mine !== attempt) return
        }
      }
      this.status = 'failed'
    },
    stop() {
      attempt++
      this.status = 'off'
      if (!audio) return
      audio.pause()
      // A live stream must be dropped, not paused, or it resumes minutes behind.
      audio.removeAttribute('src')
      audio.load()
    },
    toggle(station) {
      if (this.isOn && (!station || station.id === this.current?.id)) this.stop()
      else this.play(station)
    },
    setVolume(value) {
      this.volume = value
      if (audio) audio.volume = value / 100
    },
    /** The radio falls silent during a dance and comes back afterwards. */
    hush() {
      if (!this.isOn) return
      this.stop()
      this.hushed = true
    },
    unhush() {
      if (this.hushed) this.play(this.current)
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
