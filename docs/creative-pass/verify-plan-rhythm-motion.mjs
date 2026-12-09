import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { browser, out, sleep } from './browser.mjs'

const b = await browser()
const report = { date: new Date().toISOString(), settings: { url: 'http://127.0.0.1:4173', height: 900, dpr: 1, throttling: 'none', engine: 'Chrome headless' }, checks: [], frames: [], captures: [] }
const rhythms = ['beach', 'old-town', 'sunset', 'night']
const counts = { beach: 2, 'old-town': 3, sunset: 2, night: 2 }
const check = (name, pass, actual) => { report.checks.push({ name, pass: Boolean(pass), actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const state = () => b.evaluate(`(() => {
  const root=document.querySelector('.guide-page--plan'), photo=document.querySelector('.guide-itinerary__photo');
  const frame=document.querySelector('.guide-route-list__frame'), markers=[...document.querySelectorAll('.guide-route-list__index')];
  const line=document.querySelector('.guide-route-list__line'), fr=frame.getBoundingClientRect();
  const centers=markers.map(x=>{const r=x.getBoundingClientRect();return {x:r.left+r.width/2-fr.left,y:r.top+r.height/2-fr.top}});
  return {url:location.pathname+location.search, rhythm:root.dataset.rhythm||document.querySelector('.guide-itinerary').dataset.rhythm,
    active:document.querySelector('[role=tab][aria-selected=true]')?.id, heading:document.querySelector('#plan-example-title')?.textContent.trim(),
    summary:document.querySelector('.guide-itinerary__summary')?.textContent.trim(), stops:[...document.querySelectorAll('.guide-route-list li')].map(x=>x.textContent.trim()),
    venues:[...document.querySelectorAll('.venue-card h3')].map(x=>x.textContent.trim()), maps:[...document.querySelectorAll('.venue-card__maps')].map(x=>x.href),
    panel:document.querySelector('#routes')?.getAttribute('aria-labelledby'), tips:!!document.querySelector('#tips'),
    images:[...photo.querySelectorAll('img')].map(x=>({src:x.getAttribute('src'),complete:x.complete,naturalWidth:x.naturalWidth,opacity:Number(getComputedStyle(x).opacity)})),
    captionOpacity:Number(getComputedStyle(document.querySelector('.guide-itinerary__caption')).opacity),
    stopOpacity:[...document.querySelectorAll('.guide-route-list li')].map(x=>Number(getComputedStyle(x).opacity)),
    venueOpacity:[...document.querySelectorAll('.guide-venues__item')].map(x=>Number(getComputedStyle(x).opacity)),
    indicator:!!document.querySelector('.guide-page__tab-indicator'), line:{ready:frame.dataset.lineReady,top:parseFloat(getComputedStyle(line).top),left:parseFloat(getComputedStyle(line).left),height:parseFloat(getComputedStyle(line).height),centers},
    photoPosition:getComputedStyle(photo).position,overflow:document.documentElement.scrollWidth-innerWidth,focus:document.activeElement.id,
    focusOutline:parseFloat(getComputedStyle(document.activeElement).outlineWidth)||0,
    animating:root.hasAttribute('data-plan-animating'),history:history.state?.idx};
})()`)
const click = choice => b.evaluate(`document.querySelector('#plan-rhythm-${choice}').click()`)
async function load(width, language, rhythm, height=900) {
  await b.viewport(width,height); await b.nav(`/plan?rhythm=${rhythm}`); await b.lang(language); await sleep(500)
}
async function capture(name) {
  const result=await b.send('Page.captureScreenshot',{format:'jpeg',quality:72,captureBeyondViewport:false})
  const file=path.join(out,`${name}.jpg`)
  await sharp(Buffer.from(result.data,'base64')).jpeg({quality:72,mozjpeg:true}).toFile(file)
  report.captures.push(path.relative(process.cwd(),file).replaceAll('\\','/'))
}
try {
  report.browser = (await b.send('Browser.getVersion')).product
  for (const language of ['bg','en']) for (const width of [390,1440]) {
    await load(width, language, 'beach')
    const baseline = {}
    for (const rhythm of rhythms) {
      if (rhythm !== 'beach') { await click(rhythm); await b.wait(`location.search==='?rhythm=${rhythm}'`); await sleep(830) }
      const value=await state(); baseline[rhythm]=value
      const {line}=value; const first=line.centers[0], last=line.centers.at(-1)
      check(`${language}/${width}/${rhythm}: settled content, image, line, venue count and overflow`,
        value.active===`plan-rhythm-${rhythm}` && value.panel===value.active && value.stops.length===4 && value.venues.length===counts[rhythm] &&
        value.images.length===1 && value.images[0].complete && value.images[0].naturalWidth>0 && value.images[0].opacity===1 &&
        line.ready==='true' && Math.abs(line.top-first.y)<1 && Math.abs(line.left-first.x)<1 && Math.abs(line.top+line.height-last.y)<1 &&
        value.overflow<=0 && value.tips && value.indicator && value.stopOpacity.every(x=>x===1) && value.venueOpacity.every(x=>x===1), value)
    }
    await click('beach'); await sleep(830)
    const beforeHistory=(await state()).history
    await click('sunset'); await b.wait("location.search==='?rhythm=sunset'")
    const immediate=await state()
    check(`${language}/${width}: selection and text update before image settling`,
      immediate.active==='plan-rhythm-sunset' && immediate.heading===baseline.sunset.heading && immediate.summary===baseline.sunset.summary &&
      immediate.venues.join()===baseline.sunset.venues.join() && immediate.history===beforeHistory && immediate.focus!=='plan-rhythm-beach',immediate)
    await sleep(180)
    const middle=await state(); report.frames.push({language,width,timeMs:'~180',rhythm:'sunset',captionOpacity:middle.captionOpacity,stopOpacity:middle.stopOpacity,venueOpacity:middle.venueOpacity,images:middle.images})
    if ((language==='bg'&&width===390)||(language==='en'&&width===1440)) await capture(`plan-rhythm-${language}-${width}-intermediate`)
    await sleep(650)
    const end=await state();
    check(`${language}/${width}: transition settles on selected visual`,end.heading===baseline.sunset.heading && end.images.length===1 && end.images[0].src===baseline.sunset.images[0].src && !end.animating,end)
    if ((language==='en'&&width===390)||(language==='bg'&&width===1440)) await capture(`plan-rhythm-${language}-${width}-settled`)
    await b.evaluate("document.querySelector('#plan-rhythm-sunset').focus()")
    await b.key('Home','Home',36); await b.wait("location.search==='?rhythm=beach' && !!document.querySelector('#plan-rhythm-beach[aria-selected=true]')")
    const keyboard=await state()
    check(`${language}/${width}: Home retains visible focus and replace history`,keyboard.focus==='plan-rhythm-beach'&&keyboard.active===keyboard.focus&&keyboard.focusOutline>=3&&keyboard.history===beforeHistory,keyboard)
    for (const [key,target,code] of [['ArrowRight','old-town',39],['End','night',35],['ArrowLeft','sunset',37]]) {
      await b.key(key,key,code)
      await b.wait(`location.search==='?rhythm=${target}' && !!document.querySelector('#plan-rhythm-${target}[aria-selected=true]')`)
      const focused=await state()
      check(`${language}/${width}: ${key} keeps visible focus and replace history`,focused.focus===`plan-rhythm-${target}`&&focused.active===focused.focus&&focused.focusOutline>=3&&focused.history===beforeHistory,focused)
    }
    await b.evaluate("['old-town','sunset','night','old-town'].forEach((r,i)=>setTimeout(()=>document.querySelector('#plan-rhythm-'+r).click(),i*35))")
    await sleep(950)
    const rapid=await state()
    check(`${language}/${width}: rapid latest selection wins`,rapid.active==='plan-rhythm-old-town'&&rapid.heading===baseline['old-town'].heading&&rapid.images.length===1&&rapid.images[0].src===baseline['old-town'].images[0].src&&rapid.venues.join()===baseline['old-town'].venues.join(),rapid)
    await b.send('Page.reload'); await b.wait("!!document.querySelector('#plan-rhythm-old-town[aria-selected=true]')"); await sleep(500)
    const refreshed=await state()
    check(`${language}/${width}: direct URL refresh`,refreshed.url==='/plan?rhythm=old-town'&&refreshed.heading===baseline['old-town'].heading&&refreshed.maps.join()===baseline['old-town'].maps.join(),refreshed)
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
    await click('night'); await sleep(70)
    const reduced=await state()
    check(`${language}/${width}: reduced motion complete`,reduced.active==='plan-rhythm-night'&&!reduced.animating&&reduced.stopOpacity.every(x=>x===1)&&reduced.venueOpacity.every(x=>x===1),reduced)
    await b.send('Emulation.setEmulatedMedia',{features:[]})
    await click('sunset'); await sleep(80)
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await sleep(70)
    const liveReduced=await state()
    check(`${language}/${width}: live reduced motion cancels entrance`,!liveReduced.animating&&liveReduced.stopOpacity.every(x=>x===1)&&liveReduced.venueOpacity.every(x=>x===1),liveReduced)
    await b.send('Emulation.setEmulatedMedia',{features:[]})
    check(`${language}/${width}: expected 2/3/2/2 Maps records unchanged`,rhythms.every(r=>baseline[r].maps.length===counts[r]&&baseline[r].maps.every(url=>url.startsWith('https://www.google.com/maps/'))),rhythms.map(r=>({rhythm:r,maps:baseline[r].maps})))
    check(`${language}/${width}: responsive photo position`,baseline.beach.photoPosition===(width===390?'relative':'sticky'),baseline.beach.photoPosition)
  }
  await load(1440,'en','beach')
  const indicatorX=()=>b.evaluate("document.querySelector('.guide-page__tab-indicator').getBoundingClientRect().left")
  const indicatorStart=await indicatorX()
  await click('old-town'); await b.wait("!!document.querySelector('#plan-rhythm-old-town[aria-selected=true]')")
  await sleep(80); const indicatorMiddle=await indicatorX()
  await sleep(220); const indicatorEnd=await indicatorX()
  check('active underline travels between desktop tabs over ~220 ms',indicatorStart<indicatorMiddle&&indicatorMiddle<indicatorEnd&&indicatorEnd-indicatorStart>40,{indicatorStart,indicatorMiddle,indicatorEnd})
  await load(1440,'en','beach',600)
  check('short desktop photo is not sticky',(await state()).photoPosition==='relative',(await state()).photoPosition)
  await load(1440,'en','beach')
  await b.evaluate(`(() => {
    window.__planOriginalDecode=Image.prototype.decode;
    Image.prototype.decode=function() {
      const request=window.__planOriginalDecode.call(this);
      return this.src.includes('coast-nessebar') ? new Promise((resolve,reject)=>setTimeout(()=>request.then(resolve,reject),700)) : request;
    };
  })()`)
  await click('old-town'); await sleep(55); await click('night'); await sleep(950)
  const stale=await state()
  check('late decoded image cannot replace latest rhythm',stale.active==='plan-rhythm-night'&&stale.heading.includes('Night')&&stale.images.length===1&&stale.images[0].src.includes('coast-night'),stale)
  await b.evaluate("Image.prototype.decode=window.__planOriginalDecode")
  await b.evaluate(`(() => { Image.prototype.decode=function() { return this.src.includes('coast-marina') ? Promise.reject(new Error('test image failure')) : window.__planOriginalDecode.call(this) } })()`)
  await click('sunset'); await sleep(620)
  const failedPhoto=await state()
  check('failed image leaves current heading and navy surface',failedPhoto.active==='plan-rhythm-sunset'&&failedPhoto.heading.includes('Sunset')&&failedPhoto.images.length===0&&failedPhoto.stops.length===4,failedPhoto)
  await b.evaluate("Image.prototype.decode=window.__planOriginalDecode")
  await b.viewport(390,900)
  await b.nav('/discover?view=areas'); await b.lang('bg')
  await b.evaluate("document.querySelector('.discover-view[href*=\"view=beaches\"]').click()")
  await b.wait("!!document.querySelector('#guide-trigger-beach-nessebar')")
  await b.evaluate("document.querySelector('#guide-trigger-beach-nessebar').click()")
  await b.wait("document.querySelector('dialog')?.open")
  await b.evaluate("document.querySelector('.discover-dialog__plan').click()")
  await b.wait("location.pathname==='/plan' && !!document.querySelector('#plan-rhythm-sunset')")
  await click('sunset'); await sleep(60)
  check('contextual BackLink survives rhythm replacement',await b.evaluate("document.querySelector('.plan-back__link')?.getAttribute('href')==='/discover?view=beaches'"))
  await b.evaluate('history.back()')
  await b.wait("location.pathname==='/discover' && !document.querySelector('dialog')?.open")
  check('browser Back skips replaced rhythm entries',await b.evaluate("location.search==='?view=beaches'"))
  await b.evaluate('history.forward()')
  await b.wait("location.pathname==='/plan' && !!document.querySelector('#plan-rhythm-sunset[aria-selected=true]')")
  check('browser Forward restores selected rhythm and contextual origin',await b.evaluate("document.querySelector('.plan-back__link')?.getAttribute('href')==='/discover?view=beaches'"))
  await b.evaluate("document.querySelector('.plan-back__link').click()")
  await b.wait("location.pathname==='/discover'")
  check('contextual return stays in site and closes dialog',await b.evaluate("location.search==='?view=beaches'&&!document.querySelector('dialog')?.open"))
} finally {
  b.close()
  fs.writeFileSync(path.join(out,'plan-rhythm-motion-verification.json'),JSON.stringify(report,null,2)+'\n')
}
console.log(JSON.stringify({checks:report.checks.length,failed:report.checks.filter(x=>!x.pass).map(x=>x.name),captures:report.captures}))
if (report.checks.some(x=>!x.pass)) process.exitCode=1
