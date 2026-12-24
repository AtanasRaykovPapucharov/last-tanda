/**
 * Pictures for sharing, drawn on the device: a tall card for the reader's ending,
 * and the wide ones that scripts/share-images.js saves into public/share.
 */
const FACE = '"Piazzolla Variable", Georgia, serif'

/** The colours in force at an element, so a card is printed in the reader's inks. */
export function coloursOf(element) {
  const css = getComputedStyle(element)
  const get = (name) => css.getPropertyValue(`--${name}`).trim()
  return {
    a: get('ink-a'),
    b: get('ink-b'),
    ink: get('ink'),
    paper: get('art-paper'),
    page: get('bg'),
    muted: get('muted'),
    blend: get('overprint'),
  }
}

/** A drawing from src/art as a picture of its own: the classes of app.scss, spelled out. */
export function sheet(drawing, c, view = '0 0 600 600') {
  const dots = (id, turn, fill) =>
    `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(${turn})"><circle cx="7" cy="7" r="3.6" fill="${fill}"/></pattern>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" preserveAspectRatio="xMidYMid slice"><style>
    svg{isolation:isolate}.a{fill:${c.a}}.b{fill:${c.b}}.p{fill:${c.paper}}.ink{fill:${c.ink}}
    .a,.b,.sa,.sb{mix-blend-mode:${c.blend}}.soft{opacity:.32}
    .sa,.sb,.sp,.spa{fill:none;stroke-width:5;stroke-linecap:round}
    .sa{stroke:${c.a}}.sb{stroke:${c.b}}.sp{stroke:${c.paper};stroke-width:4}
    .spa{stroke:${c.a};stroke-width:2;opacity:.55}
    .a.dot{fill:url(#da);opacity:.55}.b.dot{fill:url(#db);opacity:.55}
  </style><defs>${dots('da', 30, c.a)}${dots('db', 60, c.b)}</defs>${drawing}</svg>`
}

async function load(svg, width, height) {
  const sized = svg.replace('<svg ', `<svg width="${width}" height="${height}" `)
  const image = new Image()
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`
  await image.decode()
  return image
}

/** Titles are set tight, as in the app, with a little more air between the words. */
function tighten(ctx, px) {
  ctx.letterSpacing = `${-px * 0.03}px`
  ctx.wordSpacing = `${px * 0.09}px`
}

/** Breaks a title into lines that fit, and shrinks it until it takes at most `most` lines. */
function fit(ctx, text, width, size, weight, most) {
  for (let px = size; ; px -= 4) {
    ctx.font = `${weight} ${px}px ${FACE}`
    tighten(ctx, px)
    const lines = []
    for (const word of text.split(' ')) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word
      if (lines.length && ctx.measureText(longer).width <= width) lines[lines.length - 1] = longer
      else lines.push(word)
    }
    const fits = lines.length <= most && lines.every((l) => ctx.measureText(l).width <= width)
    if (fits || px < 40) return { lines, px }
  }
}

/**
 * svg      a complete picture, see sheet()
 * kicker   small line above the title
 * lines    small lines below it
 * brand    the name of the book, at the foot
 */
export async function drawCard({
  svg,
  colours: c,
  title,
  kicker = '',
  lines = [],
  brand,
  lang,
  wide = false,
  type = 'image/png',
}) {
  const w = wide ? 1200 : 1080
  let h = wide ? 630 : 1440
  const canvas = document.createElement('canvas')
  // Bulgarian letterforms, where the browser can choose them on a canvas.
  canvas.lang = lang
  const ctx = canvas.getContext('2d')
  const words = [title, kicker, brand, ...lines].join(' ')
  await Promise.all(
    [900, 700, 500].map((weight) => document.fonts.load(`${weight} 60px ${FACE}`, words)),
  )

  const left = wide ? 56 : 72
  const { lines: head, px } = wide
    ? fit(ctx, title, 476, 128, 900, 3)
    : fit(ctx, title, w - 2 * left, 160, 900, 2)
  const step = px * 0.92
  // A longer title makes the card taller, so the picture stays whole.
  if (!wide) h += (head.length - 1) * step
  // Setting the size also clears the settings of the pen.
  canvas.width = w
  canvas.height = h
  if ('lang' in ctx) ctx.lang = lang

  // The picture bleeds off the card on three sides.
  const art = wide ? { x: 540, y: 0, w: 660, h: 630 } : { x: 0, y: 0, w: 1080, h: 1010 }
  ctx.fillStyle = c.page
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = c.paper
  ctx.fillRect(art.x, art.y, art.w, art.h)
  ctx.drawImage(await load(svg, art.w, art.h), art.x, art.y, art.w, art.h)

  // The title is the third pass of ink, printed partly over the picture.
  let y = wide ? h / 2 - ((head.length - 1) * step) / 2 + px * 0.3 : art.h + px * 0.44
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = c.a
  ctx.globalCompositeOperation = c.blend
  tighten(ctx, px)
  ctx.font = `900 ${px}px ${FACE}`
  for (const line of head) {
    ctx.fillText(line, left, y)
    y += step
  }
  ctx.globalCompositeOperation = 'source-over'
  ctx.letterSpacing = '0px'

  const small = wide ? 32 : 40
  // The face is tight at this weight; give the words the air they have on the page.
  ctx.wordSpacing = `${small * 0.12}px`
  if (wide) {
    ctx.fillStyle = c.ink
    ctx.font = `700 ${small}px ${FACE}`
    if (kicker) ctx.fillText(kicker, left, 84)
    ctx.fillText(brand, left, h - 56)
  } else {
    y += small * 0.1
    ctx.fillStyle = c.ink
    for (const [i, line] of [kicker, ...lines].entries()) {
      ctx.font = `${i ? 500 : 700} ${small}px ${FACE}`
      ctx.fillText(line, left, y)
      y += small * 1.5
    }
    ctx.font = `900 ${small * 1.1}px ${FACE}`
    ctx.textAlign = 'right'
    ctx.fillText(brand, w - left, h - 66)
  }
  return new Promise((done, fail) =>
    canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('empty card'))), type, 0.86),
  )
}
