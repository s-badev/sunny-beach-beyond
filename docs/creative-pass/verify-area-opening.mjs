import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const report = { checkedAt: new Date().toISOString(), settings: { url: 'http://127.0.0.1:4173', DPR: 1, height: 900, throttling: 'none' }, checks: [], samples: [], captures: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: !!pass, actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const b = await browser()
const click = selector => b.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`)
const close = async () => { await click('.discover-dialog__close'); await b.wait("!document.querySelector('dialog')?.open") }
const clean = () => b.evaluate("!document.querySelector('.discover-dialog__flight') && !document.querySelector('[data-area-opening]') && !document.getAnimations().some(a=>a.id.startsWith('area-')) && [...document.querySelectorAll('.discover-result img')].every(i=>i.style.visibility!=='hidden')")
async function prepare(area, width = 1440, language = 'en') {
  await b.viewport(width)
  await b.nav('/discover?view=areas')
  await b.lang(language)
  await b.evaluate(`document.querySelector('#guide-trigger-area-${area}').scrollIntoView({block:'center',behavior:'instant'})`)
  await b.wait(`document.querySelector('#guide-trigger-area-${area} img').complete && document.querySelector('#guide-trigger-area-${area} img').naturalWidth>0`)
  await sleep(260)
}
async function start(area) {
  return b.evaluate(`(() => {
    const card=document.querySelector('#guide-trigger-area-${area}'), state={scroll:scrollY,index:history.state.idx,source:card.querySelector('.media-slot').getBoundingClientRect().toJSON()};
    window.__openingFrames=[]; window.__openingDone=false; const began=performance.now();
    const frame=()=>{
      const d=document.querySelector('dialog[open]'),flight=d?.querySelector('.discover-dialog__flight'),photo=d?.querySelector('.discover-dialog__media .media-slot'),title=d?.querySelector('h2');
      if(d&&photo&&title){
        const rect=e=>e.getBoundingClientRect().toJSON(),close=d.querySelector('.discover-dialog__close'),plan=d.querySelector('.discover-dialog__plan');
        const controls=[close,plan].every(e=>{const r=rect(e);return r.top>=0&&r.bottom<=innerHeight&&getComputedStyle(e).opacity==='1'&&e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))});
        const img=flight?.querySelector('img'),matrix=img?new DOMMatrixReadOnly(getComputedStyle(img).transform):null;
        window.__openingFrames.push({t:performance.now()-began,mode:d.dataset.areaOpening??'settled',flight:flight?rect(flight):null,target:rect(photo),flightOpacity:flight?getComputedStyle(flight).opacity:null,
          titleOpacity:getComputedStyle(title).opacity,titleTransform:getComputedStyle(title).transform,controls,bodyLocked:document.body.style.overflow==='hidden',
          fit:img?getComputedStyle(img).objectFit:null,uniform:matrix?Math.abs(matrix.a-matrix.d)<.001:null,hidden:flight?.getAttribute('aria-hidden'),pointer:flight?getComputedStyle(flight).pointerEvents:null,
          active:d.getAnimations({subtree:true}).filter(a=>a.id.startsWith('area-')).map(a=>({id:a.id,time:a.currentTime,duration:a.effect.getTiming().duration})),overflow:document.documentElement.scrollWidth-innerWidth});
      }
      if(performance.now()-began<850)requestAnimationFrame(frame);else window.__openingDone=true;
    };requestAnimationFrame(frame);card.click();return state;
  })()`)
}
async function capture(name) {
  const state = await b.evaluate("({mode:document.querySelector('dialog').dataset.areaOpening??'settled',timings:document.querySelector('dialog').getAnimations({subtree:true}).filter(a=>a.id.startsWith('area-')).map(a=>({id:a.id,time:a.currentTime}))})")
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 76 })
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.captures.push({ path: name, stateBeforeCapture: state })
}
const mouse = (type, x, y) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
async function outside() {
  const p = await b.evaluate("document.querySelector('.discover-dialog__panel').getBoundingClientRect().toJSON()")
  await mouse('mousePressed', p.left / 2, 450); await mouse('mouseReleased', p.left / 2, 450)
}

try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg', 'en']) for (const width of [1440, 390]) {
    for (const area of width === 1440 ? ['sunny-beach', 'nessebar', 'sveti-vlas', 'elenite'] : ['nessebar']) {
      await prepare(area, width, language)
      const before = await start(area)
      if (area === 'nessebar' && ((language === 'en' && width === 1440) || (language === 'bg' && width === 390))) {
        await sleep(width === 1440 ? 200 : 120)
        await capture(`area-opening-intermediate-${language}-${width}.jpg`)
      }
      await b.wait('window.__openingDone')
      const frames = await b.evaluate('window.__openingFrames')
      const name = `${language}/${width}/${area}`, moving = frames.filter(f=>f.mode==='travel'), mask = frames.filter(f=>f.mode==='mask')
      const final = frames.at(-1)
      check(`${name}: intended opening mode`, width === 1440 ? moving.length > 5 : mask.length > 2, { modes: [...new Set(frames.map(f=>f.mode))] })
      check(`${name}: controls usable, body locked, no overflow throughout`, frames.length>10&&frames.every(f=>f.controls&&f.bodyLocked&&f.overflow<=1))
      check(`${name}: opening settled by 850ms with no temporary layer`, final.mode==='settled'&&final.active.length===0&&final.titleOpacity==='1'&&await clean(), { lastActiveMs:frames.filter(f=>f.active.length).at(-1)?.t, finalMs:final.t })
      check(`${name}: restrained title reveal measured`, frames.some(f=>Number(f.titleOpacity)>0&&Number(f.titleOpacity)<1)&&final.titleTransform==='none')
      if (width === 1440) {
        const first=moving[0],middle=moving.find(f=>f.t>180&&f.t<400),last=moving.at(-1)
        // A photograph may travel at its own size (capped photographs often keep it): the flight must start
        // at the source, visibly move toward the destination mid-travel (between the two, not merely resize),
        // and hand off exactly onto the destination box.
        const between=(v,a,z)=>v>=Math.min(a,z)-2&&v<=Math.max(a,z)+2
        const moved=!!middle&&Math.hypot(middle.flight.left-first.flight.left,middle.flight.top-first.flight.top)>5&&between(middle.flight.left,first.flight.left,last.target.left)&&between(middle.flight.top,first.flight.top,last.target.top)
        check(`${name}: source-to-destination travel and exact handoff`, Math.abs(first.flight.left-before.source.left)<8 && Math.abs(first.flight.top-before.source.top)<8 && moved && ['left','top','width','height'].every(k=>Math.abs(last.flight[k]-last.target[k])<1), {source:before.source,first:first?.flight,middle:middle?.flight,last:last?.flight,target:last?.target})
        check(`${name}: intrinsic crop, hidden noninteractive layer, 600ms geometry`, moving.every(f=>f.fit==='cover'&&f.uniform&&f.hidden==='true'&&f.pointer==='none')&&first.active.some(a=>a.id==='area-photo-travel'&&a.duration===600))
      }
      report.samples.push({ name, frames: frames.filter((_,i)=>i%6===0||i===frames.length-1) })
      if (area === 'nessebar' && language === 'en' && width === 1440) await capture('area-opening-settled-en-1440.jpg')
      await b.evaluate("(innerWidth>=1024?document.querySelector('.discover-dialog__copy'):document.querySelector('.discover-dialog__content')).scrollTo({top:200,behavior:'instant'})")
      await sleep(60)
      check(`${name}: reading scroll does not replay entrance`, await clean())
      await b.key('Escape'); await b.wait("!document.querySelector('dialog')?.open")
      check(`${name}: Escape restores focus, scroll, history and source image`, await b.evaluate(`document.activeElement.id==='guide-trigger-area-${area}'&&Math.abs(scrollY-${before.scroll})<2&&history.state.idx===${before.index}&&document.body.style.overflow!== 'hidden'`)&&await clean())
    }
  }

  await prepare('nessebar')
  await start('nessebar'); await sleep(90)
  await close()
  check('early Close: no flight, hidden source, locked body or dangling URL', await clean()&&await b.evaluate("document.body.style.overflow!=='hidden'&&!new URLSearchParams(location.search).has('detail')"))
  await start('nessebar'); await sleep(70); await b.evaluate('history.back()'); await sleep(35); await b.evaluate('history.forward()')
  await b.wait("!!document.querySelector('dialog[open]')"); await sleep(700)
  check('rapid Back/Forward during exit settles on reopened detail', await clean()&&await b.evaluate("new URLSearchParams(location.search).get('detail')==='area-nessebar'&&getComputedStyle(document.querySelector('.discover-dialog__panel')).opacity==='1'"))
  await close()

  await start('nessebar'); await sleep(90); await b.viewport(1200)
  await sleep(60)
  check('resize cancels safely and shows full content', await clean()&&await b.evaluate("document.querySelector('dialog').open&&getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'"))
  await close()
  await prepare('nessebar'); await start('nessebar'); await sleep(90); await b.lang('bg')
  check('language change cancels without replay', await clean()&&await b.evaluate("document.querySelector('dialog').open&&document.documentElement.lang==='bg'"))
  await close()

  for (const language of ['bg','en']) {
    await prepare('nessebar',1440,language)
    await b.send('Page.navigate',{url:'http://127.0.0.1:4173/discover?view=areas&detail=area-nessebar'})
    await b.wait("!!document.querySelector('dialog[open]')")
    check(`${language}: direct detail uses mask without source travel`, await b.evaluate("document.querySelector('dialog').dataset.areaOpening==='mask'&&!document.querySelector('.discover-dialog__flight')"))
    await sleep(450); const idx=await b.evaluate('history.state.idx'); await close()
    check(`${language}: direct close uses replace`, await b.evaluate(`history.state.idx===${idx}&&!new URLSearchParams(location.search).has('detail')`))
  }

  await prepare('nessebar')
  await b.evaluate("scrollTo({top:0,behavior:'instant'})"); await sleep(60); await start('nessebar'); await sleep(60)
  check('offscreen source uses mask', await b.evaluate("document.querySelector('dialog').dataset.areaOpening==='mask'&&!document.querySelector('.discover-dialog__flight')"))
  await close()
  await prepare('nessebar'); await b.evaluate("document.querySelector('#guide-trigger-area-nessebar img').remove()")
  await click('#guide-trigger-area-nessebar'); await b.wait("!!document.querySelector('dialog[open]')")
  check('missing source image uses mask', await b.evaluate("document.querySelector('dialog').dataset.areaOpening==='mask'&&!document.querySelector('.discover-dialog__flight')"))
  await close()
  await prepare('nessebar'); await b.evaluate("document.querySelector('#guide-trigger-area-nessebar').focus()"); await sleep(240); await b.key('Enter')
  await b.wait("!!document.querySelector('dialog[open]')")
  check('keyboard activation uses travel and initial Close focus', await b.evaluate("document.querySelector('dialog').dataset.areaOpening==='travel'&&document.activeElement.classList.contains('discover-dialog__close')"))
  await b.evaluate("document.querySelector('.discover-dialog__plan').focus()"); await b.key('Tab')
  check('Tab wraps visibly to Close during opening', await b.evaluate("document.activeElement.classList.contains('discover-dialog__close')&&parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=3"))
  await sleep(240); await outside(); await b.wait("!document.querySelector('dialog')?.open")
  check('outside click during opening closes and cleans up', await clean())

  await prepare('nessebar'); await start('nessebar')
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await sleep(60)
  check('live reduced motion cancels to complete visible detail', await clean()&&await b.evaluate("getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'"))
  await close(); await start('nessebar'); await sleep(60)
  check('fresh reduced motion is immediate with no area animations', await clean()&&await b.evaluate("document.querySelector('dialog').open"))
  await b.send('Emulation.setEmulatedMedia',{features:[]}); await sleep(60)
  check('returning to normal preference does not replay entrance', await clean())
  await close()
  await prepare('nessebar',390,'bg'); await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await click('#guide-trigger-area-nessebar'); await b.wait("!!document.querySelector('dialog[open]')")
  check('mobile reduced motion shows complete detail immediately', await clean()&&await b.evaluate("getComputedStyle(document.querySelector('#discover-dialog-title')).opacity==='1'"))
  await close(); await b.send('Emulation.setEmulatedMedia',{features:[]})

  await prepare('nessebar'); await start('nessebar'); await sleep(70); await click('.discover-dialog__plan')
  await b.wait("location.pathname==='/plan'&&!!document.querySelector('.plan-back__link')")
  check('Plan action during opening unmounts cleanly', await clean()&&await b.evaluate("document.body.style.overflow!=='hidden'"))
  await click('.plan-back__link'); await b.wait("location.pathname==='/discover'&&!!document.querySelector('.discover-results')")
  await b.wait("document.activeElement.id==='guide-trigger-area-nessebar'")
  check('contextual return remains closed and focusable', await b.evaluate("!new URLSearchParams(location.search).has('detail')&&document.activeElement.id==='guide-trigger-area-nessebar'"))

  for (const width of [390,1440]) {
    await b.viewport(width); await b.nav('/discover?view=beaches'); await click('#guide-trigger-beach-central'); await b.wait("!!document.querySelector('dialog[open]')")
    check(`${width}: compact beach has no area transition`, await clean()&&await b.evaluate("document.querySelector('dialog').dataset.presentation==='compact'&&document.querySelector('.discover-dialog__panel').getBoundingClientRect().width<=620"))
    await close()
  }
} catch(error) { check('harness completion', false, String(error.stack??error)) }
finally {
  b.close()
  report.passed=report.checks.filter(c=>c.pass).length; report.failed=report.checks.length-report.passed
  fs.writeFileSync(path.join(out,'area-opening-verification.json'),JSON.stringify(report,null,2)+'\n')
}
console.log(`${report.passed}/${report.checks.length} passed`)
if(report.failed)process.exitCode=1
