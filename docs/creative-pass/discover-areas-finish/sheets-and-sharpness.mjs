// Builds the before|after comparison sheets and measures the Nessebar detail's rendered sharpness against
// its 1500x643 source: Laplacian variance (fine-detail energy) over the scene's unmasked upper-right region,
// rendered at DPR 2 versus the source region it shows. 1.0 means the render keeps all of the source's detail.
// `node docs/creative-pass/discover-areas-finish/sheets-and-sharpness.mjs`
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const dir = path.join(process.cwd(), 'docs/creative-pass/discover-areas-finish')
for (const name of ['sveti-vlas-en-1440', 'sveti-vlas-en-768', 'sveti-vlas-bg-390', 'sveti-vlas-bg-1920', 'elenite-en-1440', 'elenite-en-768', 'elenite-bg-390', 'elenite-bg-1920']) {
  const a = await sharp(path.join(dir, `before-${name}.jpg`)).metadata(), b = await sharp(path.join(dir, `after-${name}.jpg`)).metadata()
  await sharp({ create: { width: a.width + b.width + 12, height: Math.max(a.height, b.height), channels: 3, background: '#888' } })
    .composite([{ input: path.join(dir, `before-${name}.jpg`), left: 0, top: 0 }, { input: path.join(dir, `after-${name}.jpg`), left: a.width + 12, top: 0 }])
    .jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(dir, `compare-${name}.jpg`))
}

async function laplacian(input, region) {
  const { data, info } = await sharp(input).extract(region).greyscale().raw().toBuffer({ resolveWithObject: true })
  const at = (x, y) => data[y * info.width + x]
  let sum = 0, sq = 0, n = 0
  for (let y = 1; y < info.height - 1; y++) for (let x = 1; x < info.width - 1; x++) {
    const v = 4 * at(x, y) - at(x - 1, y) - at(x + 1, y) - at(x, y - 1) - at(x, y + 1)
    sum += v; sq += v * v; n++
  }
  return sq / n - (sum / n) ** 2
}
const source = path.join(process.cwd(), 'src/assets/optimized/coast-nessebar-1500.webp')
// Upper-right 45% x 55% of the scene: town, peninsula and horizon, away from the left/bottom soft edges.
const share = { left: .5, top: .05, width: .45, height: .55 }
const region = (w, h) => ({ left: Math.round(w * share.left), top: Math.round(h * share.top), width: Math.round(w * share.width), height: Math.round(h * share.height) })
const sourceMeta = await sharp(source).metadata()
const reference = await laplacian(source, region(sourceMeta.width, sourceMeta.height))
const result = { method: 'Laplacian variance over the same scene region (upper-right 45%x55%); render captured at DPR 2 device pixels', source: { file: 'coast-nessebar-1500.webp', size: [sourceMeta.width, sourceMeta.height], laplacianVariance: +reference.toFixed(1) } }
for (const phase of ['before', 'after']) {
  const file = path.join(dir, `${phase}-nessebar-detail-photo-en-1440-dpr2.png`)
  const m = await sharp(file).metadata()
  const value = await laplacian(file, region(m.width, m.height))
  result[phase] = { rendered: [m.width, m.height], devicePxPerSourcePx: +(m.width / sourceMeta.width).toFixed(3), laplacianVariance: +value.toFixed(1), shareOfSourceDetail: +(value / reference).toFixed(3) }
}
fs.writeFileSync(path.join(dir, 'nessebar-sharpness.json'), JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify(result, null, 2))
