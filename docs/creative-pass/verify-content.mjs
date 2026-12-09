import fs from 'node:fs'
import path from 'node:path'
import {browser,out,sleep} from './browser.mjs'
const b=await browser(),report={date:new Date().toISOString(),combinations:[],interactions:[],states:[],footer:[],tasks:[],legacy:[]}
const check=(ok,label)=>{if(!ok)throw Error(label)}
const views=['areas','beaches','places','night'],areas=['all','sunny-beach','nessebar','sveti-vlas','elenite']
const expected={areas:[4,1,1,1,1],beaches:[6,3,1,1,1],places:[7,3,2,1,1],night:[4,2,0,1,0]}
async function click(selector){await b.evaluate('document.querySelector('+JSON.stringify(selector)+').click()');await sleep(100)}
async function count(){return b.evaluate("document.querySelectorAll('.guide-card').length")}
try {
 await b.send('Network.setBlockedURLs',{urls:['*fonts.googleapis.com*','*fonts.gstatic.com*']})
 for(const lang of ['bg','en']){
  await b.viewport(390);await b.nav('/discover');await b.lang(lang)
  for(const view of views)for(let i=0;i<areas.length;i++){
   const area=areas[i],url='/discover?view='+view+(area==='all'?'':'&area='+area)
   await b.nav(url)
   const n=await count(),total=expected[view][i]
   check(n===Math.min(6,total),'count '+url)
   check(await b.evaluate("document.querySelector('.guide-page__result-count').textContent.startsWith('"+total+" ')"),'total '+url)
   report.combinations.push({lang,url,total,visible:n,pass:true})
  }
  await b.nav('/discover?view=areas&area=nessebar')
  await click('.guide-page__tab[href="/discover?view=night&area=nessebar"]')
  check(await count()===0,'zero')
  await click('.guide-page__empty a[href="/discover?view=places&area=nessebar"]')
  check(await count()===2,'alternate')
  await b.evaluate('history.back()');await b.wait("location.search==='?view=night&area=nessebar'");check(await count()===0,'back')
  await b.evaluate('history.forward()');await b.wait("location.search==='?view=places&area=nessebar'");check(await count()===2,'forward')
  await b.send('Page.reload');await b.wait("document.querySelectorAll('.guide-card').length===2")
  await b.evaluate("document.querySelector('.guide-card button').focus()");await b.key('Enter')
  await b.wait("document.querySelector('.guide-card button').getAttribute('aria-expanded')==='true'")
  await b.key(' ','Space',32);await b.wait("document.querySelector('.guide-card button').getAttribute('aria-expanded')==='false'")
  await b.key('Enter');await b.evaluate("document.querySelector('.guide-detail__actions button').focus()");await b.key('Enter')
  await b.wait("document.querySelector('.guide-page__topline a').textContent.includes('1/4')")
  await b.shot('content-final-details-'+lang+'-390')
  await b.nav('/discover?view=places')
  for(let i=0;i<6;i++){
   await b.evaluate("document.querySelectorAll('.guide-card')["+i+"].querySelector('.guide-card__actions button').click()")
   await sleep(60)
   await b.evaluate("document.querySelectorAll('.guide-card')["+i+"].querySelector('.guide-detail__actions button:not([disabled])')?.click()")
   await sleep(60)
  }
  check(await b.evaluate("document.querySelector('.guide-page__topline a').textContent.includes('4/4')"),'limit')
  await click('.guide-page__topline a');await b.wait("document.querySelectorAll('.guide-saved-list li').length===4")
  await sleep(700);await b.shot('content-final-saved-'+lang+'-390',true)
  await click('.guide-saved-list button');await b.wait("document.querySelectorAll('.guide-saved-list li').length===3");check(await b.evaluate("document.querySelectorAll('.guide-saved-list li').length===3"),'remove')
  await b.nav('/discover?q='+encodeURIComponent(lang==='bg'?'тих плаж':'quiet beach'))
  check(await count()>0,'search beach')
  await b.nav('/discover?q='+encodeURIComponent(lang==='bg'?'Стария Несебър':'old Nessebar'))
  check(await count()>0,'search oldtown')
  await b.nav('/discover?q='+encodeURIComponent(lang==='bg'?'нощ':'night'))
  check(await count()>0,'search night')
  await b.nav('/')
  await b.evaluate("document.querySelector('.rhythm-picker__choice').focus()")
  for(let i=1;i<=4;i++){await b.key('ArrowDown','ArrowDown',40);check(await b.evaluate("document.querySelectorAll('.rhythm-picker__choice')["+(i%4)+"].getAttribute('aria-pressed')==='true'"),'arrow rhythm')}
  for(let i=0;i<4;i++){
   await click('.rhythm-picker__choice:nth-child('+(i+1)+')')
   const links=await b.evaluate("[...document.querySelectorAll('.rhythm-picker__actions a')].map(a=>a.getAttribute('href'))")
   check(links.length===2,'rhythm actions');report.interactions.push({lang,rhythm:i,links})
  }
  await b.shot('content-final-rhythm-night-'+lang+'-390',true)
  await b.evaluate("window.scrollTo({top:0,behavior:'instant'})")
  await b.evaluate("document.querySelector('.coast-nav__menu-button').focus()");await b.key('Enter')
  await b.wait("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'")
  await b.shot('content-final-menu-'+lang+'-390')
  await b.key('Escape');check(await b.evaluate("document.activeElement.classList.contains('coast-nav__menu-button')"),'menu focus')
  await b.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  const point=await b.evaluate("(()=>{const r=document.querySelector('.coast-nav__menu-button').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()")
  await b.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});await sleep(80)
  await b.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await b.wait("document.querySelector('.coast-nav__menu-button').getAttribute('aria-expanded')==='true'")
  await b.key('Escape');await b.send('Emulation.setTouchEmulationEnabled',{enabled:false})
  report.interactions.push({lang,refresh:true,backForward:true,detailsEnterSpace:true,savedLimit4:true,remove:true,searchIntentions:3,rhythmArrow:true,menuEscapeFocus:true,touchMenu:true})
 }
 for(const width of [360,390,768,1440])for(const lang of ['bg','en']){
  await b.viewport(width)
  for(const [name,query,n]of [['one','view=areas&area=elenite',1],['two','view=places&area=nessebar',2],['three','view=beaches&area=sunny-beach',3],['zero','view=night&area=nessebar',0]]){
   await b.nav('/discover?'+query);await b.lang(lang);check(await count()===n,'state')
   await b.evaluate("(document.querySelector('.guide-page__grid')||document.querySelector('.guide-page__empty')).scrollIntoView({block:'center'})");await sleep(150)
   await b.shot('content-final-'+name+'-'+lang+'-'+width)
   const metrics=await b.evaluate("({overflow:document.documentElement.scrollWidth>innerWidth,cards:[...document.querySelectorAll('.guide-card')].map(x=>{let r=x.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width}})})")
   check(!metrics.overflow,'overflow '+name+width);report.states.push({width,lang,name,...metrics})
  }
  for(const route of ['/','/discover','/plan']){
   await b.nav(route);await b.lang(lang)
   check(!await b.evaluate("!!document.querySelector('.back-to-top')"),'top hidden')
   await b.evaluate("window.scrollTo({top:899,behavior:'instant'})");await sleep(100)
   check(!await b.evaluate("!!document.querySelector('.back-to-top')"),'threshold hidden')
   const canReachBeyondViewport=await b.evaluate('document.documentElement.scrollHeight-innerHeight>innerHeight');
   if(!canReachBeyondViewport){await b.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(150);check(!await b.evaluate("!!document.querySelector('.back-to-top')"),'short page button');report.footer.push({width,lang,route,shortPage:true,button:false});continue}
   await b.evaluate("window.scrollTo({top:901,behavior:'instant'})");await b.wait("!!document.querySelector('.back-to-top')")
   await b.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(150)
   const footer=await b.evaluate("(()=>{const b=document.querySelector('.back-to-top'),r=b.getBoundingClientRect();return{label:b.getAttribute('aria-label'),bottom:r.bottom,footer:document.querySelector('footer').getBoundingClientRect().top,overlaps:[...document.querySelectorAll('footer a,footer button')].some(x=>{let a=x.getBoundingClientRect();return a.left<r.right&&a.right>r.left&&a.top<r.bottom&&a.bottom>r.top})}})()")
   check(!footer.overlaps,'footer overlap')
   await b.shot('content-final-bottom-'+(route==='/'?'home':route.slice(1))+'-'+lang+'-'+width)
   await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
   await b.evaluate("window.__behaviors=[];window.__originalScroll=window.scrollTo.bind(window);window.scrollTo=(arg)=>{window.__behaviors.push(arg.behavior);window.__originalScroll(arg)};document.querySelector('.back-to-top').focus()")
   await b.key('Tab','Tab',9)
   await b.evaluate("document.querySelector('.back-to-top').focus()")
   const focus=await b.evaluate("({visible:document.activeElement.matches(':focus-visible'),outline:getComputedStyle(document.activeElement).outlineWidth})")
   await b.key('Enter');await b.wait("scrollY===0&&!document.querySelector('.back-to-top')")
   const reduced=await b.evaluate("({behaviors:window.__behaviors,focus:document.activeElement.className})")
   check(!reduced.behaviors.includes('smooth'),'reduced smooth')
   await b.send('Emulation.setEmulatedMedia',{features:[]})
   await b.evaluate("window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await b.wait("!!document.querySelector('.back-to-top')")
   await click('.back-to-top');await b.wait("scrollY===0&&!document.querySelector('.back-to-top')")
   const normal=await b.evaluate("window.__behaviors.includes('smooth')");check(normal,'smooth normal')
   report.footer.push({width,lang,route,...footer,focus,reduced,smooth:normal,showClickHide:true})
  }
  console.log('states/footer',width,lang)
 }
 const legacy={'/vibes':'/#rhythm','/areas':'/discover?view=areas','/beaches':'/discover?view=beaches','/nightlife':'/discover?view=night','/notes':'/plan#tips','/map':'/plan#map','/places':'/discover?view=places','/routes':'/plan#routes','/archive':'/discover?view=areas&area=nessebar'}
 for(const [from,to]of Object.entries(legacy)){await b.nav(from);await b.wait('location.pathname+location.search+location.hash==='+JSON.stringify(to));if(to.includes('#')){const id=to.split('#')[1];check(await b.evaluate('!!document.getElementById('+JSON.stringify(id)+')'),'hash target '+from)}report.legacy.push({from,to,clientOnly:true,hashTarget:to.includes('#')?true:null})}
 report.pass=true
} catch(e){report.error=e.stack;process.exitCode=1;console.error(e)}
finally{fs.writeFileSync(path.join(out,'content-final-interaction-results.json'),JSON.stringify(report,null,2));b.close()}
