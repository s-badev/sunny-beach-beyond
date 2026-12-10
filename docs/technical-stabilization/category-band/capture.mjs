// Focused before/after captures for the Discover category navigation band.
// Run against the production preview from the repository root:
// node docs/technical-stabilization/category-band/capture.mjs before|after
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const phase = process.argv[2] === 'after' ? 'after' : 'before'
const output = path.dirname(fileURLToPath(import.meta.url))
const b = await browser()

try {
  for (const width of [390, 1440]) {
    const height = width === 390 ? 844 : 900
    await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
    await b.nav('/discover?view=beaches')
    await b.lang(width === 390 ? 'bg' : 'en')
    await b.evaluate(`(()=>{const target=document.querySelector('.discover-controls__heading');window.scrollTo({top:target.getBoundingClientRect().top+scrollY-90,behavior:'instant'})})()`)
    await sleep(120)
    const screenshot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 78 })
    fs.writeFileSync(path.join(output, `${phase}-${width}.jpg`), Buffer.from(screenshot.data, 'base64'))
  }
} finally {
  b.close()
}
