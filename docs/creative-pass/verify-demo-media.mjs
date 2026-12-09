import fs from 'node:fs'
import path from 'node:path'
import { browser, out, sleep } from './browser.mjs'

const words = { bg: { tag: 'Илюстративна снимка' }, en: { tag: 'Illustrative photo' } }
const discover = {
  places: ['place-central-budget-food-window', 'place-nessebar-old-town-pier'],
  night: ['evening-night-clubs', 'evening-late-night-food', 'evening-chill-cocktail-bars', 'evening-live-music'],
}
const plan = {
  beach: ['venue-palm-beach-bar-grill', 'venue-beach-bar-kimbo'],
  'old-town': ['venue-sale-marino', 'venue-vega', 'venue-dionis'],
  sunset: ['venue-noti-piano-bar', 'venue-soul-beach'],
  night: ['venue-the-funny-pub', 'venue-bedroom-beach-club'],
}
const alt = {
  bg: {
    'place-central-budget-food-window': 'Илюстративна снимка на маса с храна и напитки край морето.',
    'place-nessebar-old-town-pier': 'Илюстративна снимка на пристанище с лодки.',
    'evening-night-clubs': 'Илюстративна снимка на DJ пулт в синя клубна светлина.',
    'evening-late-night-food': 'Илюстративна снимка на бургер и пържени картофи край вода.',
    'evening-chill-cocktail-bars': 'Илюстративна снимка на коктейл и бутилка на залез.',
    'evening-live-music': 'Илюстративна снимка на китари и микрофон в бар.',
    'venue-palm-beach-bar-grill': 'Илюстративна снимка на плажен бар с палми.',
    'venue-beach-bar-kimbo': 'Илюстративна снимка на плажен бар с цветни коктейли.',
    'venue-sale-marino': 'Илюстративна снимка на вход към гастро бар.',
    'venue-vega': 'Илюстративна снимка на вход към крайморски ресторант.',
    'venue-dionis': 'Илюстративна снимка на крайморски ресторант с открита тераса.',
    'venue-noti-piano-bar': 'Илюстративна снимка на вход към крайморски пиано бар.',
    'venue-soul-beach': 'Илюстративна снимка на осветен плажен бар вечер.',
    'venue-the-funny-pub': 'Илюстративна снимка на интериор на пъб с бар и бирени кранове.',
    'venue-bedroom-beach-club': 'Илюстративна снимка на крайморски клуб с басейн при залез.',
  },
  en: {
    'place-central-budget-food-window': 'Illustrative photograph of a table with food and drinks by the sea.',
    'place-nessebar-old-town-pier': 'Illustrative photograph of a harbour with boats.',
    'evening-night-clubs': 'Illustrative photograph of a DJ console in blue club lighting.',
    'evening-late-night-food': 'Illustrative photograph of a burger and fries beside the water.',
    'evening-chill-cocktail-bars': 'Illustrative photograph of a cocktail and bottle at sunset.',
    'evening-live-music': 'Illustrative photograph of guitars and a microphone in a bar.',
    'venue-palm-beach-bar-grill': 'Illustrative photograph of a beach bar with palm trees.',
    'venue-beach-bar-kimbo': 'Illustrative photograph of a beach bar with colourful cocktails.',
    'venue-sale-marino': 'Illustrative photograph of an entrance to a gastro bar.',
    'venue-vega': 'Illustrative photograph of an entrance to a seaside restaurant.',
    'venue-dionis': 'Illustrative photograph of a seaside restaurant with an open terrace.',
    'venue-noti-piano-bar': 'Illustrative photograph of an entrance to a seaside piano bar.',
    'venue-soul-beach': 'Illustrative photograph of an illuminated beach bar at night.',
    'venue-the-funny-pub': 'Illustrative photograph of a pub interior with a bar and beer taps.',
    'venue-bedroom-beach-club': 'Illustrative photograph of a seaside club with a pool at sunset.',
  },
}
const report = { date: new Date().toISOString(), url: 'http://127.0.0.1:4173', settings: { widths: [390,1440], height: 900, dpr: 1, throttling: 'none', browser: '' }, checks: [], screenshots: [] }
const check = (name, pass, actual) => { report.checks.push({ name, pass: Boolean(pass), actual }); if (!pass) console.error('FAIL', name, JSON.stringify(actual)) }
const b = await browser()
report.settings.browser = (await b.send('Browser.getVersion')).product
const snapshot = slotIds => `(() => {
  const wanted=${JSON.stringify(slotIds)};
  const items=wanted.map(id=>{const el=document.querySelector('[data-slot-id="'+id+'"]');const img=el?.querySelector('img');return {id,found:!!el,kind:el?.dataset.kind,tag:el?.querySelector('.media-slot__kind')?.textContent?.trim()||null,alt:img?.getAttribute('alt')||null,src:img?.currentSrc||null,srcset:img?.getAttribute('srcset')||null,sizes:img?.getAttribute('sizes')||null,complete:!!img?.complete,natural:[img?.naturalWidth||0,img?.naturalHeight||0]}});
  return {items,overflow:document.documentElement.scrollWidth>innerWidth,widths:[document.documentElement.scrollWidth,innerWidth]}
})()`
const shot = async name => { const data=await b.send('Page.captureScreenshot',{format:'jpeg',quality:68,captureBeyondViewport:false}); const file=path.join(out,name+'.jpg'); fs.writeFileSync(file,Buffer.from(data.data,'base64')); report.screenshots.push(path.relative(process.cwd(),file).replaceAll('\\','/')) }
const setLang = async language => { await b.lang(language); await sleep(120) }
const verifySlots = async (id, ids, language) => {
  for (const slotId of ids) {
    await b.evaluate(`document.querySelector('[data-slot-id="${slotId}"]')?.scrollIntoView({block:'center',behavior:'instant'})`)
    await b.wait(`document.querySelector('[data-slot-id="${slotId}"] img')?.complete && document.querySelector('[data-slot-id="${slotId}"] img')?.naturalWidth>0`)
  }
  const s=await b.evaluate(snapshot(ids))
  check(`${id}: all expected slots render`, s.items.every(x=>x.found&&x.complete&&x.natural[0]>0), s.items)
  check(`${id}: all media are declared illustrative with localized visible label`, s.items.every(x=>x.kind==='illustrative'&&x.tag===words[language].tag), s.items.map(x=>[x.id,x.kind,x.tag]))
  check(`${id}: exact localized illustration alt`, s.items.every(x=>x.alt===alt[language][x.id]), s.items.map(x=>[x.id,x.alt]))
  check(`${id}: responsive source metadata`, s.items.every(x=>/\d+w/.test(x.srcset)&&x.sizes&&x.src), s.items.map(x=>[x.id,x.srcset,x.sizes,x.src]))
  check(`${id}: no image is reused within state`, new Set(s.items.map(x=>x.src)).size===s.items.length, s.items.map(x=>x.src))
  check(`${id}: no horizontal overflow`, !s.overflow, s.widths)
}

for (const language of ['bg','en']) for (const width of [390,1440]) {
  await b.viewport(width)
  for (const view of ['places','night']) {
    await b.nav(`/discover?view=${view}`); await setLang(language); await sleep(300)
    const id=`discover/${view}/${language}/${width}`
    await verifySlots(id,discover[view],language)
    const trigger=view==='places'?'#guide-trigger-place-simple-food':'#guide-trigger-night-clubs'
    await b.evaluate(`document.querySelector('${trigger}').scrollIntoView({block:'center',behavior:'instant'})`); await sleep(120)
    await b.evaluate(`document.querySelector('${trigger}').click()`); await b.wait("!!document.querySelector('dialog[open]')")
    const detail=await b.evaluate(`(() => {const d=document.querySelector('dialog[open]');const m=d.querySelector('[data-slot-id]');const i=m.querySelector('img');return {slot:m.dataset.slotId,tag:m.querySelector('.media-slot__kind')?.textContent.trim(),alt:i?.getAttribute('alt'),overflow:document.documentElement.scrollWidth>innerWidth}})()`)
    check(`${id}: details dialog retains illustration disclosure`, discover[view].includes(detail.slot)&&detail.tag===words[language].tag&&detail.alt===alt[language][detail.slot], detail)
    check(`${id}: details dialog has no horizontal overflow`, !detail.overflow, detail.overflow)
    await b.key('Escape','Escape',27); await b.wait("!document.querySelector('dialog[open]')")
    if ((language==='bg'&&width===390&&view==='places')||(language==='en'&&width===1440&&view==='night')) { await b.evaluate(`document.querySelector('${trigger}').scrollIntoView({block:'center',behavior:'instant'})`); await sleep(100); await shot(`demo-media-discover-${view}-${language}-${width}`) }
  }
  for (const rhythm of Object.keys(plan)) {
    await b.nav(`/plan?rhythm=${rhythm}`); await setLang(language); await sleep(420)
    const id=`plan/${rhythm}/${language}/${width}`
    await verifySlots(id,plan[rhythm],language)
    const section=await b.evaluate(`(() => {const s=document.querySelector('.guide-venues');return {count:s.querySelectorAll('.guide-venues__item').length,expected:${plan[rhythm].length},names:[...s.querySelectorAll('h3')].map(x=>x.textContent.trim()),maps:[...s.querySelectorAll('.venue-card__maps')].map(a=>({href:a.href,label:a.getAttribute('aria-label')}))}})()`)
    check(`${id}: correct venue count and useful Maps actions`, section.count===section.expected&&section.maps.every(x=>x.href.startsWith('https://www.google.com/maps/')&&x.label), section)
    const capture=(rhythm==='beach'&&((language==='bg'&&width===390)||(language==='en'&&width===1440)))||(rhythm==='old-town'&&language==='bg'&&width===1440)||(rhythm==='sunset'&&language==='en'&&width===390)||(rhythm==='night'&&((language==='bg'&&width===390)||(language==='en'&&width===1440)))
    if(capture){await b.evaluate("document.querySelector('.guide-venues').scrollIntoView({block:'center',behavior:'instant'})");await sleep(120);await shot(`demo-media-plan-${rhythm}-${language}-${width}`)}
  }
}

await b.viewport(390); await b.nav('/plan?rhythm=beach'); await setLang('en')
await b.evaluate("document.getElementById('plan-rhythm-beach').focus()")
await b.key('ArrowRight','ArrowRight',39); await b.wait("new URL(location.href).searchParams.get('rhythm')==='old-town'")
check('Plan rhythm tabs retain keyboard Arrow navigation', await b.evaluate("document.activeElement?.id==='plan-rhythm-old-town'"), await b.evaluate("({active:document.activeElement?.id,url:location.href})"))
await b.evaluate("document.getElementById('plan-rhythm-beach').click();document.getElementById('plan-rhythm-old-town').click();document.getElementById('plan-rhythm-sunset').click();document.getElementById('plan-rhythm-night').click()")
await b.wait("document.querySelector('[data-slot-id=\"venue-the-funny-pub\"] img')?.complete")
check('Rapid Plan selections settle on latest rhythm', await b.evaluate("new URL(location.href).searchParams.get('rhythm')==='night' && document.querySelectorAll('.guide-venues__item').length===2 && !!document.querySelector('[data-slot-id=\"venue-bedroom-beach-club\"] img')"), await b.evaluate("({url:location.href,count:document.querySelectorAll('.guide-venues__item').length})"))
await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]}); await b.nav('/plan?rhythm=beach'); await setLang('bg'); await b.evaluate("document.getElementById('plan-rhythm-sunset').click()"); await b.wait("new URL(location.href).searchParams.get('rhythm')==='sunset'")
const reduced=await b.evaluate("({matches:matchMedia('(prefers-reduced-motion: reduce)').matches,animations:[...document.querySelectorAll('.guide-venues__item')].map(x=>getComputedStyle(x).animationName),opacity:[...document.querySelectorAll('.guide-venues__item')].map(x=>getComputedStyle(x).opacity)})")
check('Reduced motion keeps latest venue content visible without item animation', reduced.matches&&reduced.animations.every(x=>x==='none')&&reduced.opacity.every(x=>x==='1'), reduced)
await b.close()
report.summary={total:report.checks.length,passed:report.checks.filter(x=>x.pass).length,failed:report.checks.filter(x=>!x.pass).length}
fs.writeFileSync(path.join(out,'demo-media-verification.json'),JSON.stringify(report,null,2)+'\n')
console.log(JSON.stringify(report.summary))
if(report.summary.failed)process.exitCode=1