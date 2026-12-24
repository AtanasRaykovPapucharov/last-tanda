/**
 * Original music for the exercises and the dances, written for this book.
 *
 * A bar is a row of equal slots. "E5" starts a note, "-" holds it, "." is silence.
 * `steps` says how many dance steps fit in a bar; the tempo is steps per minute.
 */
const line = (...bars) => bars

export const CHORDS = {
  Am: { bass: ['A2', 'E3'], notes: ['A3', 'C4', 'E4'] },
  Dm: { bass: ['D3', 'A2'], notes: ['A3', 'D4', 'F4'] },
  E7: { bass: ['E2', 'B2'], notes: ['G#3', 'B3', 'D4'] },
  D: { bass: ['D3', 'A2'], notes: ['A3', 'D4', 'F#4'] },
  G: { bass: ['G2', 'D3'], notes: ['B3', 'D4', 'G4'] },
  A7: { bass: ['A2', 'E3'], notes: ['A3', 'C#4', 'G4'] },
}

const MINOR = [
  'Am',
  'Am',
  'E7',
  'E7',
  'E7',
  'E7',
  'Am',
  'Am',
  'Dm',
  'Am',
  'E7',
  'Am',
  'Dm',
  'Am',
  'E7',
  'Am',
]

export const RHYTHMS = {
  tango: {
    slots: 8,
    steps: 2,
    pace: 1,
    chords: MINOR,
    lead: line(
      'E5 . D#5 E5 A5 . G#5 A5',
      'C6 - B5 A5 E5 - - .',
      'D5 . C#5 D5 G#5 . A5 B5',
      'D6 - C6 B5 G#5 - - .',
      'B4 . A#4 B4 E5 . D#5 E5',
      'G#5 - F5 E5 D5 - - .',
      'C5 . B4 C5 E5 C5 B4 A4',
      'A4 - - . E5 . E5 .',
      '. . . . . . . .',
      '. . . . E4 A4 C5 E5',
      '. . . . . . . .',
      '. . E5 . C5 B4 A4 .',
      '. . . . . . . .',
      '. . . . E5 C5 A4 E4',
      '. . . . . . . .',
      '. . . . E5 . A5 .',
    ),
    strings: line(
      '. . . . . . . .',
      '. . . . . . . .',
      '. . . . . . . .',
      '. . . . . . . .',
      'E4 - - - - - - -',
      'D4 - - - - - - -',
      'C4 - - - - - - -',
      'C4 - - - - - - .',
      'F5 - - - A5 - G5 F5',
      'E5 - - - C5 - D5 E5',
      'D5 - C5 B4 G#4 - B4 D5',
      'C5 - - - A4 - - -',
      'F5 - - - A5 - G5 F5',
      'E5 - - - A5 - - -',
      'G#5 - F5 E5 D5 - C5 B4',
      'A4 - - - . . . .',
    ),
    // "x" accent, "o" light. Marcato in four, with a syncopa now and then.
    bass: ['x.o.x.o.', 'xx.ox.o.'],
    comp: ['x.o.x.o.', 'ox.ox.o.'],
    // Bars that use the second pattern.
    turn: [3, 6, 10, 14],
  },

  vals: {
    slots: 6,
    steps: 1,
    pace: 1.05,
    chords: MINOR,
    lead: line(
      'E5 - A5 - C6 -',
      'C6 - A5 - E5 .',
      'D5 - G#5 - B5 -',
      'B5 - G#5 - E5 .',
      'B4 - E5 - G#5 -',
      'F5 - E5 - D5 .',
      'C5 - E5 - A4 -',
      'C5 - B4 - A4 .',
      '. . . . . .',
      '. . A4 C5 E5 .',
      '. . . . . .',
      '. . E5 C5 A4 .',
      '. . . . . .',
      '. . E5 C5 A4 .',
      '. . . . . .',
      'A4 - - . . .',
    ),
    strings: line(
      '. . . . . .',
      '. . . . . .',
      '. . . . . .',
      '. . . . . .',
      'E4 - - - - -',
      'D4 - - - - -',
      'C4 - - - - -',
      'E4 - - - - .',
      'F5 - - - A5 -',
      'E5 - - - C5 -',
      'D5 - C5 - B4 -',
      'C5 - - - - .',
      'F5 - A5 - D6 -',
      'C6 - - - A5 -',
      'G#5 - B5 - D5 -',
      'C5 - - - - .',
    ),
    bass: ['x.....', 'x...o.'],
    comp: ['..o.o.', '..o.o.'],
    turn: [3, 7, 11],
  },

  milonga: {
    slots: 8,
    steps: 2,
    pace: 1.45,
    chords: ['D', 'D', 'A7', 'A7', 'A7', 'A7', 'D', 'D', 'G', 'D', 'A7', 'D', 'G', 'D', 'A7', 'D'],
    lead: line(
      'F#5 . . A5 . A5 F#5 .',
      'D5 . . F#5 . E5 D5 .',
      'E5 . . G5 . G5 E5 .',
      'C#5 . . E5 . D5 C#5 .',
      'E5 . . G5 . A5 G5 .',
      'E5 . . C#5 . E5 G5 .',
      'F#5 . . E5 . D5 C#5 .',
      'D5 - . . A5 . D5 .',
      'B5 . . B5 . A5 G5 .',
      'A5 . . F#5 . A5 F#5 .',
      'G5 . . E5 . F#5 G5 .',
      'F#5 - . . D5 . . .',
      'B5 . . D6 . B5 G5 .',
      'A5 . . F#5 . D5 F#5 .',
      'E5 . . G5 . F#5 E5 .',
      'D5 - . . A4 . D5 .',
    ),
    strings: line(...Array(16).fill('. . . . . . . .')),
    // The habanera, heartbeat of the milonga.
    bass: ['x..ox.o.', 'x..ox.o.'],
    comp: ['...ox.o.', '...ox.x.'],
    turn: [3, 7, 11, 15],
  },
}

const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** "A4" is 69, "G#5" is 80. */
export function midi(name) {
  const [, letter, sharp, octave] = name.match(/^([A-G])(#?)(\d)$/)
  return STEPS[letter] + (sharp ? 1 : 0) + (Number(octave) + 1) * 12
}

/** "E5 - . A5" becomes [{ slot: 0, length: 2, note: 76 }, { slot: 3, length: 1, note: 81 }]. */
export function readBar(bar) {
  const notes = []
  let open = null
  bar.split(' ').forEach((mark, slot) => {
    if (mark === '-') {
      if (open) open.length++
    } else if (mark === '.') open = null
    else {
      open = { slot, length: 1, note: midi(mark) }
      notes.push(open)
    }
  })
  return notes
}

export const TEMPO = { min: 44, max: 76, slow: 50, dance: 60 }
