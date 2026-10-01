// Original downloads and own-file Commons API responses must be checked first.
// No network requests or package installation; originals stay in scratch.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { browser } from './browser.mjs'

const scratch = process.argv[2] || path.join(os.tmpdir(), 'sunny-discover-commons-20261001')
const items = [
  { name: 'The beach in Sveti Vlas (04).jpg', stem: 'beach-vlas-commons', crop: [0, 216, 2592, 1728] },
  { name: 'South Beach u Nessebru u Bugarskoj.jpg', stem: 'beach-nessebar-commons', crop: [0, 2200, 3468, 2312] },
]
const b = await browser()
const evidence = []
try {
  for (const item of items) {
    const metadata = JSON.parse(fs.readFileSync(path.join(scratch, item.name + '.json'), 'utf8').replace(/^\uFEFF/, ''))
    const info = Object.values(metadata.query.pages)[0].imageinfo[0]
    if (info.extmetadata.LicenseShortName.value !== 'CC BY-SA 4.0') throw new Error('Unexpected license')
    const data = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(scratch, item.name)).toString('base64')
    const files = []
    for (const width of [600, 1200]) {
      const encoded = await b.evaluate(`(async()=>{const i=new Image();i.src=${JSON.stringify(data)};await i.decode();const c=document.createElement('canvas');c.width=${width};c.height=${width * 2 / 3};c.getContext('2d').drawImage(i,${item.crop.join(',')},0,0,c.width,c.height);return c.toDataURL('image/webp',.82).split(',')[1]})()`)
      const filename = `${item.stem}-${width}.webp`
      fs.writeFileSync(path.join(process.cwd(), 'src/assets/optimized', filename), Buffer.from(encoded, 'base64'))
      files.push({ filename, width, height: width * 2 / 3, bytes: Buffer.from(encoded, 'base64').length })
    }
    evidence.push({ checkedAt: '2026-10-01', original: item.name, crop: item.crop, info, files })
  }
  fs.writeFileSync('docs/creative-pass/discover-commons-metadata.json', JSON.stringify(evidence, null, 2) + '\n')
  console.log(JSON.stringify(evidence.map(i => ({ original: i.original, files: i.files }))))
} finally { b.close() }
