// Composes before/after sheets from two folders of per-frame PNGs written by
// render-frames.mjs: one rendered from commit 81782e9, one from this revision.
// Run from the repository root:
//   node docs/storyboard/tools/before-after.mjs <beforeDir> <afterDir>
// Writes docs/storyboard/frames/before-after-{1440,390}-{en,bg}.jpg.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const [beforeDir, afterDir] = process.argv.slice(2)
if (!beforeDir || !afterDir) throw new Error('usage: before-after.mjs <beforeDir> <afterDir>')
const out = path.join(process.cwd(), 'docs/storyboard/frames')
// Old D8 (Sveti Vlas at sunset) corresponds to the new D8b.
const pairs = {
  d: [['d5', 'd5', 'Coast overture'], ['d6', 'd6', 'Sunny Beach settled'], ['d7', 'd7', 'Hand-over to Nessebar'], ['d8', 'd8b', 'Sveti Vlas, sunset'], ['d9', 'd9', 'Nessebar pause']],
  m: [['m4', 'm4', 'Overview map'], ['m5', 'm5', 'Nessebar chapter'], ['m6', 'm6', 'Sveti Vlas'], ['m7', 'm7', 'Elenite, dusk'], ['m8', 'm8', 'Nessebar pause']],
}
const label = (text, w, dark) => Buffer.from(`<svg width="${w}" height="34" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="${dark ? '#082A3C' : '#79551F'}"/><text x="10" y="23" font-family="Arial" font-size="16" fill="#FAF7EF">${text.replaceAll('&', '&amp;')}</text></svg>`)
for (const lang of ['en', 'bg']) for (const kind of ['d', 'm']) {
  const scale = kind === 'd' ? .45 : .55, gap = 12, items = []
  for (const [oldId, newId, title] of pairs[kind]) {
    const before = path.join(beforeDir, `${lang}-${oldId}.png`), after = path.join(afterDir, `${lang}-${newId}.png`)
    const meta = await sharp(before).metadata()
    const w = Math.round(meta.width * scale), h = Math.round(meta.height * scale)
    items.push({ w, h, before: await sharp(before).resize(w, h).toBuffer(), after: await sharp(after).resize(w, h).toBuffer(),
      beforeLabel: `81782e9 · ${oldId.toUpperCase()} · ${title}`, afterLabel: `Revision 1 · ${newId.toUpperCase()} · ${title}` })
  }
  const { w, h } = items[0], cell = h + 34
  const composite = []
  // Desktop: one pair per row (before | after). Mobile: before row above after row.
  items.forEach((it, i) => {
    const [bx, by, ax, ay] = kind === 'd' ? [0, i * (cell + gap), w + gap, i * (cell + gap)] : [i * (w + gap), 0, i * (w + gap), cell + gap * 2]
    composite.push({ input: label(it.beforeLabel, w, false), left: bx, top: by }, { input: it.before, left: bx, top: by + 34 })
    composite.push({ input: label(it.afterLabel, w, true), left: ax, top: ay }, { input: it.after, left: ax, top: ay + 34 })
  })
  const width = kind === 'd' ? w * 2 + gap : items.length * (w + gap) - gap
  const height = kind === 'd' ? items.length * (cell + gap) - gap : cell * 2 + gap * 2
  const file = path.join(out, `before-after-${kind === 'd' ? '1440' : '390'}-${lang}.jpg`)
  await sharp({ create: { width, height, channels: 3, background: '#E6E1D6' } }).composite(composite).jpeg({ quality: 74, mozjpeg: true }).toFile(file)
  console.log(path.relative(process.cwd(), file))
}
