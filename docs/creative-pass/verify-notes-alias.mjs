import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const report = { date: new Date().toISOString(), base: 'http://127.0.0.1:4173', checks: [] }
try {
  for (const width of [390, 1440]) for (const language of ['bg', 'en']) for (const route of ['/plan#tips', '/notes', '/routes', '/map']) {
    await b.viewport(width)
    await b.nav(route)
    await b.lang(language)
    await sleep(800)
    const result = await b.evaluate(`(() => {
      const tips = document.getElementById('tips');
      const target = document.getElementById(location.hash.slice(1));
      const header = document.querySelector('.coast-nav').getBoundingClientRect();
      const rect = target?.getBoundingClientRect();
      return {url:location.pathname + location.search + location.hash, language:document.documentElement.lang,
        tipsTag:tips?.tagName, tipsInItinerary:!!tips?.closest('#routes'), tipsText:tips?.textContent?.trim(),
        visiblePracticalSection:!!document.querySelector('.guide-practical, #plan-tips-title') || /Practical checks|Практични проверки/.test(document.body.innerText),
        targetTag:target?.tagName, targetTop:rect?.top, headerBottom:header.bottom,
        focusId:document.activeElement?.id, horizontalOverflow:document.documentElement.scrollWidth > innerWidth + 1}
    })()`)
    const expected = route === '/notes' || route === '/plan#tips' ? '/plan#tips' : route === '/routes' ? '/plan#routes' : '/plan#map'
    if (result.url !== expected || result.language !== language || result.tipsTag !== 'P' || !result.tipsInItinerary || !result.tipsText || result.visiblePracticalSection || !result.targetTag || result.targetTop < result.headerBottom || result.horizontalOverflow) {
      throw new Error(`${route} ${language} ${width}: ${JSON.stringify(result)}`)
    }
    report.checks.push({width,language,route,...result})
  }
} finally {
  b.close()
  fs.writeFileSync(path.join(out, 'notes-alias-verification.json'), JSON.stringify(report, null, 2) + '\n')
}
console.log(`${report.checks.length} local production-preview checks passed`)
