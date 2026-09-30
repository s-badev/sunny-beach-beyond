import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser()
const report={date:new Date().toISOString(),preview:'http://127.0.0.1:4173',states:[],details:[],plan:[],interactions:{},footer:[],legacy:[],errors:[]}
const assert=(v,label)=>{if(!v)throw Error(label)}
const click=async selector=>{await b.evaluate('document.querySelector('+JSON.stringify(selector)+').click()');await sleep(120)}
const state=()=>b.evaluate("({url:location.pathname+location.search,lang:document.documentElement.lang,count:document.querySelectorAll('.guide-card').length,overflow:document.documentElement.scrollWidth-innerWidth,grid:document.querySelector('.guide-page__grid')?.getBoundingClientRect().width,cards:[...document.querySelectorAll('.guide-card')].map(x=>({x:Math.round(x.getBoundingClientRect().x),w:Math.round(x.getBoundingClientRect().width)}))})")
try {
 const cases=[['one','view=areas&area=elenite',1],['two','view=places&area=nessebar',2],['three','view=beaches&area=sunny-beach',3],['zero','view=night&area=nessebar',0]]
 for(const width of [360,390,768,1440])for(const lang of ['bg','en']){
  await b.viewport(width,width<768?844:900)
  for(const [name,query,count] of cases){
   await b.nav('/discover?'+query);await b.lang(lang)
   const s=await state();assert(s.count===count&&s.overflow<=0,'discover '+width+' '+lang+' '+name)
   if(name==='one')assert(s.cards[0].w<Math.max(500,width),'single-card width '+width)
   if(name==='zero')assert(await b.evaluate("document.querySelectorAll('.guide-page__empty-actions a').length>=1"),'zero exits')
   report.states.push({width,lang,name,...s})
   if((width===390&&lang==='bg')||(width===1440&&lang==='en')){
    await b.evaluate("window.scrollTo({top:0,behavior:'instant'})")
    await b.shot('redesign-state-'+name+'-'+lang+'-'+width,true)
   }
  }
 }
 for(const lang of ['bg','en']){
  await b.viewport(390,844);await b.nav('/discover?view=areas');await b.lang(lang)
  await b.evaluate("document.querySelectorAll('.guide-card__trigger')[1].focus()");await b.key('Enter')
  await b.wait("document.querySelector('#guide-detail-panel') && document.querySelectorAll('#guide-detail-panel').length===1")
  const opened=await b.evaluate("({title:document.querySelector('#guide-detail-title').textContent,panelWidth:document.querySelector('#guide-detail-panel').getBoundingClientRect().width,gridWidth:document.querySelector('.guide-page__grid').getBoundingClientRect().width,expanded:[...document.querySelectorAll('.guide-card__trigger')].filter(x=>x.getAttribute('aria-expanded')==='true').length,focus:document.activeElement?.id})")
  assert(opened.expanded===1&&opened.panelWidth>300,'detail open '+lang)
  await b.evaluate("document.querySelectorAll('.guide-card__trigger')[2].click()"); await sleep(450)
  const switched=await b.evaluate("({title:document.querySelector('#guide-detail-title').textContent,panels:document.querySelectorAll('#guide-detail-panel').length,expanded:[...document.querySelectorAll('.guide-card__trigger')].filter(x=>x.getAttribute('aria-expanded')==='true').length})")
  assert(switched.title!==opened.title&&switched.expanded===1,'detail switch '+lang)
  await b.evaluate("document.querySelector('.guide-detail-panel__close').focus()");await b.key('Enter')
  await b.wait("!document.querySelector('#guide-detail-panel')")
  const returned=await b.evaluate("document.activeElement?.classList.contains('guide-card__trigger')")
  assert(returned,'detail close focus '+lang)
  report.details.push({lang,opened,switched,closeFocusReturned:returned})
  if(lang==='en'){await b.evaluate("document.querySelectorAll('.guide-card__trigger')[1].click()");await sleep(450);await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await b.shot('redesign-detail-en-390',true)}
 }
 for(const width of [390,1440])for(const lang of ['bg','en']){
  await b.viewport(width,width===390?844:900);await b.nav('/plan?rhythm=beach');await b.lang(lang)
  const images=[]
  for(const rhythm of ['beach','old-town','sunset','night']){
   await click('.guide-page__tabs--rhythm a[href="/plan?rhythm='+rhythm+'"]')
   await sleep(500)
   const x=await b.evaluate("({url:location.search,title:document.querySelector('#plan-example-title').textContent,src:document.querySelector('.guide-itinerary__photo img:last-child')?.currentSrc,stops:document.querySelectorAll('.guide-itinerary .guide-route-list li').length,overflow:document.documentElement.scrollWidth-innerWidth,active:document.querySelector('.guide-page__tabs--rhythm [aria-current=page]')?.getAttribute('href')})")
   assert(x.url==='?rhythm='+rhythm&&x.stops>0&&x.overflow<=0&&x.src&&x.active.endsWith(rhythm),'plan '+width+' '+lang+' '+rhythm)
   images.push({rhythm,...x})
  }
  assert(new Set(images.map(x=>x.src)).size===4,'plan photo changes '+width+' '+lang)
  report.plan.push({width,lang,images})
  if(width===390&&lang==='bg'){await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await b.shot('redesign-plan-night-bg-390-final',true)}
  if(width===1440&&lang==='en'){await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await b.shot('redesign-plan-night-en-1440-final',true)}
 }
 await b.viewport(390,844);await b.nav('/discover?view=night&area=nessebar');await b.lang('en')
 await click('.guide-page__empty-actions a[href="/discover?view=places&area=nessebar"]')
 assert((await state()).count===2,'zero exit')
 await b.evaluate('history.back()');await b.wait("location.search==='?view=night&area=nessebar'")
 assert((await state()).count===0,'history back')
 await b.evaluate('history.forward()');await b.wait("location.search==='?view=places&area=nessebar'")
 assert((await state()).count===2,'history forward')
 await b.send('Page.reload');await b.wait("document.querySelectorAll('.guide-card').length===2")
 report.interactions.urls={zeroExit:true,back:true,forward:true,refresh:true}
 await b.nav('/discover?view=places')
 for(let i=0;i<5;i++){
  await b.evaluate("document.querySelectorAll('.guide-card__trigger')["+i+"].click()")
  await sleep(100)
  const button=await b.evaluate("({disabled:document.querySelector('.guide-detail__actions button')?.disabled,saved:document.querySelector('.guide-page__topline a').textContent})")
  if(i<4){assert(!button.disabled,'save enabled '+i);await click('.guide-detail__actions button')}
  else assert(button.disabled,'fifth blocked')
 }
 assert(await b.evaluate("document.querySelector('.guide-page__topline a').textContent.includes('4/4')"),'four saved')
 await click('.guide-page__topline a');await b.wait("document.querySelectorAll('.guide-saved-list li').length===4")
 await b.lang('bg');assert(await b.evaluate("document.querySelectorAll('.guide-saved-list li').length===4"),'BG saved')
 await click('.guide-saved-list button');assert(await b.evaluate("document.querySelectorAll('.guide-saved-list li').length===3"),'remove')
 report.interactions.saved={limit:4,fifthDisabled:true,bgSwitchPreserved:true,remove:true}
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 await b.nav('/discover?view=areas');await b.evaluate("document.querySelectorAll('.guide-card__trigger')[0].click()");await b.wait("!!document.querySelector('#guide-detail-panel')")
 const reduced=await b.evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,animations:document.querySelector('#guide-detail-panel').getAnimations().map(a=>a.effect?.getTiming().duration)})")
 assert(reduced.matches&&reduced.animations.every(x=>x===0),'reduced detail')
 await b.nav('/plan?rhythm=beach');await click('.guide-page__tabs--rhythm a[href="/plan?rhythm=night"]')
 assert(await b.evaluate("document.querySelector('#plan-example-title') && document.querySelector('.guide-itinerary__photo img:last-child').getAnimations().every(a=>a.effect?.getTiming().duration===0)"),'reduced plan')
 await b.send('Emulation.setEmulatedMedia',{features:[]})
 report.interactions.reducedMotion=reduced
 await b.nav('/');await b.evaluate("document.querySelector('.coast-nav__menu-button').focus()");await b.key('Enter')
 await b.wait("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'")
 await b.key('Escape')
 assert(await b.evaluate("document.activeElement.classList.contains('coast-nav__menu-button') && document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='false'"),'menu Escape')
 report.interactions.menu={keyboardOpenEscapeFocus:true}
 for(const route of ['/','/discover','/plan']){
  await b.nav(route)
  const top=await b.evaluate("!document.querySelector('.back-to-top')")
  await b.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(250)
  const atFooter=await b.evaluate("({button:!!document.querySelector('.back-to-top'),overflow:document.documentElement.scrollWidth-innerWidth,scrollY})")
  if(atFooter.button){
   await b.evaluate("document.querySelector('.back-to-top').focus()")
   const focus=await b.evaluate("({visible:document.activeElement.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth})")
   await click('.back-to-top');await b.wait("scrollY===0&&!document.querySelector('.back-to-top')")
   report.footer.push({route,topHidden:top,atFooter,focus,returnedAndHidden:true})
  }else report.footer.push({route,topHidden:top,atFooter,shortPage:true})
 }
 const legacy={'/vibes':'/#rhythm','/areas':'/discover?view=areas','/beaches':'/discover?view=beaches','/nightlife':'/discover?view=night','/notes':'/plan#tips','/map':'/plan#map','/places':'/discover?view=places','/routes':'/plan#routes','/archive':'/discover?view=areas&area=nessebar'}
 for(const [from,to] of Object.entries(legacy)){await b.nav(from);await b.wait('location.pathname+location.search+location.hash==='+JSON.stringify(to));report.legacy.push({from,to,pass:true,clientOnly:true})}
 report.pass=true
} catch(e){report.errors.push(e.stack);process.exitCode=1;console.error(e)}
finally{fs.writeFileSync(path.join(out,'redesign-verification.json'),JSON.stringify(report,null,2));b.close()}

