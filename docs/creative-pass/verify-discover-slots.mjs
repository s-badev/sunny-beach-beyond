import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'
const b=await browser(), checks=[], motion=[]
const check=(name,pass,evidence)=>{checks.push({name,pass:!!pass,evidence});if(!pass)console.error('FAIL',name,JSON.stringify(evidence))}
const click=s=>b.evaluate(`document.querySelector(${JSON.stringify(s)}).click()`)
const modal=()=>b.wait("document.querySelector('dialog')?.open")
const closed=()=>b.wait("!document.querySelector('dialog')?.open")
const overflow=()=>b.evaluate('document.documentElement.scrollWidth<=document.documentElement.clientWidth')
const cases=[[0,'/discover?view=night&area=nessebar'],[1,'/discover?view=areas&area=elenite'],[2,'/discover?view=places&area=nessebar'],[3,'/discover?view=beaches&area=sunny-beach'],[4,'/discover?view=night']]
const rects=()=>b.evaluate("[...document.querySelectorAll('.discover-result')].map(e=>{const r=e.getBoundingClientRect(),s=e.querySelector('.media-slot').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,sw:s.width,sh:s.height,direction:getComputedStyle(e).flexDirection}})")
try {
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
  for(const language of ['bg','en']) for(const width of [360,390,768,1440,1920]) {
    await b.viewport(width); const profile=`${language}/${width}`
    for(const [view,count] of [['beaches',6],['places',7],['night',4]]) {
      await b.nav('/discover?view='+view);await b.lang(language)
      check(profile+'/'+view+' count and reserved3:2',await b.evaluate(`document.querySelectorAll('.discover-result').length===${count}&&[...document.querySelectorAll('.discover-result .media-slot')].every(s=>{const r=s.getBoundingClientRect();return Math.abs(r.width/r.height-1.5)<.01})`))
      check(profile+'/'+view+' whole-card controls/no nested interactive',await b.evaluate("[...document.querySelectorAll('.discover-result')].every(c=>c.tagName==='BUTTON'&&c.querySelectorAll('button,a,input').length===0&&c.querySelector('.discover-result__action')&&c.querySelector('.discover-result__summary'))"))
      check(profile+'/'+view+' overflow',await overflow())
      check(profile+'/'+view+' no visible status captions/compass',await b.evaluate("!document.querySelector('.discover-result__caption,.discover-dialog__symbol,.discover-result__symbol')&&![...document.querySelectorAll('.discover-result__body')].some(e=>/unverified|не е потвърден|Регионален кадър|Regional image/i.test(e.textContent))"))
      const photos=await b.evaluate("[...document.querySelectorAll('.discover-result')].map(c=>({id:c.id,photo:!!c.querySelector('img'),slot:c.querySelector('.media-slot').dataset.slotId,hidden:c.querySelector('.media-slot__placeholder').getAttribute('aria-hidden')}))")
      check(profile+'/'+view+' appropriate legacy photos/placeholders',view==='places'?photos.filter(p=>p.photo).length===5&&!photos.find(p=>p.id==='guide-trigger-place-simple-food').photo&&!photos.find(p=>p.id==='guide-trigger-place-pier').photo:view==='night'?photos.every(p=>!p.photo&&p.hidden==='true'):photos.every(p=>p.photo),photos)
      if(view==='night')check(profile+' evening navy band',await b.evaluate("getComputedStyle(document.querySelector('.discover-result__body')).backgroundColor===getComputedStyle(document.querySelector('.coast-footer')).backgroundColor"))
      await b.evaluate("window.__cardId=document.querySelector('.discover-result').id;document.querySelector('.discover-result').scrollIntoView({block:'center',behavior:'instant'});document.querySelector('.discover-result').focus({preventScroll:true});window.__scroll=scrollY")
      const focus=await b.evaluate("({width:getComputedStyle(document.activeElement).outlineWidth,style:getComputedStyle(document.activeElement).outlineStyle})")
      // Real keyboard modality, rather than programmatic focus alone.
      await b.key('Tab');await b.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8});await b.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9,modifiers:8})
      await b.evaluate("document.getElementById(window.__cardId).focus({preventScroll:true})")
      check(profile+'/'+view+' visible keyboard focus',await b.evaluate("parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=2"),focus)
      // Tab preparation can start native smooth focus scrolling. Let it settle
      // before measuring modal preservation (opening itself must not move it).
      await sleep(650)
      await b.evaluate('window.__scroll=scrollY')
      await b.key('Enter');await modal();await sleep(280)
      const state=await b.evaluate("(()=>{const d=document.querySelector('dialog'),p=d.querySelector('.discover-dialog__panel').getBoundingClientRect(),a=d.querySelector('.discover-dialog__plan').getBoundingClientRect(),c=d.querySelector('.discover-dialog__close').getBoundingClientRect();return {presentation:d.dataset.presentation,y:p.y,bottom:p.bottom,height:p.height,actionY:a.y,actionBottom:a.bottom,closeH:c.height,scroll:scrollY,oldScroll:window.__scroll,locked:getComputedStyle(document.body).overflow,visibleClose:[...d.querySelectorAll('.discover-dialog__close>span')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.className),detail:new URLSearchParams(location.search).get('detail')}})()")
      check(profile+'/'+view+' first detail on screen/action/close/lock',state.y>=0&&state.bottom<=901&&state.actionY>=0&&state.actionBottom<=900&&state.closeH>=44&&state.locked==='hidden'&&state.scroll===state.oldScroll&&!!state.detail,state)
      check(profile+'/'+view+' one visible close per breakpoint',state.visibleClose.length===1&&state.visibleClose[0].includes(width<1024?'return':'desktop-close'),state.visibleClose)
      for(let i=0;i<8;i++){await b.key('Tab');check(profile+'/'+view+' focus trap '+i,await b.evaluate("document.querySelector('dialog').contains(document.activeElement)"))}
      await b.key('Escape');await closed()
      check(profile+'/'+view+' Escape focus/scroll/URL',await b.evaluate("document.activeElement.id===window.__cardId&&scrollY===window.__scroll&&!new URLSearchParams(location.search).has('detail')&&getComputedStyle(document.body).overflow!=='hidden'"))
    }
    for(const [count,route] of cases) {
      await b.nav(route);await b.lang(language)
      check(profile+'/'+count+' real count',await b.evaluate(`document.querySelectorAll('.discover-result').length===${count}`))
      check(profile+'/'+count+' no overflow',await overflow())
      if(count===0){check(profile+' zero has useful recovery/no slot',await b.evaluate("document.querySelectorAll('.discover-empty a').length>0&&!document.querySelector('.discover-results .media-slot')"));await click('.discover-empty a');await b.wait("document.querySelectorAll('.discover-result').length>0");check(profile+' recovery clears area',await b.evaluate("!new URLSearchParams(location.search).has('area')"))}
      if(count===1){const r=(await rects())[0],client=await b.evaluate('document.documentElement.clientWidth');check(profile+' compact centered single',r.w<=962&&Math.abs(r.x-(client-r.w)/2)<2,r);await click('.discover-result');await modal();await sleep(280);check(profile+' long drawer action always visible',await b.evaluate("(()=>{const d=document.querySelector('dialog'),a=d.querySelector('.discover-dialog__plan').getBoundingClientRect();return d.dataset.presentation==='drawer'&&a.bottom<=900&&a.top>=0})()"));await b.evaluate("document.querySelector('.discover-dialog__content').scrollTop=10000");check(profile+' long drawer internal scroll reaches bottom with close/action fixed',await b.evaluate("(()=>{const d=document.querySelector('dialog'),s=d.querySelector('.discover-dialog__content'),c=d.querySelector('.discover-dialog__close').getBoundingClientRect(),a=d.querySelector('.discover-dialog__plan').getBoundingClientRect();return Math.abs(s.scrollTop-Math.max(0,s.scrollHeight-s.clientHeight))<2&&c.top>=0&&a.bottom<=900})()"));await click('.discover-dialog__close');await closed()}
      if(count===2&&width>=768){const r=await rects();check(profile+' balanced two',Math.abs(r[0].w-r[1].w)<1&&Math.abs(r[0].y-r[1].y)<1,r)}
      if(count===3&&width>=1024){const r=await rects();check(profile+' three deliberate columns',new Set(r.map(e=>Math.round(e.y))).size===1,r)}
      if(count===4&&width>=768){const r=await rects();check(profile+' four2x2',Math.abs(r[0].y-r[1].y)<1&&Math.abs(r[2].y-r[3].y)<1&&r[2].y>r[0].y,r)}
    }
    // Counts1–8: clone real cards only, never add guide records. Assertions cover CSS composition.
    await b.nav('/discover?view=places');await b.lang(language)
    await b.evaluate("window.__fixtureCards=[...document.querySelectorAll('.discover-result')].map(e=>e.cloneNode(true))")
    for(let count=1;count<=8;count++) {
      await b.evaluate(`(()=>{const g=document.querySelector('.discover-results');g.replaceChildren(...Array.from({length:${count}},(_,i)=>window.__fixtureCards[i%window.__fixtureCards.length].cloneNode(true)));g.dataset.count='${count}'})()`)
      const r=await rects(),last=r.at(-1),rows=r.filter(e=>Math.abs(e.y-last.y)<1),container=await b.evaluate("document.querySelector('.discover-results').getBoundingClientRect().width")
      check(profile+'/fixture'+count+' fixed3:2 and no overflow',r.every(e=>Math.abs(e.sw/e.sh-1.5)<.01)&&await overflow(),r)
      if(width>=768&&count>1&&rows.length===1)check(profile+'/fixture'+count+' full-width horizontal last row',Math.abs(last.w-container)<2&&last.direction==='row',{last,container})
      if(width<768)check(profile+'/fixture'+count+' mobile vertical',r.every(e=>e.direction==='column'),r)
    }
    await b.nav('/discover?view=night&detail=night-late-food');await b.lang(language);await modal();await sleep(280)
    const late=await b.evaluate("(()=>{const d=document.querySelector('dialog');return {text:d.querySelector('.discover-dialog__copy').textContent,p:d.querySelector('.discover-dialog__copy').querySelectorAll('p').length,height:d.querySelector('.discover-dialog__panel').getBoundingClientRect().height}})()")
    const exact=language==='bg'?'Обща категория, не списък с проверени заведения. Планирай кратка храна преди връщане и провери работното време на място.':'A general category, not a verified list of open restaurants. Plan a short bite before heading back and check opening hours on site.'
    check(profile+' compact latefood exact/no filler',late.text.includes(exact)&&late.p===1&&late.height<800,late)
    await click('.discover-dialog__close');await closed()
    for(const id of ['beach-vlas','beach-nessebar']) {
      await b.nav('/discover?view=beaches&detail='+id);await b.lang(language);await modal();await sleep(280)
      check(profile+'/'+id+' complete visible Commons credit',await b.evaluate("(()=>{const c=document.querySelector('.discover-dialog__credit'),links=[...c.querySelectorAll('a')],r=c.getBoundingClientRect();return r.top>=0&&r.bottom<=900&&links.some(a=>a.href==='https://creativecommons.org/licenses/by-sa/4.0/'&&a.textContent==='CC BY-SA 4.0')&&/Jeca22|Andrey Romanenko/.test(c.textContent)&&/WebP/.test(c.textContent)})()"))
    }
    await b.nav('/discover?view=beaches');await b.lang(language)
    const placeholder=await b.evaluate("(()=>{const i=document.querySelector('#guide-search-input'),s=getComputedStyle(i),canvas=document.createElement('canvas'),c=canvas.getContext('2d');c.font=s.font;return {text:i.placeholder,required:c.measureText(i.placeholder).width,available:i.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)}})()")
    check(profile+' full exact search placeholder',placeholder.text===(language==='bg'?'Тих плаж, Стария Несебър, вечер…':'Quiet beach, Old Nessebar, evening…')&&placeholder.required+2<=placeholder.available,placeholder)
    // View pushes; area refinements replace. Back returns to prior view.
    await click('.discover-view[href="/discover?view=places"]');await b.wait("new URLSearchParams(location.search).get('view')==='places'")
    await click('.discover-areas a[href$="area=nessebar"]');await click('.discover-areas a[href$="area=sunny-beach"]');await sleep(250)
    await b.evaluate("document.querySelector('#guide-search-input').value='beach';document.querySelector('.discover-search').requestSubmit()")
    await b.wait("new URLSearchParams(location.search).get('q')==='beach'")
    await b.evaluate('history.back()');await b.wait("new URLSearchParams(location.search).get('view')==='beaches'")
    check(profile+' filter/search replace back to previous VIEW',await b.evaluate("!new URLSearchParams(location.search).has('area')&&!new URLSearchParams(location.search).has('q')"))
    await b.evaluate('history.forward()');await b.wait("new URLSearchParams(location.search).get('q')==='beach'")
    check(profile+' forward restores latest refinements',await b.evaluate("new URLSearchParams(location.search).get('area')==='sunny-beach'&&!!document.querySelector('.discover-search-state')"))
    await b.nav('/discover?view=beaches&area=sunny-beach');await b.lang(language);await click('.discover-result');await modal();await sleep(280)
    await b.evaluate('history.back()');await closed();check(profile+' browser Back closes detail',await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
    await b.evaluate('history.forward()');await modal();await b.send('Page.reload');await modal();await sleep(300)
    check(profile+' detail refresh retains URL',await b.evaluate("new URLSearchParams(location.search).get('detail')==='beach-central'&&new URLSearchParams(location.search).get('area')==='sunny-beach'"))
    await click('.discover-dialog__close');await closed();check(profile+' mobile arrow/desktop close consumes detail entry',await b.evaluate("!new URLSearchParams(location.search).has('detail')&&new URLSearchParams(location.search).get('area')==='sunny-beach'"))
    await b.nav('/discover?view=places&detail=place-nessebar');await modal();await sleep(280)
    const historyLength=await b.evaluate('history.length');await click('.discover-dialog__close');await closed()
    check(profile+' direct detail close replaces URL',await b.evaluate('history.length')===historyLength&&await b.evaluate("!new URLSearchParams(location.search).has('detail')"))
    await b.nav('/discover?view=places');await b.lang(language);await b.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})");await sleep(350)
    check(profile+' footer/BTT/no overlap/overflow',await b.evaluate("(()=>{const b=document.querySelector('.back-to-top'),f=document.querySelector('.coast-footer');if(!b||!f)return false;const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth})()"))
    await click('.back-to-top');await b.wait('scrollY<2');await sleep(200)
    check(profile+' BTT hides at top',await b.evaluate("!document.querySelector('.back-to-top')"))
    console.log('Matrix complete',profile)
  }
  // Sample animation frames inside the mounted route; do not rely on suppressed initial props.
  await b.viewport(1440);await b.nav('/discover?view=places')
  const sample=await b.evaluate("(async()=>{document.querySelector('.discover-areas a[href$=\"area=nessebar\"]').click();const a=[];for(let i=0;i<24;i++){await new Promise(requestAnimationFrame);const r=document.querySelector('.discover-results');if(r){const s=getComputedStyle(r);a.push({opacity:Number(s.opacity),transform:s.transform,time:performance.now()})}}return a})()")
  motion.push({name:'results',frames:sample});check('results actual animation frames',sample.some(s=>s.opacity<.99)&&sample.at(-1).opacity===1,sample)
  const detail=await b.evaluate("(async()=>{document.querySelector('.discover-result').click();const a=[];for(let i=0;i<24;i++){await new Promise(requestAnimationFrame);const p=document.querySelector('.discover-dialog__panel'),s=getComputedStyle(p);a.push({opacity:Number(s.opacity),transform:s.transform})}return a})()")
  motion.push({name:'detail',frames:detail});check('detail actual animation frames',detail.some(s=>s.opacity>0&&s.opacity<.99)&&detail.at(-1).opacity===1,detail)
  await b.key('Escape');await closed()
  await b.evaluate("document.querySelector('.discover-areas a[href$=\"area=sunny-beach\"]').click();setTimeout(()=>document.querySelector('.discover-areas a[href$=\"area=sveti-vlas\"]').click(),30);setTimeout(()=>document.querySelector('.discover-areas a[href$=\"area=elenite\"]').click(),60)")
  await sleep(400);check('rapid area changes settle latest',await b.evaluate("new URLSearchParams(location.search).get('area')==='elenite'&&document.querySelectorAll('.discover-result').length===1&&getComputedStyle(document.querySelector('.discover-results')).opacity==='1'"))
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await click('.discover-result');await modal();await sleep(50)
  check('live reduced-motion dialog immediate',await b.evaluate("(()=>{const p=document.querySelector('.discover-dialog__panel'),s=getComputedStyle(p);return s.opacity==='1'&&s.transform==='none'&&!document.getAnimations().some(a=>a.playState==='running')})()"))
  await click('.discover-dialog__close');await closed()
  for(const language of ['bg','en']) for(const width of [360,390,768,1440,1920]) {
    await b.viewport(width);await b.nav('/discover?view=night');await b.lang(language);await click('.discover-result');await modal()
    check(language+'/'+width+' reduced motion open/focus',await b.evaluate("getComputedStyle(document.querySelector('.discover-dialog__panel')).opacity==='1'&&document.querySelector('dialog').contains(document.activeElement)&&!document.getAnimations().some(a=>a.playState==='running')"))
    await b.key('Escape');await closed()
    check(language+'/'+width+' reduced motion returns focus',await b.evaluate("document.activeElement.id==='guide-trigger-night-clubs'"))
  }
} catch(error) {check('harness completion',false,error.message)}
finally {
  const version=await b.send('Browser.getVersion')
  b.close();const report={date:new Date().toISOString(),settings:{...version,profile:'headless Chrome, DPR1, height900; viewport360/390/768/1440/1920; mobile emulation below768; no throttling',server:'production Vite preview http://127.0.0.1:4173',fixtures:'counts1–8 clone real cards in DOM only; no guide records added'},checks,motion}
  fs.writeFileSync(path.join(out,'discover-slots-verification.json'),JSON.stringify(report,null,2)+'\n')
  console.log(`${checks.filter(c=>c.pass).length}/${checks.length} checks`);if(checks.some(c=>!c.pass))process.exitCode=1
}
