// Focused interaction and presentation checks against the production preview.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const out = path.dirname(fileURLToPath(import.meta.url))
const report = { date: new Date().toISOString(), browser: '', assertions: 0, failures: [], cases: [], console: [] }
const check = (name, pass, evidence) => { report.assertions++; if (!pass) report.failures.push({ name, evidence }) }
const b = await browser()
b.on('Runtime.exceptionThrown', p => report.console.push({ type:'exception', text:p.exceptionDetails?.text }))
b.on('Runtime.consoleAPICalled', p => { if (['error','warning'].includes(p.type)) report.console.push({ type:p.type, text:p.args.map(a=>a.value??a.description).join(' ') }) })

async function setup(width, height, language, route, reduced = false) {
  await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 768 })
  await b.send('Emulation.setEmulatedMedia', { features:[{ name:'prefers-reduced-motion', value:reduced?'reduce':'no-preference' }] })
  await b.nav(route)
  await b.lang(language)
}
async function pointer(x,y) {
  await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y})
  await b.send('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1})
  await b.send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1})
}
async function hit(selector) {
  return b.evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.scrollIntoView({behavior:'instant',block:'center',inline:'center'});const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return {x,y,hit:t?.id||t?.className,inside:e===t||e.contains(t),width:r.width,height:r.height}})()`)
}
const state = () => b.evaluate(`(()=>({url:location.pathname+location.search,selected:document.querySelector('.discover-view[aria-current]')?.dataset.view,detail:document.querySelector('.discover-dialog[open]')?.querySelector('#discover-dialog-title')?.textContent??null,count:document.querySelectorAll('.discover-result').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,scale:visualViewport.scale}))()`)
const reading = () => b.evaluate(`(()=>{
  const rect=e=>{const r=e?.getBoundingClientRect();return r&&{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
  const rgb=s=>s.match(/[\\d.]+/g)?.slice(0,3).map(Number),lum=c=>{const v=c/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  const contrast=(a,b)=>{const x=rgb(a),y=rgb(b);if(!x||!y)return null;const l1=.2126*lum(x[0])+.7152*lum(x[1])+.0722*lum(x[2]),l2=.2126*lum(y[0])+.7152*lum(y[1])+.0722*lum(y[2]);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)};
  const field=document.querySelector('.discover-field'),result=document.querySelector('.discover-result'),title=result?.querySelector('.discover-result__title'),summary=result?.querySelector('.discover-result__summary'),img=result?.querySelector('.media-slot>img'),body=result?.querySelector('.discover-result__body'),trigger=result?.querySelector('.discover-result__trigger');
  return {count:document.querySelectorAll('.discover-result').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,scale:visualViewport.scale,lang:document.documentElement.lang,
    image:rect(img),body:rect(body),titleSize:parseFloat(getComputedStyle(title).fontSize),summarySize:parseFloat(getComputedStyle(summary).fontSize),trigger:rect(trigger),titleContrast:contrast(getComputedStyle(title).color,getComputedStyle(field).backgroundColor),summaryContrast:contrast(getComputedStyle(summary).color,getComputedStyle(field).backgroundColor),loaded:[...document.querySelectorAll('.discover-results .media-slot>img')].every(e=>e.complete&&e.naturalWidth>0)}
})()`)
const dialogState = () => b.evaluate(`(()=>{
  const dialog=document.querySelector('.discover-dialog'),panel=dialog.querySelector('.discover-dialog__panel'),content=dialog.querySelector('.discover-dialog__content'),photo=dialog.querySelector('.media-slot>img'),title=dialog.querySelector('.discover-dialog__copy h2'),close=dialog.querySelector('.discover-dialog__close'),plan=dialog.querySelector('.discover-dialog__plan'),bar=dialog.querySelector('.discover-dialog__bar'),footer=dialog.querySelector('.discover-dialog__footer');
  const rect=e=>{const r=e?.getBoundingClientRect();return r&&{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};
  const rgb=s=>s.match(/[\\d.]+/g)?.slice(0,3).map(Number),lum=c=>{const v=c/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
  const contrast=(a,b)=>{const x=rgb(a),y=rgb(b);if(!x||!y)return null;const l1=.2126*lum(x[0])+.7152*lum(x[1])+.0722*lum(x[2]),l2=.2126*lum(y[0])+.7152*lum(y[1])+.0722*lum(y[2]);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)};
  return {open:dialog.open,presentation:dialog.dataset.presentation,mood:dialog.dataset.mood,opening:dialog.dataset.compactOpening,closing:dialog.dataset.compactClosing,panel:rect(panel),content:rect(content),scrollHeight:content.scrollHeight,photo:rect(photo),photoLoaded:!!photo?.naturalWidth,photoOpacity:photo&&getComputedStyle(photo).opacity,titleContrast:contrast(getComputedStyle(title).color,getComputedStyle(panel).backgroundColor),close:rect(close),plan:rect(plan),bar:rect(bar),footer:rect(footer),flight:dialog.querySelectorAll('.discover-dialog__compact-flight,.discover-dialog__flight').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,scale:visualViewport.scale}
})()`)
const travelState = (direction) => b.evaluate(`(()=>{
  const dialog=document.querySelector('.discover-dialog'),root=dialog.getBoundingClientRect(),slot=dialog.querySelector('.discover-dialog__media .media-slot')?.getBoundingClientRect(),flight=dialog.querySelector('.discover-dialog__compact-flight');
  const animation=flight?.getAnimations().find(a=>a.id==='compact-photo-${direction}');
  const frames=animation?.effect?.getKeyframes();
  const absolute=frame=>frame&&({left:root.left+parseFloat(frame.left),top:root.top+parseFloat(frame.top),width:parseFloat(frame.width),height:parseFloat(frame.height)});
  return {mode:dialog.dataset[${JSON.stringify('compactOpening')}],closing:dialog.dataset.compactClosing,frames:frames?.map(absolute),slot:slot&&({left:slot.left,top:slot.top,width:slot.width,height:slot.height}),flight:flight&&({left:flight.getBoundingClientRect().left,top:flight.getBoundingClientRect().top,width:flight.getBoundingClientRect().width,height:flight.getBoundingClientRect().height})}
})()`)
const near = (a,b) => Math.abs(a-b)<=2
const sameBox = (a,b) => !!a&&!!b&&['left','top','width','height'].every(key=>near(a[key],b[key]))

try {
  report.browser = await b.evaluate('navigator.userAgent')
  for (const language of ['bg','en']) for (const width of [390,1440]) {
    await setup(width,width===390?844:900,language,'/discover?view=places')
    const layout = await reading()
    report.cases.push({language,width,kind:'Places layout',layout})
    check(`${language}/${width} Places records, locale, overflow`,layout.count===7&&layout.lang===language&&layout.overflow<=1&&layout.scale===1,layout)
    check(`${language}/${width} Places type and contrast`,layout.titleSize>=(width===1440?36:30)&&layout.summarySize>=(width===1440?17:16)&&layout.titleContrast>=4.5&&layout.summaryContrast>=4.5,layout)
    check(`${language}/${width} Places image and text composition`,width===1440?layout.image.width>=320&&layout.image.width<=420&&layout.body.x>=layout.image.x+layout.image.width:layout.image.width>=340&&layout.body.y>=layout.image.bottom,layout)
    check(`${language}/${width} Places detail target`,layout.trigger.height>=44,layout.trigger)

    await setup(width,width===390?844:900,language,'/discover?view=areas')
    for (const [view,count] of [['areas',4],['beaches',6],['places',7],['night',4]]) {
      const point=await hit(`.discover-view[data-view="${view}"]`)
      await pointer(point.x,point.y)
      await sleep(100)
      const selected=await state()
      report.cases.push({language,width,kind:'category pointer',view,point,selected})
      check(`${language}/${width} ${view} pointer and route`,point.inside&&point.height>=44&&selected.selected===view&&selected.url===`/discover?view=${view}`&&selected.count===count&&!selected.detail&&selected.overflow<=1&&selected.scale===1,{point,selected})
    }

    for (const [view,id,mood] of [['places','place-nessebar',null],['beaches','beach-nessebar',null],['night','night-cocktails','night']]) {
      await setup(width,width===390?844:900,language,`/discover?view=${view}`)
      const point=await hit(`#guide-trigger-${id}`)
      await sleep(350) // let the existing card entrance finish before measuring its photo
      const cardPhoto=await b.evaluate(`(()=>{const r=document.querySelector('#guide-trigger-${id}').closest('.discover-result').querySelector('.media-slot').getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height}})()`)
      await pointer(point.x,point.y)
      await b.wait(`!!document.querySelector('.discover-dialog[open]')`,3000)
      const opening=await dialogState()
      const openingTravel=await travelState('travel')
      await sleep(650)
      const settled=await dialogState()
      report.cases.push({language,width,kind:'compact pointer',view,id,point,cardPhoto,opening,openingTravel,settled})
      check(`${language}/${width} ${view} detail pointer`,point.inside&&opening.open&&opening.presentation==='compact'&&(opening.mood??null)===mood&&locationSearchHas(id,await state()),{point,opening})
      check(`${language}/${width} ${view} opening travel bounds`,opening.opening==='travel'&&sameBox(openingTravel.frames?.[0],cardPhoto)&&sameBox(openingTravel.frames?.[1],openingTravel.slot),{cardPhoto,openingTravel})
      check(`${language}/${width} ${view} compact layout`,settled.panel.width===(width===1440?820:358)&&settled.photoLoaded&&settled.photoOpacity==='1'&&settled.flight===0&&settled.overflow<=1&&settled.scale===1,settled)
      check(`${language}/${width} ${view} contrast and controls`,settled.titleContrast>=4.5&&settled.close.height>=44&&settled.plan.height>=44&&settled.bar.y>=0&&settled.footer.bottom<= (width===390?844:900)+1,settled)
      const cardPhotoBeforeClose=await b.evaluate(`(()=>{const r=document.querySelector('#guide-trigger-${id}').closest('.discover-result').querySelector('.media-slot').getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height}})()`)
      await b.key('Escape')
      const closing=await dialogState()
      const closingTravel=await travelState('return')
      await b.wait(`!document.querySelector('.discover-dialog[open]')`,3000)
      await sleep(100)
      const closed=await state()
      const cleanup=await b.evaluate(`({focus:document.activeElement?.id,flight:document.querySelectorAll('.discover-dialog__compact-flight,.discover-dialog__flight').length})`)
      report.cases.push({language,width,kind:'compact close',view,id,cardPhotoBeforeClose,closingMode:closing.closing,closingTravel,closed,cleanup})
      check(`${language}/${width} ${view} closing travel bounds`,closing.closing==='travel'&&sameBox(closingTravel.frames?.[0],closingTravel.slot)&&sameBox(closingTravel.frames?.[1],cardPhotoBeforeClose),{cardPhotoBeforeClose,closingTravel})
      check(`${language}/${width} ${view} Escape, focus, cleanup`,!closed.url.includes('detail=')&&!closed.detail&&cleanup.focus===`guide-trigger-${id}`&&cleanup.flight===0,{closing,closed,cleanup})
    }
  }

  await setup(1440,600,'en','/discover?view=night&detail=night-cocktails',true)
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`,3000)
  const short=await dialogState()
  report.cases.push({kind:'short window',short})
  check('short window panel and permanent controls',short.panel.height<=568&&short.bar.y>=0&&short.footer.bottom<=600&&short.scrollHeight>short.content.height&&short.overflow<=1,short)
  await b.evaluate(`document.querySelector('.discover-dialog__content').scrollTop=9999`)
  check('short window content scrolls',await b.evaluate(`document.querySelector('.discover-dialog__content').scrollTop>0`))

  await setup(390,844,'en','/discover?view=places',true)
  const point=await hit('#guide-trigger-place-nessebar')
  await pointer(point.x,point.y)
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`,3000)
  const reduced=await dialogState()
  check('reduced motion shows complete compact detail',reduced.open&&reduced.photoLoaded&&reduced.photoOpacity==='1'&&reduced.flight===0,reduced)

  await b.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
  await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
  await b.send('Page.navigate',{url:'http://127.0.0.1:4173/discover?view=places&detail=place-nessebar'})
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`,3000)
  const direct=await dialogState()
  await b.lang('en')
  const directFocus=await b.evaluate(`document.activeElement?.closest('.discover-dialog')!==null`)
  await b.key('Tab')
  const tabFocus=await b.evaluate(`document.activeElement?.closest('.discover-dialog')!==null`)
  check('direct detail URL uses reveal and traps keyboard focus',direct.open&&direct.opening==='reveal'&&direct.flight===0&&directFocus&&tabFocus,{direct,directFocus,tabFocus})

  await setup(1440,900,'en','/discover?view=places')
  const historyPoint=await hit('#guide-trigger-place-nessebar')
  await pointer(historyPoint.x,historyPoint.y)
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`,3000)
  await b.evaluate('history.back()')
  await b.wait(`!document.querySelector('.discover-dialog[open]')`,3000)
  const back=await state()
  await b.evaluate('history.forward()')
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`,3000)
  const forward=await state()
  check('Back/Forward closes and restores Places detail',back.url==='/discover?view=places'&&forward.url.includes('detail=place-nessebar')&&!!forward.detail,{back,forward})
} finally {
  b.close()
  fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(report,null,2)+'\n')
}
const failures=report.failures.length
console.log(JSON.stringify({assertions:report.assertions,failures,console:report.console.length}))
if(failures||report.console.length)process.exitCode=1

function locationSearchHas(id,state){return state.url.includes('detail='+id)}
