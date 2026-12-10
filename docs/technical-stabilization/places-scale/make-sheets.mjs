// Assemble matching before/after production-preview captures; no image content is altered.
import sharp from 'sharp'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const out = path.dirname(fileURLToPath(import.meta.url))
for (const [name, width] of [['places-1440', 900], ['compact-1440', 900], ['places-390', 390]]) {
  const before = await sharp(path.join(out, `before-${name}.jpg`)).resize({ width }).jpeg({ quality: 78 }).toBuffer()
  const after = await sharp(path.join(out, `after-${name}.jpg`)).resize({ width }).jpeg({ quality: 78 }).toBuffer()
  const height = (await sharp(before).metadata()).height
  const label = Buffer.from(`<svg width="${width * 2}" height="36"><rect width="100%" height="100%" fill="#082a3c"/><text x="18" y="25" fill="#faf7ef" font-family="Arial" font-size="17">Before</text><text x="${width + 18}" y="25" fill="#faf7ef" font-family="Arial" font-size="17">After</text></svg>`)
  await sharp({ create: { width: width * 2, height: height + 36, channels: 3, background: '#faf7ef' } })
    .composite([{ input: label, top: 0, left: 0 }, { input: before, top: 36, left: 0 }, { input: after, top: 36, left: width }])
    .jpeg({ quality: 78 }).toFile(path.join(out, `compare-${name}.jpg`))
}
