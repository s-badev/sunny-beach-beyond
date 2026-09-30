import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'
const b = await browser()
const report = { checkedAt: new Date().toISOString(), widths: [], passes: [] }
const names = ['coast-day-', 'coast-nessebar-', 'coast-marina-', 'coast-elenite-']
try {
  for (const width of [390, 1440]) for (const language of ['bg', 'en']) {
    await b.viewport(width)
    await b.nav('/')
    await b.lang(language)
    const order = width >= 768 ? [0, 1, 2, 3, 2, 1, 0] : [0, 1, 2, 3]
    for (const index of order) {
      await b.evaluate("document.querySelectorAll('.coast-chapters__chapter')[" + index + "].scrollIntoView({block:'center',behavior:'instant'})")
      await sleep(800)
      const state = await b.evaluate("(()=>{const items=[...document.querySelectorAll('.coast-chapters__chapter')];const active=items.findIndex(x=>x.dataset.active==='true');const images=[...document.querySelectorAll('.coast-chapters__sticky > img')];const visible=images.map((x,i)=>({i,opacity:Number(getComputedStyle(x).opacity),src:x.currentSrc.split('/').pop()})).sort((a,b)=>b.opacity-a.opacity)[0];return{active,visible,mobile:items.map(x=>x.querySelector('.coast-chapters__mobile-image img')?.currentSrc.split('/').pop()),overflow:document.documentElement.scrollWidth>innerWidth}})()")
      const pass = width < 768 ? state.mobile[index]?.includes(names[index]) && !state.overflow : state.active === index && state.visible.i === index && state.visible.opacity > .95 && state.visible.src.includes(names[index]) && !state.overflow
      if (!pass) throw Error(JSON.stringify({width,language,index,state}))
      report.passes.push({width,language,index,state})
    }
    report.widths.push({width,language,pass:true})
  }
  report.pass = true
} catch (error) { report.error = String(error); process.exitCode = 1 }
finally { fs.writeFileSync(path.join(out,'content-final-chapter-association.json'),JSON.stringify(report,null,2)); b.close() }
