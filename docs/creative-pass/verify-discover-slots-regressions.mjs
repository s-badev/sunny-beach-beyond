import fs from 'node:fs'
import path from 'node:path'
import '../../scripts/media-loader.mjs'
import { browser, out, sleep } from './browser.mjs'
const { legacyRouteDestinations }=await import('../../src/lib/legacyRoutes.ts')
const b=await browser(),checks=[]
const check=(name,pass,evidence)=>{checks.push({name,pass:!!pass,evidence});if(!pass)console.error('FAIL',name,JSON.stringify(evidence))}
const click=s=>b.evaluate(`document.querySelector(${JSON.stringify(s)}).click()`)
const discovery=()=>b.wait("!!document.querySelector('[data-page-path=\"/discover\"]')&&!document.querySelector('[data-page-path=\"/plan\"]')")
try {
  for(const language of ['bg','en']) for(const width of [360,390,768,1440,1920]) {
    const label=`${language}/${width}`;await b.viewport(width);await b.nav('/discover?view=places');await b.lang(language)
    if(width<768){
      await click('.coast-nav__menu-button');await sleep(100)
      check(label+' mobile menu expands',await b.evaluate("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'"))
      await b.key('Escape');check(label+' menu Escape/focus',await b.evaluate("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='false'&&document.activeElement.classList.contains('coast-nav__menu-button')"))
      await b.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
      await b.evaluate("document.querySelector('.discover-result').scrollIntoView({block:'center',behavior:'instant'})");await sleep(100)
      const p=await b.evaluate("(()=>{const r=document.querySelector('.discover-result').getBoundingClientRect();return {x:r.x+r.width/2,y:Math.max(90,r.y+50)}})()")
      await b.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await b.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await b.wait("document.querySelector('dialog')?.open");check(label+' emulated touch opens details',await b.evaluate("new URLSearchParams(location.search).get('detail')==='place-simple-food'"))
      await click('.discover-dialog__close');await b.wait("!document.querySelector('dialog').open")
      await b.send('Emulation.setTouchEmulationEnabled',{enabled:false})
    }
    await b.nav('/discover?view=beaches');await b.lang(language)
    check(label+' BTT hidden before scrolling',await b.evaluate("scrollY<2&&!document.querySelector('.back-to-top')"))
    await b.evaluate("scrollTo({top:innerHeight+100,behavior:'instant'})");await sleep(150)
    check(label+' BTT appears beyond viewport',await b.evaluate("scrollY>innerHeight&&!!document.querySelector('.back-to-top')"))
    await b.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(150)
    const footer=await b.evaluate("(()=>{const r=document.querySelector('.back-to-top').getBoundingClientRect(),f=document.querySelector('.coast-footer').getBoundingClientRect();return {bottom:r.bottom,footer:f.top,height:r.height,right:r.right,width:innerWidth}})()")
    check(label+' BTT footer spacing/44px',footer.bottom<=footer.footer&&footer.height>=44&&footer.right<=footer.width,footer)
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    await click('.back-to-top');await b.wait("scrollY<2&&!document.querySelector('.back-to-top')")
    check(label+' reduced BTT instant/brand focus',await b.evaluate("document.activeElement.classList.contains('coast-nav__brand')"))
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
    await b.nav('/discover?view=night');await b.lang(language)
    const contrast=await b.evaluate(`(()=>{
      const linear=c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};
      const luminance=value=>{const c=value.match(/[\\d.]+/g).slice(0,3).map(Number).map(linear);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
      const bg=luminance(getComputedStyle(document.querySelector('.discover-result__body')).backgroundColor);
      return ['.discover-result__label','.discover-result__title','.discover-result__summary','.discover-result__action'].map(s=>{const fg=luminance(getComputedStyle(document.querySelector(s)).color);return {selector:s,ratio:(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)}})
    })()`)
    check(label+' evening text contrast AA',contrast.every(c=>c.ratio>=4.5),contrast)
    await b.nav('/discover?view=places');await b.lang(language)
    await b.evaluate("document.querySelector('#guide-trigger-place-elenite').scrollIntoView({block:'center',behavior:'instant'});document.querySelector('#guide-trigger-place-elenite').click()")
    await b.wait("document.querySelector('dialog')?.open");await sleep(280);await click('.discover-dialog__plan')
    await b.wait("!!document.querySelector('.plan-back__link')&&!document.querySelector('dialog')");await sleep(400)
    check(label+' Plan contextual link retained',await b.evaluate("document.querySelector('.plan-back__link').getAttribute('href')==='/discover?view=places'"))
    await click('.plan-back__link');await discovery();await sleep(400)
    check(label+' Plan return focus/closed details/no overflow',await b.evaluate("document.activeElement.id==='guide-trigger-place-elenite'&&!document.querySelector('dialog').open&&document.documentElement.scrollWidth<=document.documentElement.clientWidth"))
    console.log('Regression profile',label)
  }
  for(const language of ['bg','en']) {
    await b.viewport(390)
    for(const [from,to] of Object.entries(legacyRouteDestinations)) {
      await b.nav(from);await b.lang(language);await sleep(700)
      check(language+' local legacy '+from,await b.evaluate('location.pathname+location.search+location.hash')===to,{expected:to,actual:await b.evaluate('location.pathname+location.search+location.hash')})
    }
  }
}catch(error){check('harness completion',false,error.message)}
finally{b.close();fs.writeFileSync(path.join(out,'discover-slots-regressions.json'),JSON.stringify({date:new Date().toISOString(),settings:'production preview4173; existing Chrome CDP; DPR1/height900/no throttling; emulated touch only, not hardware',checks},null,2)+'\n');console.log(`${checks.filter(c=>c.pass).length}/${checks.length} regressions`);if(checks.some(c=>!c.pass))process.exitCode=1}
