import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'
const stage=process.argv[2]
if(!['before','after'].includes(stage))throw Error('Pass before or after')
const b=await browser()
try {
  for(const [language,width,screen] of [['bg',390,'dialog'],['en',768,'dialog'],['bg',360,'plan'],['en',1440,'plan']]) {
    await b.viewport(width);await b.nav('/discover?view=beaches');await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').scrollIntoView({behavior:'instant',block:'center'})")
    await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').click()")
    await b.wait("document.querySelector('dialog').open");await sleep(300)
    if(screen==='plan') {
      await b.evaluate("document.querySelector('.discover-dialog__plan').click()")
      await b.wait("document.querySelector('[data-page-path=\"/plan\"]') && !document.querySelector('dialog')")
      await sleep(400)
    }
    const shot=await b.send('Page.captureScreenshot',{format:'jpeg',quality:75})
    fs.writeFileSync(path.join(out,`contextual-back-${stage}-${screen}-${language}-${width}.jpg`),Buffer.from(shot.data,'base64'))
  }
} finally {b.close()}
