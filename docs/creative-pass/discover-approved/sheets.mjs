// Builds the comparison sheets: before (app at 82ec991) | prototype (2aab709) | after (this implementation).
// `node docs/creative-pass/discover-approved/sheets.mjs` (after the final-*.jpg and detail captures exist)
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
sharp.cache(false)
const root = process.cwd(), dir = path.join(root, 'docs/creative-pass/discover-approved')
const before = name => path.join(root, 'docs/creative-pass/discover-views', `after-view-${name}.jpg`)
const proto = name => path.join(root, 'docs/design/discover-prototype/evidence', `${name}.jpg`)
const after = name => path.join(dir, `final-${name}.jpg`)
async function sheet(out, columns, width) {
  const tiles = await Promise.all(columns.map(async file => sharp(fs.readFileSync(file)).resize({ width }).toBuffer()))
  const heights = await Promise.all(tiles.map(async t => (await sharp(t).metadata()).height))
  await sharp({ create: { width: columns.length * (width + 16) - 16, height: Math.max(...heights), channels: 3, background: '#777' } })
    .composite(tiles.map((input, i) => ({ input, left: i * (width + 16), top: 0 }))).jpeg({ quality: 74, mozjpeg: true }).toFile(path.join(dir, out))
}
await sheet('1-areas-en-1440-before-prototype-after.jpg', [before('areas-en-1440'), proto('areas-en-1440'), after('areas-en-1440')], 560)
await sheet('2-areas-bg-390-before-prototype-after.jpg', [before('areas-bg-390'), proto('areas-bg-390'), after('areas-bg-390')], 390)
await sheet('3-beaches-en-1440-before-prototype-after.jpg', [before('beaches-en-1440'), proto('beaches-en-1440'), after('beaches-en-1440')], 560)
await sheet('4-beaches-bg-390-before-prototype-after.jpg', [before('beaches-bg-390'), proto('beaches-bg-390'), after('beaches-bg-390')], 390)
await sheet('5-places-en-1440-before-prototype-after.jpg', [before('places-en-1440'), proto('places-en-1440'), after('places-en-1440')], 560)
await sheet('6-night-before-prototype-after-1440-and-390.jpg', [before('night-en-1440'), proto('night-en-1440'), after('night-en-1440'), after('night-bg-390')], 480)
await sheet('7-details-prototype-vs-after.jpg', [proto('detail-area-en-1440'), path.join(dir, 'cp4-detail-area-nessebar-en-1440.jpg'), proto('detail-night-en-1440'), path.join(dir, 'cp4-detail-night-clubs-en-1440.jpg'), path.join(dir, 'cp4-detail-beach-elenite-en-1440.jpg')], 600)
