import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const checks = []
const check = (name, pass, evidence) => { checks.push({ name, pass: !!pass, evidence }); if (!pass) console.error('FAIL', name, JSON.stringify(evidence)) }
try {
  for (const language of ['bg', 'en']) for (const width of [360, 390, 768, 1440]) {
    const name = `${language}/${width}`
    await b.viewport(width); await b.nav('/discover?view=beaches'); await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').scrollIntoView({behavior:'instant',block:'center'});document.querySelector('#guide-trigger-beach-nessebar').click()")
    await b.wait("document.querySelector('dialog')?.open"); await sleep(280)
    await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
    await sleep(200)
    const escaped = await b.evaluate("({detail:new URLSearchParams(location.search).get('detail'),focus:document.activeElement.id})")
    check(name + ' Escape closes URL detail and returns card', !escaped.detail && escaped.focus === 'guide-trigger-beach-nessebar', escaped)
    for (const anchor of ['map', 'routes']) {
      await b.nav('/' + anchor)
      await sleep(750)
      const target = await b.evaluate(`(()=>{const e=document.getElementById('${anchor}'),r=e.getBoundingClientRect();return {url:location.pathname+location.hash,top:r.top,bottom:r.bottom,scroll:scrollY}})()`)
      check(name + ' hash target ' + anchor, target.url === '/plan#' + anchor && target.top >= -1 && target.top < 150 && target.scroll > 0, target)
    }
    await b.nav('/plan'); await b.lang(language)
    check(name + ' BackToTop hidden initially', await b.evaluate("scrollY<2&&!document.querySelector('.back-to-top')"))
    await b.evaluate("scrollTo({top:innerHeight+100,behavior:'instant'})"); await sleep(100)
    check(name + ' BackToTop appears beyond viewport', await b.evaluate("scrollY>innerHeight&&!!document.querySelector('.back-to-top')"))
    await b.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})"); await sleep(150)
    const footer = await b.evaluate("(()=>{const b=document.querySelector('.back-to-top')?.getBoundingClientRect(),f=document.querySelector('.coast-footer').getBoundingClientRect();return {button:b?{top:b.top,bottom:b.bottom,right:b.right}:null,footerTop:f.top,width:innerWidth,scrollWidth:document.documentElement.scrollWidth}})()")
    check(name + ' BackToTop above footer/no overflow', !!footer.button && footer.button.top >= 0 && footer.button.bottom <= footer.footerTop && footer.button.right <= footer.width && footer.scrollWidth <= footer.width, footer)
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await b.evaluate("document.querySelector('.back-to-top').click()")
    await b.wait("scrollY<2&&!document.querySelector('.back-to-top')")
    check(name + ' reduced BackToTop returns/hides/focuses brand', await b.evaluate("document.activeElement.classList.contains('coast-nav__brand')"))
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] })
  }
} catch (error) { check('harness completion', false, String(error.stack || error)) }
finally {
  const report = { checkedAt: new Date().toISOString(), settings: 'Chrome154 CDP / production :4173 / height900 / DPR1 / no throttling', checks, passed: checks.filter(c => c.pass).length, failed: checks.filter(c => !c.pass).length }
  fs.writeFileSync(path.join(out, 'contextual-back-regressions.json'), JSON.stringify(report, null, 2) + '\n')
  console.log(`${report.passed}/${checks.length} passed`); b.close(); if (report.failed) process.exitCode = 1
}
