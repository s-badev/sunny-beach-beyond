// Usage: node docs/creative-pass/capture-plan-venue-cards.mjs <before|after|fixture>
// Captures the Plan venue section only, as compressed JPEGs, from the production preview on :4173.
import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const stage = process.argv[2] ?? 'after'
const scenes = stage === 'fixture'
  ? [['en', 1440, 'beach']]
  : [['bg', 390, 'old-town'], ['en', 1440, 'old-town'], ['en', 1440, 'night'], ['bg', 768, 'old-town']]
const b = await browser()
for (const [language, width, rhythm] of scenes) {
  await b.viewport(width)
  await b.nav(`/plan?rhythm=${rhythm}`)
  if (width >= 1024) await b.lang(language)
  else {
    await b.evaluate(`localStorage.setItem('language','${language}')`)
    await b.viewport(1440); await b.nav(`/plan?rhythm=${rhythm}`); await b.lang(language); await b.viewport(width); await sleep(300)
  }
  await b.evaluate("document.querySelector('.guide-venues').scrollIntoView({block:'start',behavior:'instant'})")
  await sleep(900)
  const clip = await b.evaluate("(() => {const r=document.querySelector('.guide-venues').getBoundingClientRect();return {x:0,y:Math.max(0,r.top+scrollY-16),width:innerWidth,height:r.height+32,scale:1}})()")
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 62, captureBeyondViewport: true, clip })
  const name = `plan-venue-cards-${stage}-${rhythm}-${language}-${width}.jpg`
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  console.log(name, Math.round(clip.height))
}
b.close()
