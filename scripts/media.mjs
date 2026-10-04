import fs from 'node:fs/promises'
import path from 'node:path'
import { root, csvPath, inbox, mediaSlots, parseCsv, readManifest, sync, replacePublished, check, list, slotFor, extensions, aiIllustrativeSlots } from './media-core.mjs'

async function slots(manifest,credits) {
  const status = slot => manifest[slot.id]?.rightsStatus === 'partial' ? 'photo ready (illustrative; partial rights)' : manifest[slot.id] || slot.legacyReady ? 'photo ready' : 'placeholder'
  console.table(mediaSlots.map(s => ({ id:s.id, scope:s.scope, subject:s.label.en, aspect:s.aspect, minWidth:s.minWidth, kind:s.expectedKind, status:status(s) })))
  console.log('Unmatched inbox:', (await list(inbox)).filter(file => !extensions.test(file) || !slotFor(file,credits.get(file.toLowerCase()))))
  console.log('Future illustrative slots (all ai-generated imports are HELD now):', aiIllustrativeSlots)
  if (process.argv.includes('--write-docs')) {
    const namedVenueSlots = mediaSlots.filter(slot => slot.scope === 'venue').length
    const venueTypeSlots = mediaSlots.filter(slot => slot.scope === 'venue-type').length
    const table = mediaSlots.map(s => `| ${s.id} | \`${s.id}.{jpg,jpeg,png,webp}\` | ${s.label.en} / ${s.label.bg} | ${s.aspect} | ${s.minWidth} | ${status(s)}${s.legacyReady && !manifest[s.id] ? ' (legacy; rights/location see media credits)' : ''} | ${s.expectedKind} |`).join('\n')
    await fs.writeFile(path.join(root,'docs/MEDIA-SLOTS.md'), `# Photo slots\n\nDerived from real Discover IDs, ${namedVenueSlots} existing venue names and ${venueTypeSlots} illustrative venue types. ${mediaSlots.length} slots. Plan venue cards use their named venue slots when an approved manifest record exists. Photo ready is availability, not rights clearance; partial-rights records remain blocked from release.\n\n| Slot ID | Accepted filename (one extension) | Desired subject | Aspect | Minimum width px | Current status | Expected kind |\n|---|---|---|---|---|---|---|\n${table}\n\n## Intake and provenance\n\nSee [media-src/README.md](../media-src/README.md). CSV kinds: actual | regional | illustrative | ai-generated. The optional provenance_note documents a case and never authorizes publication. All ai-generated imports are HELD; named area/beach/place/venue slots REJECT this declared kind even without a marker. Approved illustrative records display the existing localized illustration label and illustration alt text.\n\nAI-origin declaration found means only a raw-byte label was found; signatures are not validated. A found declaration with any other kind is HELD, irrespective of notes. Weak c2pa/jumbf/contentauth labels alone are not an AI declaration: complete credits are required and a warning is printed. Absence proves nothing.\n\nPotential future AI illustration slots (not enabled): ${aiIllustrativeSlots.map(id=>`\`${id}\``).join(', ')}. No named-place slot qualifies.\n\nRun media:sync, media:check and build. Originals are preserved; source observations/full SHA-256 precede conversion; output and manifest publication are staged with rollback on failure. Defaults centre-crop to3:2: review subjects/alt/rights independently. Run media:scan for read-only byte observations and media:check -- --release for the unknown-provenance release gate. Legacy derivatives without a previously recorded original hash and reliable mapping remain provenance unknown (legacy); never infer original provenance from them.\n`)
  }
}

try {
  const credits = parseCsv(await fs.readFile(csvPath,'utf8')), manifest = await readManifest()
  const action = process.argv[2]
  if (action === 'slots') await slots(manifest,credits)
  else if (action === 'sync') {
    const args=process.argv.slice(3)
    const replaceIndex=args.indexOf('--replace'),sourceIndex=args.indexOf('--source')
    const replacing=replaceIndex!==-1||sourceIndex!==-1
    if(replacing&&(replaceIndex===-1||sourceIndex===-1||!args[replaceIndex+1]||!args[sourceIndex+1]||args.length!==4))throw Error('Use sync --replace <published-slot-id> --source <media-src/inbox-or-originals/path>')
    if(!replacing&&args.length)throw Error('Unknown sync arguments')
    const report=replacing
      ?await replacePublished(manifest,credits,{slotId:args[replaceIndex+1],source:args[sourceIndex+1]})
      :await sync(manifest,credits)
    console.log(JSON.stringify(report,null,2))
    if (report.errors.length) process.exitCode=1
  } else if (action === 'check') {
    const report = await check(manifest,credits,{release:process.argv.includes('--release')})
    if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2))
    else {
      console.log(`CHECK ${report.errors.length?'FAILED':'OK'}: ${report.publishedSlots} published slots, ${report.assets} generated assets`)
      console.log('provenance unknown (legacy):')
      for (const file of report.provenanceUnknownLegacy) console.log('  '+file)
      for (const warning of report.warnings) console.warn('WARNING:',warning)
      for (const error of report.errors) console.error('ERROR:',error)
    }
    if (report.errors.length) process.exitCode=1
  } else throw Error('Use slots | sync | check [--release] [--json]')
} catch (error) { console.error('MEDIA ERROR:',error.message); process.exitCode=1 }
