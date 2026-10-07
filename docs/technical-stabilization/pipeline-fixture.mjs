// Isolated transaction test. Never invokes media:sync in the owner checkout.
// Run from the repository root: node docs/technical-stabilization/pipeline-fixture.mjs
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import sharp from 'sharp'

const root = path.resolve(fileURLToPath(new URL('../../', import.meta.url)))
const out = path.dirname(fileURLToPath(import.meta.url))
const fixture = await fs.mkdtemp(path.join(os.tmpdir(), 'sunny-pipeline-'))
const report = { date: new Date().toISOString(), fixture, checks: [], failures: [], commands: [], cleanup: 'pending' }
const assert = (name, pass, evidence) => { report.checks.push({ name, pass: !!pass, evidence }); if (!pass) throw Error(name) }
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const read = file => fs.readFile(path.join(fixture, file))
const ownSlot = 'venue-the-funny-pub'
const csvRow = (header, file) => {
  const values = { file, kind: 'illustrative', author: 'SYNTHETIC FIXTURE', license: 'own', source_url: 'local synthetic test', changes: 'Isolated transaction test', alt_bg: 'Синтетична тестова снимка.', alt_en: 'Synthetic test photograph.', slot_id: ownSlot }
  return header.map(key => '"' + String(values[key] ?? '').replaceAll('"', '""') + '"').join(',')
}
function command(...args) {
  const result = spawnSync(process.execPath, ['scripts/media.mjs', ...args], { cwd: fixture, encoding: 'utf8', windowsHide: true })
  report.commands.push({ args, exit: result.status, output: (result.stdout + result.stderr).slice(0, 3000) })
  return { exit: result.status, text: result.stdout + result.stderr, json: (() => { try { return JSON.parse(result.stdout.trim()) } catch { return null } })() }
}
async function noStage() {
  const photos = await fs.readdir(path.join(fixture, 'src/assets/photos'))
  const data = await fs.readdir(path.join(fixture, 'src/data'))
  return !photos.some(name => name.startsWith('.media-stage-')) && !data.some(name => /^mediaManifest\.generated\.ts\..+\.tmp$/.test(name))
}

try {
  for (const dir of ['scripts', 'src', 'public']) await fs.cp(path.join(root, dir), path.join(fixture, dir), { recursive: true })
  await fs.mkdir(path.join(fixture, 'media-src/inbox'), { recursive: true })
  await fs.mkdir(path.join(fixture, 'media-src/originals'), { recursive: true })
  await fs.copyFile(path.join(root, 'media-src/credits.csv'), path.join(fixture, 'media-src/credits.csv'))
  await fs.copyFile(path.join(root, 'package.json'), path.join(fixture, 'package.json'))
  await fs.symlink(path.join(root, 'node_modules'), path.join(fixture, 'node_modules'), 'junction')
  const originalManifest = await read('src/data/mediaManifest.generated.ts')
  const originalAssetNames = await fs.readdir(path.join(fixture, 'src/assets/photos'))
  const originalAssets = new Map(await Promise.all(originalAssetNames.map(async name => [name, hash(await read('src/assets/photos/' + name))])))
  const csvPath = path.join(fixture, 'media-src/credits.csv')
  const csv = await fs.readFile(csvPath, 'utf8'), header = csv.split(/\r?\n/)[0].split(',')
  const goodName = 'fixture-replacement.png', badName = 'fixture-corrupt.png'
  await fs.writeFile(csvPath, csv + (csv.endsWith('\n') ? '' : '\n') + csvRow(header, goodName) + '\n' + csvRow(header, badName) + '\n')
  const good = await sharp({ create: { width: 1800, height: 1200, channels: 3, background: { r: 31, g: 91, b: 137 } } }).png().toBuffer()
  await fs.writeFile(path.join(fixture, 'media-src/inbox', goodName), good)

  const accidental = command('sync')
  assert('ordinary intake refuses published slot', accidental.exit === 0 && accidental.json?.held?.some(item => item.file === goodName && item.reason.includes('Slot already published')), accidental.text.slice(0, 500))
  assert('ordinary refusal leaves manifest unchanged', Buffer.compare(await read('src/data/mediaManifest.generated.ts'), originalManifest) === 0)
  assert('ordinary refusal leaves input bytes unchanged', hash(await read('media-src/inbox/' + goodName)) === hash(good))
  assert('ordinary refusal leaves no stage files', await noStage())

  const replacement = command('sync', '--replace', ownSlot, '--source', 'media-src/inbox/' + goodName)
  assert('explicit replacement succeeds', replacement.exit === 0 && replacement.json?.replaced?.length === 1 && !replacement.json?.errors?.length, replacement.text.slice(0, 500))
  assert('synthetic source archived byte for byte', hash(await read('media-src/originals/' + goodName)) === hash(good))
  const afterSuccess = await read('src/data/mediaManifest.generated.ts')
  assert('replacement changes fixture manifest', Buffer.compare(afterSuccess, originalManifest) !== 0)
  for (const [name, digest] of originalAssets) assert('original published asset retained: ' + name, hash(await read('src/assets/photos/' + name)) === digest)
  const generated = (await fs.readdir(path.join(fixture, 'src/assets/photos'))).filter(name => !originalAssets.has(name))
  assert('new variants use non-conflicting names', generated.length === 4 && generated.every(name => name.startsWith(ownSlot + '-' + hash(good).slice(0, 12))), generated)
  assert('replacement passes media check', command('check').exit === 0)

  const bad = Buffer.from(good)
  for (let offset = 8; offset + 12 <= bad.length;) {
    const length = bad.readUInt32BE(offset)
    if (bad.toString('ascii', offset + 4, offset + 8) === 'IDAT') { bad.fill(0, offset + 8, offset + 8 + length); break }
    offset += length + 12
  }
  assert('corrupt source retains a readable header', (await sharp(bad).metadata()).width === 1800)
  await fs.writeFile(path.join(fixture, 'media-src/inbox', badName), bad)
  const beforeFailure = await read('src/data/mediaManifest.generated.ts')
  const assetsBeforeFailure = (await fs.readdir(path.join(fixture, 'src/assets/photos'))).sort()
  const corrupt = command('sync', '--replace', ownSlot, '--source', 'media-src/inbox/' + badName)
  assert('corrupt conversion fails', corrupt.exit !== 0 && corrupt.json?.errors?.some(item => item.error.includes('Conversion failed')), corrupt.text.slice(0, 500))
  assert('failed conversion preserves manifest byte for byte', Buffer.compare(await read('src/data/mediaManifest.generated.ts'), beforeFailure) === 0)
  assert('failed conversion preserves source bytes', hash(await read('media-src/inbox/' + badName)) === hash(bad))
  assert('failed conversion leaves published outputs intact', JSON.stringify((await fs.readdir(path.join(fixture, 'src/assets/photos'))).sort()) === JSON.stringify(assetsBeforeFailure))
  assert('failed conversion leaves no archive or temporary stage', !(await fs.readdir(path.join(fixture, 'media-src/originals'))).includes(badName) && await noStage())
  assert('real owner manifest remained untouched', Buffer.compare(await fs.readFile(path.join(root, 'src/data/mediaManifest.generated.ts')), originalManifest) === 0)
} catch (error) { report.failures.push(String(error.stack ?? error)) }
finally {
  try {
    await fs.unlink(path.join(fixture, 'node_modules')).catch(error => { if (error.code !== 'ENOENT') throw error })
    const resolved = path.resolve(fixture), allowed = path.resolve(os.tmpdir())
    if (path.dirname(resolved) !== allowed || !path.basename(resolved).startsWith('sunny-pipeline-')) throw Error('Refusing unsafe fixture cleanup path')
    await fs.rm(resolved, { recursive: true, force: false })
    report.cleanup = 'fixture removed'
  } catch (error) { report.cleanup = 'FAILED: ' + error.message; report.failures.push(report.cleanup) }
  await fs.writeFile(path.join(out, 'pipeline-fixture.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify({ checks: report.checks.length, failures: report.failures, cleanup: report.cleanup }, null, 2))
if (report.failures.length) process.exitCode = 1
