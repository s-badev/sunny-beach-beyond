import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const report = { checkedAt: new Date().toISOString(), settings: { preview: 'http://127.0.0.1:4173', widths: [390, 1440], height: 900, dpr: 1, throttling: 'none' }, checks: [], screenshots: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: !!pass, ...(!pass && actual !== undefined ? { actual } : {}) }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const click = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const snap = async name => {
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.screenshots.push(`docs/creative-pass/${name}`)
}
const modal = () => b.evaluate(`(() => {const d=document.querySelector('dialog'),panel=d.querySelector('.discover-dialog__panel'),bar=d.querySelector('.discover-dialog__bar'),photo=d.querySelector('.discover-dialog__media .media-slot'),close=d.querySelector('.discover-dialog__close'),plan=d.querySelector('.discover-dialog__plan');return {
  open:d.open, opening:d.dataset.compactOpening??null, closing:d.dataset.compactClosing??null, presentation:d.dataset.presentation,
  flight:!!d.querySelector('.discover-dialog__compact-flight'), photo:photo?.getBoundingClientRect().toJSON(),panel:panel?.getBoundingClientRect().toJSON(),bar:bar?.getBoundingClientRect().toJSON(),
  close:close?.getBoundingClientRect().toJSON(),closeName:close?.innerText,plan:plan?.getBoundingClientRect().toJSON(),credit:!!d.querySelector('.discover-dialog__credit'),
  overflow:document.documentElement.scrollWidth-innerWidth, locked:document.body.style.overflow==='hidden', animations:d.getAnimations({subtree:true}).filter(a=>a.id.startsWith('compact-')).map(a=>({id:a.id,duration:a.effect.getTiming().duration,progress:a.currentTime}))}})()`)
async function prepare(view, id, language, width) {
  await b.viewport(width)
  await b.nav(`/discover?view=${view}`)
  await b.lang(language)
  await b.evaluate(`document.querySelector('#guide-trigger-${id}').scrollIntoView({block:'center',behavior:'instant'})`)
  await b.wait(`document.querySelector('#guide-trigger-${id} img')?.complete && document.querySelector('#guide-trigger-${id} img')?.naturalWidth>0`)
  await sleep(100)
}
async function close(selector='.discover-dialog__close') { await click(selector); await b.wait("!document.querySelector('dialog')?.open") }
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg','en']) for (const width of [390,1440]) {
    for (const [view,id] of [['beaches','beach-central'],['places','place-pier'],['night','night-clubs']]) {
      const name=`${language}/${width}/${id}`
      await prepare(view,id,language,width)
      const before=await b.evaluate(`({scroll:scrollY,index:history.state.idx,box:document.querySelector('#guide-trigger-${id} .media-slot').getBoundingClientRect().toJSON()})`)
      await click(`#guide-trigger-${id}`)
      await b.wait("!!document.querySelector('dialog[open]')")
      const opening=await modal()
      check(`${name} shared photo opens in compact modal`,opening.presentation==='compact'&&opening.opening==='travel'&&opening.flight&&opening.locked&&opening.overflow<=1&&opening.animations.some(a=>a.id==='compact-photo-travel'&&a.duration===500),opening)
      check(`${name} close and Plan visible over photo`,opening.close.width>=44&&opening.close.height>=44&&opening.close.top>=opening.photo.top&&opening.close.bottom<=opening.photo.bottom&&opening.plan.height>=44&&opening.plan.bottom<=900,opening)
      check(`${name} close receives focus`,await b.evaluate("document.activeElement?.classList.contains('discover-dialog__close')"))
      if (language==='en'&&width===1440&&id==='beach-central') { await sleep(220); await snap('compact-detail-opening-en-1440.jpg') }
      await sleep(600)
      const settled=await modal()
      check(`${name} opening settles and cleans temporary layer`,settled.open&&settled.opening===null&&!settled.flight&&settled.animations.length===0,settled)
      if (language==='bg'&&width===390&&id==='beach-central') await snap('compact-detail-settled-bg-390.jpg')
      if (language==='en'&&width===1440&&id==='night-clubs') await snap('compact-detail-evening-en-1440.jpg')
      if (id==='night-clubs') {
        const labels=await b.evaluate("(() => {const d=document.querySelector('dialog'),kind=d.querySelector('.media-slot__kind')?.getBoundingClientRect(),locality=d.querySelector('.discover-dialog__bar > span')?.getBoundingClientRect();return {kindTop:kind?.top,localityBottom:locality?.bottom,separate:!!kind&&!!locality&&kind.top>=locality.bottom}})()")
        check(`${name} illustrative label clears locality`,labels.separate,labels)
      }
      await click('.discover-dialog__close')
      const closing=await modal()
      check(`${name} close returns image`,closing.open&&closing.closing==='travel'&&closing.flight&&closing.animations.some(a=>a.id==='compact-photo-return'&&a.duration===320),closing)
      const target=await b.evaluate(`(() => {const d=document.querySelector('dialog'),r=d.getBoundingClientRect(),card=document.querySelector('#guide-trigger-${id} .media-slot').getBoundingClientRect(),a=d.querySelector('.discover-dialog__compact-flight')?.getAnimations().find(a=>a.id==='compact-photo-return'),last=a?.effect?.getKeyframes().at(-1);return {delta:last?Math.max(Math.abs(parseFloat(last.left)+r.left-card.left),Math.abs(parseFloat(last.top)+r.top-card.top),Math.abs(parseFloat(last.width)-card.width),Math.abs(parseFloat(last.height)-card.height)):null}})()`)
      check(`${name} return targets current card bounds`,target.delta!==null&&target.delta<2,target)
      if (language==='en'&&width===1440&&id==='beach-central') { await sleep(130); await snap('compact-detail-closing-en-1440.jpg') }
      await b.wait("!document.querySelector('dialog')?.open")
      const after=await b.evaluate(`({scroll:scrollY,index:history.state.idx,focus:document.activeElement?.id,detail:new URLSearchParams(location.search).get('detail'),flight:!!document.querySelector('.discover-dialog__compact-flight'),visibility:document.querySelector('#guide-trigger-${id} img')?.style.visibility,overflow:document.documentElement.scrollWidth-innerWidth})`)
      check(`${name} close restores focus, scroll, URL and image`,Math.abs(after.scroll-before.scroll)<2&&after.index===before.index&&after.focus===`guide-trigger-${id}`&&!after.detail&&!after.flight&&after.visibility!=='hidden'&&after.overflow<=1,after)
    }
  }
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await sleep(50); await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
  check('early Escape cancels opening and restores source',await b.evaluate("!document.querySelector('.discover-dialog__compact-flight')&&document.querySelector('#guide-trigger-beach-central img').style.visibility!=='hidden'"))
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  check('rapid reopen works', (await modal()).open)
  await close()
  await b.nav('/discover?view=beaches&detail=beach-central')
  await b.wait("!!document.querySelector('dialog[open]')")
  check('direct URL uses local reveal', (await modal()).opening==='reveal')
  await b.send('Page.reload'); await b.wait("!!document.querySelector('dialog[open]')")
  check('refresh of direct detail retains local reveal', (await modal()).opening==='reveal')
  await close()
  check('direct close removes detail without a dangling entry',await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
  await prepare('beaches','beach-vlas','en',1440)
  await click('#guide-trigger-beach-vlas'); await b.wait("!!document.querySelector('dialog[open]')")
  check('Commons author/license/source credit remains visible',await b.evaluate("(() => {const c=document.querySelector('.discover-dialog__credit');return !!c&&c.querySelectorAll('a[href]').length===2&&c.getBoundingClientRect().height>0})()"))
  await close()
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await b.evaluate('history.back()'); await b.wait("!document.querySelector('dialog')?.open")
  check('browser Back closes compact detail',await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
  await b.evaluate('history.forward()'); await b.wait("!!document.querySelector('dialog[open]')")
  check('browser Forward reopens with local reveal', (await modal()).opening==='reveal')
  await close()
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await sleep(250)
  const panel=await b.evaluate("document.querySelector('.discover-dialog__panel').getBoundingClientRect().toJSON()")
  const x=panel.left/2, y=450
  await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1})
  await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:panel.left+30,y,button:'left',clickCount:1})
  check('outside-to-inside drag does not close',await b.evaluate("document.querySelector('dialog').open"))
  await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1})
  await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})
  await b.wait("!document.querySelector('dialog')?.open")
  check('guarded backdrop activation closes',await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await sleep(60)
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await sleep(70)
  check('live reduced motion settles opening',await b.evaluate("document.querySelector('dialog').open&&!document.querySelector('[data-compact-opening]')&&!document.querySelector('.discover-dialog__compact-flight')"))
  await close()
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  check('reduced motion opens without animation',(await modal()).animations.length===0)
  await click('.discover-dialog__close')
  check('reduced motion closes immediately',await b.evaluate("!document.querySelector('dialog').open"))
  await b.send('Emulation.setEmulatedMedia',{features:[]})
  await prepare('beaches','beach-central','en',1440)
  await click('.discover-view[href*="view=places"]'); await b.wait("new URLSearchParams(location.search).get('view')==='places'")
  await click('.discover-view[href*="view=beaches"]'); await b.wait("new URLSearchParams(location.search).get('view')==='beaches'")
  const moving=await b.evaluate("(() => {const card=document.querySelector('#guide-trigger-beach-central'),a=card.getAnimations().find(x=>x.effect?.target===card),running=a?.playState==='running';card.click();return running})()")
  await b.wait("!!document.querySelector('dialog[open]')")
  check('opening while card entrance runs uses current source',moving&&(await modal()).opening==='travel')
  await close()
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await b.viewport(1300)
  await sleep(50)
  check('resize cancels temporary opening layer',await b.evaluate("document.querySelector('dialog').open&&!document.querySelector('[data-compact-opening]')&&!document.querySelector('.discover-dialog__compact-flight')"))
  await close()
  await b.nav('/discover?view=beaches')
  await b.evaluate("document.querySelector('#guide-trigger-beach-central img').remove()")
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  check('missing source uses local reveal', (await modal()).opening==='reveal')
  await b.evaluate("document.querySelector('.discover-dialog__media img').remove()")
  check('photo-less placeholder remains visible in synthetic fixture',await b.evaluate("(() => {const p=document.querySelector('.discover-dialog__media .media-slot__placeholder'),r=p.getBoundingClientRect();return !!p.querySelector('svg')&&r.width>200&&r.height>180})()"))
  await click('.discover-dialog__close')
  check('missing source closes with local fade', (await modal()).closing==='fade'&&!(await modal()).flight)
  await b.wait("!document.querySelector('dialog')?.open")
  await b.viewport(390,600)
  await b.nav('/discover?view=beaches')
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  const short=await modal()
  check('short mobile viewport keeps controls within screen',short.panel.top>=0&&short.panel.bottom<=600&&short.close.bottom<=600&&short.plan.bottom<=600&&short.overflow<=1,short)
  await close()
  await prepare('areas','area-nessebar','en',1440)
  await click('#guide-trigger-area-nessebar'); await b.wait("!!document.querySelector('dialog[open]')")
  check('large area composition and Astra unchanged',await b.evaluate("document.querySelector('dialog').dataset.presentation==='drawer'&&document.querySelector('dialog').dataset.areaOpening==='travel'&&!document.querySelector('.discover-dialog__compact-flight')"))
  await close()
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  await sleep(580)
  await b.evaluate("scrollTo({top:0,behavior:'instant'})")
  await click('.discover-dialog__close')
  check('offscreen card uses close fade without forced target', (await modal()).closing==='fade')
  await b.wait("!document.querySelector('dialog')?.open")
  await prepare('beaches','beach-central','en',1440)
  await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
  const planStarted=await b.evaluate('performance.now()')
  await click('.discover-dialog__plan')
  await b.wait("location.pathname==='/plan'")
  const plan=await b.evaluate(`({elapsed:performance.now()-${planStarted},locked:document.body.style.overflow==='hidden',flight:!!document.querySelector('.discover-dialog__compact-flight')})`)
  check('Plan navigation does not wait for closing travel',plan.elapsed<550&&!plan.locked&&!plan.flight,plan)
} catch(error) { check('harness completion',false,String(error.stack??error)) }
finally {
  b.close()
  report.passed=report.checks.filter(x=>x.pass).length
  report.failed=report.checks.length-report.passed
  fs.writeFileSync(path.join(out,'compact-detail-motion-verification.json'),JSON.stringify(report,null,2)+'\n')
  console.log(`${report.passed}/${report.checks.length} passed`)
  if(report.failed)process.exitCode=1
}
