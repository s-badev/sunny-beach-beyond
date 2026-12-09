import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser()
const report={date:new Date().toISOString(),preview:'http://127.0.0.1:4173',states:[],details:[],plan:[],interactions:{},footer:[],legacy:[],errors:[]}
const assert=(v,label)=>{if(!v)throw Error(label)}
const click=async selector=>{await b.evaluate('document.querySelector('+JSON.stringify(selector)+').click()');await sleep(120)}
const state=()=>b.evaluate("({url:location.pathname+location.search,lang:document.documentElement.lang,count:document.querySelectorAll('.guide-card').length,overflow:document.documentElement.scrollWidth-innerWidth,savedControl:!!document.querySelector('.guide-saved,.guide-saved__count,.guide-detail__actions button'),grid:document.querySelector('.guide-page__grid')?.getBoundingClientRect().width,cards:[...document.querySelectorAll('.guide-card')].map(x=>({x:Math.round(x.getBoundingClientRect().x),w:Math.round(x.getBoundingClientRect().width)}))})")
try {
 const cases=[['one','view=areas&area=elenite',1],['two','view=places&area=nessebar',2],['three','view=beaches&area=sunny-beach',3],['zero','view=night&area=nessebar',0]]
 for(const width of [360,390,768,1440])for(const lang of ['bg','en']){
  await b.viewport(width,width<768?844:900)
  for(const [name,query,count] of cases){
   await b.nav('/discover?'+query);await b.lang(lang)
   const s=await state();assert(s.count===count&&s.overflow<=0&&!s.savedControl,'discover '+width+' '+lang+' '+name)
   if(name==='one')assert(s.cards[0].w<Math.max(500,width),'single-card width '+width)
   if(name==='zero')assert(await b.evaluate("document.querySelectorAll('.guide-page__empty-actions a').length>=1"),'zero exits')
   report.states.push({width,lang,name,...s})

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
  if(lang==='en'){await b.evaluate("document.querySelectorAll('.guide-card__trigger')[1].click()");await sleep(450);await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await b.evaluate("document.activeElement?.blur()");await b.shot('plan-refinement-discover-en-390',true)}
 }
 for(const width of [360,390,768,1440])for(const lang of ['bg','en']){
  await b.viewport(width,width<768?844:900);await b.nav('/plan?rhythm=beach');await b.lang(lang)
  const images=[]
  for(const rhythm of ['beach','old-town','sunset','night']){
   await click('.guide-page__tabs--rhythm a[href="/plan?rhythm='+rhythm+'"]')
   await sleep(500)
   const x=await b.evaluate("({url:location.search,title:document.querySelector('#plan-example-title').textContent,src:document.querySelector('.guide-itinerary__photo img:last-child')?.currentSrc,stops:document.querySelectorAll('.guide-itinerary .guide-route-list li').length,overflow:document.documentElement.scrollWidth-innerWidth,active:document.querySelector('.guide-page__tabs--rhythm [aria-current=page]')?.getAttribute('href')})")
   assert(x.url==='?rhythm='+rhythm&&x.stops>0&&x.overflow<=0&&x.src&&x.active.endsWith(rhythm),'plan '+width+' '+lang+' '+rhythm)
   await b.evaluate("document.querySelector('#map').scrollIntoView({block:'center',behavior:'instant'})")
   await b.wait("[...document.querySelectorAll('.guide-coast-links__grid img')].every(x=>x.complete && x.naturalWidth>0)")
   const coast=await b.evaluate("({cards:document.querySelectorAll('.guide-coast-links__grid li').length,links:[...document.querySelectorAll('.guide-coast-links__grid li')].map(x=>x.querySelectorAll('a').length),hrefs:[...document.querySelectorAll('.guide-coast-links__grid a')].map(x=>x.getAttribute('href')),photos:[...document.querySelectorAll('.guide-coast-links__grid img')].map(x=>({loaded:x.complete&&x.naturalWidth>0,alt:x.alt})),saved:!!document.querySelector('.guide-saved'),mapTarget:!!document.querySelector('#map.guide-coast-links'),overflow:document.documentElement.scrollWidth-innerWidth})")
   assert(coast.cards===4&&coast.links.every(n=>n===1)&&coast.hrefs.join('|')==='/discover?view=areas&area=sunny-beach|/discover?view=areas&area=nessebar|/discover?view=areas&area=sveti-vlas|/discover?view=areas&area=elenite'&&coast.photos.every(p=>p.loaded&&p.alt==='')&&!coast.saved&&coast.mapTarget&&coast.overflow<=0,'coast '+width+' '+lang+' '+rhythm)
   images.push({rhythm,...x})
  }
  assert(new Set(images.map(x=>x.src)).size===4,'plan photo changes '+width+' '+lang)
  report.plan.push({width,lang,images})
  if(width===390&&lang==='bg'){await click('.guide-page__tabs--rhythm a[href="/plan?rhythm=sunset"]');await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await b.evaluate("document.activeElement?.blur()");await b.shot('plan-refinement-after-sunset-bg-390',true)}
  if(width===1440&&lang==='en'){await b.evaluate("window.scrollTo({top:0,behavior:'instant'})");await b.evaluate("document.activeElement?.blur()");await b.shot('plan-refinement-after-night-en-1440',true)}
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
 for(const route of ['/','/discover?view=places','/plan?rhythm=beach']){
  await b.nav(route)
  const removed=await b.evaluate("({savedSection:!!document.querySelector('.guide-saved'),saveButtons:[...document.querySelectorAll('button')].filter(x=>/save stop|saved stop|\u0437\u0430\u043f\u0430\u0437\u0438|\u0437\u0430\u043f\u0430\u0437\u0435\u043d/i.test(x.textContent||'')).length,counter:!!document.querySelector('.guide-saved__count'),limit:/four stops is the limit|\u0447\u0435\u0442\u0438\u0440\u0438 \u0441\u043f\u0438\u0440\u043a\u0438/i.test(document.body.textContent||'')})")
  assert(!removed.savedSection&&removed.saveButtons===0&&!removed.counter&&!removed.limit,'saved controls removed '+route)
  report.interactions[route+'SavedRemoved']=removed
 }
 await b.nav('/discover?view=places')
 await b.evaluate("document.querySelector('.guide-card__trigger').click()")
 await b.wait("!!document.querySelector('#guide-detail-panel')")
 assert(await b.evaluate("!document.querySelector('.guide-detail__actions button') && !!document.querySelector('#guide-detail-title')"),'details preserved without save')
 await b.nav('/discover?q=quiet')
 assert((await state()).count>0,'search quiet')
 await b.nav('/discover?q=%D1%82%D0%B8%D1%85')
 assert((await state()).count>0,'search BG quiet')
 report.interactions.search={enQuiet:true,bgQuiet:true}
 await b.nav('/plan?rhythm=beach')
 for(const rhythm of ['old-town','sunset','night'])await click('.guide-page__tabs--rhythm a[href="/plan?rhythm='+rhythm+'"]')
 await b.wait("location.search==='?rhythm=night'")
 await sleep(650)
 const rapid=await b.evaluate("({images:document.querySelectorAll('.guide-itinerary__photo img').length,photo:document.querySelector('.guide-itinerary__photo img')?.currentSrc,textOpacity:Number(getComputedStyle(document.querySelector('.guide-itinerary__content > div')).opacity),stops:document.querySelectorAll('.guide-itinerary .guide-route-list li').length})")
 assert(rapid.images===1&&rapid.photo.includes('coast-night')&&rapid.textOpacity>=.99&&rapid.stops===4,'rapid photo and text settle together')
 report.interactions.rapid=rapid
 assert(await b.evaluate("document.querySelector('#plan-example-title').textContent && document.querySelector('.guide-page__tabs--rhythm [aria-current=page]').getAttribute('href').endsWith('night')"),'rapid latest rhythm')
 await b.evaluate('history.back()');await b.wait("location.search==='?rhythm=sunset'")
 await b.evaluate('history.forward()');await b.wait("location.search==='?rhythm=night'")
 await b.send('Page.reload');await b.wait("document.querySelector('.guide-page__tabs--rhythm [aria-current=page]')?.getAttribute('href')?.endsWith('night')")
 report.interactions.planHistory={rapidLatest:true,back:true,forward:true,refresh:true}
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 await b.nav('/discover?view=areas');await b.evaluate("document.querySelectorAll('.guide-card__trigger')[0].click()");await b.wait("!!document.querySelector('#guide-detail-panel')")
 const reduced=await b.evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,animations:document.querySelector('#guide-detail-panel').getAnimations().map(a=>a.effect?.getTiming().duration)})")
 assert(reduced.matches&&reduced.animations.every(x=>x===0),'reduced detail')
 await b.nav('/plan?rhythm=beach');await click('.guide-page__tabs--rhythm a[href="/plan?rhythm=night"]')
 assert(await b.evaluate("document.querySelector('#plan-example-title') && document.querySelector('.guide-itinerary__photo img:last-child').getAnimations().every(a=>a.effect?.getTiming().duration===0)"),'reduced plan')
 await b.send('Emulation.setEmulatedMedia',{features:[]})
 report.interactions.reducedMotion=reduced
 report.interactions.responsive=[]
 for(const width of [360,390,768,1440])for(const lang of ['bg','en']){
  await b.viewport(width,width<768?844:900)
  await b.nav('/discover?view=areas');await b.lang(lang)
  await b.evaluate("document.querySelector('.guide-card__trigger').focus()");await b.key('Enter')
  await b.wait("!!document.querySelector('#guide-detail-panel')")
  assert(await b.evaluate("!document.querySelector('.guide-detail__actions button')"),'no save in detail '+width+' '+lang)
  await b.key('Escape');await b.wait("!document.querySelector('#guide-detail-panel')")
  assert(await b.evaluate("document.activeElement?.classList.contains('guide-card__trigger')"),'details focus return '+width+' '+lang)
  await click('.guide-page__tabs a[href="/discover?view=beaches"]')
  await click('.guide-page__filters a[href="/discover?view=beaches&area=sunny-beach"]')
  assert((await state()).count===3,'filter controls '+width+' '+lang)
  await b.nav('/discover?q='+(lang==='bg'?'%D1%82%D0%B8%D1%85':'quiet'));await b.lang(lang)
  assert((await state()).count>0,'search '+width+' '+lang)
  await b.nav('/plan?rhythm=night');await b.lang(lang)
  await b.key('Tab')
  await b.evaluate("document.querySelector('.guide-coast-links__link').focus()")
  const focus=await b.evaluate("({name:document.activeElement.textContent.trim(),outline:getComputedStyle(document.activeElement).outlineWidth,visible:document.activeElement.matches(':focus-visible')})")
  assert(focus.visible&&parseFloat(focus.outline)>=3,'coast keyboard focus '+width+' '+lang)
  await b.key('Enter');await b.wait("location.pathname==='/discover'&&location.search==='?view=areas&area=sunny-beach'")
  await b.evaluate('history.back()');await b.wait("location.pathname==='/plan'&&location.search==='?rhythm=night'")
  report.interactions.responsive.push({width,lang,detailsEscape:true,filterCount:3,search:true,coastKeyboard:focus,coastHistory:true})
 }
 report.interactions.menu=[]
 for(const width of [360,390])for(const lang of ['bg','en']){
  await b.viewport(width,844);await b.nav('/');await b.lang(lang)
  await b.evaluate("document.querySelector('.coast-nav__menu-button').focus()");await b.key('Enter')
  await b.wait("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'")
  await b.key('Escape')
  assert(await b.evaluate("document.activeElement.classList.contains('coast-nav__menu-button') && document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='false'"),'menu Escape '+width+' '+lang)
  report.interactions.menu.push({width,lang,keyboardOpenEscapeFocus:true})
 }
 report.interactions.reducedMotionResponsive=[]
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 for(const width of [360,390,768,1440])for(const lang of ['bg','en']){
  await b.viewport(width,width<768?844:900);await b.nav('/plan?rhythm=beach');await b.lang(lang)
  await click('.guide-page__tabs--rhythm a[href="/plan?rhythm=night"]')
  const motion=await b.evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,title:!!document.querySelector('#plan-example-title'),photoDurations:document.querySelector('.guide-itinerary__photo img:last-child').getAnimations().map(a=>a.effect?.getTiming().duration),textDurations:document.querySelector('.guide-itinerary__content > div').getAnimations().map(a=>a.effect?.getTiming().duration)})")
  assert(motion.matches&&motion.title&&motion.photoDurations.every(x=>x===0)&&motion.textDurations.every(x=>x===0),'reduced motion '+width+' '+lang)
  await b.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(150)
  assert(await b.evaluate("!!document.querySelector('.back-to-top')"),'reduced back-to-top visible '+width+' '+lang)
  await click('.back-to-top')
  assert(await b.evaluate("scrollY===0&&!document.querySelector('.back-to-top')"),'reduced back-to-top instant '+width+' '+lang)
  report.interactions.reducedMotionResponsive.push({width,lang,...motion,backToTopInstant:true})
 }
 await b.send('Emulation.setEmulatedMedia',{features:[]})
 for(const width of [360,390,768,1440])for(const lang of ['bg','en'])for(const route of ['/','/discover','/plan']){
  await b.viewport(width,width<768?844:900);await b.nav(route);await b.lang(lang)
  const top=await b.evaluate("!document.querySelector('.back-to-top')")
  assert(top,'back-to-top hidden at top '+width+' '+lang+' '+route)
  await b.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(250)
  const atFooter=await b.evaluate("(()=>{const button=document.querySelector('.back-to-top'),br=button?.getBoundingClientRect();return {button:!!button,overflow:document.documentElement.scrollWidth-innerWidth,scrollY,needButton:scrollY>innerHeight,overlap:br?[...document.querySelectorAll('footer a,footer button')].some(x=>{const r=x.getBoundingClientRect();return r.left<br.right&&r.right>br.left&&r.top<br.bottom&&r.bottom>br.top}):false}})()")
  assert(atFooter.overflow<=0&&!atFooter.overlap&&atFooter.button===atFooter.needButton,'footer layout '+width+' '+lang+' '+route)
  if(atFooter.button){
   await b.key('Tab');await b.evaluate("document.querySelector('.back-to-top').focus()")
   const focus=await b.evaluate("({visible:document.activeElement.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth})")
   assert(focus.visible&&parseFloat(focus.outline)>=3,'back-to-top focus '+width+' '+lang+' '+route)
   await click('.back-to-top');await b.wait("scrollY===0&&!document.querySelector('.back-to-top')")
   report.footer.push({width,lang,route,topHidden:top,atFooter,focus,returnedAndHidden:true})
  }else report.footer.push({width,lang,route,topHidden:top,atFooter,shortPage:true})
 }
 const legacy={'/vibes':'/#rhythm','/areas':'/discover?view=areas','/beaches':'/discover?view=beaches','/nightlife':'/discover?view=night','/notes':'/plan#tips','/map':'/plan#map','/places':'/discover?view=places','/routes':'/plan#routes','/archive':'/discover?view=areas&area=nessebar'}
 for(const [from,to] of Object.entries(legacy)){await b.nav(from);await b.wait('location.pathname+location.search+location.hash==='+JSON.stringify(to));if(from==='/map')assert(await b.evaluate("!!document.querySelector('#map.guide-coast-links')"),'map target');if(from==='/routes')assert(await b.evaluate("!!document.querySelector('#routes.guide-itinerary')"),'routes target');report.legacy.push({from,to,pass:true,clientOnly:true})}
 report.pass=true
} catch(e){report.errors.push(e.stack);process.exitCode=1;console.error(e)}
finally{fs.writeFileSync(path.join(out,'plan-refinement-verification.json'),JSON.stringify(report,null,2));b.close()}

