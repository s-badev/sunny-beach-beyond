import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'
const b = await browser()
const rows = []
try {
  for (const language of ['bg','en']) for (const area of ['sunny-beach','nessebar','sveti-vlas','elenite']) {
    await b.viewport(390)
    await b.nav('/discover?view=areas&area='+area)
    await b.lang(language)
    await b.evaluate("document.querySelector('.guide-card__actions button').click()")
    await sleep(200)
    const info = await b.evaluate("({lang:document.documentElement.lang,title:document.querySelector('.guide-card h2').textContent,profile:document.querySelector('.guide-detail > p').textContent,activities:[...document.querySelectorAll('.guide-detail li')].map(x=>x.textContent),forWhom:document.querySelector('.guide-detail > p:last-of-type').textContent,expanded:document.querySelector('.guide-card__actions button').getAttribute('aria-expanded'),overflow:document.documentElement.scrollWidth>innerWidth})")
    if (info.expanded!=='true'||info.overflow||info.title.includes('?')||info.profile.includes('????')) throw Error(JSON.stringify({language,area,info}))
    await b.evaluate("document.querySelector('.guide-detail').scrollIntoView({block:'center',behavior:'instant'})")
    await b.shot('content-final-area-detail-'+language+'-'+area+'-390')
    rows.push({language,area,...info,words:info.profile.trim().split(/\\s+/).length})
  }
  fs.writeFileSync(path.join(out,'content-final-area-details.json'),JSON.stringify(rows,null,2))
} finally { b.close() }
