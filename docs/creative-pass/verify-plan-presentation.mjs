import fs from 'node:fs'
import path from 'node:path'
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
        await sleep(650)
    const end=await state();
    check(`${language}/${width}: transition settles on selected visual`,end.heading===baseline.sunset.heading && end.images.length===1 && end.images[0].src===baseline.sunset.images[0].src && !end.animating,end)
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

  // Composition: rounded surfaces, sticky boundaries, text size, targets, contrast and unclipped focus.
  const composition = () => b.evaluate(`(() => {
    const lum=c=>{const m=c.match(/[0-9.]+/g).map(Number);const [r,g,b]=(c.startsWith('color(')?m.slice(0,3).map(x=>x*255):m.slice(0,3)).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b}
    const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
    const sec=document.querySelector('.guide-itinerary'), cs=getComputedStyle(sec), venues=document.querySelector('.guide-venues');
    const small=[...document.querySelectorAll('.guide-page--plan *')].filter(el=>[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&el.getClientRects().length&&!el.closest('.sr-only'))
      .map(el=>({t:el.textContent.trim().slice(0,30),cls:el.className,size:parseFloat(getComputedStyle(el).fontSize)})).filter(x=>x.size<12);
    const targets=[...document.querySelectorAll('.guide-itinerary [role=tab], .venue-card__maps, .guide-coast-links__link, .plan-back__link')].map(el=>Math.round(el.getBoundingClientRect().height));
    const navy='rgb(8, 42, 60)', mix=(c,a)=>{const n=[250,247,239],v=[8,42,60];return 'rgb('+n.map((x,i)=>Math.round(x*a+v[i]*(1-a))).join(',')+')'};
    const tip=document.querySelector('#tips'), strong=tip.querySelector('strong');
    const tipBg=mix(0,.06);
    return {radius:cs.borderTopLeftRadius, overflow:cs.overflowX, venueRadius:getComputedStyle(venues).borderTopLeftRadius,
      sectionX:[sec.getBoundingClientRect().left,sec.getBoundingClientRect().right], venueX:[venues.getBoundingClientRect().left,venues.getBoundingClientRect().right],
      small, targets, contrast:{tip:ratio(getComputedStyle(tip).color,tipBg),tipLabel:ratio(getComputedStyle(strong).color,tipBg),
        tab:ratio(getComputedStyle(document.querySelector('.guide-itinerary [role=tab]:not([aria-selected=true])')).color,navy),
        marker:ratio(getComputedStyle(document.querySelector('.guide-route-list__index')).color,navy)},
      coast:[...document.querySelectorAll('.guide-coast-links__link')].map(a=>a.getAttribute('href')), overflowX:document.documentElement.scrollWidth-innerWidth}
  })()`)
  for (const language of ['bg','en']) for (const width of [390,1440]) for (const rhythm of rhythms) {
    await load(width,language,rhythm)
    const c=await composition()
    check(`${language}/${width}/${rhythm}: 12px rounded clip, aligned venue edges, text >=12px, targets >=44px, AA contrast, coast links`,
      c.radius==='12px'&&c.overflow==='clip'&&c.venueRadius==='12px'&&Math.abs(c.sectionX[0]-c.venueX[0])<1&&Math.abs(c.sectionX[1]-c.venueX[1])<1&&c.small.length===0&&
      c.targets.every(h=>h>=44)&&Object.values(c.contrast).every(x=>x>=4.5)&&c.coast.join()===['sunny-beach','nessebar','sveti-vlas','elenite'].map(id=>`/discover?view=areas&area=${id}`).join()&&c.overflowX<=0,c)
  }
  const sticky = () => b.evaluate(`(() => { const s=document.querySelector('.guide-itinerary').getBoundingClientRect(), p=document.querySelector('.guide-itinerary__photo').getBoundingClientRect();
    return {position:getComputedStyle(document.querySelector('.guide-itinerary__photo')).position,sectionTop:s.top,sectionBottom:s.bottom,photoTop:p.top,photoBottom:p.bottom,sectionHeight:s.height,photoHeight:p.height} })()`)
  for (const [width,height,language] of [[1024,900,'bg'],[1440,760,'bg'],[1440,900,'en']]) {
    await load(width,language,'night',height)
    const top=await b.evaluate("document.querySelector('.guide-itinerary').getBoundingClientRect().top+scrollY")
    const before=await sticky()
    const travel=before.sectionHeight-before.photoHeight
    await b.evaluate(`scrollTo(0,${top}-84+${Math.max(0,travel/2)})`); await sleep(150)
    const middle=await sticky()
    await b.evaluate(`scrollTo(0,${top}+${before.sectionHeight}-200)`); await sleep(150)
    const end=await sticky()
    const header=84
    check(`${language}/${width}x${height}: sticky photo stays inside its section (travel ${Math.round(travel)}px)`,
      middle.position==='sticky'&&middle.photoTop>=middle.sectionTop-0.5&&middle.photoBottom<=middle.sectionBottom+0.5&&end.photoBottom<=end.sectionBottom+0.5&&
      Math.abs(middle.photoTop-Math.min(Math.max(header,middle.sectionTop),middle.sectionBottom-middle.photoHeight))<1&&(travel<=1||middle.photoTop>middle.sectionTop+1),{before,middle,end})
  }
  await load(768,'en','old-town')
  const tablet=await composition()
  const tabletVenues=await b.evaluate("(() => { const items=[...document.querySelectorAll('.guide-venues__item')].map(x=>x.getBoundingClientRect()); return items.map(r=>Math.round(r.width)) })()")
  check('en/768 old-town: composition, tablet orphan venue row and no overflow',tablet.radius==='12px'&&tablet.small.length===0&&tablet.overflowX<=0&&tabletVenues.length===3&&tabletVenues[2]>tabletVenues[0]*1.5,{tablet,tabletVenues})
  await load(1440,'en','beach')
  await b.evaluate("document.querySelector('#plan-rhythm-sunset').focus()"); await b.key('ArrowLeft','ArrowLeft',37)
  await b.wait("location.search==='?rhythm=old-town'")
  const focusFit=await b.evaluate(`(() => { const s=document.querySelector('.guide-itinerary').getBoundingClientRect(), f=document.activeElement, r=f.getBoundingClientRect(), cs=getComputedStyle(f), e=parseFloat(cs.outlineWidth)+parseFloat(cs.outlineOffset);
    const t=document.querySelector('#tips'); t.focus({preventScroll:true}); const tr=t.getBoundingClientRect(), tc=getComputedStyle(t), te=parseFloat(tc.outlineWidth)+parseFloat(tc.outlineOffset);
    return {tab:f.id,inside:r.left-e>=s.left&&r.right+e<=s.right&&r.top-e>=s.top&&r.bottom+e<=s.bottom,tipsInside:tr.left-te>=s.left&&tr.right+te<=s.right&&tr.bottom+te<=s.bottom} })()`)
  check('focus outlines of tabs and return note are not clipped by the rounded composition',focusFit.inside&&focusFit.tipsInside,focusFit)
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
  fs.writeFileSync(path.join(out,'plan-presentation-verification.json'),JSON.stringify(report,null,2)+'\n')
}
console.log(JSON.stringify({checks:report.checks.length,failed:report.checks.filter(x=>!x.pass).map(x=>x.name),captures:report.captures}))
if (report.checks.some(x=>!x.pass)) process.exitCode=1
