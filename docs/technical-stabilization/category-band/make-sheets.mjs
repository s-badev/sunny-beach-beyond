import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.dirname(fileURLToPath(import.meta.url))

async function sheet(width, output, targetWidth) {
  const before = await sharp(path.join(root, `before-${width}.jpg`)).resize({ width: targetWidth }).jpeg({ quality: 78 }).toBuffer()
  const after = await sharp(path.join(root, `after-${width}.jpg`)).resize({ width: targetWidth }).jpeg({ quality: 78 }).toBuffer()
  const metadata = await sharp(before).metadata()
  const heading = Buffer.from(`<svg width="${targetWidth * 2}" height="40"><rect width="100%" height="100%" fill="#082a3c"/><text x="18" y="27" fill="#faf7ef" font-family="Arial" font-size="18">Before</text><text x="${targetWidth + 18}" y="27" fill="#faf7ef" font-family="Arial" font-size="18">After</text></svg>`)
  await sharp({ create: { width: targetWidth * 2, height: metadata.height + 40, channels: 3, background: '#082a3c' } })
    .composite([{ input: heading, top: 0, left: 0 }, { input: before, top: 40, left: 0 }, { input: after, top: 40, left: targetWidth }])
    .jpeg({ quality: 78 })
    .toFile(path.join(root, output))
}

await sheet(1440, 'compare-desktop.jpg', 720)
await sheet(390, 'compare-mobile.jpg', 390)
