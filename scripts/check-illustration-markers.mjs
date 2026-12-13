// Read-only inventory of published slots and statically resolved regional fallbacks.
// Expected kind on an empty reserved slot is not evidence that an image is published.
import './media-loader.mjs'
const { mediaSlots, slotIdForEntry } = await import('../src/data/mediaSlots.ts')
const { mediaManifest } = await import('../src/data/mediaManifest.generated.ts')
const { discoverEntries, planStopEntries } = await import('../src/lib/guideContent.ts')
const { mediaForEntry } = await import('../src/data/discoverMedia.ts')
const { hasIllustrationMarker } = await import('../src/lib/illustrationMarker.ts')
const kinds = new Map(mediaSlots.map(slot => [slot.id, 'unpublished']))
for (const entry of [...discoverEntries, ...planStopEntries]) {
  const media = mediaForEntry(entry)
  if (media) kinds.set(slotIdForEntry(entry), media.kind)
}
for (const [id, media] of Object.entries(mediaManifest)) kinds.set(id, media.kind)
console.log('| Slot | Kind | Marker |\n|---|---|---|')
for (const [id, kind] of [...kinds].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`| ${id} | ${kind} | ${hasIllustrationMarker(kind) ? 'yes' : 'no'} |`)
}
console.log('\nPolicy inventory, not browser coverage: published AI/illustrative images get the marker where rendered; actual/regional images do not. Unpublished means no image, not its expected kind. Character portraits use separate imports, have no manifest kind and no pre-existing badge; unchanged.')
