/**
 * The branching graph of the book. No prose lives here: titles, paragraphs and
 * choice labels are in ./bg.js and ./en.js under the same scene and choice ids.
 *
 * choice.to     scene id, or a list of { when, to } tried in order (last has no `when`)
 * choice.fx     { axis, embrace, ear } deltas, plus flags: [] and clues: []
 * choice.needs  condition; when unmet the choice is shown locked, with the reason
 * choice.when   condition; when unmet the choice is not shown at all
 * choice.check  a dance: { stat, min, bpm, beats }, resolved to choice.pass or choice.fail.
 *               `min` decides the result when the reader skips the rhythm game
 *
 * Conditions: { flag } { noFlag } { clue } { noClue } { allClues } { lesson }
 *             { stat: [name, min] } { any: [] } { all: [] }
 */

export const START = 'desk'

export const STATS = ['axis', 'embrace', 'ear']

export const CHAPTERS = ['london', 'paris', 'bargain', 'stage', 'aurora', 'last']

export const CLUES = [
  'sign',
  'breath',
  'photo',
  'soles',
  'ticket',
  'letter',
  'scissors',
  'tune',
  'pupil',
]

export const ENDINGS = [
  'end_exchange',
  'end_embrace',
  'end_zurda',
  'end_camera',
  'end_axis',
  'end_legend',
  'end_glass',
  // Secret: needs all nine clues.
  'end_credits',
]

export const SCENES = {
  // 1. London
  desk: {
    chapter: 'london',
    art: 'desk',
    choices: [
      { id: 'parcel', to: 'reel', fx: { ear: 1 } },
      { id: 'phone', to: 'gordon', fx: { axis: 1 } },
      { id: 'edge', to: 'table', fx: { embrace: 1 } },
    ],
  },
  table: {
    chapter: 'london',
    art: 'table',
    choices: [{ id: 'parcel', to: 'reel' }],
  },
  gordon: {
    chapter: 'london',
    art: 'desk',
    choices: [
      { id: 'truth', to: 'reel', fx: { axis: 1 } },
      { id: 'bluff', to: 'reel', fx: { ear: 1, flags: ['bluff'] } },
    ],
  },
  reel: {
    chapter: 'london',
    art: 'reel',
    choices: [
      { id: 'background', to: 'sign', fx: { ear: 1, clues: ['sign'] } },
      { id: 'feet', to: 'feet', fx: { embrace: 1, clues: ['breath'] } },
    ],
  },
  sign: {
    chapter: 'london',
    art: 'reel',
    choices: [
      { id: 'feet', to: 'feet', when: { noClue: 'breath' }, fx: { clues: ['breath'] } },
      { id: 'can', to: 'poster' },
    ],
  },
  feet: {
    chapter: 'london',
    art: 'feet',
    choices: [
      { id: 'background', to: 'sign', when: { noClue: 'sign' }, fx: { clues: ['sign'] } },
      { id: 'can', to: 'poster' },
    ],
  },
  poster: {
    chapter: 'london',
    art: 'desk',
    choices: [
      { id: 'reelcase', to: 'theatre', fx: { ear: 1, flags: ['can'] } },
      { id: 'frame', to: 'theatre', fx: { embrace: 1, flags: ['frame'] } },
      { id: 'finish', to: 'end_glass' },
    ],
  },

  // 2. Paris
  theatre: {
    chapter: 'paris',
    art: 'theatre',
    choices: [
      { id: 'door', to: 'stagedoor', fx: { axis: 1 } },
      { id: 'quay', to: 'quay', fx: { ear: 1 } },
    ],
  },
  stagedoor: {
    chapter: 'paris',
    art: 'theatre',
    choices: [
      { id: 'pay', to: 'lesson', fx: { axis: 1 } },
      { id: 'quay', to: 'quay', fx: { embrace: 1 } },
    ],
  },
  quay: {
    chapter: 'paris',
    art: 'bridge',
    choices: [
      { id: 'look', to: 'quaydance', needs: { lesson: 'cabeceo' }, fx: { ear: 1 } },
      { id: 'ask', to: 'lesson', fx: { axis: 1, flags: ['asked'] } },
      { id: 'sit', to: 'lesson', fx: { ear: 1, flags: ['sat'] } },
    ],
  },
  quaydance: {
    chapter: 'paris',
    art: 'couple',
    choices: [
      { id: 'thank', to: 'lesson', fx: { embrace: 1 } },
      { id: 'joke', to: 'lesson', fx: { axis: 1 } },
    ],
  },
  lesson: {
    chapter: 'paris',
    art: 'studio',
    choices: [
      { id: 'close', to: 'walk', fx: { embrace: 1 } },
      { id: 'why', to: 'walk', fx: { axis: 1 } },
      { id: 'metro', to: 'walk', fx: { ear: 1 } },
    ],
  },
  walk: {
    chapter: 'paris',
    art: 'feet',
    choices: [
      {
        id: 'dance',
        check: { stat: 'axis', min: 3, bpm: 58, beats: 8 },
        pass: { to: 'walkgood', fx: { axis: 1 } },
        fail: { to: 'walkfall', fx: { ear: 1 } },
      },
    ],
  },
  walkgood: {
    chapter: 'paris',
    art: 'studio',
    choices: [
      { id: 'stay', to: 'mirror', fx: { embrace: 1 } },
      { id: 'notes', to: 'mirror', fx: { ear: 1 } },
    ],
  },
  walkfall: {
    chapter: 'paris',
    art: 'studio',
    choices: [
      { id: 'laugh', to: 'mirror', fx: { embrace: 1 } },
      { id: 'again', to: 'mirror', fx: { axis: 1 } },
    ],
  },

  // 3. The bargain
  mirror: {
    chapter: 'bargain',
    art: 'studio',
    choices: [
      { id: 'hands', to: 'photo', needs: { lesson: 'abrazo' }, fx: { ear: 1, clues: ['photo'] } },
      { id: 'show', to: 'shown', fx: { embrace: 1, flags: ['shown'] } },
      { id: 'silent', to: 'silent', fx: { axis: 1, flags: ['secret'] } },
    ],
  },
  photo: {
    chapter: 'bargain',
    art: 'photo',
    choices: [
      { id: 'show', to: 'shown', fx: { embrace: 1, flags: ['shown'] } },
      { id: 'silent', to: 'silent', fx: { axis: 1, flags: ['secret'] } },
    ],
  },
  shown: {
    chapter: 'bargain',
    art: 'reel',
    choices: [
      { id: 'shake', to: 'sunday', fx: { embrace: 1, flags: ['deal'] } },
      { id: 'nopromise', to: 'sunday', fx: { axis: 1 } },
    ],
  },
  silent: {
    chapter: 'bargain',
    art: 'studio',
    choices: [
      { id: 'shake', to: 'sunday', fx: { embrace: 1, flags: ['deal'] } },
      { id: 'nopromise', to: 'sunday', fx: { axis: 1 } },
    ],
  },
  sunday: {
    chapter: 'bargain',
    art: 'mate',
    choices: [
      { id: 'parcel', to: 'parcels', fx: { ear: 1, clues: ['soles'] } },
      { id: 'city', to: 'saintdenis', fx: { embrace: 1, flags: ['confessed'] } },
    ],
  },
  parcels: {
    chapter: 'bargain',
    art: 'mate',
    choices: [
      {
        id: 'city',
        to: 'saintdenis',
        when: { noFlag: 'confessed' },
        fx: { flags: ['confessed'] },
      },
      { id: 'go', to: 'cecile', fx: { embrace: 1 } },
    ],
  },
  saintdenis: {
    chapter: 'bargain',
    art: 'mate',
    choices: [
      { id: 'parcel', to: 'parcels', when: { noClue: 'soles' }, fx: { clues: ['soles'] } },
      { id: 'go', to: 'cecile', fx: { embrace: 1 } },
    ],
  },
  cecile: {
    chapter: 'bargain',
    art: 'shoes',
    choices: [
      { id: 'who', to: 'trunk', fx: { ear: 1, clues: ['ticket'] } },
      { id: 'take', to: 'offer', fx: { ear: 1, clues: ['letter'] } },
      { id: 'leave', to: 'offer', fx: { embrace: 1 } },
    ],
  },
  trunk: {
    chapter: 'bargain',
    art: 'shoes',
    choices: [
      { id: 'take', to: 'offer', fx: { clues: ['letter'] } },
      { id: 'leave', to: 'offer', fx: { embrace: 1 } },
    ],
  },
  offer: {
    chapter: 'bargain',
    art: 'theatre',
    choices: [
      { id: 'accept', to: 'rehearsal', fx: { embrace: 1 } },
      {
        id: 'condition',
        to: 'rehearsal',
        needs: { stat: ['axis', 4] },
        fx: { axis: 1, flags: ['condition'] },
      },
      { id: 'refuse', to: 'phone', fx: { axis: 1, flags: ['refused'] } },
    ],
  },
  rehearsal: {
    chapter: 'bargain',
    art: 'feet',
    choices: [
      { id: 'yield', to: 'wings', fx: { embrace: 1 } },
      { id: 'resist', to: 'wings', fx: { axis: 1 } },
      { id: 'silence', to: 'wings', fx: { ear: 1 } },
    ],
  },

  // 4. Who is leading
  wings: {
    chapter: 'stage',
    art: 'theatre',
    choices: [
      {
        id: 'withhim',
        check: { stat: 'embrace', min: 5, bpm: 64, beats: 10 },
        pass: { to: 'applause', fx: { embrace: 1 } },
        fail: { to: 'stumble', fx: { axis: 1 } },
      },
      {
        id: 'alone',
        check: { stat: 'axis', min: 5, bpm: 64, beats: 10 },
        pass: { to: 'applause', fx: { axis: 1 } },
        fail: { to: 'stumble', fx: { ear: 1 } },
      },
    ],
  },
  applause: {
    chapter: 'stage',
    art: 'couple',
    choices: [{ id: 'follow', to: 'bridge' }],
  },
  stumble: {
    chapter: 'stage',
    art: 'feet',
    choices: [{ id: 'follow', to: 'bridge' }],
  },
  bridge: {
    chapter: 'stage',
    art: 'bridge',
    choices: [
      { id: 'pause', to: 'phone', needs: { lesson: 'pausa' }, fx: { ear: 1, embrace: 1 } },
      { id: 'sign', to: 'bridgesign', needs: { clue: 'sign' }, fx: { axis: 1, flags: ['told'] } },
      { id: 'sorry', to: 'phone', fx: { embrace: 1 } },
      { id: 'walk', to: 'phone', fx: { axis: 1 } },
    ],
  },
  bridgesign: {
    chapter: 'stage',
    art: 'bridge',
    choices: [{ id: 'letgo', to: 'phone', fx: { ear: 1 } }],
  },
  phone: {
    chapter: 'stage',
    art: 'phone',
    choices: [
      {
        id: 'ticket',
        to: 'arrival',
        fx: { embrace: 1, flags: ['ticket'], clues: ['scissors'] },
      },
      { id: 'alone', to: 'arrival', fx: { axis: 1, clues: ['scissors'] } },
    ],
  },

  // 5. Salón Aurora
  arrival: {
    chapter: 'aurora',
    art: 'jacaranda',
    choices: [
      { id: 'levi', to: 'levi', fx: { ear: 1, clues: ['tune'] } },
      { id: 'salon', to: 'salon', fx: { axis: 1 } },
    ],
  },
  levi: {
    chapter: 'aurora',
    art: 'bandoneon',
    choices: [{ id: 'salon', to: 'salon' }],
  },
  salon: {
    chapter: 'aurora',
    art: 'salon',
    choices: [
      {
        id: 'glance',
        needs: { lesson: 'cabeceo' },
        check: { stat: 'ear', min: 5, bpm: 62, beats: 8 },
        pass: { to: 'milonguero', fx: { embrace: 1, clues: ['pupil'] } },
        fail: { to: 'waiting', fx: { axis: 1 } },
      },
      { id: 'wait', to: 'waiting', fx: { ear: 1 } },
      { id: 'coat', to: 'coatcheck', fx: { embrace: 1 } },
    ],
  },
  waiting: {
    chapter: 'aurora',
    art: 'salon',
    choices: [{ id: 'coat', to: 'coatcheck', fx: { ear: 1 } }],
  },
  milonguero: {
    chapter: 'aurora',
    art: 'couple',
    choices: [{ id: 'coat', to: 'coatcheck', fx: { ear: 1 } }],
  },
  coatcheck: {
    chapter: 'aurora',
    art: 'coats',
    choices: [
      { id: 'letter', to: 'letter', needs: { clue: 'letter' }, fx: { embrace: 1 } },
      { id: 'frame', to: 'delfina', fx: { ear: 1 } },
      { id: 'name', to: 'delfina', fx: { axis: 1 } },
    ],
  },
  letter: {
    chapter: 'aurora',
    art: 'coats',
    choices: [{ id: 'go', to: 'delfina' }],
  },
  delfina: {
    chapter: 'aurora',
    art: 'tin',
    choices: [
      {
        id: 'lead',
        to: 'leading',
        needs: { any: [{ lesson: 'intercambio' }, { stat: ['axis', 6] }] },
        fx: { axis: 1, flags: ['led'] },
      },
      { id: 'follow', to: 'following', fx: { embrace: 1 } },
    ],
  },
  leading: {
    chapter: 'aurora',
    art: 'feet',
    choices: [{ id: 'tin', to: 'tin' }],
  },
  following: {
    chapter: 'aurora',
    art: 'feet',
    choices: [{ id: 'tin', to: 'tin' }],
  },
  tin: {
    chapter: 'aurora',
    art: 'tin',
    choices: [
      { id: 'splice', to: 'fax', fx: { axis: 1, flags: ['spliced'] } },
      { id: 'keep', to: 'fax', fx: { embrace: 1 } },
    ],
  },
  fax: {
    chapter: 'aurora',
    art: 'fax',
    choices: [
      {
        id: 'refuse',
        // Ramiro follows if you gave him a reason to.
        to: [
          {
            when: {
              any: [
                { flag: 'ticket' },
                { flag: 'told' },
                { flag: 'confessed' },
                { stat: ['embrace', 7] },
              ],
            },
            to: 'returns',
          },
          { to: 'absent' },
        ],
        fx: { axis: 1 },
      },
      {
        id: 'pocket',
        to: [
          {
            when: {
              any: [
                { flag: 'ticket' },
                { flag: 'told' },
                { flag: 'confessed' },
                { stat: ['embrace', 7] },
              ],
            },
            to: 'returns',
          },
          { to: 'absent' },
        ],
        fx: { ear: 1, flags: ['fax'] },
      },
    ],
  },

  // 6. The last tanda
  returns: {
    chapter: 'last',
    art: 'coats',
    choices: [
      { id: 'tell', to: 'lasttanda', fx: { axis: 1 } },
      { id: 'delfina', to: 'lasttanda', fx: { embrace: 1 } },
      { id: 'lie', to: 'end_legend' },
    ],
  },
  absent: {
    chapter: 'last',
    art: 'phone',
    choices: [
      { id: 'tell', to: 'lastalone', fx: { axis: 1 } },
      { id: 'listen', to: 'lastalone', fx: { ear: 1 } },
      { id: 'lie', to: 'end_legend' },
    ],
  },
  lasttanda: {
    chapter: 'last',
    art: 'salon',
    choices: [
      { id: 'credits', to: 'end_credits', when: { allClues: true } },
      {
        id: 'lead',
        needs: { any: [{ lesson: 'intercambio' }, { flag: 'led' }] },
        check: { stat: 'axis', min: 6, bpm: 66, beats: 12 },
        pass: { to: 'end_exchange' },
        fail: { to: 'lost' },
      },
      {
        id: 'follow',
        check: { stat: 'embrace', min: 6, bpm: 66, beats: 12 },
        pass: { to: 'end_embrace' },
        fail: { to: 'lost' },
      },
      { id: 'delfina', to: 'end_zurda' },
      { id: 'camera', to: 'end_camera' },
    ],
  },
  lastalone: {
    chapter: 'last',
    art: 'salon',
    choices: [
      { id: 'delfina', to: 'end_zurda' },
      { id: 'camera', to: 'end_camera' },
      { id: 'alone', to: 'end_axis' },
    ],
  },
  lost: {
    chapter: 'last',
    art: 'feet',
    choices: [
      { id: 'pause', to: 'end_exchange', fx: { ear: 1 } },
      { id: 'give', to: 'end_embrace', fx: { embrace: 1 } },
    ],
  },

  // Endings
  end_exchange: { chapter: 'last', art: 'couple', ending: true, choices: [] },
  end_embrace: { chapter: 'last', art: 'dawn', ending: true, choices: [] },
  end_zurda: { chapter: 'last', art: 'theatre', ending: true, choices: [] },
  end_camera: { chapter: 'last', art: 'reel', ending: true, choices: [] },
  end_axis: { chapter: 'last', art: 'dawn', ending: true, choices: [] },
  end_legend: { chapter: 'last', art: 'tin', ending: true, choices: [] },
  end_glass: { chapter: 'london', art: 'desk', ending: true, choices: [] },
  end_credits: { chapter: 'last', art: 'credits', ending: true, choices: [] },
}
