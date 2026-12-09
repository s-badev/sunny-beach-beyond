import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const checks = []
const samples = []
const check = (name, pass, evidence) => {
  checks.push({ name, pass: !!pass, evidence })
  if (!pass) console.error('FAIL', name, JSON.stringify(evidence))
}
const inspect = expression => b.evaluate(expression)
const click = selector => inspect(`document.querySelector(${JSON.stringify(selector)}).click()`)
const modal = () => b.wait("document.querySelector('dialog').open")
const closed = () => b.wait("!document.querySelector('dialog').open")
const overflow = () => inspect('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
const shot = async name => {
  await sleep(250)
  const image = await b.send('Page.captureScreenshot', {format:'jpeg',quality:78})
  fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(image.data,'base64'))
}
const cases = [
  [0, '/discover?view=night&area=nessebar'],
  [1, '/discover?view=areas&area=elenite'],
  [2, '/discover?view=places&area=nessebar'],
  [3, '/discover?view=beaches&area=sunny-beach'],
  [6, '/discover?view=beaches'],
]
try {
  await b.send('Emulation.setEmulatedMedia', {features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
  for (const language of ['bg','en']) for (const width of [360,390,768,1440,1920]) {
    await b.viewport(width)
    for (const [count, route] of cases) {
      await b.nav(route)
      await b.lang(language)
      const name = `${language}/${width}/${count}`
      const layout = await inspect(`(()=>{const r=document.querySelector('.discover-results');return {count:document.querySelectorAll('.discover-result').length,columns:r?getComputedStyle(r).gridTemplateColumns:null,rects:[...document.querySelectorAll('.discover-result')].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}),areas:!!document.querySelector('.discover-areas'),countLabel:!!document.querySelector('.discover-count'),empty:!!document.querySelector('.discover-empty'),recovery:[...document.querySelectorAll('.discover-empty a')].map(a=>a.getAttribute('href'))}})()`)
      check(name + ' result count', layout.count === count, layout)
      const size = await overflow()
      check(name + ' no overflow', size.scroll <= size.width, size)
      check(name + ' card targets', layout.rects.every(r=>r.w>=44&&r.h>=44), layout.rects)
      if (count === 0) {
        const disabled = await inspect("document.querySelector('.discover-view[aria-current]')?.getAttribute('aria-disabled')")
        check(name + ' disabled zero view and recovery', disabled === 'true' && layout.recovery.length > 0, {disabled,recovery:layout.recovery})
        await click('.discover-empty a')
        await b.wait("document.querySelectorAll('.discover-result').length>0")
        check(name + ' recovery works', await inspect("new URLSearchParams(location.search).get('area')===null && document.querySelectorAll('.discover-result').length===4"))
      }
      if (count === 1) {
        check(name + ' area controls hidden', !layout.areas && !layout.countLabel)
        const rect = layout.rects[0]
        check(name + ' centered single', Math.abs((width - rect.w)/2 - rect.x) < 10 && rect.w<=1002, rect)
      }
      if (count === 2 && width >= 768) check(name + ' balanced two', layout.rects[0].y === layout.rects[1].y && Math.abs(layout.rects[0].w-layout.rects[1].w)<1)
      if (count === 3 && width >= 1024) check(name + ' three columns', new Set(layout.rects.map(r=>Math.round(r.y))).size===1)
      if (count === 3 && width === 768) check(name + ' centered third', Math.abs(layout.rects[2].x-(width-layout.rects[2].w)/2)<10, layout.rects)
      if (count === 6) {
        const media = await inspect("[...document.querySelectorAll('.discover-result__media img')].map(i=>({src:i.getAttribute('src'),alt:i.alt,width:i.width,height:i.height,srcset:i.srcset,sizes:i.sizes,loading:i.loading}))")
        check(name + ' six unique beach photos responsive/lazy/alt', media.length === 6 && new Set(media.map(i=>i.src)).size===6 && media.every(i=>i.alt&&i.srcset&&i.sizes&&i.loading==='lazy'), media)
        const before = await inspect("({y:scrollY,x:document.querySelector('.discover-body').getBoundingClientRect().x})")
        await click('#guide-trigger-beach-central')
        await modal()
        await sleep(280)
        const state = await inspect("(()=>{const d=document.querySelector('dialog'),p=d.querySelector('.discover-dialog__panel'),r=p.getBoundingClientRect();return {detail:new URLSearchParams(location.search).get('detail'),title:d.querySelector('h2').textContent,focus:d.contains(document.activeElement),y:scrollY,x:document.querySelector('.discover-body').getBoundingClientRect().x,overflow:getComputedStyle(document.body).overflow,panel:{x:r.x,y:r.y,w:r.width,h:r.height},close:d.querySelectorAll('button').length}})()")
        check(name + ' first beach immediate/current URL/locked/no jump', state.detail==='beach-central' && state.focus && state.panel.y>=-1 && state.panel.h===900 && state.close===1 && state.overflow==='hidden' && state.y===before.y && Math.abs(state.x-before.x)<1, state)
        check(name + ' responsive dialog width', width>=1024 ? state.panel.w===620 : state.panel.w===width, state.panel)
        for(let i=0;i<9;i++) {
          await b.key('Tab')
          check(name + ` trapped Tab ${i}`, await inspect("document.querySelector('dialog').contains(document.activeElement)"))
        }
        await b.key('Escape')
        await closed()
        check(name + ' Escape URL/focus/unlock', await inspect("!new URLSearchParams(location.search).has('detail') && document.activeElement.id==='guide-trigger-beach-central' && getComputedStyle(document.body).overflow!=='hidden'"))
      }
    }
    console.log(`Matrix complete ${language} ${width}`)
  }

  // History, refresh and direct links use a real browser history, not reconstructed DOM.
  for (const language of ['bg','en']) {
    await b.viewport(390)
    await b.nav('/discover?view=beaches&area=sunny-beach')
    await b.lang(language)
    await click('#guide-trigger-beach-central'); await modal(); await sleep(260)
    await inspect('history.back()'); await closed()
    check(language+' back closes on Discover', await inspect("location.pathname==='/discover' && !new URLSearchParams(location.search).has('detail')"))
    await inspect('history.forward()'); await modal(); await sleep(260)
    check(language+' forward restores dialog', await inspect("document.querySelector('dialog h2').textContent.includes("+JSON.stringify(language==='bg'?'Централен':'Central')+")"))
    await b.send('Page.reload'); await b.wait("document.querySelector('dialog')?.open"); await sleep(260)
    check(language+' refresh restores detail and filters', await inspect("new URLSearchParams(location.search).get('area')==='sunny-beach' && document.querySelector('dialog').open"))
    await click('.discover-dialog__close'); await closed()
    check(language+' direct/refresh close preserves filters', await inspect("location.pathname==='/discover' && new URLSearchParams(location.search).get('area')==='sunny-beach' && !new URLSearchParams(location.search).has('detail')"))
    await b.nav('/discover?view=beaches&detail=invalid')
    check(language+' invalid id ignored', await inspect("!document.querySelector('dialog').open && document.querySelectorAll('.discover-result').length===6"))
    // External/back history can change filters while a modal is open; stale content must close.
    await click('#guide-trigger-beach-vlas'); await modal(); await sleep(260)
    await inspect("history.pushState({},'', '/discover?view=night&area=nessebar');dispatchEvent(new PopStateEvent('popstate'))")
    await closed()
    check(language+' filter change closes stale dialog', await inspect("!!document.querySelector('.discover-empty') && !document.querySelector('dialog').open"))
    await b.nav('/discover?view=beaches')
    for (const term of language==='bg'?['тих плаж','Старият Несебър','вечер']:['quiet beach','Old Nessebar','evening']) {
      await inspect(`document.querySelector('#guide-search-input').value=${JSON.stringify(term)};document.querySelector('.discover-search').requestSubmit()`)
      await b.wait("new URLSearchParams(location.search).has('q')")
      await sleep(100)
      const state=await inspect("({q:new URLSearchParams(location.search).get('q'),count:document.querySelectorAll('.discover-result').length})")
      check(language+' search '+term, state.q===term && state.count>0, state)
    }
    await click('.discover-search-state button')
    check(language+' clear search restores six', await inspect("!new URLSearchParams(location.search).has('q') && document.querySelectorAll('.discover-result').length===6"))
    await click('.discover-areas a[href*="area=nessebar"]'); await sleep(100)
    check(language+' area URL', await inspect("new URLSearchParams(location.search).get('area')==='nessebar' && document.querySelectorAll('.discover-result').length===1"))
    await click('.discover-view[href*="view=places"]'); await sleep(100)
    check(language+' view URL keeps area', await inspect("new URLSearchParams(location.search).get('area')==='nessebar' && new URLSearchParams(location.search).get('view')==='places' && document.querySelectorAll('.discover-result').length===2"))
    await b.send('Page.reload'); await b.wait("document.querySelectorAll('.discover-result').length===2")
    check(language+' filter refresh preserves state', await inspect("document.querySelector('.discover-view[aria-current]').getAttribute('href').includes('view=places')"))
    await inspect('history.back()'); await b.wait("document.querySelectorAll('.discover-result').length===1")
    await inspect('history.forward()'); await b.wait("document.querySelectorAll('.discover-result').length===2")
    check(language+' filter back/forward', true)
  }

  // Sampling real rendered frames verifies useAnimate escapes RouteTransition suppression.
  await b.viewport(1440); await b.nav('/discover?view=beaches'); await b.lang('en')
  const frames = await inspect(`(async()=>{const frames=[];document.querySelector('#guide-trigger-beach-central').click();const start=performance.now();while(performance.now()-start<340){await new Promise(requestAnimationFrame);const d=document.querySelector('dialog'),p=d.querySelector('.discover-dialog__panel');frames.push({ms:performance.now()-start,open:d.open,opacity:getComputedStyle(p).opacity,transform:getComputedStyle(p).transform,backdrop:getComputedStyle(d.querySelector('.discover-dialog__backdrop')).opacity})}return frames})()`)
  samples.push({kind:'desktop-open',frames})
  check('desktop drawer has actual interpolated frames', frames.some(f=>Number(f.opacity)>0&&Number(f.opacity)<.98) && frames.some(f=>f.transform!=='none'&&f.transform!=='matrix(1, 0, 0, 1, 0, 0)') && Number(frames.at(-1).opacity)===1, frames)
  await b.key('Escape'); await closed()
  await b.viewport(390)
  const mobileFrames = await inspect(`(async()=>{const f=[];document.querySelector('#guide-trigger-beach-vlas').click();const s=performance.now();while(performance.now()-s<280){await new Promise(requestAnimationFrame);const p=document.querySelector('.discover-dialog__panel');f.push({ms:performance.now()-s,opacity:getComputedStyle(p).opacity,transform:getComputedStyle(p).transform})}return f})()`)
  samples.push({kind:'mobile-open',frames:mobileFrames})
  check('mobile drawer actual vertical motion', mobileFrames.some(f=>Number(f.opacity)>0&&Number(f.opacity)<.98&&f.transform!=='none') && Number(mobileFrames.at(-1).opacity)===1, mobileFrames)
  await b.key('Escape'); await closed()

  for (const language of ['bg','en']) for (const width of [360,390,768,1440,1920]) {
    await b.viewport(width); await b.nav('/discover?view=beaches'); await b.lang(language)
    for (const id of ['beach-vlas','beach-nessebar']) {
      await click('#guide-trigger-'+id); await modal(); await sleep(260)
      const credit = await inspect("(()=>{const d=document.querySelector('dialog');return {text:d.querySelector('figcaption').textContent,links:[...d.querySelectorAll('figcaption a')].map(a=>a.href),alt:d.querySelector('img').alt,overflow:d.querySelector('.discover-dialog__panel').scrollWidth,client:d.querySelector('.discover-dialog__panel').clientWidth}})()")
      check(`${language}/${width}/${id} credits/alt/no overflow`, credit.text.includes('CC BY-SA 4.0') && credit.links.some(l=>l.includes('creativecommons.org/licenses/by-sa/4.0')) && credit.links.some(l=>l.includes('commons.wikimedia.org/wiki/File:')) && !!credit.alt && credit.overflow<=credit.client, credit)
      if(language==='bg'&&width===390&&id==='beach-vlas') await shot('discover-dialog-photo-vlas-bg-390')
      await b.key('Escape'); await closed()
    }
    // True keyboard activation and visible focus; native dialog supports backwards Tab too.
    await inspect("document.querySelector('#guide-trigger-beach-central').focus()")
    await b.key('Tab'); await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8}); await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8})
    const focus = await inspect("({id:document.activeElement.id,outline:getComputedStyle(document.activeElement).outlineWidth})")
    check(`${language}/${width} visible keyboard focus`, focus.id==='guide-trigger-beach-central' && parseFloat(focus.outline)>=3, focus)
    await b.key('Enter'); await modal(); await sleep(260)
    for(let i=0;i<5;i++) {
      await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8}); await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8})
      check(`${language}/${width} reverse focus trap ${i}`, await inspect("document.querySelector('dialog').contains(document.activeElement)"))
    }
    await b.key('Escape'); await closed()
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await sleep(100)
    await click('#guide-trigger-beach-central'); await modal()
    const reduced=await inspect("({opacity:getComputedStyle(document.querySelector('.discover-dialog__panel')).opacity,transform:getComputedStyle(document.querySelector('.discover-dialog__panel')).transform,transition:getComputedStyle(document.querySelector('.discover-result__media img')).transitionDuration})")
    check(`${language}/${width} reduced motion immediate`, Number(reduced.opacity)===1 && ['none','matrix(1, 0, 0, 1, 0, 0)'].includes(reduced.transform) && reduced.transition==='0s',reduced)
    await b.key('Escape'); await closed()
    check(`${language}/${width} reduced exit unlock`, await inspect("getComputedStyle(document.body).overflow!=='hidden'"))
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
    // BackToTop: same existing reusable control, tested on Discover without changing it.
    await inspect('scrollTo(0,innerHeight+100)'); await b.wait("!!document.querySelector('.back-to-top')")
    check(`${language}/${width} BackToTop after first viewport`, await inspect("document.querySelector('.back-to-top').getBoundingClientRect().bottom<=innerHeight"))
    await inspect('scrollTo(0,document.documentElement.scrollHeight)'); await sleep(150)
    const footer=await inspect("(()=>{const a=document.querySelector('.back-to-top').getBoundingClientRect(),f=document.querySelector('footer').getBoundingClientRect();return {button:{top:a.top,bottom:a.bottom},footerTop:f.top}})()")
    check(`${language}/${width} BackToTop footer spacing`, footer.button.bottom<=footer.footerTop+1,footer)
    await click('.back-to-top'); await b.wait('scrollY<2'); await b.wait("!document.querySelector('.back-to-top')")
    check(`${language}/${width} BackToTop returns/hides`,true)
    const size=await overflow();check(`${language}/${width} footer overflow`,size.scroll<=size.width,size)
    if (width<768) {
      await click('.coast-nav__menu-button'); await sleep(150)
      check(`${language}/${width} mobile menu`,await inspect("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'"))
      await b.key('Escape'); await sleep(150)
      check(`${language}/${width} menu Escape/return`,await inspect("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='false' && document.activeElement.classList.contains('coast-nav__menu-button')"))
    }
    // Programmatic rapid URL choices exercise the reconciliation path even while the page is inert.
    await inspect("for(const id of ['beach-central','beach-north','beach-south']) {history.pushState({},'', '/discover?view=beaches&detail='+id);dispatchEvent(new PopStateEvent('popstate'))}")
    await modal(); await sleep(300)
    check(`${language}/${width} rapid latest`,await inspect("new URLSearchParams(location.search).get('detail')==='beach-south' && document.querySelector('dialog h2').textContent.includes("+JSON.stringify(language==='bg'?'Южен':'South')+")"))
    await click('.discover-dialog__close'); await closed()
    if(language==='en'&&width===1920) {
      await inspect("document.querySelector('.discover-results').scrollIntoView({block:'start'})");await sleep(150)
      await shot('discover-dialog-six-en-1920')
    }
  }
} catch(error) {
  check('harness completion',false,String(error.stack||error))
} finally {
  const result={checkedAt:new Date().toISOString(),tool:'Chrome CDP via existing browser.mjs; production vite preview :4173; DPR 1; height 900; no throttling',checks,samples,passed:checks.filter(c=>c.pass).length,failed:checks.filter(c=>!c.pass).length,unmeasured:['screen reader','physical devices','200% browser zoom','Lighthouse/field CWV','deployed redirects','independent exact geolocation of Commons photos']}
  fs.writeFileSync(path.join(out,'discover-dialog-verification.json'),JSON.stringify(result,null,2)+'\n')
  console.log(`${result.passed}/${checks.length} passed; ${result.failed} failed`)
  b.close()
  if(result.failed)process.exitCode=1
}
