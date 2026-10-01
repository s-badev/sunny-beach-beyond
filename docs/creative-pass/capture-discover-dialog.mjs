import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const stage = process.argv[2]
if (!['before', 'after'].includes(stage)) throw new Error('Pass before or after')
const b = await browser()
try {
  for (const [language, width, state] of [['bg', 390, 'detail'], ['en', 1440, 'detail'], ['bg', 768, 'single'], ['en', 360, 'hero']]) {
    await b.viewport(width)
    await b.nav(state === 'single' ? '/discover?view=areas&area=elenite' : '/discover?view=beaches')
    await b.lang(language)
    if (state === 'detail') {
      await b.evaluate("document.querySelector('#guide-trigger-beach-central').click()")
      await sleep(1100)
    } else if (state === 'single') {
      await b.evaluate("document.querySelector('[data-count]').scrollIntoView({block:'start'})")
      await sleep(200)
    }
    await b.evaluate('Promise.all([...document.images].filter(i => i.complete && i.naturalWidth).map(i => i.decode().catch(() => {})))')
    const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 78 })
    fs.writeFileSync(path.join(out, `discover-dialog-${stage}-${state}-${language}-${width}.jpg`), Buffer.from(shot.data, 'base64'))
  }
} finally { b.close() }
