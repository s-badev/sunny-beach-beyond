// Focused production-preview interaction and visual checks for the 2026-10-05 correction.
import fs from 'node:fs'
import path from 'node:path'
import { browser, sleep } from './browser.mjs'

const out=path.resolve('docs/creative-pass/home-lcp-btt'), output=path.join(out,'interactions.json')
if(fs.existsSync(output))throw Error('Refusing to overwrite interaction evidence')
const b=await browser(),{send,evaluate}=b,base='http://127.0.0.1:4173'
const report={date:new Date().toISOString(),browser:(await send('Browser.getVersion')).product,base,checks:[],captures:[],samples:{}}
const check=(name,pass,actual)=>{report.checks.push({name,pass:!!pass,actual});if(!pass)console.error('FAIL',name,JSON.stringify(actual).slice(0,450))}
const rect='e=>{if(!e)return null;let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}}'
async function open(route,w,lang,reduced=false,settle=900,extra=''){
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:w===390?844:w===768?1024:900,deviceScaleFactor:1,mobile:w<768})
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]})
  const id=(await send('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('sunny-beach-language','${lang}')}catch{}`})).identifier
  const extraId=extra?(await send('Page.addScriptToEvaluateOnNewDocument',{source:extra})).identifier:null
  await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:base+route})
  await b.wait("document.querySelector('#main-content h1') && !document.querySelector('.app-loading')",30000)
  await sleep(settle)
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:id})
  if(extraId)await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:extraId})
}
async function snapshot(name){const target=path.join(out,name);if(fs.existsSync(target))throw Error('Refusing to overwrite '+target);const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:78,captureBeyondViewport:false});fs.writeFileSync(target,Buffer.from(shot.data,'base64'));report.captures.push(name)}
try{
  // Same first-frame composition: visible photograph band, compass and existing copy.
  await open('/',390,'bg',false,100)
  await snapshot('hero-opening-after-bg-390.jpg')
  await sleep(850)
  const hero=await evaluate(`(()=>{const img=document.querySelector('.coast-hero img'),h=document.querySelector('.coast-hero');return {src:img.currentSrc,alt:img.alt,complete:img.complete,naturalWidth:img.naturalWidth,compass:h.dataset.compass,ready:h.dataset.ready,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,openingMs:[...document.getAnimations()].filter(a=>h.contains(a.effect?.target)).map(a=>a.effect.getTiming().duration)}})()`)
  report.samples.hero=hero
  check('settled mobile hero keeps image, compass and no overflow',hero.src.includes('hero-mobile-640-')&&hero.naturalWidth===640&&hero.compass==='live'&&hero.overflow===0,hero)
  const heroDownloads=await evaluate("(()=>{const src=document.querySelector('.coast-hero img').currentSrc;return performance.getEntriesByType('resource').filter(r=>r.name===src).length})()")
  check('home preload and responsive picture share one mobile image request',heroDownloads===1,heroDownloads)
  await open('/',1440,'en',false,100)
  await snapshot('hero-opening-after-en-1440.jpg')
  await open('/',390,'bg',true)
  const reducedHero=await evaluate("(()=>{const h=document.querySelector('.coast-hero');return {compass:h.dataset.compass,staticLinks:h.querySelectorAll('.coast-hero__chip').length,imageLoaded:h.querySelector('img').complete,title:h.querySelector('h1').textContent}})()")
  check('reduced motion has complete static hero and four destinations',reducedHero.compass==='static'&&reducedHero.staticLinks===4&&reducedHero.imageLoaded&&!!reducedHero.title,reducedHero)
  await open('/',390,'en',false,900,"window.ResizeObserver=class{constructor(){throw Error('diagnostic setup failure')}}")
  const fallback=await evaluate("(()=>{const h=document.querySelector('.coast-hero');return {compass:h.dataset.compass,staticLinks:h.querySelectorAll('.coast-hero__chip').length,title:h.querySelector('h1').textContent}})()")
  check('failed motion setup leaves the complete static hero',fallback.compass==='static'&&fallback.staticLinks===4&&!!fallback.title,fallback)
  for(const w of [360,768,1440])for(const lang of ['bg','en']){
    await open('/',w,lang)
    const h=await evaluate("(()=>{const e=document.querySelector('.coast-hero'),img=e.querySelector('img');return {compass:e.dataset.compass,naturalWidth:img.naturalWidth,currentSrc:img.currentSrc,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,photoVisible:img.getBoundingClientRect().width>0}})()")
    check(`home ${lang}/${w}: hero, compass/fallback and no horizontal overflow`,h.photoVisible&&h.naturalWidth>0&&['live','static'].includes(h.compass)&&h.overflow===0,h)
  }
  // Normal and reduced-motion back-to-top on the two other routes.
  for(const route of ['/discover','/plan'])for(const lang of ['bg','en'])for(const reduced of [false,true]){
    await open(route,390,lang,reduced)
    await evaluate('scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})');await sleep(150)
    const s=await evaluate(`(()=>{const r=${rect},button=document.querySelector('.back-to-top'),footer=document.querySelector('.coast-footer'),c=button&&getComputedStyle(button);return {button:r(button),footer:r(footer),label:button?.getAttribute('aria-label'),focusStyle:c?.outlineStyle,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()`)
    report.samples[`${route}-${lang}-${reduced}`]=s
    const unrelatedHeroRequests=await evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('hero-mobile-640-')).length")
    check(`${route} ${lang}: home preload does not download on this route`,unrelatedHeroRequests===0,unrelatedHeroRequests)
    check(`${route} ${lang} ${reduced?'reduced':'normal'}: available, named, 48px target, clear of footer, no overflow`,!!s.button&&s.button.w>=44&&s.button.h>=44&&!!s.label&&s.button.bottom<=s.footer.y+1&&s.overflow===0,s)
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
    await evaluate("document.querySelector('.back-to-top').focus({preventScroll:true})")
    const focus=await evaluate("(()=>{const b=document.activeElement,c=getComputedStyle(b);return {focused:b.classList.contains('back-to-top'),visible:b.matches(':focus-visible'),outline:c.outlineStyle,width:c.outlineWidth}})()")
    check(`${route} ${lang}: back-to-top keyboard focus visible`,focus.focused&&focus.visible&&focus.outline==='solid'&&focus.width==='3px',focus)
    await evaluate("(()=>{const native=window.scrollTo.bind(window);window.scrollTo=function(arg){window.__backScroll=arg;return native(arg)};document.querySelector('.back-to-top').click()})()")
    await sleep(reduced?150:1600)
    const up=await evaluate("({behavior:window.__backScroll?.behavior,scrollY,button:!!document.querySelector('.back-to-top'),focus:document.activeElement?.className})")
    check(`${route} ${lang} ${reduced?'reduced':'normal'}: scrolls to top, then hides`,up.behavior===(reduced?'instant':'smooth')&&up.scrollY===0&&!up.button,up)
  }
  for(const lang of ['bg','en']){
    await open('/',390,lang)
    const pos=await evaluate("(()=>{const r=document.querySelector('.plan-teaser__all').getBoundingClientRect();return r.top+scrollY})()")
    await evaluate(`scrollTo({top:${pos-784},behavior:'instant'})`);await sleep(120)
    const touch=await evaluate(`(()=>{const r=${rect},cta=document.querySelector('.plan-teaser__all'),c=r(cta);return {cta:c,button:r(document.querySelector('.back-to-top')),hit:document.elementFromPoint(c.x+c.w-35,c.y+c.h/2)?.closest('a')===cta,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}})()`)
    check(`home ${lang}: CTA clickable with back-to-top absent at former collision`,touch.button===null&&touch.hit&&touch.overflow===0,touch)
    await snapshot(`collision-after-${lang}-390.jpg`)
    await evaluate("document.querySelector('.plan-teaser__all').click()")
    await b.wait("location.pathname==='/plan'",10000)
    check(`home ${lang}: evening CTA navigates to Plan`,await evaluate("location.pathname==='/plan'"),null)
    await open('/',390,lang)
    const focusPos=await evaluate("(()=>{const r=document.querySelector('.plan-teaser__all').getBoundingClientRect();return r.top+scrollY})()")
    await evaluate(`scrollTo({top:${focusPos-860},behavior:'instant'})`);await sleep(100)
    const before=await evaluate("({button:!!document.querySelector('.back-to-top'),ctaTop:document.querySelector('.plan-teaser__all').getBoundingClientRect().top})")
    check(`home ${lang}: back-to-top remains available before CTA enters`,before.button&&before.ctaTop>844,before)
    // Give the headless page real keyboard focus before testing :focus-visible.
    await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
    await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
    await evaluate("document.querySelector('.back-to-top').focus({preventScroll:true})")
    await evaluate(`scrollTo({top:${focusPos-784},behavior:'instant'})`);await sleep(120)
    const handoff=await evaluate("(()=>{const a=document.querySelector('.plan-teaser__all');return {button:!!document.querySelector('.back-to-top'),focusCta:document.activeElement===a,focusVisible:a.matches(':focus-visible'),focusMarker:a.dataset.backToTopFocus,outline:getComputedStyle(a).outlineStyle,ctaTop:a.getBoundingClientRect().top}})()")
    check(`home ${lang}: focused back-to-top hands visible focus to CTA before leaving`,!handoff.button&&handoff.focusCta&&handoff.focusVisible&&handoff.outline==='solid'&&handoff.ctaTop>=0&&handoff.ctaTop<844,handoff)
    await evaluate(`scrollTo({top:${focusPos-900},behavior:'instant'})`);await sleep(120)
    const returned=await evaluate("({button:!!document.querySelector('.back-to-top'),ctaTop:document.querySelector('.plan-teaser__all').getBoundingClientRect().top})")
    check(`home ${lang}: back-to-top returns when CTA leaves on reverse scroll`,returned.button&&returned.ctaTop>844,returned)
    await evaluate("(()=>{const native=window.scrollTo.bind(window);window.scrollTo=function(arg){window.__backScroll=arg;return native(arg)};document.querySelector('.back-to-top').click()})()")
    await sleep(1600)
    const normalTop=await evaluate("({behavior:window.__backScroll?.behavior,scrollY,button:!!document.querySelector('.back-to-top')})")
    check(`home ${lang}: available back-to-top scrolls smoothly and hides at top`,normalTop.behavior==='smooth'&&normalTop.scrollY===0&&!normalTop.button,normalTop)
    await open('/',390,lang,true)
    const reducedPos=await evaluate("(()=>{const r=document.querySelector('.plan-teaser__all').getBoundingClientRect();return r.top+scrollY})()")
    await evaluate(`scrollTo({top:${reducedPos-900},behavior:'instant'})`);await sleep(120)
    await evaluate("(()=>{const native=window.scrollTo.bind(window);window.scrollTo=function(arg){window.__backScroll=arg;return native(arg)};document.querySelector('.back-to-top').click()})()")
    await sleep(120)
    const reducedTop=await evaluate("({behavior:window.__backScroll?.behavior,scrollY,button:!!document.querySelector('.back-to-top')})")
    check(`home ${lang}: reduced-motion back-to-top is instant and hides at top`,reducedTop.behavior==='instant'&&reducedTop.scrollY===0&&!reducedTop.button,reducedTop)
  }
}finally{
  b.close();report.summary={passed:report.checks.filter(c=>c.pass).length,total:report.checks.length};fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.summary))
}
if(report.summary.passed!==report.summary.total)process.exitCode=1
