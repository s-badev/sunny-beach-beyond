import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'
const stage = process.argv[2]
if (!['before', 'after'].includes(stage)) throw Error('Pass before or after')
const b = await browser()
try {
  for (const [scene, language, width, view] of [['places','en',1440,'places'],['evening','bg',390,'night'],['late-food','en',360,'night'],['beaches','bg',768,'beaches'],['search','en',1920,'places']]) {
    await b.viewport(width); await b.nav('/discover?view=' + view); await b.lang(language)
    if (scene === 'late-food') {
      await b.evaluate("document.querySelector('#guide-trigger-night-late-food').click()")
      await b.wait("document.querySelector('dialog')?.open"); await sleep(350)
    } else if (scene !== 'search') {
      await b.evaluate("scrollTo({top:scrollY+document.querySelector('.discover-results').getBoundingClientRect().top-document.querySelector('.coast-nav').getBoundingClientRect().height-20,behavior:'instant'})")
      await sleep(400)
    }
    const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })
    fs.writeFileSync(path.join(out, `discover-slots-${stage}-${scene}-${language}-${width}.jpg`), Buffer.from(shot.data,'base64'))
  }
} finally { b.close() }
