// Focused production-preview measurement; run from repo root:
// node docs/technical-stabilization/places-scale/measure.mjs before|after
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { browser, sleep } from '../../creative-pass/browser.mjs'

const phase = process.argv[2] === 'after' ? 'after' : 'before'
const out = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(out, '../../..')
const report = { phase, date: new Date().toISOString(), browser: '', places: [], details: [], homepage: null }
const b = await browser()

async function setup(width, height, dpr, route, language = 'bg', reduced = true) {
  await b.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile: width < 768 })
  await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] })
  await b.nav(route)
  await b.lang(language)
}
async function capture(name) {
  const shot = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 72 })
  fs.writeFileSync(path.join(out, `${phase}-${name}.jpg`), Buffer.from(shot.data, 'base64'))
}
async function loadImages(selector) {
  await b.evaluate(`(async()=>{for(const image of document.querySelectorAll('${selector}')){image.scrollIntoView({behavior:'instant',block:'center'});await new Promise(r=>setTimeout(r,80));await image.decode().catch(()=>{})}window.scrollTo({top:0,behavior:'instant'})})()`)
}
const placesGeometry = `(()=>{
  const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const style=e=>e?getComputedStyle(e):null;
  const photo=(img)=>{if(!img)return null;const rect=box(img),s=style(img),scale=s.objectFit==='contain'?Math.min(rect.width/img.naturalWidth,rect.height/img.naturalHeight):Math.max(rect.width/img.naturalWidth,rect.height/img.naturalHeight);return {currentSrc:img.currentSrc,natural:[img.naturalWidth,img.naturalHeight],bounds:rect,objectFit:s.objectFit,objectPosition:s.objectPosition,sizes:img.sizes,sourcePxPerDevice:1/(scale*devicePixelRatio),visibleSource:[rect.width/scale,rect.height/scale]}};
  return {viewport:innerWidth,dpr:devicePixelRatio,scale:visualViewport.scale,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    groups:[...document.querySelectorAll('.discover-place-group')].map(group=>({area:group.querySelector('h2')?.textContent,box:box(group),columns:style(group).gridTemplateColumns,heading:box(group.querySelector('h2')),rows:[...group.querySelectorAll('.discover-result')].map(row=>({id:row.querySelector('.discover-result__trigger')?.id,box:box(row),columns:style(row).gridTemplateColumns,gap:style(row).columnGap,imageBox:box(row.querySelector('.discover-result__media')),image:photo(row.querySelector('.media-slot>img')),body:box(row.querySelector('.discover-result__body')),title:{box:box(row.querySelector('.discover-result__title')),size:style(row.querySelector('.discover-result__title')).fontSize,family:style(row.querySelector('.discover-result__title')).fontFamily},summary:{box:box(row.querySelector('.discover-result__summary')),size:style(row.querySelector('.discover-result__summary')).fontSize,family:style(row.querySelector('.discover-result__summary')).fontFamily},action:box(row.querySelector('.discover-result__action'))}))}))}
})()`
const detailGeometry = `(()=>{
  const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
  const dialog=document.querySelector('.discover-dialog'),panel=dialog?.querySelector('.discover-dialog__panel'),image=dialog?.querySelector('.media-slot>img'),content=dialog?.querySelector('.discover-dialog__content'),copy=dialog?.querySelector('.discover-dialog__copy'),title=copy?.querySelector('h2'),paragraph=copy?.querySelector('p');
  const r=image?.getBoundingClientRect(),s=image&&getComputedStyle(image),ratio=image&&r&&(s.objectFit==='contain'?Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight):Math.max(r.width/image.naturalWidth,r.height/image.naturalHeight));
  return {viewport:innerWidth,dpr:devicePixelRatio,scale:visualViewport.scale,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,presentation:dialog?.dataset.presentation,mood:dialog?.dataset.mood,dialogOpen:dialog?.open,panel:box(panel),content:box(content),image:image?{currentSrc:image.currentSrc,natural:[image.naturalWidth,image.naturalHeight],bounds:box(image),objectFit:s.objectFit,objectPosition:s.objectPosition,sizes:image.sizes,sourcePxPerDevice:1/(ratio*devicePixelRatio),visibleSource:[r.width/ratio,r.height/ratio]}:null,copy:box(copy),title:{box:box(title),size:title&&getComputedStyle(title).fontSize,family:title&&getComputedStyle(title).fontFamily},paragraph:{box:box(paragraph),size:paragraph&&getComputedStyle(paragraph).fontSize,lineHeight:paragraph&&getComputedStyle(paragraph).lineHeight},bar:box(dialog?.querySelector('.discover-dialog__bar')),footer:box(dialog?.querySelector('.discover-dialog__footer'))}
})()`
try {
  report.browser = await b.evaluate('navigator.userAgent')
  await setup(1440, 900, 1, '/')
  report.homepage = await b.evaluate(`(()=>{const title=document.querySelector('.coast-hero h1'),lead=document.querySelector('.coast-hero__lead'),root=getComputedStyle(document.documentElement);return {title:title&&{size:getComputedStyle(title).fontSize,family:getComputedStyle(title).fontFamily},lead:lead&&{size:getComputedStyle(lead).fontSize,family:getComputedStyle(lead).fontFamily},palette:{navy:root.getPropertyValue('--navy-950').trim(),cream:root.getPropertyValue('--cream-50').trim(),gold:root.getPropertyValue('--gold-700').trim()}}})()`)
  for (const [width, height, dpr, language] of [[1440,900,1,'bg'],[1920,900,1,'bg'],[2560,900,1,'bg'],[1440,900,2,'bg'],[1920,900,2,'bg'],[2560,900,2,'bg'],[390,844,1,'bg'],[390,844,2,'en']]) {
    await setup(width, height, dpr, '/discover?view=places', language)
    await loadImages('.discover-results .media-slot>img')
    report.places.push({ language, ...(await b.evaluate(placesGeometry)) })
    if (dpr === 1 && (width === 1440 || width === 390)) {
      await b.evaluate(`window.scrollTo({top:document.querySelector('.discover-results').getBoundingClientRect().top+scrollY-90,behavior:'instant'})`)
      await sleep(120)
      await capture(`places-${width}`)
    }
  }
  for (const [view,id] of [['places','place-nessebar'],['beaches','beach-nessebar'],['night','night-cocktails']]) for (const dpr of [1,2]) {
    await setup(1440, 900, dpr, `/discover?view=${view}&detail=${id}`, 'en')
    await b.wait(`!!document.querySelector('.discover-dialog[open]')`, 3000)
    await loadImages('.discover-dialog .media-slot>img')
    report.details.push({ view, id, ...(await b.evaluate(detailGeometry)) })
    if (view === 'places' && dpr === 1) await capture('compact-1440')
  }
  await setup(390, 844, 1, '/discover?view=places&detail=place-nessebar', 'en')
  await b.wait(`!!document.querySelector('.discover-dialog[open]')`, 3000)
  await loadImages('.discover-dialog .media-slot>img')
  report.details.push({ view:'places', id:'place-nessebar', ...(await b.evaluate(detailGeometry)) })
} finally {
  b.close()
  // naturalWidth can be density-corrected for a width-descriptor srcset. Decode the
  // selected build file to report its actual source pixels and crop density.
  const images = [...report.places.flatMap(item => item.groups.flatMap(group => group.rows.map(row => [row.image, item.dpr]))),
    ...report.details.map(item => [item.image, item.dpr])]
  const sizes = new Map()
  for (const [image, dpr] of images) {
    if (!image?.currentSrc) continue
    image.browserNatural = image.natural
    const relative = decodeURIComponent(new URL(image.currentSrc).pathname).replace(/^\//, '')
    if (!sizes.has(relative)) sizes.set(relative, await sharp(path.join(root, 'dist', relative)).metadata())
    const actual = sizes.get(relative)
    image.natural = [actual.width, actual.height]
    const { width, height } = image.bounds
    const scale = image.objectFit === 'contain' ? Math.min(width / actual.width, height / actual.height) : Math.max(width / actual.width, height / actual.height)
    image.sourcePxPerDevice = 1 / (scale * dpr)
    image.visibleSource = [width / scale, height / scale]
  }
  fs.writeFileSync(path.join(out, `${phase}-measurements.json`), JSON.stringify(report, null, 2) + '\n')
}
console.log(JSON.stringify({ phase, placeCases:report.places.length, detailCases:report.details.length, first:report.places[0]?.groups?.[0]?.rows?.[0], compact:report.details[0] }))
