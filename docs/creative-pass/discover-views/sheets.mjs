// Before | after sheets for each view and the three compact details.
// `node docs/creative-pass/discover-views/sheets.mjs`
import path from 'node:path'
import sharp from 'sharp'

const dir = path.join(process.cwd(), 'docs/creative-pass/discover-views')
const pair = async (name, out) => {
  const a = path.join(dir, `before-${name}.jpg`), b = path.join(dir, `after-${name}.jpg`)
  const [ma, mb] = await Promise.all([sharp(a).metadata(), sharp(b).metadata()])
  await sharp({ create: { width: ma.width + mb.width + 16, height: Math.max(ma.height, mb.height), channels: 3, background: '#777' } })
    .composite([{ input: a, left: 0, top: 0 }, { input: b, left: ma.width + 16, top: 0 }]).jpeg({ quality: 76, mozjpeg: true }).toFile(path.join(dir, out))
}
for (const view of ['beaches', 'places', 'night']) for (const v of ['en-1440', 'bg-390']) await pair(`view-${view}-${v}`, `compare-view-${view}-${v}.jpg`)
for (const id of ['beach-central', 'place-nessebar', 'night-clubs']) for (const v of ['en-1440', 'bg-390']) await pair(`detail-${id}-${v}`, `compare-detail-${id}-${v}.jpg`)
