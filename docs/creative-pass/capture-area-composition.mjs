import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const stage = process.argv[2]
if (!['before', 'after'].includes(stage)) throw new Error('Pass before or after')
const b = await browser()
try {
  for (const [language, width] of [['en', 1440], ['bg', 390]]) {
    await b.viewport(width)
    await b.nav('/discover?view=areas')
    await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-area-nessebar').click()")
    await b.wait("!!document.querySelector('dialog[open] .discover-area')")
    await sleep(400)
    const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 76 })
    fs.writeFileSync(path.join(out, `area-composition-${stage}-${language}-${width}.jpg`), Buffer.from(shot.data, 'base64'))
  }
} finally { b.close() }
