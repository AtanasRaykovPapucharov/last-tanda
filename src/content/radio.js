/**
 * Free tango stations that anyone may listen to. The app only plays their
 * public streams; nothing is recorded or stored. Notes are in the translations.
 * `urls` are tried in order.
 */
export const STATIONS = [
  {
    id: 'berlin',
    name: 'Tango Berlin',
    country: 'DE',
    urls: ['https://tango.stream.laut.fm/tango', 'https://stream.laut.fm/tango'],
    home: 'https://laut.fm/tango',
  },
  {
    id: 'bailar',
    name: 'Tangoparabailar',
    country: 'DE',
    urls: [
      'https://tangoparabailar.stream.laut.fm/tangoparabailar',
      'https://stream.laut.fm/tangoparabailar',
    ],
    home: 'https://laut.fm/tangoparabailar',
  },
  {
    id: 'nuevo',
    name: 'Tango Nuevo',
    country: 'DE',
    urls: ['https://tango-nuevo.stream.laut.fm/tango-nuevo', 'https://stream.laut.fm/tango-nuevo'],
    home: 'https://laut.fm/tango-nuevo',
  },
  {
    // Published over http only, so browsers block it on https sites.
    id: 'budapest',
    name: 'Argentine Tango Radio',
    country: 'HU',
    urls: ['http://listen.argentinetangoradio.com'],
    home: 'https://www.argentinetangoradio.com/',
  },
]
