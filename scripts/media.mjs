import './media-loader.mjs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
// Prevent cached file handles from retaining locks on Windows.
sharp.cache(false)
const { mediaSlots } = await import('../src/data/mediaSlots.ts')
const root = fileURLToPath(new URL('../', import.meta.url))
const inbox = path.join(root, 'media-src/inbox'), originals = path.join(root, 'media-src/originals')
const photos = path.join(root, 'src/assets/photos'), csvPath = path.join(root, 'media-src/credits.csv')
const manifestPath = path.join(root, 'src/data/mediaManifest.generated.ts')
const extensions = /\.(jpg|jpeg|png|webp)$/i
const columns = ['file', 'kind', 'author', 'license', 'source_url', 'changes', 'alt_bg', 'alt_en']
const kinds = ['actual', 'regional', 'illustrative']
const licenses = ['own', 'CC0', 'CC BY', 'CC BY-SA', 'Unsplash', 'Pexels', 'other']
const exists = async p => fs.access(p).then(() => true, () => false)
const list = async p => exists(p).then(async yes => yes ? fs.readdir(p, { withFileTypes: true }).then(rows => rows.filter(r => r.isFile()).map(r => r.name)) : [])
// RFC4180-style CSV, including quoted commas/newlines and doubled quotes.
function parseCsv(raw) {
  const rows = []; let row = [], cell = '', quoted = false
  raw = raw.replace(/^\uFEFF/, '')
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (c === '"') { if (quoted && raw[i + 1] === '"') { cell += '"'; i++ } else quoted = !quoted }
    else if (!quoted && (c === ',' || c === '\n')) { row.push(cell); cell = ''; if (c === '\n') { rows.push(row); row = [] } }
    else if (c !== '\r' || quoted) cell += c
  }
  if (quoted) throw Error('Unclosed CSV quote')
  if (cell || row.length) rows.push([...row, cell])
  if (rows.shift()?.join(',') !== columns.join(',')) throw Error('credits.csv header does not match the documented columns')
  const result = new Map()
  for (const row of rows.filter(r => r.some(Boolean))) {
    if (row.length !== columns.length) throw Error('CSV row has wrong column count: ' + row[0])
    const credit = Object.fromEntries(columns.map((c, i) => [c, row[i].trim()]))
    const key = credit.file.toLowerCase()
    if (path.basename(credit.file) !== credit.file || !extensions.test(credit.file)) throw Error('Unsafe/unsupported credit filename: ' + credit.file)
    if (result.has(key)) throw Error('Duplicate case-insensitive credit row: ' + credit.file)
    result.set(key, credit)
  }
  return result
}
function invalid(credit) {
  if (!kinds.includes(credit.kind)) return 'missing/invalid kind'
  if (!licenses.includes(credit.license)) return 'missing/unsupported license'
  if (!credit.author || !credit.source_url) return 'author and source are required'
  if (credit.license !== 'own') {
    try { const source = new URL(credit.source_url); if (!['http:', 'https:'].includes(source.protocol) || source.username || source.password) return 'source must be a public HTTP(S) URL' }
    catch { return 'source must be a public HTTP(S) URL' }
  }
  if (credit.license === 'other' && !credit.changes) return 'other license requires an explanation in changes'
  return null
}
const slotFor = file => mediaSlots.find(s => s.id === path.parse(file).name.toLowerCase())
function distance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] !== b[j - 1]))
    previous = current
  }
  return previous[b.length]
}
function altFor(credit, slot) {
  const prefix = credit.kind === 'regional' ? { bg: 'Регионална крайбрежна снимка за ', en: 'Regional coastal photograph for ' } : credit.kind === 'illustrative' ? { bg: 'Илюстративна снимка за ', en: 'Illustrative photograph for ' } : { bg: '', en: '' }
  return { bg: credit.alt_bg || prefix.bg + slot.label.bg, en: credit.alt_en || prefix.en + slot.label.en }
}
function requiredCredit(credit, slot, checkedAt, changes) {
  if (!['CC BY', 'CC BY-SA'].includes(credit.license) && !(credit.license === 'other' && /attribution:required/i.test(credit.changes))) return undefined
  const explicit = credit.changes.match(/https:\/\/creativecommons\.org\/licenses\/[a-z-]+\/\d\.\d\//)?.[0]
  const version = explicit?.match(/\/(\d\.\d)\/$/)?.[1]
  const licenseUrl = explicit || (credit.license === 'CC BY-SA' ? 'https://creativecommons.org/licenses/by-sa/' : credit.license === 'CC BY' ? 'https://creativecommons.org/licenses/by/' : credit.source_url)
  return { title: slot.label.en, author: credit.author, license: credit.license + (version ? ' ' + version : ''), licenseUrl, sourceUrl: credit.source_url, checkedAt, changes }
}
async function readManifest() { return (await import(new URL('../src/data/mediaManifest.generated.ts', import.meta.url).href)).mediaManifest }
async function writeManifest(manifest) {
  const imports = []; let i = 0
  const records = Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)).map(([id, item]) => {
    const variants = item.variants.map(v => {
      const variable = `photo${i++}`
      imports.push(`import ${variable} from '../assets/photos/${v.file}'`)
      return `{ src: ${variable}, file: ${JSON.stringify(v.file)}, width: ${v.width}, height: ${v.height} }`
    })
    const metadata = { ...item }; delete metadata.variants
    return `  ${JSON.stringify(id)}: { ...${JSON.stringify(metadata)}, variants: [${variants.join(', ')}] },`
  })
  await fs.writeFile(manifestPath, `// Generated by media:sync. Do not edit by hand.\nimport type { ManifestPhoto } from './mediaTypes'\n${imports.join('\n')}${imports.length ? '\n' : ''}export const mediaManifest: Record<string, ManifestPhoto> = {\n${records.join('\n')}${records.length ? '\n' : ''}}\n`)
}
async function check(manifest, credits) {
  const errors = [], expected = new Set()
  for (const [id, item] of Object.entries(manifest)) {
    const slot = mediaSlots.find(s => s.id === id), row = credits.get(item.file.toLowerCase())
    if (!slot || item.slotId !== id || !row || invalid(row) || row.kind !== item.kind || row.author !== item.author || row.license !== item.license || row.source_url !== item.sourceUrl || !item.alt.bg || !item.alt.en) errors.push(id + ': invalid slot/credits/alt/kind')
    if (slot && row && JSON.stringify(altFor(row, slot)) !== JSON.stringify(item.alt)) errors.push(id + ': alt does not match credits')
    if (!item.variants.length) errors.push(id + ': no variants')
    for (const v of item.variants) {
      if (path.basename(v.file) !== v.file || !v.file.endsWith('.webp')) { errors.push(id + ': unsafe asset filename'); continue }
      if (expected.has(v.file)) errors.push(id + ': duplicate asset')
      expected.add(v.file)
      try {
        const m = await sharp(path.join(photos, v.file)).metadata()
        if (m.width !== v.width || m.height !== v.height || Math.abs(v.width / v.height - 1.5) > .005 || m.exif || m.xmp || m.iptc) errors.push(v.file + ': dimensions/aspect/metadata mismatch')
      } catch (error) { errors.push(v.file + ': ' + error.message) }
    }
  }
  for (const file of await list(photos)) if (!expected.has(file)) errors.push('Unmanifested asset: ' + file)
  if (errors.length) throw Error(errors.join('\n'))
  console.log(`CHECK OK: ${Object.keys(manifest).length} published slots, ${expected.size} assets; credits/alt/kind/dimensions/metadata match`)
}
async function sync(manifest, credits) {
  // A previous failed import must be reviewed before publishing more assets.
  await check(manifest, credits)
  const report = { published: [], held: [], unmatched: [], warnings: [], errors: [] }
  await fs.mkdir(inbox, { recursive: true }); await fs.mkdir(originals, { recursive: true }); await fs.mkdir(photos, { recursive: true })
  for (const file of await list(inbox)) {
    const slot = extensions.test(file) ? slotFor(file) : null
    if (!slot) { report.unmatched.push({ file, suggestions: mediaSlots.map(s => ({ id: s.id, d: distance(path.parse(file).name.toLowerCase(), s.id) })).sort((a, b) => a.d - b.d).slice(0, 3).map(s => s.id) }); continue }
    const row = credits.get(file.toLowerCase())
    if (!row || invalid(row) || manifest[slot.id]) { report.held.push({ file, reason: !row ? 'Missing credits row' : invalid(row) || 'Slot already published; review replacement manually' }); continue }
    try {
      const input = path.join(inbox, file), buffer = await fs.readFile(input)
      const hash = createHash('sha256').update(buffer).digest('hex').slice(0, 12)
      const m = await sharp(buffer).metadata(), rotated = [5, 6, 7, 8].includes(m.orientation)
      const w = rotated ? m.height : m.width, h = rotated ? m.width : m.height
      if (!w || !h) throw Error('Cannot read dimensions')
      if (w < slot.minWidth) report.warnings.push(`${file}: ${w}px below ${slot.minWidth}px minimum`)
      if (h > w) report.warnings.push(`${file}: portrait source, 3:2 centre crop needs review`)
      const available = Math.floor(Math.min(w, h * 1.5))
      const widths = [640, 960, 1280, 1600].filter(width => width <= available)
      if (!widths.length) widths.push(available)
      const variants = []
      for (const width of widths) {
        const filename = `${slot.id}-${hash}-${width}.webp`, output = path.join(photos, filename)
        if (await exists(output)) throw Error('Refusing to overwrite ' + filename)
        const height = Math.round(width / 1.5)
        await sharp(buffer).rotate().resize(width, height, { fit: 'cover', withoutEnlargement: true }).webp({ quality: 82 }).toFile(output)
        variants.push({ src: '', file: filename, width, height })
      }
      const checkedAt = new Date().toISOString().slice(0, 10)
      const changes = [row.changes, 'Orientation normalized; centre crop to 3:2; resize; WebP quality82; EXIF/GPS stripped.'].filter(Boolean).join(' ')
      let destination = path.join(originals, file)
      if (await exists(destination)) destination = path.join(originals, `${path.parse(file).name}-${hash}${path.extname(file)}`)
      if (await exists(destination)) throw Error('Original archive collision; file remains in inbox')
      // Persist the manifest before archiving; failures retain the recoverable source.
      manifest[slot.id] = { slotId: slot.id, file, kind: row.kind, author: row.author, license: row.license, sourceUrl: row.source_url, alt: altFor(row, slot), checkedAt, changes, verification: 'owner declaration; rights and exact location not independently verified', variants, credit: requiredCredit(row, slot, checkedAt, changes) }
      await writeManifest(manifest)
      await fs.rename(input, destination)
      report.published.push({ file, slot: slot.id, widths, original: path.relative(root, destination) })
    } catch (error) { report.errors.push({ file, error: error.message }) }
  }
  console.log(JSON.stringify(report, null, 2))
  if (report.errors.length) process.exitCode = 1
}
async function slots(manifest) {
  const status = slot => manifest[slot.id] || slot.legacyReady ? 'photo ready' : 'placeholder'
  console.table(mediaSlots.map(s => ({ id: s.id, scope: s.scope, subject: s.label.en, aspect: s.aspect, minWidth: s.minWidth, kind: s.expectedKind, status: status(s) })))
  console.log('Unmatched inbox:', (await list(inbox)).filter(file => !extensions.test(file) || !slotFor(file)))
  if (process.argv.includes('--write-docs')) {
    const table = mediaSlots.map(s => `| ${s.id} | \`${s.id}.{jpg,jpeg,png,webp}\` | ${s.label.en} / ${s.label.bg} | ${s.aspect} | ${s.minWidth} | ${status(s)}${s.legacyReady && !manifest[s.id] ? ' (legacy; rights/location see media credits)' : ''} | ${s.expectedKind} |`).join('\n')
    await fs.writeFile(path.join(root, 'docs/MEDIA-SLOTS.md'), `# Photo slots\n\nDerived from real Discover IDs, the seven existing venue names and seven illustrative venue types. ${mediaSlots.length} slots. Venue slots are reserved only; Plan is unchanged. Photo ready is availability, not rights clearance.\n\n| Slot ID | Accepted filename (one extension) | Desired subject | Aspect | Minimum width px | Current status | Expected kind |\n|---|---|---|---|---|---|---|\n${table}\n\n## How to add a photo\n\nSee [media-src/README.md](../media-src/README.md). Drop the named file into ignored inbox, supply credits, run media:sync/check and build. Every converted source must have rights and accurate subject review before release. Regional/illustrative kinds can be declared where appropriate; illustrative named venue media needs its visible tag. Do not imply that a generic food/night category is a verified venue. Defaults centre-crop: review important subjects in the 3:2 card and shorter dialog header.\n`)
  }
}
try {
  const credits = parseCsv(await fs.readFile(csvPath, 'utf8')), manifest = await readManifest()
  const action = process.argv[2]
  if (action === 'sync') await sync(manifest, credits)
  else if (action === 'slots') await slots(manifest)
  else if (action === 'check') await check(manifest, credits)
  else throw Error('Use slots | sync | check')
} catch (error) { console.error('MEDIA ERROR:', error.message); process.exitCode = 1 }
