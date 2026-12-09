import fs from 'node:fs/promises'
import path from 'node:path'
import { root, readManifest } from './media-core.mjs'
import { imagesUnder, fileRole, observe, relative } from './media-provenance.mjs'

export async function scan() {
  const manifest=await readManifest(), rows=[]
  // photos is already included under assets; deduplicate before reading.
  const files=[...new Set((await Promise.all(['src/assets','src/assets/photos','public','media-src'].map(directory=>imagesUnder(path.join(root,directory))))).flat())].sort()
  for(const file of files) {
    const bytes=await fs.readFile(file), role=fileRole(root,file,manifest), p=observe(bytes,role)
    rows.push({file:relative(root,file),bytes:bytes.length,sha256:p.sha256.slice(0,12),fileRole:role,aiOriginDeclaration:p.aiOriginDeclaration,c2paPresent:p.c2paPresent,signatureValidation:p.signatureValidation})
  }
  return {checkedAt:new Date().toISOString(),note:'Detection by raw-byte search; signatures not validated; absence of a marker does not prove a photograph; optimized derivatives carry no usable provenance.',rows}
}
const report=await scan()
if(process.argv.includes('--json')) console.log(JSON.stringify(report,null,2))
else {console.table(report.rows);console.log(report.note)}
