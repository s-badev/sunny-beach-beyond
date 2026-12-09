// Read-only inventory. Run from the repository root with:
// node --import ./scripts/media-loader.mjs docs/technical-stabilization/media-inventory.mjs
import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { discoverEntries } from '../../src/lib/guideContent.ts'
import { slotIdForEntry } from '../../src/data/mediaSlots.ts'
import { mediaForEntry } from '../../src/data/discoverMedia.ts'
import { mediaManifest } from '../../src/data/mediaManifest.generated.ts'
import { planVenues } from '../../src/data/planVenues.ts'

const root = path.resolve(fileURLToPath(new URL('../../', import.meta.url)))
const checked = new Map()
async function inspect(src, width, height) {
  if (!src) return { ok: false, reason: 'empty path' }
  const file = src.startsWith('file:') ? fileURLToPath(src) : path.resolve(root, src)
  if (!checked.has(file)) {
    checked.set(file, (async () => {
      try {
        const metadata = await sharp(file).metadata()
        await sharp(file).stats() // Decode the pixels as well as reading the header.
        return { file: path.relative(root, file).replaceAll('\\', '/'), width: metadata.width, height: metadata.height, format: metadata.format, ok: true }
      } catch (error) { return { file: path.relative(root, file).replaceAll('\\', '/'), ok: false, reason: error.message } }
    })())
  }
  const actual = await checked.get(file)
  return { ...actual, declared: [width, height ?? 'not recorded'], ok: actual.ok && actual.width === width && (height == null || actual.height === height) }
}
async function sourceStatus(record) {
  if (!record?.originalFile || !record.sourceSha256) return 'unrecorded'
  try {
    const bytes = await fs.readFile(path.join(root, record.originalFile))
    return createHash('sha256').update(bytes).digest('hex') === record.sourceSha256 ? 'hash matches recorded original' : 'HASH MISMATCH'
  } catch (error) { return 'original unavailable: ' + error.code }
}
const rows = []
for (const entry of discoverEntries) {
  const slot = slotIdForEntry(entry), record = mediaManifest[slot], media = mediaForEntry(entry)
  const variants = record?.variants ?? (media ? [
    { src: media.small, width: media.smallWidth },
    { src: media.large, width: media.width, height: media.height },
  ] : [])
  rows.push({ record: entry.id, slot, mapping: record ? 'published manifest' : media ? 'documented legacy' : 'absent',
    variants: await Promise.all(variants.map(v => inspect(v.src, v.width, v.height))),
    original: await sourceStatus(record), rights: record?.rightsStatus ?? 'legacy: inspect credits separately' })
}
for (const venues of Object.values(planVenues)) for (const venue of venues) {
  const record = mediaManifest[venue.photoSlot]
  rows.push({ record: venue.name, slot: venue.photoSlot, mapping: record ? 'published manifest' : 'absent',
    variants: await Promise.all((record?.variants ?? []).map(v => inspect(v.src, v.width, v.height))),
    original: await sourceStatus(record), rights: record?.rightsStatus ?? 'unrecorded' })
}
const failures = rows.filter(row => row.mapping === 'absent' || row.variants.length === 0 || row.variants.some(v => !v.ok) || row.original === 'HASH MISMATCH')
console.log(JSON.stringify({ date: new Date().toISOString(), discover: rows.slice(0, discoverEntries.length), venues: rows.slice(discoverEntries.length), failures }, null, 2))
if (failures.length) process.exitCode = 1
