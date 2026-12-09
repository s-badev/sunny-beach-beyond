import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import sharp from 'sharp'
import { browser, out, sleep } from './browser.mjs'

const stage = process.argv[2] ?? 'after'
const touchOnly = process.argv.includes('--touch-only')
const reportPath = path.join(out, `plan-composition-${stage}.json`)
if (stage === 'before' && fs.existsSync(reportPath)) throw new Error('Preserve historical before evidence')
const report = touchOnly ? JSON.parse(fs.readFileSync(reportPath,'utf8')) : { date: new Date().toISOString(), stage, url: 'http://127.0.0.1:4173', content: {}, captures: [], checks: [] }
const b = await browser()
const rhythms = ['beach', 'old-town', 'sunset', 'night']
const review = path.join(os.tmpdir(), 'sunny-plan-composition-review')
const check = (name, pass, actual) => {
  const value={name,pass:Boolean(pass),actual}
  const index=touchOnly ? report.checks.findIndex(x=>x.name===name) : -1
  if(index>=0) report.checks[index]=value; else report.checks.push(value)
}
async function touchRhythm(language,width) {
  await load(width,language,'night')
  await b.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
  await b.evaluate("document.querySelector('#rhythm').scrollIntoView({block:'start',behavior:'instant'})"); await sleep(100)
  const point=await b.evaluate("(() => {const r=document.querySelector('#plan-rhythm-sunset').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()")
  await b.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
  await b.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  // Router URL changes precede the concurrent React commit; assert the rendered state too.
  await b.wait("location.search==='?rhythm=sunset' && !!document.querySelector('#plan-rhythm-sunset[aria-selected=true]')")
  await sleep(380)
  const actual={url:await b.evaluate('location.pathname+location.search'),content:await content()}
  check(`${language}/${width}: emulated touch selects rhythm`,actual.url==='/plan?rhythm=sunset' && JSON.stringify(actual.content)===JSON.stringify(report.content[`${language}-sunset`]),actual)
  await b.send('Emulation.setTouchEmulationEnabled',{enabled:false})
}
async function reviewShot() {
  const shot = await b.send('Page.captureScreenshot', {format:'jpeg', quality:75, captureBeyondViewport:false})
  return Buffer.from(shot.data, 'base64')
}
async function captionContrast() {
  const ranges = await b.evaluate(`(() => {
    const selectors=['.guide-itinerary__caption .guide-page__label','#plan-example-title'];
    return selectors.map(selector=>{const el=document.querySelector(selector), range=document.createRange();range.selectNodeContents(el);
      const result={selector,color:getComputedStyle(el).color,rects:[...range.getClientRects()].map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom}))};
      el.style.color='transparent';return result;});})()`)
  const shot = await b.send('Page.captureScreenshot', {format:'png',captureBeyondViewport:false})
  const {data,info} = await sharp(Buffer.from(shot.data,'base64')).removeAlpha().raw().toBuffer({resolveWithObject:true})
  await b.evaluate("document.querySelectorAll('.guide-itinerary__caption .guide-page__label,#plan-example-title').forEach(x=>x.style.removeProperty('color'))")
  const luminance = rgb => rgb.map(x=>{const s=x/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4}).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0)
  return ranges.map(({selector,color,rects})=>{
    const foreground=luminance(color.match(/[\d.]+/g).slice(0,3).map(Number));let minimum=Infinity
    for(const r of rects) for(let y=Math.max(70,Math.ceil(r.top));y<Math.min(info.height,r.bottom);y+=4) for(let x=Math.max(0,Math.ceil(r.left));x<Math.min(info.width,r.right);x+=4) {
      const offset=(y*info.width+x)*info.channels, bg=luminance([...data.subarray(offset,offset+3)])
      minimum=Math.min(minimum,(Math.max(foreground,bg)+.05)/(Math.min(foreground,bg)+.05))
    }
    return {selector,minimum}
  })
}
async function load(width, language, rhythm) {
  await b.viewport(width)
  await b.nav(`/plan?rhythm=${rhythm}`)
  await b.lang(language)
  await sleep(700)
}
async function content() {
  return b.evaluate(`(() => {
    const text = selector => document.querySelector(selector)?.textContent.trim();
    return {title:text('#plan-example-title'),label:document.querySelector('#plan-example-title')?.previousElementSibling?.textContent.trim(),
      summary:text('.guide-itinerary__summary'),stops:[...document.querySelectorAll('.guide-itinerary .guide-route-list li')].map(x=>x.textContent.trim()),
      return:text('#tips'), venues:[...document.querySelectorAll('.guide-venues__item')].map(x=>({name:x.querySelector('h3').textContent.trim(),area:x.querySelector('.guide-venues__area').textContent.trim(),description:x.querySelector('.guide-venues__description').textContent.trim(),maps:x.querySelector('a').href,label:x.querySelector('a').getAttribute('aria-label')})),
      footer:{signoff:text('.coast-footer__signoff'),areas:text('.coast-footer__areas'),brand:text('.coast-footer__brand'),coast:text('.coast-footer__identity > p:not(.coast-footer__signoff, .coast-footer__areas)'),copyright:text('.coast-footer small'),links:[...document.querySelectorAll('.coast-footer a')].map(x=>({text:x.textContent.trim(),href:x.getAttribute('href')}))}}
  })()`)
}
async function capture(name, selector) {
  await b.evaluate(selector === 'footer' ? 'window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"})' : `document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'start',behavior:'instant'})`)
  await sleep(150)
  const shot = await b.send('Page.captureScreenshot', {format:'jpeg',quality:78,captureBeyondViewport:false})
  fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64'))
  report.captures.push(name)
}
try {
  if(touchOnly) {
    report.touchRecheckAt=new Date().toISOString()
    report.harnessNotes.push('Touch recheck waits for the concurrent React commit as well as the URL; the six earlier immediate aria-selected samples raced rendering. No application edit after the full matrix; no assertions removed and no captures regenerated for this recheck.')
    for(const language of ['bg','en']) for(const width of [360,390,768]) await touchRhythm(language,width)
    for(const language of ['bg','en']) {
      await load(390,language,'beach')
      await b.evaluate("document.querySelector('#plan-rhythm-old-town').click()"); await sleep(50)
      await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await sleep(90)
      const actual=await b.evaluate("[...document.querySelectorAll('.guide-itinerary__caption,.guide-itinerary__panel,.guide-venues__list,.guide-itinerary__photo img')].map(x=>Number(getComputedStyle(x).opacity))")
      check(`${language}/390: reduction during an active entrance`,actual.every(x=>x===1),actual)
      await b.send('Emulation.setEmulatedMedia',{features:[]})
    }
  } else {
  report.browser = await b.send('Browser.getVersion')
  report.settings = {height:900, DPR:1, mobileMetricsBelow:768, throttling:'none', physicalDevice:false}
  for (const language of ['bg', 'en']) for (const rhythm of rhythms) {
    await load(1440, language, rhythm)
    report.content[`${language}-${rhythm}`] = await content()
  }
  if (stage === 'after') {
    const before = JSON.parse(fs.readFileSync(path.join(out,'plan-composition-before.json'),'utf8'))
    report.harnessNotes = ['The historical before coast field selected the first identity paragraph (sign-off). It is excluded from equality comparison; the corrected selector checks the actual existing coast line independently. Historical before evidence is not overwritten.']
    for (const [name, value] of Object.entries(report.content)) {
      const old = structuredClone(before.content[name]); const current = structuredClone(value)
      delete old.footer.coast; delete current.footer.coast
      check(`${name}: exact existing itinerary, venue and footer content/links`, JSON.stringify(old) === JSON.stringify(current))
      check(`${name}: coast line retained`, value.footer.coast === (name.startsWith('bg') ? 'Българско Черноморие' : 'Bulgarian Black Sea coast'), value.footer.coast)
    }
    fs.mkdirSync(review, {recursive:true})
    report.observations = []
    report.reviewSheets = []
    for (const language of ['bg','en']) for (const width of [360,390,768,1440,1920]) {
      const views = []
      for (const [index,rhythm] of rhythms.entries()) {
        await load(width,language,rhythm)
        await b.evaluate("document.querySelector('.guide-itinerary').scrollIntoView({block:'start',behavior:'instant'})")
        await sleep(120)
        const observed = await b.evaluate(`(() => {
          const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height}};
          const photo=rect('.guide-itinerary__photo'), journey=rect('.guide-itinerary'), panel=rect('.guide-itinerary__content');
          const tabs=[...document.querySelectorAll('[role=tab]')]; const venues=[...document.querySelectorAll('.guide-venues__item')].map(x=>{const r=x.getBoundingClientRect();return {top:r.top,left:r.left,width:r.width}});
          return {photo,journey,panel,header:rect('.coast-nav'),photoPosition:getComputedStyle(document.querySelector('.guide-itinerary__photo')).position,
            title:rect('#plan-example-title'), caption:rect('.guide-itinerary__caption'),
            selected:tabs.filter(x=>x.getAttribute('aria-selected')==='true').map(x=>x.id), tabpanel:document.querySelector('#routes').getAttribute('aria-labelledby'),
            targets:tabs.map(x=>({height:x.getBoundingClientRect().height,controls:x.getAttribute('aria-controls')})),
            stops:document.querySelectorAll('.guide-route-list li').length, venues,listWidth:document.querySelector('.guide-venues__list').getBoundingClientRect().width,
            overflow:document.documentElement.scrollWidth-innerWidth,finalSection:document.querySelector('.guide-page__body').lastElementChild.id,
            practical:!!document.querySelector('.guide-practical, #plan-tips-title'),image:document.querySelector('.guide-itinerary__photo img').getAttribute('src')};})()`)
        const prefix=`${language}/${width}/${rhythm}`
        report.observations.push({language,width,rhythm,...observed})
        check(`${prefix}: no overflow and coast is final content`, observed.overflow <= 1 && observed.finalSection==='map' && !observed.practical, observed.overflow)
        check(`${prefix}: unchanged four ordered stops and actual venue count`, observed.stops===4 && observed.venues.length===[2,1,2,2][index])
        check(`${prefix}: tabs/tabpanel and 44px controls`, observed.selected.join()===`plan-rhythm-${rhythm}` && observed.tabpanel===`plan-rhythm-${rhythm}` && observed.targets.every(x=>x.height>=44 && x.controls==='routes'))
        check(`${prefix}: caption stays inside photo`, observed.title.top>=observed.photo.top && observed.title.bottom<=observed.photo.bottom && observed.caption.left>=observed.photo.left && observed.caption.right<=observed.photo.right)
        check(`${prefix}: responsive composition`, width>=1024 ? observed.photoPosition==='sticky' && Math.abs(observed.photo.width-observed.panel.width)<1 && observed.panel.left>=observed.photo.right-1 : observed.photoPosition==='relative' && Math.abs(observed.panel.top-observed.photo.bottom)<1 && observed.photo.height>=300 && observed.photo.height<=420)
        check(`${prefix}: deliberate venue composition`, observed.venues.length===1 ? Math.abs(observed.venues[0].width-observed.listWidth)<1 : width>=768 ? Math.abs(observed.venues[0].top-observed.venues[1].top)<1 && Math.abs(observed.venues[0].width-observed.venues[1].width)<1 : Math.abs(observed.venues[0].width-observed.listWidth)<1)
        views.push(await reviewShot())
        const contrast=await captionContrast()
        check(`${prefix}: sampled caption contrast`,contrast[0].minimum>=4.5 && contrast[1].minimum>=3,contrast)
        if (width>=1024) {
          const start=await b.evaluate("document.querySelector('.guide-itinerary').getBoundingClientRect().top+scrollY")
          for (const offset of [100,400,700]) {
            await b.evaluate(`scrollTo({top:${start+offset},behavior:'instant'})`); await sleep(50)
            const sticky=await b.evaluate(`(() => {const p=document.querySelector('.guide-itinerary__photo'),r=p.getBoundingClientRect(),j=document.querySelector('.guide-itinerary').getBoundingClientRect();return {top:r.top,bottom:r.bottom,expected:Math.min(Math.max(j.top,parseFloat(getComputedStyle(p).top)),j.bottom-r.height),sectionBottom:j.bottom}})()`)
            check(`${prefix}: sticky boundary at +${offset}`, Math.abs(sticky.top-sticky.expected)<2 && sticky.bottom<=sticky.sectionBottom+1, sticky)
          }
        }
      }
      for (const rhythm of ['old-town','beach']) {
        await load(width,language,rhythm)
        await b.evaluate("document.querySelector('.guide-venues').scrollIntoView({block:'start',behavior:'instant'})")
        await sleep(100); views.push(await reviewShot())
      }
      await b.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})"); await sleep(200)
      const footer=await b.evaluate(`(() => {const f=document.querySelector('footer').getBoundingClientRect();return {height:f.height,bottom:f.bottom,overflow:document.documentElement.scrollWidth-innerWidth,links:[...document.querySelectorAll('footer a')].map(x=>x.getBoundingClientRect().height),backToTop:!!document.querySelector('.back-to-top')}})()`)
      check(`${language}/${width}: compact reachable footer/targets/overflow`, footer.height<=400 && Math.abs(footer.bottom-900)<2 && footer.overflow<=1 && footer.links.every(x=>x>=44), footer)
      views.push(await reviewShot())
      const thumbs=await Promise.all(views.map(buf=>sharp(buf).resize({width:360}).jpeg({quality:75}).toBuffer()))
      const heights=await Promise.all(thumbs.map(buf=>sharp(buf).metadata().then(x=>x.height)))
      const cellHeight=Math.max(...heights)
      const sheet=path.join(review,`${language}-${width}.jpg`)
      await sharp({create:{width:1080,height:cellHeight*Math.ceil(thumbs.length/3),channels:3,background:'#ece9e0'}}).composite(thumbs.map((input,i)=>({input,left:(i%3)*360,top:Math.floor(i/3)*cellHeight}))).jpeg({quality:82}).toFile(sheet)
      report.reviewSheets.push(sheet)
      console.log(`Reviewed matrix ${language}/${width}`)
    }
    // Current app uses replace-state tabs: native keyboard movement must retain focus/history.
    for (const language of ['bg','en']) for (const width of [360,390,768,1440,1920]) {
      await load(width,language,'beach')
      const length=await b.evaluate('history.length')
      await b.evaluate("document.querySelector('#plan-rhythm-beach').focus()")
      for (const [key,choice,code] of [['ArrowRight','old-town',39],['End','night',35],['Home','beach',36],['ArrowLeft','night',37]]) {
        await b.key(key,key,code); await b.wait(`location.search==='?rhythm=${choice}'`); await sleep(380)
        const state=await b.evaluate("({focus:document.activeElement.id,selected:document.querySelector('[role=tab][aria-selected=true]').id,outline:getComputedStyle(document.activeElement).outlineWidth,history:history.length})")
        check(`${language}/${width}: keyboard ${key}`,state.focus===`plan-rhythm-${choice}` && state.selected===state.focus && parseFloat(state.outline)>=3 && state.history===length,state)
      }
      await b.evaluate("['old-town','sunset','beach','night','old-town'].forEach((choice,i)=>setTimeout(()=>document.querySelector('#plan-rhythm-'+choice).click(),i*35))")
      await sleep(230)
      const during=await b.evaluate("[...document.querySelectorAll('.guide-itinerary__caption,.guide-itinerary__panel,.guide-venues__list,.guide-itinerary__photo img')].map(x=>Number(getComputedStyle(x).opacity))")
      check(`${language}/${width}: rapid selection keeps text/photo visible`, during.every(x=>x>=.83), during)
      await sleep(400)
      const final=await content()
      const sample=report.observations.find(x=>x.language===language && x.width===width && x.rhythm==='old-town')
      check(`${language}/${width}: rapid latest selection coordinates photo/title/itinerary/venues`, JSON.stringify(final)===JSON.stringify(report.content[`${language}-old-town`]) && await b.evaluate("document.querySelector('.guide-itinerary__photo img').getAttribute('src')")===sample.image)
      await b.send('Page.reload'); await b.wait("!!document.querySelector('#plan-rhythm-old-town[aria-selected=true]')"); await sleep(500)
      check(`${language}/${width}: URL refresh retains rhythm`, JSON.stringify(await content())===JSON.stringify(report.content[`${language}-old-town`]))
      await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
      await sleep(100); await b.evaluate("document.querySelector('#plan-rhythm-night').click()"); await sleep(60)
      const reduced=await b.evaluate("({matches:matchMedia('(prefers-reduced-motion:reduce)').matches,opacity:[...document.querySelectorAll('.guide-itinerary__caption,.guide-itinerary__panel,.guide-venues__list,.guide-itinerary__photo img')].map(x=>Number(getComputedStyle(x).opacity)),running:document.getAnimations().filter(x=>x.playState==='running').length})")
      check(`${language}/${width}: reduced motion settles immediately`,reduced.matches && reduced.opacity.every(x=>x===1) && reduced.running===0,reduced)
      await b.send('Emulation.setEmulatedMedia',{features:[]})
      if (width<=768) {
        await touchRhythm(language,width)
      }
    }
    // Native in-site links exercise browser POP, not simulated history replacement.
    for (const language of ['bg','en']) {
      await load(390,language,'beach')
      await b.evaluate("document.querySelector('footer a[href=\"/discover\"]').click()")
      await b.wait("location.pathname==='/discover'"); await sleep(400)
      await b.evaluate("document.querySelector('.coast-nav a[href=\"/plan\"]').click()")
      await b.wait("location.pathname==='/plan'"); await sleep(400)
      await b.evaluate("document.querySelector('#plan-rhythm-sunset').click()"); await sleep(400)
      await b.evaluate('history.back()'); await b.wait("location.pathname==='/discover'")
      check(`${language}: Back skips rhythm replacements`, await b.evaluate("location.pathname==='/discover'"))
      await b.evaluate('history.forward()'); await b.wait("location.pathname==='/plan' && location.search==='?rhythm=sunset'")
      check(`${language}: Forward retains latest rhythm`,await b.evaluate("location.search==='?rhythm=sunset'"))
    }
    const aliases={'/vibes':'/#rhythm','/areas':'/discover?view=areas','/beaches':'/discover?view=beaches','/nightlife':'/discover?view=night','/notes':'/plan#tips','/map':'/plan#map','/places':'/discover?view=places','/routes':'/plan#routes','/archive':'/discover?view=areas&area=nessebar'}
    for (const language of ['bg','en']) for (const width of [390,1440]) for (const [route,destination] of [...Object.entries(aliases),['/plan#tips','/plan#tips']]) {
      await b.viewport(width); await b.nav(route); await b.lang(language); await sleep(500)
      const state=await b.evaluate(`(() => {const target=location.hash ? document.querySelector(location.hash) : null; return {url:location.pathname+location.search+location.hash,overflow:document.documentElement.scrollWidth-innerWidth,targetTop:target?.getBoundingClientRect().top,targetExists:!!target,headerBottom:document.querySelector('.coast-nav').getBoundingClientRect().bottom,focused:document.activeElement.id}})()`)
      check(`${language}/${width}: local ${route} resolves`,state.url===destination && state.overflow<=1,state)
      if (destination.includes('#')) check(`${language}/${width}: meaningful visible hash ${route}`,state.targetExists && state.targetTop>=state.headerBottom && state.targetTop<900,state)
    }
    // Shared footer: same links and compact closing on all pages.
    for (const language of ['bg','en']) for (const width of [360,390,768,1440,1920]) for (const route of ['/','/discover','/plan']) {
      await b.viewport(width); await b.nav(route); await b.lang(language); await sleep(300)
      await b.evaluate("scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})"); await sleep(200)
      const state=await b.evaluate("({height:document.querySelector('footer').getBoundingClientRect().height,overflow:document.documentElement.scrollWidth-innerWidth,links:[...document.querySelectorAll('footer a')].map(x=>x.getAttribute('href')),btt:document.querySelector('.back-to-top')?.getBoundingClientRect().bottom,footerTop:document.querySelector('footer').getBoundingClientRect().top})")
      check(`${language}/${width}/${route}: shared compact footer and existing links`,state.height<=400 && state.overflow<=1 && state.links.join()==='/,/discover,/plan',state)
      check(`${language}/${width}/${route}: BackToTop remains above footer`,state.btt!==undefined && state.btt<=state.footerTop-8,state)
      await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
      await b.evaluate("document.querySelector('.back-to-top').click()")
      await b.wait("scrollY===0 && !document.querySelector('.back-to-top')")
      check(`${language}/${width}/${route}: BackToTop works and hides at top`,await b.evaluate("document.activeElement.classList.contains('coast-nav__brand')"))
      await b.send('Emulation.setEmulatedMedia',{features:[]})
    }
  }
  for (const [width, language, rhythm] of [[390,'bg','old-town'],[1440,'en','beach']]) {
    await load(width, language, rhythm)
    await capture(`plan-composition-${stage}-plan-${language}-${width}.jpg`, '.guide-itinerary')
    await capture(`plan-composition-${stage}-footer-${language}-${width}.jpg`, 'footer')
  }
  }
} finally { b.close(); fs.writeFileSync(reportPath, JSON.stringify(report,null,2)+'\n') }
console.log(JSON.stringify({stage,captures:report.captures,content:Object.keys(report.content).length}))
if (stage==='after') {
  console.log(JSON.stringify({checks:report.checks.length,failed:report.checks.filter(x=>!x.pass),reviewSheets:report.reviewSheets}))
  if(report.checks.some(x=>!x.pass)) process.exitCode=1
}
